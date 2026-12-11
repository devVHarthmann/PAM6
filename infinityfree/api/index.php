<?php
declare(strict_types=1);

date_default_timezone_set('UTC');

final class ApiException extends RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

function api_respond(mixed $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function api_fail(int $status, string $message): never
{
    throw new ApiException($status, $message);
}

function api_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $configPath = __DIR__ . '/config.php';
    if (!is_file($configPath)) {
        api_fail(503, 'A configuração do banco ainda não foi instalada.');
    }
    $config = require $configPath;
    $db = $config['db'] ?? [];
    foreach (['host', 'name', 'user', 'password'] as $key) {
        if (!isset($db[$key]) || $db[$key] === '') {
            api_fail(503, 'A configuração do banco está incompleta.');
        }
    }
    $secret = $config['jwt_secret'] ?? '';
    if (!is_string($secret) || strlen($secret) < 32 || str_starts_with($secret, 'REPLACE_')) {
        api_fail(503, 'Configure um segredo JWT aleatório com pelo menos 32 caracteres.');
    }

    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=utf8mb4',
        $db['host'],
        $db['name'],
    );
    try {
        $pdo = new PDO($dsn, $db['user'], $db['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        $pdo->exec("SET time_zone = '+00:00'");
        return $pdo;
    } catch (PDOException $error) {
        error_log('Database connection failed: ' . $error->getCode());
        api_fail(503, 'Não foi possível conectar ao banco de dados.');
    }
}

function api_config(): array
{
    $path = __DIR__ . '/config.php';
    return is_file($path) ? require $path : [];
}

function api_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        api_fail(400, 'O corpo da requisição deve ser um objeto JSON válido.');
    }
    return $decoded;
}

function api_uuid(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    $hex = bin2hex($bytes);
    return sprintf(
        '%s-%s-%s-%s-%s',
        substr($hex, 0, 8),
        substr($hex, 8, 4),
        substr($hex, 12, 4),
        substr($hex, 16, 4),
        substr($hex, 20),
    );
}

function api_validate_uuid(string $id): string
{
    if (!preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i', $id)) {
        api_fail(400, 'Identificador inválido.');
    }
    return strtolower($id);
}

function api_string(array $body, string $field, int $max, bool $required = true): ?string
{
    $value = $body[$field] ?? null;
    if ($value === null && !$required) {
        return null;
    }
    if (!is_string($value)) {
        api_fail(400, "O campo {$field} deve ser texto.");
    }
    $value = trim($value);
    if (($required && $value === '') || mb_strlen($value) > $max) {
        api_fail(400, "O campo {$field} é obrigatório e aceita até {$max} caracteres.");
    }
    return $value;
}

function api_money(mixed $value, string $field): string
{
    if (!is_int($value) && !is_float($value) && !is_string($value)) {
        api_fail(400, "O campo {$field} deve ser um valor numérico.");
    }
    if (!is_numeric($value)) {
        api_fail(400, "O campo {$field} deve ser numérico.");
    }
    $number = (float) $value;
    if (!is_finite($number) || $number <= 0 || $number > 9999999999.99 || round($number, 2) !== $number) {
        api_fail(400, "O campo {$field} deve ser positivo e ter no máximo duas casas decimais.");
    }
    return number_format($number, 2, '.', '');
}

function api_date(mixed $value, string $field): string
{
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
        api_fail(400, "O campo {$field} deve usar o formato YYYY-MM-DD.");
    }
    [$year, $month, $day] = array_map('intval', explode('-', $value));
    if (!checkdate($month, $day, $year)) {
        api_fail(400, "O campo {$field} contém uma data inválida.");
    }
    return $value;
}

function api_datetime(mixed $value, string $field): string
{
    if (!is_string($value) || $value === '') {
        api_fail(400, "O campo {$field} deve ser uma data ISO-8601.");
    }
    try {
        return (new DateTimeImmutable($value))->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');
    } catch (Throwable) {
        api_fail(400, "O campo {$field} deve ser uma data ISO-8601 válida.");
    }
}

function api_iso_datetime(?string $value): ?string
{
    if ($value === null) {
        return null;
    }
    return (new DateTimeImmutable($value, new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s.000\Z');
}

function api_b64url(string $value): string
{
    return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
}

function api_sign_token(array $claims): string
{
    $config = api_config();
    $header = api_b64url(json_encode(['alg' => 'HS256', 'typ' => 'JWT'], JSON_THROW_ON_ERROR));
    $payload = api_b64url(json_encode($claims, JSON_THROW_ON_ERROR));
    $signature = api_b64url(hash_hmac('sha256', $header . '.' . $payload, $config['jwt_secret'], true));
    return $header . '.' . $payload . '.' . $signature;
}

function api_user(): array
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/^Bearer\s+(.+)$/i', $header, $matches)) {
        $token = $matches[1];
    } elseif (isset($_COOKIE['pam6_session']) && is_string($_COOKIE['pam6_session'])) {
        $token = $_COOKIE['pam6_session'];
    } else {
        api_fail(401, 'Token de autenticação obrigatório.');
    }
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        api_fail(401, 'Token de autenticação inválido.');
    }
    $config = api_config();
    $expected = api_b64url(hash_hmac('sha256', $parts[0] . '.' . $parts[1], $config['jwt_secret'] ?? '', true));
    if (!hash_equals($expected, $parts[2])) {
        api_fail(401, 'Token de autenticação inválido.');
    }
    $payload = json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
    if (!is_array($payload) || !isset($payload['sub'], $payload['exp']) || $payload['exp'] < time()) {
        api_fail(401, 'Token expirado ou inválido.');
    }
    $statement = api_db()->prepare(
        'SELECT id, username, nome, email, telefone, emailVerificado, ativo, timezone, criadoEm FROM usuarios WHERE id = ?',
    );
    $statement->execute([$payload['sub']]);
    $user = $statement->fetch();
    if (!$user || !(bool) $user['ativo']) {
        api_fail(401, 'Usuário inválido ou inativo.');
    }
    return $user;
}

function api_public_user(array $user): array
{
    return [
        'id' => $user['id'],
        'username' => $user['username'],
        'nome' => $user['nome'],
        'email' => $user['email'],
        'telefone' => $user['telefone'],
        'emailVerificado' => (bool) $user['emailVerificado'],
        'ativo' => (bool) $user['ativo'],
        'timezone' => $user['timezone'],
        'criadoEm' => $user['criadoEm'],
    ];
}

function api_pagination(): array
{
    $page = filter_input(INPUT_GET, 'page', FILTER_VALIDATE_INT);
    $limit = filter_input(INPUT_GET, 'limit', FILTER_VALIDATE_INT);
    $page = $page === false || $page === null ? 1 : $page;
    $limit = $limit === false || $limit === null ? 20 : $limit;
    if ($page < 1 || $limit < 1 || $limit > 100) {
        api_fail(400, 'A paginação exige page >= 1 e limit entre 1 e 100.');
    }
    $query = trim((string) ($_GET['q'] ?? ''));
    if (mb_strlen($query) > 100) {
        api_fail(400, 'A busca aceita até 100 caracteres.');
    }
    return [$page, $limit, $query];
}

function api_date_range(array &$where, array &$params, string $column): void
{
    $from = $_GET['from'] ?? null;
    $to = $_GET['to'] ?? null;
    if ($from !== null) {
        $from = api_date($from, 'from');
    }
    if ($to !== null) {
        $to = api_date($to, 'to');
    }
    if ($from !== null && $to !== null && $from > $to) {
        api_fail(400, 'A data inicial deve preceder a data final.');
    }
    if ($from !== null) {
        $where[] = "{$column} >= ?";
        $params[] = $from;
    }
    if ($to !== null) {
        $exclusiveTo = (new DateTimeImmutable($to))->modify('+1 day')->format('Y-m-d');
        $where[] = "{$column} < ?";
        $params[] = $exclusiveTo;
    }
}

function api_list(
    string $table,
    string $idColumn,
    array $fields,
    array $filters,
    string $orderBy,
    string $userId,
    ?string $searchColumns = null,
): array {
    [$page, $limit, $query] = api_pagination();
    $where = ['usuarioId = ?'];
    $params = [$userId];
    foreach ($filters as $key => $allowed) {
        $value = $_GET[$key] ?? null;
        if ($value === null || $value === '') {
            continue;
        }
        if (!in_array($value, $allowed, true)) {
            api_fail(400, "Filtro {$key} inválido.");
        }
        $where[] = "{$fields[$key]} = ?";
        $params[] = $value;
    }
    if (isset($fields['categoria']) && isset($_GET['categoria']) && !isset($filters['categoria'])) {
        $where[] = 'categoria = ?';
        $params[] = api_string(['categoria' => $_GET['categoria']], 'categoria', 60);
    }
    if (isset($fields['ano']) && isset($_GET['ano'])) {
        $year = filter_var($_GET['ano'], FILTER_VALIDATE_INT);
        if ($year === false || $year < 2000 || $year > 9999) {
            api_fail(400, 'O ano deve estar entre 2000 e 9999.');
        }
        $where[] = 'ano = ?';
        $params[] = $year;
    }
    if (isset($fields['mes']) && isset($_GET['mes'])) {
        $month = filter_var($_GET['mes'], FILTER_VALIDATE_INT);
        if ($month === false || $month < 1 || $month > 12) {
            api_fail(400, 'O mês deve estar entre 1 e 12.');
        }
        $where[] = 'mes = ?';
        $params[] = $month;
    }
    if (isset($fields['date'])) {
        api_date_range($where, $params, $fields['date']);
    }
    if ($query !== '' && $searchColumns !== null) {
        $columns = array_map('trim', explode(',', $searchColumns));
        $searchParts = [];
        foreach ($columns as $index => $column) {
            $searchParts[] = "{$column} LIKE ?";
            $params[] = '%' . $query . '%';
        }
        $where[] = '(' . implode(' OR ', $searchParts) . ')';
    }

    $db = api_db();
    $whereSql = implode(' AND ', $where);
    $count = $db->prepare("SELECT COUNT(*) FROM {$table} WHERE {$whereSql}");
    $count->execute($params);
    $total = (int) $count->fetchColumn();
    $offset = ($page - 1) * $limit;
    $statement = $db->prepare("SELECT * FROM {$table} WHERE {$whereSql} ORDER BY {$orderBy} LIMIT {$limit} OFFSET {$offset}");
    $statement->execute($params);
    $rows = $statement->fetchAll();
    return [
        'data' => $rows,
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
            'totalPages' => (int) ceil($total / $limit),
        ],
    ];
}

function api_find_owned(string $table, string $id, string $userId, ?string $type = null): array
{
    $sql = "SELECT * FROM {$table} WHERE id = ? AND usuarioId = ?";
    $values = [$id, $userId];
    if ($type !== null) {
        $sql .= ' AND tipo = ?';
        $values[] = $type;
    }
    $statement = api_db()->prepare($sql);
    $statement->execute($values);
    $row = $statement->fetch();
    if (!$row) {
        api_fail(404, 'Registro não encontrado.');
    }
    return $row;
}

function api_format_appointment(array $row): array
{
    $row['inicio'] = api_iso_datetime($row['inicio']);
    $row['fim'] = api_iso_datetime($row['fim']);
    $row['lembreteMinutos'] = $row['lembreteMinutos'] === null ? null : (int) $row['lembreteMinutos'];
    return $row;
}

function api_format_account(array $row): array
{
    $row['valor'] = (string) $row['valor'];
    $row['valorPago'] = (string) $row['valorPago'];
    $row['statusExibicao'] = $row['status'] === 'pendente' && $row['vencimento'] < gmdate('Y-m-d')
        ? 'atrasada'
        : $row['status'];
    if (isset($row['pagoEm'])) {
        $row['pagoEm'] = api_iso_datetime($row['pagoEm']);
    }
    $row['recorrencia'] = null;
    if (!empty($row['recorrenciaId'])) {
        $statement = api_db()->prepare('SELECT * FROM recorrencias_contas WHERE id = ?');
        $statement->execute([$row['recorrenciaId']]);
        $recurrence = $statement->fetch();
        if ($recurrence) {
            $recurrence['valor'] = (string) $recurrence['valor'];
            $recurrence['diaVencimento'] = (int) $recurrence['diaVencimento'];
            $recurrence['ativa'] = (bool) $recurrence['ativa'];
            $row['recorrencia'] = $recurrence;
        }
    }
    return $row;
}

function api_account_type(string $resource, array $body = []): ?string
{
    if ($resource === 'dividas') {
        return 'divida';
    }
    $type = $body['tipo'] ?? ($_GET['tipo'] ?? null);
    if ($type !== null && !in_array($type, ['conta', 'divida'], true)) {
        api_fail(400, 'O tipo deve ser conta ou divida.');
    }
    return $type;
}

function api_next_due(string $date, int $day): string
{
    $first = new DateTimeImmutable($date);
    $nextMonth = $first->modify('first day of next month');
    $lastDay = (int) $nextMonth->modify('last day of this month')->format('d');
    return $nextMonth->setDate(
        (int) $nextMonth->format('Y'),
        (int) $nextMonth->format('m'),
        min($day, $lastDay),
    )->format('Y-m-d');
}

function api_generate_recurrences(string $userId): void
{
    $db = api_db();
    $endOfMonth = gmdate('Y-m-t');
    $query = $db->prepare('SELECT * FROM recorrencias_contas WHERE usuarioId = ? AND ativa = 1');
    $query->execute([$userId]);
    foreach ($query->fetchAll() as $recurrence) {
        $db->beginTransaction();
        try {
            $lock = $db->prepare('SELECT * FROM recorrencias_contas WHERE id = ? AND ativa = 1 FOR UPDATE');
            $lock->execute([$recurrence['id']]);
            $current = $lock->fetch();
            if (!$current) {
                $db->commit();
                continue;
            }
            while (
                $current['proximoVencimento'] <= $endOfMonth
                && ($current['terminaEm'] === null || $current['proximoVencimento'] <= $current['terminaEm'])
            ) {
                $insert = $db->prepare(
                    "INSERT IGNORE INTO contas (id, titulo, descricao, valor, valorPago, vencimento, status, tipo, categoria, recorrenciaId, usuarioId) VALUES (?, ?, ?, ?, 0, ?, 'pendente', ?, ?, ?, ?)",
                );
                $insert->execute([
                    api_uuid(),
                    $current['titulo'],
                    $current['descricao'],
                    $current['valor'],
                    $current['proximoVencimento'],
                    $current['tipo'],
                    $current['categoria'],
                    $current['id'],
                    $userId,
                ]);
                $current['proximoVencimento'] = api_next_due(
                    $current['proximoVencimento'],
                    (int) $current['diaVencimento'],
                );
            }
            if ($current['terminaEm'] !== null && $current['proximoVencimento'] > $current['terminaEm']) {
                $current['ativa'] = 0;
            }
            $save = $db->prepare('UPDATE recorrencias_contas SET proximoVencimento = ?, ativa = ? WHERE id = ?');
            $save->execute([$current['proximoVencimento'], $current['ativa'], $current['id']]);
            $db->commit();
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $error;
        }
    }
}

function api_register(array $body): array
    {
        $username = api_string($body, 'username', 40);
        if (strlen($username) < 3 || !preg_match('/^[a-zA-Z0-9_.-]+$/', $username)) {
            api_fail(400, 'Nome de usuário inválido.');
        }
        $name = api_string($body, 'nome', 120);
        $email = strtolower((string) api_string($body, 'email', 255));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            api_fail(400, 'E-mail inválido.');
        }
        $phone = api_string($body, 'telefone', 30, false);
        $password = $body['password'] ?? null;
        if (!is_string($password) || strlen($password) < 10 || strlen($password) > 128) {
            api_fail(400, 'A senha deve ter entre 10 e 128 caracteres.');
        }
        $user = [
            'id' => api_uuid(),
            'username' => $username,
            'nome' => $name,
            'email' => $email,
            'telefone' => $phone,
            'emailVerificado' => 0,
            'ativo' => 1,
            'timezone' => 'America/Sao_Paulo',
            'criadoEm' => gmdate('Y-m-d H:i:s'),
        ];
        try {
            $insert = api_db()->prepare(
                "INSERT INTO usuarios (id, username, nome, email, telefone, passwordHash, emailVerificado, ativo) VALUES (?, ?, ?, ?, ?, ?, 0, 1)",
            );
            $insert->execute([
                $user['id'],
                $username,
                $name,
                $email,
                $phone,
                password_hash($password, PASSWORD_DEFAULT),
            ]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                api_fail(409, 'E-mail ou nome de usuário já cadastrado.');
            }
            throw $error;
        }
        return api_auth_response($user);
    }

    function api_login(array $body): array
    {
        $email = strtolower((string) api_string($body, 'email', 255));
        $password = $body['password'] ?? null;
        if (!is_string($password)) {
            api_fail(400, 'Informe uma senha.');
        }
        $query = api_db()->prepare('SELECT * FROM usuarios WHERE email = ? LIMIT 1');
        $query->execute([$email]);
        $user = $query->fetch();
        if (!$user || !(bool) $user['ativo'] || !password_verify($password, $user['passwordHash'])) {
            api_fail(401, 'E-mail ou senha inválidos.');
        }
        $update = api_db()->prepare('UPDATE usuarios SET ultimoAcessoEm = UTC_TIMESTAMP() WHERE id = ?');
        $update->execute([$user['id']]);
        return api_auth_response($user);
    }

    function api_auth_response(array $user): array
    {
        $now = time();
        $token = api_sign_token([
            'sub' => $user['id'],
            'email' => $user['email'],
            'iat' => $now,
            'exp' => $now + 86400,
        ]);
        setcookie('pam6_session', $token, [
            'expires' => $now + 86400,
            'path' => '/api',
            'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        return api_public_user($user);
    }

    function api_logout(): array
    {
        setcookie('pam6_session', '', [
            'expires' => time() - 3600,
            'path' => '/api',
            'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        return ['status' => 'ok'];
    }

    function api_list_accounts(string $userId, ?string $fixedType): array
    {
        api_generate_recurrences($userId);
        [$page, $limit, $query] = api_pagination();
        $where = ['usuarioId = ?'];
        $values = [$userId];
        $type = $fixedType ?? ($_GET['tipo'] ?? null);
        if ($type !== null) {
            if (!in_array($type, ['conta', 'divida'], true)) {
                api_fail(400, 'O tipo deve ser conta ou divida.');
            }
            $where[] = 'tipo = ?';
            $values[] = $type;
        }
        $status = $_GET['status'] ?? null;
        if ($status !== null) {
            if (!in_array($status, ['pendente', 'paga', 'cancelada', 'atrasada'], true)) {
                api_fail(400, 'Filtro status inválido.');
            }
            if ($status === 'atrasada') {
                $where[] = "status = 'pendente' AND vencimento < ?";
                $values[] = gmdate('Y-m-d');
            } else {
                $where[] = 'status = ?';
                $values[] = $status;
            }
        }
        if (isset($_GET['categoria']) && $_GET['categoria'] !== '') {
            $where[] = 'categoria = ?';
            $values[] = api_string(['categoria' => $_GET['categoria']], 'categoria', 60);
        }
        api_date_range($where, $values, 'vencimento');
        if ($query !== '') {
            $where[] = '(titulo LIKE ? OR descricao LIKE ?)';
            $values[] = '%' . $query . '%';
            $values[] = '%' . $query . '%';
        }
        $condition = implode(' AND ', $where);
        $db = api_db();
        $count = $db->prepare("SELECT COUNT(*) FROM contas WHERE {$condition}");
        $count->execute($values);
        $total = (int) $count->fetchColumn();
        $offset = ($page - 1) * $limit;
        $rows = $db->prepare(
            "SELECT * FROM contas WHERE {$condition} ORDER BY vencimento ASC, criadoEm ASC LIMIT {$limit} OFFSET {$offset}",
        );
        $rows->execute($values);
        return [
            'data' => array_map('api_format_account', $rows->fetchAll()),
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'totalPages' => (int) ceil($total / $limit),
            ],
        ];
    }

    function api_create_account(array $body, string $userId, string $resource): array
    {
        $title = api_string($body, 'titulo', 120);
        $description = api_string($body, 'descricao', 5000, false);
        $amount = api_money($body['valor'] ?? null, 'valor');
        $due = api_date($body['vencimento'] ?? null, 'vencimento');
        $type = api_account_type($resource, $body) ?? 'conta';
        $category = api_string($body, 'categoria', 60, false);
        $recurring = $body['recorrenteMensal'] ?? false;
        if (!is_bool($recurring)) {
            api_fail(400, 'recorrenteMensal deve ser booleano.');
        }
        $ends = isset($body['recorrenciaTerminaEm'])
            ? api_date($body['recorrenciaTerminaEm'], 'recorrenciaTerminaEm')
            : null;
        if ($ends !== null && $ends < $due) {
            api_fail(400, 'O fim da recorrência deve ser igual ou posterior ao primeiro vencimento.');
        }

        $db = api_db();
        $db->beginTransaction();
        try {
            $recurrenceId = null;
            if ($recurring) {
                $recurrenceId = api_uuid();
                $day = (int) substr($due, 8, 2);
                $nextDue = api_next_due($due, $day);
                $insertRecurrence = $db->prepare(
                    'INSERT INTO recorrencias_contas (id, titulo, descricao, valor, categoria, tipo, diaVencimento, proximoVencimento, terminaEm, ativa, usuarioId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)',
                );
                $insertRecurrence->execute([
                    $recurrenceId,
                    $title,
                    $description,
                    $amount,
                    $category,
                    $type,
                    $day,
                    $nextDue,
                    $ends,
                    $userId,
                ]);
            }
            $id = api_uuid();
            $insert = $db->prepare(
                "INSERT INTO contas (id, titulo, descricao, valor, valorPago, vencimento, status, tipo, categoria, recorrenciaId, usuarioId) VALUES (?, ?, ?, ?, 0, ?, 'pendente', ?, ?, ?, ?)",
            );
            $insert->execute([$id, $title, $description, $amount, $due, $type, $category, $recurrenceId, $userId]);
            $db->commit();
            return api_format_account(api_find_owned('contas', $id, $userId));
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $error;
        }
    }

    function api_update_account(string $id, array $body, string $userId, ?string $type): array
    {
        $db = api_db();
        $db->beginTransaction();
        try {
            $query = $db->prepare('SELECT * FROM contas WHERE id = ? AND usuarioId = ? FOR UPDATE');
            $query->execute([$id, $userId]);
            $account = $query->fetch();
            if (!$account || ($type !== null && $account['tipo'] !== $type)) {
                api_fail(404, 'Conta não encontrada.');
            }
            if ($account['status'] === 'cancelada') {
                api_fail(400, 'Reative a conta antes de alterar seus dados.');
            }
            if (!empty($account['recorrenciaId'])) {
                api_fail(400, 'Edite contas recorrentes pela recorrência, não por uma ocorrência.');
            }
            if (array_key_exists('recorrenteMensal', $body) || array_key_exists('recorrenciaTerminaEm', $body)) {
                api_fail(400, 'A recorrência mensal só pode ser configurada ao criar uma conta.');
            }
            $title = api_string($body, 'titulo', 120);
            $description = api_string($body, 'descricao', 5000, false);
            $amount = api_money($body['valor'] ?? null, 'valor');
            $due = api_date($body['vencimento'] ?? null, 'vencimento');
            $category = api_string($body, 'categoria', 60, false);
            $newType = $type ?? api_account_type('contas', $body) ?? $account['tipo'];
            if ((int) round((float) $amount * 100) < (int) round((float) $account['valorPago'] * 100)) {
                api_fail(400, 'O valor da conta não pode ser menor que o total já pago.');
            }
            $status = (int) round((float) $account['valorPago'] * 100) === (int) round((float) $amount * 100)
                ? 'paga'
                : 'pendente';
            $paidAt = $status === 'paga' ? $account['pagoEm'] : null;
            $update = $db->prepare(
                'UPDATE contas SET titulo = ?, descricao = ?, valor = ?, vencimento = ?, categoria = ?, tipo = ?, status = ?, pagoEm = ? WHERE id = ? AND usuarioId = ?',
            );
            $update->execute([$title, $description, $amount, $due, $category, $newType, $status, $paidAt, $id, $userId]);
            $db->commit();
            return api_format_account(api_find_owned('contas', $id, $userId, $type));
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $error;
        }
    }

    function api_record_payment(string $id, array $body, string $userId, ?string $type): array
    {
        $amount = api_money($body['valor'] ?? null, 'valor');
        $paidAt = isset($body['pagoEm']) ? api_datetime($body['pagoEm'], 'pagoEm') : gmdate('Y-m-d H:i:s');
        $method = api_string($body, 'metodo', 30, false);
        $note = api_string($body, 'observacao', 2000, false);
        $db = api_db();
        $db->beginTransaction();
        try {
            $query = $db->prepare('SELECT * FROM contas WHERE id = ? AND usuarioId = ? FOR UPDATE');
            $query->execute([$id, $userId]);
            $account = $query->fetch();
            if (!$account || ($type !== null && $account['tipo'] !== $type)) {
                api_fail(404, 'Conta não encontrada.');
            }
            if ($account['status'] === 'cancelada') {
                api_fail(400, 'Não é possível registrar pagamento em uma conta cancelada.');
            }
            $newPaid = (int) round((float) $account['valorPago'] * 100) + (int) round((float) $amount * 100);
            $total = (int) round((float) $account['valor'] * 100);
            if ($newPaid > $total) {
                api_fail(400, 'O pagamento excede o saldo pendente da conta.');
            }
            $paymentId = api_uuid();
            $insert = $db->prepare(
                'INSERT INTO pagamentos_contas (id, valor, pagoEm, metodo, observacao, contaId) VALUES (?, ?, ?, ?, ?, ?)',
            );
            $insert->execute([$paymentId, $amount, $paidAt, $method, $note, $id]);
            $status = $newPaid === $total ? 'paga' : 'pendente';
            $update = $db->prepare('UPDATE contas SET valorPago = ?, status = ?, pagoEm = ? WHERE id = ?');
            $update->execute([number_format($newPaid / 100, 2, '.', ''), $status, $status === 'paga' ? $paidAt : null, $id]);
            $db->commit();
            $paymentQuery = $db->prepare('SELECT * FROM pagamentos_contas WHERE id = ?');
            $paymentQuery->execute([$paymentId]);
            $payment = $paymentQuery->fetch();
            $payment['pagoEm'] = api_iso_datetime($payment['pagoEm']);
            return [
                'pagamento' => $payment,
                'conta' => api_format_account(api_find_owned('contas', $id, $userId, $type)),
            ];
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $error;
        }
    }

    function api_generic_payload(string $resource, array $body): array
    {
        if ($resource === 'compromissos') {
            $title = api_string($body, 'titulo', 120);
            $description = api_string($body, 'descricao', 5000, false);
            $start = api_datetime($body['inicio'] ?? null, 'inicio');
            $end = api_datetime($body['fim'] ?? null, 'fim');
            if ($end <= $start) {
                api_fail(400, 'O fim precisa ser posterior ao início.');
            }
            $status = $body['status'] ?? 'agendado';
            if (!in_array($status, ['agendado', 'concluido', 'cancelado'], true)) {
                api_fail(400, 'Status de compromisso inválido.');
            }
            $location = api_string($body, 'localizacao', 180, false);
            $reminder = $body['lembreteMinutos'] ?? null;
            if ($reminder !== null && (!is_int($reminder) || $reminder < 0 || $reminder > 40320)) {
                api_fail(400, 'lembreteMinutos deve ser um inteiro entre 0 e 40320.');
            }
            return [
                'titulo' => $title,
                'descricao' => $description,
                'inicio' => $start,
                'fim' => $end,
                'status' => $status,
                'localizacao' => $location,
                'lembreteMinutos' => $reminder,
            ];
        }

        if ($resource === 'lancamentos') {
            $type = $body['tipo'] ?? null;
            if (!in_array($type, ['despesa', 'receita'], true)) {
                api_fail(400, 'O tipo deve ser despesa ou receita.');
            }
            return [
                'titulo' => api_string($body, 'titulo', 120),
                'descricao' => api_string($body, 'descricao', 5000, false),
                'valor' => api_money($body['valor'] ?? null, 'valor'),
                'data' => api_date($body['data'] ?? null, 'data'),
                'tipo' => $type,
                'categoria' => api_string($body, 'categoria', 60, false),
            ];
        }

        if ($resource === 'metas') {
            $year = filter_var($body['ano'] ?? null, FILTER_VALIDATE_INT);
            $month = filter_var($body['mes'] ?? null, FILTER_VALIDATE_INT);
            $type = $body['tipo'] ?? null;
            if ($year === false || $year < 2000 || $year > 9999) {
                api_fail(400, 'O ano deve estar entre 2000 e 9999.');
            }
            if ($month === false || $month < 1 || $month > 12) {
                api_fail(400, 'O mês deve estar entre 1 e 12.');
            }
            if (!in_array($type, ['limite_gastos', 'economia'], true)) {
                api_fail(400, 'Tipo de meta inválido.');
            }
            return [
                'titulo' => api_string($body, 'titulo', 120),
                'valorAlvo' => api_money($body['valorAlvo'] ?? null, 'valorAlvo'),
                'ano' => $year,
                'mes' => $month,
                'tipo' => $type,
            ];
        }
        api_fail(404, 'Recurso não encontrado.');
    }

    function api_generic_resource(string $resource, string $method, array $segments, array $body, string $userId): mixed
    {
        $definitions = [
            'compromissos' => [
                'table' => 'compromissos',
                'fields' => [
                    'titulo' => 'titulo',
                    'descricao' => 'descricao',
                    'inicio' => 'inicio',
                    'fim' => 'fim',
                    'status' => 'status',
                    'localizacao' => 'localizacao',
                    'lembreteMinutos' => 'lembreteMinutos',
                ],
                'filters' => ['status' => ['agendado', 'concluido', 'cancelado'], 'date' => 'inicio'],
                'search' => 'titulo,descricao',
                'order' => 'inicio ASC',
            ],
            'lancamentos' => [
                'table' => 'lancamentos',
                'fields' => [
                    'titulo' => 'titulo',
                    'descricao' => 'descricao',
                    'valor' => 'valor',
                    'data' => 'data',
                    'tipo' => 'tipo',
                    'categoria' => 'categoria',
                ],
                'filters' => ['tipo' => ['despesa', 'receita'], 'categoria' => 'categoria', 'date' => 'data'],
                'search' => 'titulo,descricao',
                'order' => 'data DESC, criadoEm DESC',
            ],
            'metas' => [
                'table' => 'metas_mensais',
                'fields' => [
                    'titulo' => 'titulo',
                    'valorAlvo' => 'valorAlvo',
                    'ano' => 'ano',
                    'mes' => 'mes',
                    'tipo' => 'tipo',
                ],
                'filters' => ['tipo' => ['limite_gastos', 'economia'], 'ano' => 'ano', 'mes' => 'mes'],
                'search' => 'titulo',
                'order' => 'ano DESC, mes DESC, criadoEm DESC',
            ],
        ];
        if (!isset($definitions[$resource])) {
            api_fail(404, 'Rota não encontrada.');
        }
        $definition = $definitions[$resource];
        $table = $definition['table'];
        $id = $segments[1] ?? null;
        if ($method === 'GET' && $id === null) {
            $listFields = $definition['fields'];
            if (isset($definition['filters']['date'])) {
                $listFields['date'] = $definition['filters']['date'];
            }
            $result = api_list(
                $table,
                'id',
                $listFields,
                array_filter($definition['filters'], 'is_array'),
                $definition['order'],
                $userId,
                $definition['search'],
            );
            if ($resource === 'compromissos') {
                $result['data'] = array_map('api_format_appointment', $result['data']);
            }
            return $result;
        }
        if ($id === null) {
            if ($method !== 'POST') {
                api_fail(405, 'Método não permitido.');
            }
            $values = api_generic_payload($resource, $body);
            $id = api_uuid();
            $columns = array_keys($values);
            $sql = sprintf(
                'INSERT INTO %s (id, %s, usuarioId) VALUES (%s)',
                $table,
                implode(', ', $columns),
                implode(', ', array_fill(0, count($columns) + 2, '?')),
            );
            $statement = api_db()->prepare($sql);
            $statement->execute([$id, ...array_values($values), $userId]);
            $created = api_find_owned($table, $id, $userId);
            return $resource === 'compromissos' ? api_format_appointment($created) : $created;
        }
        $id = api_validate_uuid($id);
        if (count($segments) !== 2) {
            api_fail(404, 'Rota não encontrada.');
        }
        $current = api_find_owned($table, $id, $userId);
        if ($method === 'GET') {
            return $resource === 'compromissos' ? api_format_appointment($current) : $current;
        }
        if ($method === 'PUT') {
            $values = api_generic_payload($resource, $body);
            $assignments = [];
            foreach (array_keys($values) as $column) {
                $assignments[] = "{$column} = ?";
            }
            $statement = api_db()->prepare(
                "UPDATE {$table} SET " . implode(', ', $assignments) . ' WHERE id = ? AND usuarioId = ?',
            );
            $statement->execute([...array_values($values), $id, $userId]);
            $updated = api_find_owned($table, $id, $userId);
            return $resource === 'compromissos' ? api_format_appointment($updated) : $updated;
        }
        if ($method === 'DELETE') {
            $statement = api_db()->prepare("DELETE FROM {$table} WHERE id = ? AND usuarioId = ?");
            $statement->execute([$id, $userId]);
            return ['status' => 'removido'];
        }
        api_fail(405, 'Método não permitido.');
    }

    function api_dashboard(string $userId): array
    {
        $year = filter_var($_GET['ano'] ?? gmdate('Y'), FILTER_VALIDATE_INT);
        $month = filter_var($_GET['mes'] ?? gmdate('n'), FILTER_VALIDATE_INT);
        if ($year === false || $year < 2000 || $year > 9999) {
            api_fail(400, 'O ano deve estar entre 2000 e 9999.');
        }
        if ($month === false || $month < 1 || $month > 12) {
            api_fail(400, 'O mês deve estar entre 1 e 12.');
        }
        api_generate_recurrences($userId);
        $db = api_db();
        $seriesQuery = $db->prepare(
            "SELECT DATE_FORMAT(data, '%Y-%m') AS mes, SUM(CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END) AS despesas, SUM(CASE WHEN tipo = 'receita' THEN valor ELSE 0 END) AS receitas FROM lancamentos WHERE usuarioId = ? AND data >= ? AND data < ? GROUP BY DATE_FORMAT(data, '%Y-%m')",
        );
        $seriesQuery->execute([$userId, "{$year}-01-01", ($year + 1) . '-01-01']);
        $rawSeries = [];
        foreach ($seriesQuery->fetchAll() as $row) {
            $rawSeries[$row['mes']] = $row;
        }
        $series = [];
        for ($number = 1; $number <= 12; $number++) {
            $key = sprintf('%04d-%02d', $year, $number);
            $row = $rawSeries[$key] ?? [];
            $series[] = [
                'mes' => $key,
                'despesas' => (float) ($row['despesas'] ?? 0),
                'receitas' => (float) ($row['receitas'] ?? 0),
            ];
        }
        $current = $series[$month - 1];
        $metaQuery = $db->prepare('SELECT * FROM metas_mensais WHERE usuarioId = ? AND ano = ? AND mes = ? ORDER BY criadoEm ASC');
        $metaQuery->execute([$userId, $year, $month]);
        $goals = array_map(static function (array $goal) use ($current): array {
            $target = (float) $goal['valorAlvo'];
            $progress = $goal['tipo'] === 'limite_gastos'
                ? $current['despesas']
                : max($current['receitas'] - $current['despesas'], 0);
            return [
                'id' => $goal['id'],
                'titulo' => $goal['titulo'],
                'tipo' => $goal['tipo'],
                'valorAlvo' => $target,
                'progresso' => $progress,
                'restante' => max($target - $progress, 0),
                'percentual' => $target > 0 ? $progress / $target * 100 : 0,
            ];
        }, $metaQuery->fetchAll());
        $pendingQuery = $db->prepare(
            "SELECT tipo, COALESCE(SUM(valor - valorPago), 0) AS total FROM contas WHERE usuarioId = ? AND status = 'pendente' GROUP BY tipo",
        );
        $pendingQuery->execute([$userId]);
        $pending = ['conta' => 0.0, 'divida' => 0.0];
        foreach ($pendingQuery->fetchAll() as $row) {
            $pending[$row['tipo']] = (float) $row['total'];
        }
        return [
            'ano' => (int) $year,
            'mes' => (int) $month,
            'despesas' => $current['despesas'],
            'receitas' => $current['receitas'],
            'saldo' => $current['receitas'] - $current['despesas'],
            'dividasPendentes' => $pending['divida'],
            'contasPendentes' => $pending['conta'],
            'metas' => $goals,
            'serieMensal' => $series,
        ];
    }

    function api_dispatch(): mixed
    {
        $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        if ($method === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
        $requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        $path = preg_replace('#^/api(?:/|$)#', '', $requestPath);
        $path = trim((string) $path, '/');
        if ($path === 'index.php') {
            $path = '';
        }
        $segments = $path === '' ? [] : array_map('rawurldecode', explode('/', $path));
        $body = in_array($method, ['POST', 'PUT', 'PATCH'], true) ? api_body() : [];

        if ($path === 'health' && $method === 'GET') {
            api_db()->query('SELECT 1');
            return ['status' => 'ok'];
        }
        if ($path === 'auth/registrar' && $method === 'POST') {
            return api_register($body);
        }
        if ($path === 'auth/login' && $method === 'POST') {
            return api_login($body);
        }
        if ($path === 'auth/logout' && $method === 'POST') {
            return api_logout();
        }

        $user = api_user();
        $userId = $user['id'];
        if ($path === 'usuarios/me' && $method === 'GET') {
            return api_public_user($user);
        }
        if ($path === 'dashboard/resumo' && $method === 'GET') {
            return api_dashboard($userId);
        }
        if (in_array($segments[0] ?? '', ['contas', 'dividas'], true)) {
            return api_accounts($segments, $method, $body, $userId);
        }
        if (in_array($segments[0] ?? '', ['compromissos', 'lancamentos', 'metas'], true)) {
            return api_generic_resource($segments[0], $method, $segments, $body, $userId);
        }
        api_fail(404, 'Rota não encontrada.');
    }

    function api_accounts(array $segments, string $method, array $body, string $userId): mixed
    {
        $resource = $segments[0];
        $fixedType = $resource === 'dividas' ? 'divida' : null;
        if (count($segments) === 1) {
            if ($method === 'GET') {
                return api_list_accounts($userId, $fixedType);
            }
            if ($method === 'POST') {
                return api_create_account($body, $userId, $resource);
            }
            api_fail(405, 'Método não permitido.');
        }
        if ($segments[1] === 'recorrencias' && ($segments[2] ?? '') !== '' && ($segments[3] ?? '') === 'desativar') {
            if ($method !== 'PATCH' || count($segments) !== 4) {
                api_fail(405, 'Método não permitido.');
            }
            $recurrenceId = api_validate_uuid($segments[2]);
            $query = api_db()->prepare('SELECT * FROM recorrencias_contas WHERE id = ? AND usuarioId = ?');
            $query->execute([$recurrenceId, $userId]);
            $recurrence = $query->fetch();
            if (!$recurrence) {
                api_fail(404, 'Recorrência não encontrada.');
            }
            $update = api_db()->prepare('UPDATE recorrencias_contas SET ativa = 0 WHERE id = ?');
            $update->execute([$recurrenceId]);
            $recurrence['ativa'] = false;
            return $recurrence;
        }
        $id = api_validate_uuid($segments[1]);
        $type = $fixedType;
        if (($segments[2] ?? '') === 'pagamentos') {
            $account = api_find_owned('contas', $id, $userId, $type);
            if ($method === 'GET' && count($segments) === 3) {
                $query = api_db()->prepare('SELECT * FROM pagamentos_contas WHERE contaId = ? ORDER BY pagoEm DESC');
                $query->execute([$account['id']]);
                $payments = $query->fetchAll();
                foreach ($payments as &$payment) {
                    $payment['pagoEm'] = api_iso_datetime($payment['pagoEm']);
                }
                return $payments;
            }
            if ($method === 'POST' && count($segments) === 3) {
                return api_record_payment($id, $body, $userId, $type);
            }
            api_fail(405, 'Método não permitido.');
        }
        if (($segments[2] ?? '') === 'cancelar' || ($segments[2] ?? '') === 'reativar') {
            if ($method !== 'PATCH' || count($segments) !== 3) {
                api_fail(405, 'Método não permitido.');
            }
            $account = api_find_owned('contas', $id, $userId, $type);
            if ($segments[2] === 'cancelar') {
                if ($account['status'] === 'paga') {
                    api_fail(400, 'Uma conta paga não pode ser cancelada.');
                }
                $status = 'cancelada';
            } else {
                if ($account['status'] !== 'cancelada') {
                    api_fail(400, 'Somente contas canceladas podem ser reativadas.');
                }
                $status = (int) round((float) $account['valorPago'] * 100) === (int) round((float) $account['valor'] * 100)
                    ? 'paga'
                    : 'pendente';
            }
            $update = api_db()->prepare('UPDATE contas SET status = ? WHERE id = ? AND usuarioId = ?');
            $update->execute([$status, $id, $userId]);
            $account['status'] = $status;
            return api_format_account($account);
        }
        if (count($segments) !== 2) {
            api_fail(404, 'Rota não encontrada.');
        }
        if ($method === 'GET') {
            return api_format_account(api_find_owned('contas', $id, $userId, $type));
        }
        if ($method === 'PUT') {
            return api_update_account($id, $body, $userId, $type);
        }
        if ($method === 'DELETE') {
            api_find_owned('contas', $id, $userId, $type);
            $delete = api_db()->prepare('DELETE FROM contas WHERE id = ? AND usuarioId = ?');
            $delete->execute([$id, $userId]);
            return ['status' => 'removido'];
        }
        api_fail(405, 'Método não permitido.');
    }

try {
    api_respond(api_dispatch());
} catch (ApiException $error) {
    api_respond(['statusCode' => $error->status, 'message' => $error->getMessage()], $error->status);
} catch (PDOException $error) {
    error_log('API database error: ' . $error->getCode());
    api_respond(['statusCode' => 500, 'message' => 'Erro ao acessar o banco de dados.'], 500);
} catch (Throwable $error) {
    error_log('API request failed: ' . $error::class);
    api_respond(['statusCode' => 500, 'message' => 'Erro interno do servidor.'], 500);
}
