const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? '/api').replace(
  /\/$/,
  '',
);
const API_MODE = process.env.NEXT_PUBLIC_API_MODE ?? 'nest';

export interface HealthResponse {
  status: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function resolveApiPath(path: string): string {
  if (API_MODE !== 'php') {
    return path;
  }

  const url = new URL(path, 'https://api.local');
  let route = url.pathname;
  if (route.startsWith('/api/backend/')) {
    route = route.slice('/api/backend'.length);
  } else if (route === '/api/auth/session') {
    route = '/usuarios/me';
  } else if (route === '/api/auth/register') {
    route = '/auth/registrar';
  } else if (route.startsWith('/api/')) {
    route = route.slice('/api'.length);
  }

  return `${API_BASE_URL}${route}${url.search}`;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(resolveApiPath(path), {
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
    credentials: 'same-origin',
    cache: 'no-store',
  });

  const payload: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const rawMessage =
      typeof payload === 'object' && payload !== null && 'message' in payload
        ? payload.message
        : undefined;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(' ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : `A solicitação falhou (${response.status}).`;
    if (
      response.status === 401 &&
      path.startsWith('/api/backend/') &&
      typeof window !== 'undefined'
    ) {
      window.location.replace('/login');
    }
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    totalPages: number;
  };
}

function isPaginatedResponse<T>(
  value: unknown,
): value is PaginatedResponse<T> {
  if (typeof value !== 'object' || value === null || !('data' in value)) {
    return false;
  }
  if (!Array.isArray(value.data) || !('pagination' in value)) {
    return false;
  }
  return (
    typeof value.pagination === 'object' &&
    value.pagination !== null &&
    'totalPages' in value.pagination &&
    typeof value.pagination.totalPages === 'number'
  );
}

function paginationPath(path: string, page: number): string {
  const url = new URL(path, 'https://api.local');
  url.searchParams.set('page', String(page));
  url.searchParams.set('limit', '100');
  return `${url.pathname}${url.search}`;
}

export async function apiList<T>(path: string): Promise<T[]> {
  const firstPage = await apiFetch<T[] | PaginatedResponse<T>>(
    paginationPath(path, 1),
  );
  if (!isPaginatedResponse<T>(firstPage)) {
    return firstPage;
  }

  const records = [...firstPage.data];
  for (let page = 2; page <= firstPage.pagination.totalPages; page++) {
    const nextPage = await apiFetch<PaginatedResponse<T>>(
      paginationPath(path, page),
    );
    records.push(...nextPage.data);
  }
  return records;
}

export interface AuthUser {
  id: string;
  username: string;
  nome: string;
  email: string;
  telefone: string | null;
  emailVerificado: boolean;
  ativo: boolean;
  timezone: string;
  criadoEm: string;
}

export type AccountType = 'conta' | 'divida';
export type AccountStatus = 'pendente' | 'paga' | 'cancelada' | 'atrasada';

export interface ApiAccount {
  id: string;
  titulo: string;
  descricao: string | null;
  valor: string;
  valorPago: string;
  vencimento: string;
  status: string;
  statusExibicao: AccountStatus;
  tipo: AccountType;
  categoria: string | null;
  recorrencia: { id: string; ativa: boolean } | null;
}

export interface AccountInput {
  titulo: string;
  descricao?: string;
  valor: number;
  vencimento: string;
  tipo: AccountType;
  categoria?: string;
  recorrenteMensal?: boolean;
  recorrenciaTerminaEm?: string;
}

export interface AccountPayment {
  id: string;
  valor: string;
  pagoEm: string;
  metodo: string | null;
  observacao: string | null;
}

export interface RegisterPaymentInput {
  valor: number;
  pagoEm?: string;
  metodo?: string;
  observacao?: string;
}

export interface ApiGoal {
  id: string;
  titulo: string;
  valorAlvo: string;
  ano: number;
  mes: number;
  tipo: 'limite_gastos' | 'economia';
}

export interface GoalInput {
  titulo: string;
  valorAlvo: number;
  ano: number;
  mes: number;
  tipo: 'limite_gastos' | 'economia';
}

export interface DashboardSummary {
  ano: number;
  mes: number;
  despesas: number;
  receitas: number;
  saldo: number;
  dividasPendentes: number;
  contasPendentes: number;
  metas: Array<{
    id: string;
    titulo: string;
    tipo: 'limite_gastos' | 'economia';
    valorAlvo: number;
    progresso: number;
    restante: number;
    percentual: number;
  }>;
  serieMensal: Array<{
    mes: string;
    despesas: number;
    receitas: number;
  }>;
}

const BACKEND_API = '/api/backend';

export const accountsApi = {
  list: () => apiList<ApiAccount>(`${BACKEND_API}/contas`),
  create: (input: AccountInput) =>
    apiFetch<ApiAccount>(`${BACKEND_API}/contas`, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  update: (id: string, input: AccountInput) =>
    apiFetch<ApiAccount>(`${BACKEND_API}/contas/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  remove: (id: string) =>
    apiFetch<{ status: string }>(
      `${BACKEND_API}/contas/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    ),
  cancel: (id: string) =>
    apiFetch<ApiAccount>(
      `${BACKEND_API}/contas/${encodeURIComponent(id)}/cancelar`,
      { method: 'PATCH' },
    ),
  reactivate: (id: string) =>
    apiFetch<ApiAccount>(
      `${BACKEND_API}/contas/${encodeURIComponent(id)}/reativar`,
      { method: 'PATCH' },
    ),
  deactivateRecurrence: (id: string) =>
    apiFetch<{ id: string; ativa: boolean }>(
      `${BACKEND_API}/contas/recorrencias/${encodeURIComponent(id)}/desativar`,
      { method: 'PATCH' },
    ),
  registerPayment: (id: string, input: RegisterPaymentInput) =>
    apiFetch<{ pagamento: AccountPayment; conta: ApiAccount }>(
      `${BACKEND_API}/contas/${encodeURIComponent(id)}/pagamentos`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    ),
  listPayments: (id: string) =>
    apiFetch<AccountPayment[]>(
      `${BACKEND_API}/contas/${encodeURIComponent(id)}/pagamentos`,
    ),
};

export const goalsApi = {
  list: () => apiList<ApiGoal>(`${BACKEND_API}/metas`),
  create: (input: GoalInput) =>
    apiFetch<ApiGoal>(`${BACKEND_API}/metas`, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  update: (id: string, input: GoalInput) =>
    apiFetch<ApiGoal>(`${BACKEND_API}/metas/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  remove: (id: string) =>
    apiFetch<{ status: string }>(
      `${BACKEND_API}/metas/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    ),
};

export const dashboardApi = {
  summary: (year: number, month: number) =>
    apiFetch<DashboardSummary>(
      `${BACKEND_API}/dashboard/resumo?ano=${year}&mes=${month}`,
    ),
};

export async function getHealth(): Promise<HealthResponse> {
  const healthPath =
    API_MODE === 'php' ? `${API_BASE_URL}/health` : '/health';
  const response = await fetch(healthPath);

  if (!response.ok) {
    throw new Error(`Falha ao consultar a API: ${response.status}`);
  }

  return response.json() as Promise<HealthResponse>;
}
