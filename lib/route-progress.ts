import { stages } from "@/lib/stages";
import { getStageMarkdown } from "@/lib/content";
import { getStageProgress, countChecklistItems } from "@/lib/progress";

export type StageStatus = "selesai" | "berjalan" | "belum" | "info";

export type StageRouteInfo = {
  slug: string;
  total: number;
  done: number;
  status: StageStatus;
};

export type RouteProgress = {
  stages: StageRouteInfo[];
  /** Indeks tahap tempat penanda "Anda di sini" berdiri; -1 kalau rute sudah tuntas. */
  currentIndex: number;
  totalItems: number;
  doneItems: number;
};

/**
 * Hitung posisi peserta di rute perjalanan dari centangan checklist-nya.
 *
 * Tahap tanpa checklist (mis. Itinerary, Budget) bersifat bacaan: tidak punya
 * status sendiri, dan dianggap sudah dilewati kalau penanda posisi sudah ada
 * di depannya. Penanda posisi berdiri di tahap ber-checklist pertama yang
 * belum tuntas.
 */
export async function getRouteProgress(username: string): Promise<RouteProgress> {
  const rows = await Promise.all(
    stages.map(async (s) => {
      const [markdown, done] = await Promise.all([
        getStageMarkdown(s.slug).catch(() => ""),
        getStageProgress(username, s.slug).catch(() => [] as number[]),
      ]);
      const total = countChecklistItems(markdown);
      const doneCount = Math.min(done.length, total);
      let status: StageStatus = "info";
      if (total > 0) status = doneCount >= total ? "selesai" : doneCount > 0 ? "berjalan" : "belum";
      return { slug: s.slug, total, done: doneCount, status };
    }),
  );

  const currentIndex = rows.findIndex((r) => r.total > 0 && r.status !== "selesai");

  return {
    stages: rows,
    currentIndex,
    totalItems: rows.reduce((a, r) => a + r.total, 0),
    doneItems: rows.reduce((a, r) => a + r.done, 0),
  };
}
