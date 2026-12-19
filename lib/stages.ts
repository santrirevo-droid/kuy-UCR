import type { IconName } from "@/components/Icon";

export type Stage = {
  slug: string;
  title: string;
  /** Judul ringkas untuk nav & header tabel yang sempit. */
  shortTitle: string;
  subtitle: string;
  /** Kapan tahap ini berlangsung, ditampilkan di peta rute. */
  when: string;
  icon: IconName;
};

// Urutan "tahapan" perjalanan — dari persiapan sampai pulang.
// Menambah/menghapus tahap perlu redeploy (ini bagian dari kode app, bukan konten).
export const stages: Stage[] = [
  {
    slug: "ringkasan",
    title: "Ringkasan Program",
    shortTitle: "Ringkasan",
    subtitle: "Gambaran umum program & progress tracker",
    when: "Sepanjang program",
    icon: "compass",
  },
  {
    slug: "struktur-kepengurusan",
    title: "Struktur Kepengurusan & Job Description",
    shortTitle: "Kepengurusan",
    subtitle: "Bagan organisasi, personalia, dan tugas pokok tiap bidang",
    when: "Sepanjang program",
    icon: "users",
  },
  {
    slug: "checklist-dokumen",
    title: "Checklist Dokumen",
    shortTitle: "Dokumen",
    subtitle: "Semua dokumen yang wajib dibawa & disiapkan",
    when: "Ags – Sep 2026",
    icon: "clipboard-check",
  },
  {
    slug: "pra-keberangkatan",
    title: "Persiapan Sebelum Berangkat",
    shortTitle: "Pra-keberangkatan",
    subtitle: "Visa, tiket, asuransi, vaksin, packing list",
    when: "Ags – Sep 2026",
    icon: "suitcase",
  },
  {
    slug: "hari-keberangkatan",
    title: "Hari Keberangkatan & Perjalanan",
    shortTitle: "Keberangkatan",
    subtitle: "Jakarta → transit → tiba di California",
    when: "26 – 27 Sep 2026",
    icon: "plane",
  },
  {
    slug: "akomodasi-riverside",
    title: "Akomodasi & Kehidupan di Riverside",
    shortTitle: "Akomodasi",
    subtitle: "Tempat tinggal, transportasi, makanan halal",
    when: "28 Sep – 25 Des 2026",
    icon: "building",
  },
  {
    slug: "itinerary-mingguan",
    title: "Itinerary Mingguan",
    shortTitle: "Itinerary",
    subtitle: "13 minggu — akademik + eksplorasi akhir pekan",
    when: "13 minggu, 28 Sep – 25 Des",
    icon: "calendar",
  },
  {
    slug: "budget-keuangan",
    title: "Budget & Keuangan",
    shortTitle: "Budget",
    subtitle: "Estimasi biaya hidup, wisata, dan dana LPDP",
    when: "Sep – Des 2026",
    icon: "wallet",
  },
  {
    slug: "kepulangan",
    title: "Kepulangan & Pelaporan",
    shortTitle: "Kepulangan",
    subtitle: "Checkout, packing, laporan akhir LPDP",
    when: "20 – 25 Des 2026",
    icon: "flag",
  },
  {
    slug: "kontak-darurat",
    title: "Kontak Darurat",
    shortTitle: "Kontak Darurat",
    subtitle: "KJRI, kampus, asuransi, keluarga",
    when: "Siaga sepanjang program",
    icon: "lifebuoy",
  },
];

export function getStage(slug: string): Stage | undefined {
  return stages.find((s) => s.slug === slug);
}

export function getStageIndex(slug: string): number {
  return stages.findIndex((s) => s.slug === slug);
}

/** Nomor tahap dua digit ("01", "02", …) — dipakai sebagai penanda visual. */
export function stageNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}
