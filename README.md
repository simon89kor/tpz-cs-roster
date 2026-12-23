# TPZ CS센터 근무표

회사 Google 계정으로 로그인해서 보는 3인 교대 근무표입니다. 직원은 자기 근무가 먼저 보이고, 관리자만 근무표를 고칩니다.

## 구조

| 경로 | 역할 |
|---|---|
| `public/roster.html` | 근무표 화면과 규칙·자동 배정 로직 (한 파일) |
| `app/api/roster` | 근무표 읽기(로그인한 사람) · 쓰기(관리자) |
| `auth.ts`, `proxy.ts` | Google 로그인, 로그인 전 접근 차단 |
| `lib/access.ts` | 허용 도메인 · 관리자 판정 |
| `lib/store.ts` | 저장소(Upstash Redis). 처음에는 `data/seed.json`에서 시작 |

## 배포 (Vercel)

1. Vercel에서 이 저장소를 Import 합니다.
2. Storage 탭에서 Upstash Redis를 만들어 프로젝트에 연결합니다. `KV_REST_API_URL`, `KV_REST_API_TOKEN`이 자동으로 들어옵니다.
3. Google Cloud Console에서 OAuth 클라이언트 ID(웹 애플리케이션)를 만들고, 승인된 리디렉션 URI에 `https://<배포 도메인>/api/auth/callback/google`을 넣습니다. 동의 화면의 사용자 유형을 "내부"로 두면 회사 계정만 로그인됩니다.
4. Vercel 환경 변수를 넣고 다시 배포합니다.

| 변수 | 값 |
|---|---|
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | 3번에서 받은 값 |
| `AUTH_SECRET` | `openssl rand -base64 33` 결과 |
| `ALLOWED_DOMAIN` | `tpzstudio.com` |
| `ADMIN_EMAILS` | 근무표를 고칠 사람 이메일(쉼표로 구분) |
| `ALLOWED_EMAILS` | 도메인 밖 예외 계정(없으면 비움) |

## 쓰는 법

- 관리자: 주마다 "근무표 고르기"로 근무표를 넣습니다. 고르지 않은 주는 관리자와 직원 화면 모두 빈칸(근무표 준비 중)으로 보입니다.
- 관리자(선택): "자동 배정"에서 시작 주와 주기를 고르면 이후 주가 계속 채워집니다. 주 머리줄이나 날짜를 눌러 고친 내용이 자동 배정보다 우선합니다.
- 관리자: "근무자와 기준 > 계정 연결"에 근무자별 Google 이메일을 넣으면, 그 사람이 로그인했을 때 자기 근무가 맨 앞에 보입니다.
- 직원: 로그인하면 오늘·내일 근무, 내 2주 일정, 배정 현황, 월 근무표를 봅니다.

## 로컬 실행

```bash
npm install
DEV_FAKE_USER=you@tpzstudio.com ADMIN_EMAILS=you@tpzstudio.com npm run dev
```

`DEV_FAKE_USER`는 개발 모드에서만 동작하는 가짜 로그인입니다. 저장소 변수가 없으면 `.data/roster.json`에 저장합니다.
