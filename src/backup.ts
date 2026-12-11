import { FOODS } from './data/foods';
import { isValidISO } from './engine/date';
import { emptyJournal, type Journal, type Profile } from './engine/planner';

const APP = 'be-an-ngon';
const FOOD_IDS = new Set(FOODS.map((f) => f.id));
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const strList = (x: unknown) => Array.isArray(x) && x.every((v) => typeof v === 'string');

const cleanJournal = (x: unknown): Journal => {
  const j = emptyJournal();
  if (!isObj(x)) return j;
  if (isObj(x.checks))
    for (const [d, c] of Object.entries(x.checks))
      if (isValidISO(d) && isObj(c) && typeof c.foodId === 'string' && typeof c.ok === 'boolean')
        j.checks[d] = c as unknown as Journal['checks'][string];
  if (isObj(x.reactions))
    for (const [id, r] of Object.entries(x.reactions))
      if (FOOD_IDS.has(id) && isObj(r) && isValidISO(r.date as string) && isValidISO(r.recordedOn as string) && strList(r.symptoms))
        j.reactions[id] = r as unknown as Journal['reactions'][string];
  if (isObj(x.meals))
    for (const [k, m] of Object.entries(x.meals))
      if (isValidISO(k.split('#')[0]) && isObj(m) && typeof m.intake === 'string' && strList(m.foods) && isValidISO(m.recordedOn as string))
        j.meals[k] = m as unknown as Journal['meals'][string];
  return j;
};

/** Kiểm tra và chuẩn hoá hồ sơ đọc từ máy, file hoặc mã chia sẻ. */
export const normalizeProfile = (x: unknown): Profile | null => {
  if (!isObj(x)) return null;
  const p = x as unknown as Profile;
  const ok =
    typeof p.name === 'string' &&
    isValidISO(p.birthDate) &&
    isValidISO(p.startDate) &&
    typeof p.breastfed === 'boolean' &&
    strList(p.excluded) &&
    strList(p.tried) &&
    typeof p.seed === 'number' &&
    isObj(p.swaps);
  if (!ok) return null;
  return {
    name: p.name,
    birthDate: p.birthDate,
    breastfed: p.breastfed,
    ...(p.breastfed && p.milk === 'mixed' ? { milk: 'mixed' as const } : {}),
    excluded: p.excluded,
    tried: p.tried,
    startDate: p.startDate,
    seed: p.seed,
    swaps: p.swaps,
    health: p.health === 'sick' || p.health === 'recovering' ? p.health : 'normal',
    journal: cleanJournal(p.journal),
  };
};

// ------------------------------------------------------------------ file sao lưu (đầy đủ)

export const toBackup = (p: Profile) =>
  JSON.stringify({ app: APP, version: 1, savedAt: new Date().toISOString(), profile: p }, null, 1);

export const parseBackup = (text: string): Profile | null => {
  try {
    const x = JSON.parse(text);
    return isObj(x) && x.app === APP ? normalizeProfile(x.profile) : null;
  } catch {
    return null;
  }
};

export const backupFileName = (p: Profile, date: string) =>
  `be-an-ngon-${(p.name || 'be').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${date}.json`;

// ------------------------------------------------------------------ mã chia sẻ (gọn, cho link và QR)

const toB64url = (bytes: Uint8Array) => {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

const pipe = async (bytes: Uint8Array, stream: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream)).arrayBuffer());

const canZip = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';

/**
 * Mã chia sẻ chỉ giữ những gì quyết định thực đơn: thông tin bé, lần đổi món, phản ứng,
 * kết quả theo dõi ngày tập và các bữa bé không ăn. Nhờ vậy máy nhận có thực đơn giống hệt.
 * Các bữa ghi "hết / một nửa / ít" chỉ có trong file sao lưu.
 */
export async function encodeShare(p: Profile): Promise<string> {
  const j = p.journal ?? emptyJournal();
  const meals = Object.fromEntries(Object.entries(j.meals).filter(([, m]) => m.intake === 'refused'));
  const slim: Profile = { ...p, journal: { checks: j.checks, reactions: j.reactions, meals } };
  const bytes = new TextEncoder().encode(JSON.stringify({ a: APP, p: slim }));
  if (canZip()) return 'z' + toB64url(await pipe(bytes, new CompressionStream('deflate-raw')));
  return 'j' + toB64url(bytes);
}

/** Đọc mã chia sẻ, hoặc cả đường link có `#nhan=...`. */
export async function decodeShare(input: string): Promise<Profile | null> {
  try {
    const m = input.match(/nhan=([A-Za-z0-9_-]+)/);
    const code = (m ? m[1] : input).trim();
    let bytes = fromB64url(code.slice(1));
    if (code[0] === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    else if (code[0] !== 'j') return null;
    const x = JSON.parse(new TextDecoder().decode(bytes));
    return isObj(x) && x.a === APP ? normalizeProfile(x.p) : null;
  } catch {
    return null;
  }
}

export const shareLink = (code: string) => `${location.origin}${location.pathname}#nhan=${code}`;

/** Hai hồ sơ là của cùng một bé (cùng ngày sinh và cùng bộ thực đơn). */
export const sameBaby = (a: Profile, b: Profile) => a.birthDate === b.birthDate && a.seed === b.seed;

/**
 * Nhận hồ sơ: nếu là cùng bé thì lấy thông tin mới và gộp nhật ký hai máy (bản nhận được ưu tiên khi trùng);
 * nếu khác bé thì thay hẳn.
 */
export function mergeProfiles(local: Profile | null, incoming: Profile): Profile {
  if (!local || !sameBaby(local, incoming)) return incoming;
  const a = local.journal ?? emptyJournal();
  const b = incoming.journal ?? emptyJournal();
  return {
    ...incoming,
    swaps: { ...local.swaps, ...incoming.swaps },
    journal: {
      checks: { ...a.checks, ...b.checks },
      reactions: { ...a.reactions, ...b.reactions },
      meals: { ...a.meals, ...b.meals },
    },
  };
}
