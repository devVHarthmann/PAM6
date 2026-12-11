import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossOrigin, SESSION_COOKIE } from '@/api/server';

export async function POST(request: NextRequest) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  const response = NextResponse.json({ status: 'ok' });
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
