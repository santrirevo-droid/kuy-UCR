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

// Urutan tahap panduan umum, dari persiapan sampai pulang. Isinya tidak
// terikat satu angkatan; catatan detail angkatan tertentu ada di arsip
// (lib/archive.ts). Menambah/menghapus tahap perlu redeploy.
export const stages: Stage[] = [
  {
    slug: "ringkasan",
    title: "Ringkasan Program",
    shortTitle: "Ringkasan",
    subtitle: "Gambaran program, alur besar, dan cara memakai panduan",
    when: "Mulai di sini",
    icon: "compass",
  },
  {
    slug: "checklist-dokumen",
    title: "Checklist Dokumen",
    shortTitle: "Dokumen",
    subtitle: "Semua berkas yang wajib dibawa & disiapkan",
    when: "±3 bulan sebelum berangkat",
    icon: "clipboard-check",
  },
  {
    slug: "pra-keberangkatan",
    title: "Persiapan Sebelum Berangkat",
    shortTitle: "Pra-keberangkatan",
    subtitle: "Visa, tiket, asuransi, kesehatan, bagasi, packing",
    when: "Selesai paling lambat H-14",
    icon: "suitcase",
  },
  {
    slug: "hari-keberangkatan",
    title: "Hari Keberangkatan & Perjalanan",
    shortTitle: "Keberangkatan",
    subtitle: "Jakarta → transit → tiba di California",
    when: "H-1 s.d. minggu pertama",
    icon: "plane",
  },
  {
    slug: "akomodasi-riverside",
    title: "Akomodasi & Kehidupan di Riverside",
    shortTitle: "Akomodasi",
    subtitle: "Tempat tinggal, transportasi, halal, ritme tiga bulan",
    when: "Selama program",
    icon: "building",
  },
  {
    slug: "budget-keuangan",
    title: "Budget & Keuangan",
    shortTitle: "Budget",
    subtitle: "Gambaran biaya hidup, jalan-jalan, dan dana LPDP",
    when: "Sebelum & selama program",
    icon: "wallet",
  },
  {
    slug: "kepulangan",
    title: "Kepulangan & Pelaporan",
    shortTitle: "Kepulangan",
    subtitle: "Checkout, packing, laporan akhir LPDP",
    when: "2 minggu terakhir & setelah pulang",
    icon: "flag",
  },
  {
    slug: "kontak-darurat",
    title: "Kontak Darurat",
    shortTitle: "Kontak Darurat",
    subtitle: "Darurat AS, KJRI, kampus, asuransi, keluarga",
    when: "Simpan sejak awal",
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
