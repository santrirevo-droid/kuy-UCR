import raw from "@/content/warlok/data.json";

/*
  "Jadi Warlok": dossier bahasa gaul, kebiasaan, dan rujukan budaya supaya
  cepat nyambung dengan warga lokal, di Indonesia dan di Amerika (Riverside).
  Isinya dipindahkan dari situs bocah-ucr; datanya ada di
  content/warlok/data.json dengan struktur guide → part → cluster → section.
*/

export type WarlokSubgroup = { label: string | null; headers: string[]; rows: string[][] };
export type WarlokProse = { title: string; paragraphs: string[] };
export type WarlokSection = {
  code: string;
  title: string;
  intro: string[];
  subgroups: WarlokSubgroup[];
  prose: WarlokProse[];
};
export type WarlokCluster = { title: string; sections: WarlokSection[] };
export type WarlokPart = { code: string; title: string; clusters: WarlokCluster[] };
export type WarlokGuide = {
  id: string;
  flag: string;
  name: string;
  subtitle: string;
  accent: string;
  parts: WarlokPart[];
};

export const WARLOK_SNAPSHOT = "Agustus 2026";

const data = raw as { guides: WarlokGuide[] };

// Slug URL per panduan. Amerika didahulukan karena paling relevan untuk
// peserta yang akan tinggal di Riverside.
export const warlokGuides = [
  { slug: "amerika", id: "us", blurb: "Bahasa, kebiasaan, dan rujukan budaya Amerika, plus warlok Riverside & Inland Empire." },
  { slug: "indonesia", id: "id", blurb: "Bahan cerita tentang Indonesia dan Jakarta untuk teman, dosen, dan tetangga di sana." },
] as const;

export function getWarlokGuide(slug: string): WarlokGuide | null {
  const meta = warlokGuides.find((g) => g.slug === slug);
  if (!meta) return null;
  return data.guides.find((g) => g.id === meta.id) ?? null;
}

export function guideStats(g: WarlokGuide) {
  let sections = 0;
  let entries = 0;
  for (const p of g.parts)
    for (const c of p.clusters)
      for (const s of c.sections) {
        sections += 1;
        entries += s.subgroups.reduce((a, sg) => a + sg.rows.length, 0) + s.prose.length;
      }
  return { sections, entries };
}

export function sectionAnchor(code: string) {
  return `bagian-${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}
