import type { IconName } from "@/components/Icon";

/*
  Arsip angkatan: catatan detail satu angkatan, dibekukan apa adanya.
  Isi markdown-nya ada di content/angkatan-2026/*.md dan tidak diedit lewat
  panel admin. Panduan utama (lib/stages.ts) adalah versi umum yang berlaku
  untuk angkatan mana pun.
*/

export type ArchiveStage = {
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  when: string;
  icon: IconName;
};

export const ARCHIVE_ID = "angkatan-2026";
export const ARCHIVE_BASE = `/${ARCHIVE_ID}`;

export const archiveInfo = {
  label: "Angkatan 2026",
  program: "Short Course PKUMI–LPDP × UC Riverside",
  period: "28 Sep – 25 Des 2026",
  participants: "25 peserta",
};

// Urutan tahap sebagaimana dipakai angkatan 2026 (sebelum panduan dipisah).
export const archiveStages: ArchiveStage[] = [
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
]

export function getArchiveStageIndex(slug: string): number {
  return archiveStages.findIndex((s) => s.slug === slug);
}

/** Halaman khusus angkatan yang ikut diarsipkan. */
export const archivePages: { href: string; title: string; subtitle: string; icon: IconName }[] = [
  {
    href: `${ARCHIVE_BASE}/housing`,
    title: "Laporan Housing",
    subtitle: "Alamat, titik peta, dan penghuni tiap rumah di Riverside",
    icon: "home",
  },
  {
    href: `${ARCHIVE_BASE}/tagihan`,
    title: "Tagihan Nomor HP & WiFi",
    subtitle: "Status pembayaran bulanan Oktober – Desember 2026",
    icon: "wallet",
  },
  {
    href: `${ARCHIVE_BASE}/barang-bawaan`,
    title: "Barang Bawaan Pulang",
    subtitle: "Form daftar barang yang dibawa tiap peserta saat pulang",
    icon: "suitcase",
  },
  {
    href: `${ARCHIVE_BASE}/album`,
    title: "Album Kegiatan",
    subtitle: "Foto & video kegiatan rombongan, urut kronologis",
    icon: "camera",
  },
];
