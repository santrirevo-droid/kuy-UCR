import { stages } from "@/lib/stages";
import { archiveStages, archivePages, ARCHIVE_BASE, ARCHIVE_ID } from "@/lib/archive";
import { getStageMarkdown, getArchiveMarkdown, getPageMarkdown } from "@/lib/content";
import { getWarlokGuide, warlokGuides, sectionAnchor } from "@/lib/warlok";
import { headingSlug } from "@/lib/slug";

/*
  Indeks pencarian seluruh situs. Dibangun di server dari:
  - tahap panduan (content/*.md), dipotong per judul bagian
  - catatan arsip angkatan 2026
  - entri Jadi Warlok
  - halaman tetap (Dana LPDP, Housing, Tagihan, Album, dst.)
  Disimpan di memori beberapa menit supaya tidak mengambil ulang markdown
  dari GitHub di tiap ketikan.
*/

export type SearchKind = "panduan" | "warlok" | "arsip" | "halaman";

export type SearchDoc = {
  kind: SearchKind;
  title: string; // judul hasil (mis. nama bagian)
  context: string; // asal hasil (mis. nama tahap)
  href: string;
  text: string; // teks polos untuk dicari & cuplikan
};

export type SearchHit = Omit<SearchDoc, "text"> & { snippet: string };

const TTL_MS = 5 * 60 * 1000;
let cache: { at: number; docs: SearchDoc[] } | null = null;
let building: Promise<SearchDoc[]> | null = null;

/* Ubah markdown jadi teks polos yang enak dibaca di cuplikan. */
function plain(md: string): string {
  return md
    .replace(/```timeline\n([\s\S]*?)```/g, (_, body: string) =>
      body
        .split("\n")
        .map((l) => l.replace(/^#+\s*/, "").split("|").map((x) => x.trim()).filter(Boolean).join(": "))
        .join(". "),
    )
    .replace(/```[\s\S]*?```/g, " ")
    // Baris tabel: sel dipisah titik tengah, baris pemisah (---) dibuang.
    .replace(/^\s*\|(.*)\|\s*$/gm, (_, row: string) => {
      const cells = row.split("|").map((c) => c.trim()).filter(Boolean);
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) return "";
      return cells.join(" · ") + ".";
    })
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s*[-*]\s+\[[ xX]\]\s*/gm, "")
    .replace(/^\s*(\d+\.|[-*>])\s+/gm, "")
    .replace(/\|?\s*:?-{3,}:?\s*/g, " ")
    .replace(/[|*_`#>]/g, " ")
    .replace(/[⚠️💡🕐🎉⬜]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* Potong markdown per judul ## / ###; tiap potongan jadi satu dokumen. */
function chunkMarkdown(md: string, base: Omit<SearchDoc, "title" | "text" | "href"> & { href: string; pageTitle: string }): SearchDoc[] {
  const out: SearchDoc[] = [];
  let heading = "";
  let buf: string[] = [];
  const flush = () => {
    const text = plain(buf.join("\n"));
    if (text) {
      out.push({
        kind: base.kind,
        context: base.context,
        title: heading || base.pageTitle,
        href: heading ? `${base.href}#${headingSlug(heading)}` : base.href,
        text,
      });
    }
    buf = [];
  };
  let fence: string | null = null; // bahasa blok kode yang sedang dibuka
  let outerHeading = "";
  for (const line of md.split("\n")) {
    const t = line.trim();
    if (t.startsWith("```")) {
      if (fence === null) {
        fence = t.slice(3).trim();
        if (fence === "tutorial") {
          outerHeading = heading;
          continue;
        }
      } else {
        const closing = fence;
        fence = null;
        if (closing === "tutorial") {
          // Setelah daftar tutorial, teks kembali milik judul bagian di luarnya.
          flush();
          heading = outerHeading;
          continue;
        }
      }
    }
    // Tiap dropdown tutorial jadi satu hasil pencarian tersendiri.
    if (fence === "tutorial") {
      const tm = /^##\s+(.+)$/.exec(line);
      if (tm) {
        flush();
        heading = tm[1].split("|")[0].replace(/[*_`]/g, "").trim();
        continue;
      }
      buf.push(line);
      continue;
    }
    const m = fence === null && /^(#{2,3})\s+(.+)$/.exec(line);
    if (m) {
      flush();
      heading = m[2].replace(/[*_`]/g, "").trim();
      continue;
    }
    buf.push(line);
  }
  flush();
  return out;
}

function staticPages(): SearchDoc[] {
  return [
    {
      kind: "halaman",
      title: "Rekening untuk Dana LPDP",
      context: "Halaman",
      href: "/dana-lpdp",
      text: "Dana LPDP living allowance rekening Mandiri Multicurrency valas USD Livin kartu debit Visa pencairan fund request e-Beasiswa SWIFT Rupiah kurs biaya admin tarik tunai ATM kalkulator bank Amerika tanpa SSN Chase Wells Fargo Bank of America Zelle bonus tarik tunai ATM Chase University Ave Canyon Crest Transfer Valas Livin ACH routing number Tello nomor HP Wise Flip Remitly Panda transfer",
    },
    {
      kind: "halaman",
      title: "Jadi Warlok",
      context: "Halaman",
      href: "/warlok",
      text: "Jadi warlok warga lokal bahasa gaul slang kebiasaan budaya Amerika Riverside Indonesia Jakarta",
    },
    {
      kind: "arsip",
      title: "Arsip Angkatan 2026",
      context: "Halaman",
      href: ARCHIVE_BASE,
      text: "Arsip angkatan 2026 catatan kerja rombongan jadwal kepengurusan housing tagihan album",
    },
    ...archivePages.map((p) => ({
      kind: "arsip" as const,
      title: p.title,
      context: "Arsip 2026",
      href: p.href,
      text: `${p.title} ${p.subtitle}`,
    })),
  ];
}

function warlokDocs(): SearchDoc[] {
  const out: SearchDoc[] = [];
  for (const meta of warlokGuides) {
    const g = getWarlokGuide(meta.slug);
    if (!g) continue;
    for (const p of g.parts)
      for (const c of p.clusters)
        for (const s of c.sections) {
          const href = `/warlok/${meta.slug}#${sectionAnchor(s.code)}`;
          const context = `Jadi Warlok · ${g.name}`;
          // Satu dokumen per baris tabel supaya hasilnya spesifik.
          for (const sg of s.subgroups)
            for (const row of sg.rows)
              out.push({ kind: "warlok", title: plain(row[0]), context: `${context} · ${s.title}`, href, text: plain(row.join(" — ")) });
          for (const pr of s.prose)
            out.push({ kind: "warlok", title: pr.title, context: `${context} · ${s.title}`, href, text: plain(pr.paragraphs.join(" ")) });
          if (s.intro.length) out.push({ kind: "warlok", title: s.title, context, href, text: plain(`${s.title} ${s.intro.join(" ")}`) });
        }
  }
  return out;
}

async function buildIndex(): Promise<SearchDoc[]> {
  const [guide, archive] = await Promise.all([
    Promise.all(
      stages.map(async (s) => {
        const md = await getStageMarkdown(s.slug).catch(() => "");
        const href = `/tahap/${s.slug}`;
        return [
          { kind: "panduan" as const, title: s.title, context: "Panduan", href, text: `${s.title} ${s.subtitle}` },
          ...chunkMarkdown(md, { kind: "panduan", context: s.title, href, pageTitle: s.title }),
        ];
      }),
    ),
    Promise.all(
      archiveStages.map(async (s) => {
        const md = await getArchiveMarkdown(ARCHIVE_ID, s.slug).catch(() => "");
        const href = `${ARCHIVE_BASE}/catatan/${s.slug}`;
        return chunkMarkdown(md, { kind: "arsip", context: `Arsip 2026 · ${s.title}`, href, pageTitle: s.title });
      }),
    ),
  ]);
  const bonusMd = await getPageMarkdown("bonus-bank").catch(() => "");
  const bonus: SearchDoc[] = [
    {
      kind: "halaman",
      title: "Bonus Bank AS",
      context: "Halaman",
      href: "/dana-lpdp/bonus-bank",
      text: "Bonus bank AS promo buka rekening Chase Wells Fargo Citi U.S. Bank Bank of America OnePay KashKick direct deposit memutar dana W-8BEN pajak SSN",
    },
    {
      kind: "halaman",
      title: "Langkah Pertama Keuangan di AS",
      context: "Halaman",
      href: "/dana-lpdp/langkah-awal",
      text: "Langkah pertama baru tiba nomor HP Amerika Tello referral eSIM buka rekening Chase Wells Fargo Bank of America BofA video panduan",
    },
    ...chunkMarkdown(bonusMd, { kind: "halaman", context: "Bonus Bank AS", href: "/dana-lpdp/bonus-bank", pageTitle: "Bonus Bank AS" }),
  ];
  return [...guide.flat(), ...staticPages(), ...bonus, ...warlokDocs(), ...archive.flat()];
}

async function getIndex(): Promise<SearchDoc[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.docs;
  if (!building) {
    building = buildIndex()
      .then((docs) => {
        cache = { at: Date.now(), docs };
        return docs;
      })
      .finally(() => {
        building = null;
      });
  }
  return building;
}

function norm(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

function snippetFor(text: string, terms: string[], size = 170): string {
  const t = norm(text);
  let pos = -1;
  for (const term of terms) {
    const i = t.indexOf(term);
    if (i !== -1 && (pos === -1 || i < pos)) pos = i;
  }
  if (pos === -1) return text.slice(0, size) + (text.length > size ? "…" : "");
  let start = Math.max(0, pos - 60);
  // Mulai cuplikan di awal kata, bukan di tengahnya.
  if (start > 0) {
    const sp = text.indexOf(" ", start);
    if (sp !== -1 && sp < pos) start = sp + 1;
  }
  const end = Math.min(text.length, start + size);
  return (start > 0 ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}

const KIND_WEIGHT: Record<SearchKind, number> = { panduan: 3, halaman: 3, warlok: 1, arsip: 0 };

/** Cari di seluruh situs. Semua kata harus muncul (judul atau isi). */
export async function searchSite(query: string, limit = 40): Promise<SearchHit[]> {
  const terms = norm(query).split(/\s+/).filter((t) => t.length >= 2).slice(0, 6);
  if (terms.length === 0) return [];
  const docs = await getIndex();

  const scored: { doc: SearchDoc; score: number }[] = [];
  for (const doc of docs) {
    const title = norm(doc.title);
    const body = norm(doc.text);
    let score = 0;
    let ok = true;
    for (const term of terms) {
      const inTitle = title.includes(term);
      const inBody = body.includes(term);
      if (!inTitle && !inBody) {
        ok = false;
        break;
      }
      if (inTitle) score += title.startsWith(term) ? 12 : 8;
      if (inBody) score += Math.min(body.split(term).length - 1, 5);
    }
    if (ok) scored.push({ doc, score: score + KIND_WEIGHT[doc.kind] });
  }

  scored.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const hits: SearchHit[] = [];
  for (const { doc } of scored) {
    const key = `${doc.href}|${doc.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    hits.push({ kind: doc.kind, title: doc.title, context: doc.context, href: doc.href, snippet: snippetFor(doc.text, terms) });
    if (hits.length >= limit) break;
  }
  return hits;
}
