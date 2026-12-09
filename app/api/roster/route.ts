import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { isAdmin, isAllowed } from '@/lib/access';
import { readRoster, storeReady, writeRoster } from '@/lib/store';

export const dynamic = 'force-dynamic';

async function viewer() {
  // 로컬 개발에서만: Google 없이 화면을 확인할 때 쓰는 가짜 로그인
  const fake = process.env.NODE_ENV !== 'production' ? process.env.DEV_FAKE_USER : '';
  if (fake) return { email: fake.toLowerCase(), name: fake.split('@')[0] };
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email || !isAllowed(email)) return null;
  return { email, name: session?.user?.name || email.split('@')[0] };
}

const noStore = { 'Cache-Control': 'no-store' };

export async function GET() {
  const me = await viewer();
  if (!me) return NextResponse.json({ error: 'signed_out' }, { status: 401, headers: noStore });
  if (!storeReady()) return NextResponse.json({ error: 'no_store' }, { status: 503, headers: noStore });
  const data = await readRoster();
  return NextResponse.json({ data, me: { ...me, isAdmin: isAdmin(me.email) } }, { headers: noStore });
}

export async function PUT(req: Request) {
  const me = await viewer();
  if (!me) return NextResponse.json({ error: 'signed_out' }, { status: 401, headers: noStore });
  if (!isAdmin(me.email)) return NextResponse.json({ error: 'not_admin' }, { status: 403, headers: noStore });
  if (!storeReady()) return NextResponse.json({ error: 'no_store' }, { status: 503, headers: noStore });
  const text = await req.text();
  if (text.length > 300_000) return NextResponse.json({ error: 'too_large' }, { status: 413, headers: noStore });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400, headers: noStore });
  }
  const data = (body as { data?: unknown })?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data) || (data as { v?: unknown }).v !== 2) {
    return NextResponse.json({ error: 'bad_roster' }, { status: 400, headers: noStore });
  }
  await writeRoster(data as Record<string, unknown>);
  return NextResponse.json({ ok: true }, { headers: noStore });
}
