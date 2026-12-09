import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { backendResponse, forwardToApi, SESSION_COOKIE } from '@/api/server';

export async function GET(request: NextRequest) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      { message: 'Sessão não encontrada.' },
      { status: 401 },
    );
  }

  const upstream = await forwardToApi('usuarios/me', request, token);
  const response = backendResponse(upstream);
  if (upstream.status === 401) {
    response.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
    );
  }
  return response;
}
