import { NextResponse, type NextRequest } from 'next/server';
import {
  forwardToApi,
  rejectCrossOrigin,
  SESSION_COOKIE,
  sessionCookieOptions,
} from '@/api/server';

export async function POST(request: NextRequest) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  const upstream = await forwardToApi('auth/registrar', request);
  const payload = (await upstream.json()) as {
    accessToken?: string;
    usuario?: unknown;
  };
  if (!upstream.ok) {
    return NextResponse.json(payload, { status: upstream.status });
  }
  if (!payload.accessToken || !payload.usuario) {
    return NextResponse.json(
      { message: 'Resposta de autenticação inválida.' },
      { status: 502 },
    );
  }

  const response = NextResponse.json(payload.usuario);
  response.cookies.set(
    SESSION_COOKIE,
    payload.accessToken,
    sessionCookieOptions(),
  );
  return response;
}
