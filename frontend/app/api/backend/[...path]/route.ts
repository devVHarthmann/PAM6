import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import {
  backendResponse,
  forwardToApi,
  rejectCrossOrigin,
  SESSION_COOKIE,
} from '@/api/server';

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

async function proxy(request: NextRequest, context: RouteContext) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const rejected = rejectCrossOrigin(request);
    if (rejected) return rejected;
  }

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      { message: 'Autenticação necessária.' },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  const upstream = await forwardToApi(
    path.map((segment) => encodeURIComponent(segment)).join('/'),
    request,
    token,
  );
  const response = backendResponse(upstream);
  if (upstream.status === 401) {
    response.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
    );
  }
  return response;
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
