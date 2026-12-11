import { NextResponse, type NextRequest } from 'next/server';

export const SESSION_COOKIE = 'bill_manager_session';
const SESSION_MAX_AGE_SECONDS = 86400;

function getApiTarget(): string {
  const target = process.env.API_PROXY_TARGET;
  if (!target) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('API_PROXY_TARGET deve ser configurada em produção.');
    }
    return 'http://localhost:3000';
  }
  return target.replace(/\/$/, '');
}

export function rejectCrossOrigin(request: NextRequest): NextResponse | null {
  const origin = request.headers.get('origin');
  if (!origin) {
    return NextResponse.json(
      { message: 'Origem não permitida.' },
      { status: 403 },
    );
  }
  try {
    if (new URL(origin).origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { message: 'Origem não permitida.' },
        { status: 403 },
      );
    }
  } catch {
    return NextResponse.json(
      { message: 'Origem não permitida.' },
      { status: 403 },
    );
  }
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return NextResponse.json(
      { message: 'Origem não permitida.' },
      { status: 403 },
    );
  }
  return null;
}

export async function forwardToApi(
  path: string,
  request: NextRequest,
  token?: string,
): Promise<Response> {
  const url = new URL(`${getApiTarget()}/${path}`);
  url.search = request.nextUrl.search;
  const headers = new Headers();
  const contentType = request.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  if (token) headers.set('authorization', `Bearer ${token}`);

  const method = request.method.toUpperCase();
  const body =
    method === 'GET' || method === 'HEAD' ? undefined : await request.text();
  return fetch(url, {
    method,
    headers,
    body,
    cache: 'no-store',
  });
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function backendResponse(upstream: Response): Response {
  const headers = new Headers();
  const contentType = upstream.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}
