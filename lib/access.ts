const list = (v: string | undefined) =>
  (v || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

/** 로그인해도 되는 계정인가: 허용 도메인이거나 예외·관리자 목록에 있는 이메일 */
export function isAllowed(email: string | null | undefined): boolean {
  if (!email) return false;
  const e = email.toLowerCase();
  const domain = (process.env.ALLOWED_DOMAIN || '').trim().toLowerCase();
  if (domain && e.endsWith('@' + domain)) return true;
  return list(process.env.ALLOWED_EMAILS).includes(e) || isAdmin(e);
}

/** 근무표를 고칠 수 있는 계정인가 */
export function isAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return list(process.env.ADMIN_EMAILS).includes(email.toLowerCase());
}
