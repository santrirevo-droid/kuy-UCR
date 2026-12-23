import { houses } from "@/lib/housing";
import { getRedis } from "@/lib/kv";

/*
  Daftar barang bawaan pulang rombongan angkatan 2026.
  Nama peserta diambil dari data housing (lib/housing.ts). Siapa pun bisa
  mengisi untuk nama mana pun (tanpa login), jadi validasi di sini menjaga
  ukuran data tetap wajar.
*/

export type LuggagePlace = "bagasi" | "kabin" | "titip";

export const PLACES: { id: LuggagePlace; label: string }[] = [
  { id: "kabin", label: "Kabin" },
  { id: "bagasi", label: "Koper bagasi" },
  { id: "titip", label: "Dititipkan / dikirim" },
];

/** Asal barang: dibawa dari Indonesia atau dibeli di AS. */
export type Origin = "id" | "us";

export type LuggageItem = {
  name: string;
  qty: number;
  place: LuggagePlace;
  /** Perkiraan berat total item ini (kg), opsional. */
  weightKg?: number;
  /** Akan didaftarkan IMEI-nya (ponsel/tablet dari luar negeri). */
  imei?: boolean;
  origin?: Origin;
};

export type LuggageEntry = {
  items: LuggageItem[];
  note: string;
  updatedAt: string;
};

export type Person = { id: string; name: string; nickname: string; house: string };

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Peserta S2 (11 orang), sesuai folder proposal tesis S2 di Google Drive panitia. */
const S2_NAMES = new Set([
  "Ahmad Sayyid Al Adam",
  "Al Fahrizal",
  "Azhar Ahmad Falahan",
  "Dannu Akbar",
  "Moh. Fadllurrahman",
  "Muhammad Syamsur Rijal",
  "Saepul",
  "Umiatu Rohmah",
  "Zaeni Anwar",
  "Ibnatul Mardiah",
  "Putri Salsabila Azkya",
]);

export const people: Person[] = houses
  .flatMap((h) => h.residents.map((r) => ({ id: slug(r.name), name: r.name, nickname: r.nickname, house: h.name })))
  .filter((p) => S2_NAMES.has(p.name))
  .sort((a, b) => a.name.localeCompare(b.name, "id"));

export function isValidPerson(id: string) {
  return people.some((p) => p.id === id);
}

const KEY = "barang-bawaan:2026";
export const MAX_ITEMS = 60;

/** Bersihkan & validasi isian dari browser. Mengembalikan null bila tidak valid. */
export function sanitizeEntry(raw: unknown): Omit<LuggageEntry, "updatedAt"> | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { items?: unknown; note?: unknown };
  if (!Array.isArray(r.items) || r.items.length > MAX_ITEMS) return null;
  const items: LuggageItem[] = [];
  for (const it of r.items) {
    if (!it || typeof it !== "object") return null;
    const x = it as Record<string, unknown>;
    const name = typeof x.name === "string" ? x.name.trim().slice(0, 80) : "";
    if (!name) continue; // baris kosong diabaikan
    const qty = Math.round(Number(x.qty));
    const place = PLACES.some((p) => p.id === x.place) ? (x.place as LuggagePlace) : "bagasi";
    const w = x.weightKg === "" || x.weightKg == null ? undefined : Number(x.weightKg);
    items.push({
      name,
      qty: Number.isFinite(qty) ? Math.min(Math.max(qty, 1), 999) : 1,
      place,
      ...(x.origin === "id" || x.origin === "us" ? { origin: x.origin as Origin } : {}),
      ...(x.imei === true ? { imei: true } : {}),
      ...(w !== undefined && Number.isFinite(w) && w > 0 ? { weightKg: Math.min(Math.round(w * 10) / 10, 200) } : {}),
    });
  }
  const note = typeof r.note === "string" ? r.note.trim().slice(0, 500) : "";
  return { items, note };
}

export async function getAllLuggage(): Promise<Record<string, LuggageEntry>> {
  const raw = (await getRedis().hgetall(KEY)) as Record<string, unknown> | null;
  const out: Record<string, LuggageEntry> = {};
  for (const [id, v] of Object.entries(raw ?? {})) {
    if (!isValidPerson(id)) continue;
    try {
      out[id] = (typeof v === "string" ? JSON.parse(v) : v) as LuggageEntry;
    } catch {
      /* lewati data rusak */
    }
  }
  return out;
}

export async function saveLuggage(id: string, entry: Omit<LuggageEntry, "updatedAt">): Promise<LuggageEntry> {
  const full: LuggageEntry = { ...entry, updatedAt: new Date().toISOString() };
  await getRedis().hset(KEY, { [id]: JSON.stringify(full) });
  return full;
}
