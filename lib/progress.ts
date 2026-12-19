import { getRedis } from "@/lib/kv";

// Panduan umum memakai namespace "panduan" — isi checklist-nya ditulis ulang,
// jadi indeks centangan lama tidak lagi cocok. Centangan angkatan 2026 tetap
// tersimpan di kunci lama dan ditampilkan (baca-saja) di halaman arsip.
function key(username: string, stageSlug: string) {
  return `progress:panduan:${username}:${stageSlug}`;
}

function archiveKey(username: string, stageSlug: string) {
  return `progress:${username}:${stageSlug}`;
}

export function progressKeys(username: string, stageSlug: string): string[] {
  return [key(username, stageSlug), archiveKey(username, stageSlug)];
}

export async function getArchiveProgress(username: string, stageSlug: string): Promise<number[]> {
  try {
    const members = (await getRedis().smembers(archiveKey(username, stageSlug))) as string[] | null;
    return (members ?? []).map(Number).filter((n) => Number.isInteger(n));
  } catch {
    return [];
  }
}

export async function getStageProgress(username: string, stageSlug: string): Promise<number[]> {
  try {
    const members = (await getRedis().smembers(key(username, stageSlug))) as string[] | null;
    return (members ?? []).map(Number).filter((n) => Number.isInteger(n));
  } catch {
    return [];
  }
}

export async function setItemDone(username: string, stageSlug: string, index: number, done: boolean): Promise<void> {
  const redis = getRedis();
  const k = key(username, stageSlug);
  if (done) {
    await redis.sadd(k, String(index));
  } else {
    await redis.srem(k, String(index));
  }
}

// Jumlah item checklist ('- [ ]' / '- [x]') di sebuah markdown.
export function countChecklistItems(markdown: string): number {
  const matches = markdown.match(/^\s*[-*]\s+\[[ xX]\]/gm);
  return matches ? matches.length : 0;
}
