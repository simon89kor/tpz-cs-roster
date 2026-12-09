import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import { isAllowed } from '@/lib/access';

const domain = (process.env.ALLOWED_DOMAIN || '').trim();

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 30 },
  providers: [
    Google({
      // hd는 Google 계정 선택 화면을 회사 도메인으로 좁히는 힌트일 뿐이고, 실제 차단은 아래 signIn에서 한다
      authorization: { params: { prompt: 'select_account', ...(domain ? { hd: domain } : {}) } },
    }),
  ],
  callbacks: {
    signIn({ profile }) {
      return profile?.email_verified === true && isAllowed(profile.email);
    },
  },
});
