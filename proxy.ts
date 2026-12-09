import { NextResponse } from 'next/server';
import { auth } from '@/auth';

/* 로그인하지 않은 사람은 근무표 화면도 받지 못한다. API는 각자 401로 답한다 */
export default auth((req) => {
  if (req.auth) return NextResponse.next();
  if (process.env.NODE_ENV !== 'production' && process.env.DEV_FAKE_USER) return NextResponse.next();
  const url = new URL('/api/auth/signin', req.nextUrl.origin);
  url.searchParams.set('callbackUrl', '/');
  return NextResponse.redirect(url);
});

export const config = { matcher: ['/', '/roster.html'] };
