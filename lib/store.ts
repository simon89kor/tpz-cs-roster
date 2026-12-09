import { promises as fs } from 'fs';
import path from 'path';
import seed from '@/data/seed.json';

/* 근무표는 문서 하나다. Upstash Redis(REST)에 JSON 문자열로 둔다.
   저장소 환경 변수가 없으면(로컬 개발) .data/roster.json 파일을 쓴다. */
const KEY = 'tpz-cs-roster:main';
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const file = path.join(process.cwd(), '.data', 'roster.json');

async function redis(command: unknown[]): Promise<unknown> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`store ${res.status}`);
  return ((await res.json()) as { result: unknown }).result;
}

export function storeReady(): boolean {
  return !!(url && token) || process.env.NODE_ENV !== 'production';
}

export async function readRoster(): Promise<Record<string, unknown>> {
  let raw: string | null = null;
  if (url && token) raw = (await redis(['GET', KEY])) as string | null;
  else raw = await fs.readFile(file, 'utf8').catch(() => null);
  if (raw) {
    try {
      const doc = JSON.parse(raw);
      if (doc && typeof doc === 'object') return doc;
    } catch {
      /* 깨진 값이면 처음 근무표로 */
    }
  }
  return seed as Record<string, unknown>;   // 아직 저장한 적이 없으면 옮겨 온 근무표에서 시작한다
}

export async function writeRoster(doc: Record<string, unknown>): Promise<void> {
  const raw = JSON.stringify(doc);
  if (url && token) await redis(['SET', KEY, raw]);
  else {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, raw, 'utf8');
  }
}
