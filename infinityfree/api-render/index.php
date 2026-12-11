<?php
declare(strict_types=1);

const SESSION_COOKIE = 'bill_manager_session';
const SESSION_MAX_AGE_SECONDS = 86400;

function respond(int $status, string $body): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo $body;
    exit;
}

function respond_json(int $status, array $payload): void
{
    respond(
        $status,
        json_encode(
            $payload,
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        ) ?: '{"message":"Erro ao processar a resposta."}',
    );
}

function clear_session_cookie(): bool
{
    return setcookie(SESSION_COOKIE, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function method_not_allowed(): void
{
    respond_json(405, ['message' => 'Método não permitido.']);
}

function reject_cross_origin(string $method): void
{
    if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    if (
        !is_string($origin)
        || $origin === ''
        || $host === ''
        || strtolower($origin) !== 'https://' . $host
        || strtolower((string) ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '')) === 'cross-site'
    ) {
        respond_json(403, ['message' => 'Origem não permitida.']);
    }
}

$configPath = __DIR__ . '/config.php';
if (!is_file($configPath)) {
    respond_json(503, ['message' => 'Configure a URL da API Render.']);
}

$config = require $configPath;
$apiUrl = $config['render_api_url'] ?? null;
$urlParts = is_string($apiUrl) ? parse_url($apiUrl) : false;
if (
    !is_array($urlParts)
    || ($urlParts['scheme'] ?? '') !== 'https'
    || empty($urlParts['host'])
    || isset($urlParts['user'])
    || isset($urlParts['pass'])
    || isset($urlParts['query'])
    || isset($urlParts['fragment'])
    || !in_array($urlParts['path'] ?? '', ['', '/'], true)
) {
    error_log('Invalid Render API URL in InfinityFree proxy configuration.');
    respond_json(503, ['message' => 'A URL da API Render está inválida.']);
}

$apiUrl = rtrim($apiUrl, '/');
$requestUri = $_SERVER['REQUEST_URI'] ?? '/';
$requestPath = parse_url($requestUri, PHP_URL_PATH);
if (!is_string($requestPath)) {
    respond_json(400, ['message' => 'Caminho da solicitação inválido.']);
}
$requestPath = rtrim($requestPath, '/') ?: '/';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
reject_cross_origin($method);
$query = parse_url($requestUri, PHP_URL_QUERY);
$upstreamPath = null;
$requiresSession = true;
$isAuthentication = false;

if ($requestPath === '/api/auth/logout') {
    if ($method !== 'POST') {
        method_not_allowed();
    }
    if (!clear_session_cookie()) {
        error_log('Unable to clear the InfinityFree authentication cookie.');
        respond_json(500, ['message' => 'Não foi possível encerrar a sessão.']);
    }
    respond_json(200, ['status' => 'ok']);
}

if ($requestPath === '/api/auth/login') {
    if ($method !== 'POST') {
        method_not_allowed();
    }
    $upstreamPath = '/auth/login';
    $requiresSession = false;
    $isAuthentication = true;
} elseif (
    $requestPath === '/api/auth/register'
    || $requestPath === '/api/auth/registrar'
) {
    if ($method !== 'POST') {
        method_not_allowed();
    }
    $upstreamPath = '/auth/registrar';
    $requiresSession = false;
    $isAuthentication = true;
} elseif ($requestPath === '/api/auth/session') {
    $upstreamPath = '/usuarios/me';
} elseif ($requestPath === '/api/health') {
    $upstreamPath = '/health';
    $requiresSession = false;
} elseif (str_starts_with($requestPath, '/api/backend/')) {
    $upstreamPath = substr($requestPath, strlen('/api/backend'));
} elseif (str_starts_with($requestPath, '/api/')) {
    $upstreamPath = substr($requestPath, strlen('/api'));
} else {
    respond_json(404, ['message' => 'Rota não encontrada.']);
}

$token = $_COOKIE[SESSION_COOKIE] ?? null;
if ($requiresSession && (!is_string($token) || $token === '')) {
    respond_json(401, ['message' => 'Autenticação necessária.']);
}

if (!function_exists('curl_init')) {
    error_log('The cURL extension is unavailable for the InfinityFree API proxy.');
    respond_json(503, ['message' => 'O proxy da API não está disponível.']);
}

if ($query !== null && $query !== '') {
    $upstreamPath .= '?' . $query;
}

$headers = ['Accept: application/json'];
$contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($contentType === 'application/json') {
    $headers[] = 'Content-Type: application/json';
}
if (is_string($token) && $token !== '') {
    $headers[] = 'Authorization: Bearer ' . $token;
}

$curl = curl_init($apiUrl . $upstreamPath);
if ($curl === false) {
    error_log('Unable to initialize the InfinityFree API proxy request.');
    respond_json(502, ['message' => 'Não foi possível acessar a API.']);
}

$curlOptions = [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_CONNECTTIMEOUT => 8,
    CURLOPT_TIMEOUT => 25,
    CURLOPT_CUSTOMREQUEST => $method,
    CURLOPT_HTTPHEADER => $headers,
];

if (!in_array($method, ['GET', 'HEAD'], true)) {
    $body = file_get_contents('php://input');
    if ($body === false) {
        curl_close($curl);
        respond_json(400, ['message' => 'Não foi possível ler o corpo da solicitação.']);
    }
    $curlOptions[CURLOPT_POSTFIELDS] = $body;
}

if (!curl_setopt_array($curl, $curlOptions)) {
    curl_close($curl);
    error_log('Unable to configure the InfinityFree API proxy request.');
    respond_json(502, ['message' => 'Não foi possível acessar a API.']);
}
$responseBody = curl_exec($curl);
$curlError = curl_error($curl);
$responseStatus = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
curl_close($curl);

if (!is_string($responseBody) || $responseStatus === 0) {
    error_log('InfinityFree API proxy request failed: ' . $curlError);
    respond_json(502, ['message' => 'A API está temporariamente indisponível.']);
}

if ($isAuthentication && $responseStatus >= 200 && $responseStatus < 300) {
    $payload = json_decode($responseBody, true);
    if (
        !is_array($payload)
        || !isset($payload['accessToken'], $payload['usuario'])
        || !is_string($payload['accessToken'])
        || !is_array($payload['usuario'])
    ) {
        error_log('Render API returned an invalid authentication response.');
        respond_json(502, ['message' => 'Resposta de autenticação inválida.']);
    }

    $userJson = json_encode(
        $payload['usuario'],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
    );
    if (!is_string($userJson)) {
        error_log('Unable to encode the Render API authentication response.');
        respond_json(502, ['message' => 'Resposta de autenticação inválida.']);
    }

    if (!setcookie(SESSION_COOKIE, $payload['accessToken'], [
        'expires' => time() + SESSION_MAX_AGE_SECONDS,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Lax',
    ])) {
        error_log('Unable to set the InfinityFree authentication cookie.');
        respond_json(502, ['message' => 'Não foi possível criar a sessão.']);
    }
    $responseBody = $userJson;
}

if ($requiresSession && $responseStatus === 401) {
    if (!clear_session_cookie()) {
        error_log('Unable to clear the expired InfinityFree authentication cookie.');
    }
}

respond($responseStatus, $responseBody);
