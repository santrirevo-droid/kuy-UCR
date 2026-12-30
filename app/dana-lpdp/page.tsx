import Link from "next/link";
import FeeCalculator, { FeeProvider, FeeSummary } from "@/components/FeeCalculator";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import UserBadge from "@/components/UserBadge";
import {
  DEFAULT_ASSUMPTIONS,
  MANDIRI_IDR_ATM_FEE,
  MONTHLY_USD as MONTHLY,
  MONTHS,
  MULTI_ATM_FEE,
  MULTI_MONTHLY_FEE,
  MANDIRI_US_TRANSFER_FEE,
  US_ATM_FEE,
  US_INCOMING_WIRE_FEE,
} from "@/lib/dana-lpdp";

export const metadata = {
  title: "Rekening untuk Dana LPDP",
  description:
    "Rekomendasi rekening untuk living allowance LPDP: tutorial membuka Mandiri Multicurrency, menghubungkan kartu debit, mengajukan pencairan ke rekening USD, perbandingan dengan Rupiah, dan bank AS tanpa SSN.",
};

const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
const { rate, markupPct } = DEFAULT_ASSUMPTIONS;
const markup = Math.round((rate * markupPct) / 100);
const pct = markupPct.toLocaleString("id-ID");

const facts = [
  { label: "Rekening disarankan", value: "Mandiri Multicurrency" },
  { label: "Mata uang pencairan", value: "Dollar (USD)" },
  { label: "Contoh dana", value: `$${MONTHLY.toLocaleString("id-ID")} × ${MONTHS} bulan` },
  { label: "Data contoh", value: "Angkatan 2026" },
];

type Bank = {
  id: string;
  name: string;
  kind: string;
  role: string;
  pros: string[];
  cons: string[];
  docs?: string[];
  url?: { href: string; label: string };
};

// Perbandingan untuk pencairan: Multicurrency (disarankan) vs tetap Rupiah.
const banks: Bank[] = [
  {
    id: "multi",
    name: "Mandiri Multicurrency",
    kind: "Disarankan · saldo USD",
    role: "Dana LPDP diterima utuh dalam Dollar dan dipakai di AS lewat kartu debit Mandiri tanpa konversi.",
    pros: [
      "Dibuka langsung dari aplikasi Livin', tanpa ke cabang dan tanpa dokumen tambahan",
      "Saldo tetap dalam Dollar: tidak ada konversi saat dana masuk maupun saat dipakai di AS",
      "Kartu debit Mandiri berlogo Visa yang dihubungkan ke saldo USD langsung memotong Dollar saat belanja dan tarik tunai",
      "Sisa dana di akhir program tetap aman di rekening Indonesia, tidak perlu menutup rekening apa pun",
    ],
    cons: [
      `Biaya bulanan rekening utama (contoh angkatan 2026: $${MULTI_MONTHLY_FEE} per bulan)`,
      `Tarik tunai langsung di ATM AS kena admin Mandiri (contoh: $${MULTI_ATM_FEE}) + admin pemilik ATM (contoh: $${US_ATM_FEE}); lebih hemat lewat rekening Chase (lihat bagian Tarik tunai)`,
      "Hanya kartu debit berlogo Visa yang bisa dihubungkan; kartu GPN saja perlu diganti dulu",
      "Tidak bisa Zelle; untuk patungan sewa, HP, atau WiFi tetap perlu rekening bank AS atau uang tunai",
    ],
  },
  {
    id: "idr",
    name: "Tetap Mandiri Rupiah",
    kind: "Pembanding · saldo Rupiah",
    role: "Dana dikonversi ke Rupiah saat pencairan, lalu dikonversi lagi ke Dollar setiap kali dipakai di AS.",
    pros: [
      "Sudah dimiliki hampir semua peserta, tidak perlu membuka rekening baru",
      "Bisa langsung dipakai untuk keperluan di Indonesia",
      "Kartu debit berlogo Visa/Mastercard tetap bisa dipakai belanja dan tarik tunai di AS",
    ],
    cons: [
      "Kena konversi dua kali: USD → IDR saat pencairan, lalu IDR → USD setiap dipakai di AS",
      `Admin kurs sekitar 1,5–2% di setiap transaksi di AS, mis. kurs normal ${rp(rate)} jadi ${rp(rate + markup)} per $1 (+${pct}%)`,
      `Tarik tunai di ATM AS kena admin Mandiri ${rp(MANDIRI_IDR_ATM_FEE)} + admin ATM AS $${US_ATM_FEE} yang ikut kena admin kurs`,
      "Nilai dana bergantung pada kurs saat pencairan; kalau Rupiah melemah, daya beli di AS ikut turun",
    ],
  },
];

type Row = { label: string; values: [string, string] };

const rows: Row[] = [
  { label: "Mata uang saldo", values: ["USD", "Rupiah"] },
  { label: "Konversi kurs", values: ["Tidak ada", "2 kali"] },
  { label: "Belanja di AS", values: ["Langsung potong USD", "Kena admin kurs"] },
  { label: "Admin kurs", values: ["Gratis", `+${pct}% (rentang 1,5–2%)`] },
  { label: "Biaya bulanan", values: [`$${MULTI_MONTHLY_FEE} (contoh)`, "Admin tabungan biasa"] },
  {
    label: "Tarik tunai di AS",
    values: [
      `Lewat Chase: transfer $${MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")}, ATM Chase gratis`,
      `${rp(MANDIRI_IDR_ATM_FEE)} + $${US_ATM_FEE} ATM`,
    ],
  },
  { label: "Perlu dibuka", values: ["Lewat Livin'", "Sudah ada"] },
  { label: "Setelah pulang", values: ["Tetap dipakai", "Tetap dipakai"] },
];

type Step = { title: string; body: string };

const openSteps: Step[] = [
  {
    title: "Siapkan rekening Rupiah Mandiri & Livin'",
    body: "Multicurrency dibuka dari aplikasi Livin' oleh nasabah yang sudah punya tabungan Rupiah Mandiri. Belum punya? Buka dulu tabungan Rupiah lewat Livin' dengan e-KTP.",
  },
  {
    title: "Buka menu tabungan baru",
    body: "Di Livin', masuk ke menu Tabungan Baru (atau Buka Simpanan Lainnya), lalu pilih Buka Sekarang pada Tabungan Valas / Multicurrency.",
  },
  {
    title: "Setujui syarat & ketentuan",
    body: "Baca syarat dan rincian biaya, lalu pilih Saya Setuju. Tidak ada dokumen tambahan yang perlu diunggah.",
  },
  {
    title: "Pilih USD sebagai rekening utama",
    body: "Pilih mata uang USD. Biaya admin, setoran awal, dan saldo minimum hanya dikenakan pada rekening utama (main account), jadi jadikan USD sebagai rekening utamanya.",
  },
  {
    title: "Verifikasi wajah & setoran awal",
    body: "Ikuti verifikasi wajah (KYC), lalu isi setoran awal dengan membeli USD dari tabungan Rupiah sesuai nominal yang tertera di Livin'.",
  },
  {
    title: "Simpan data rekening",
    body: "Catat nomor rekening USD (bukan nomor rekening Rupiah) dan screenshot halaman detail rekening yang memuat nama, nomor, dan mata uang. Kode SWIFT Bank Mandiri: BMRIIDJA.",
  },
];

const cardSteps: Step[] = [
  {
    title: "Pastikan kartu debitnya berlogo Visa",
    body: "Fitur Debit Multicurrency hanya berlaku untuk kartu debit Mandiri Visa, fisik maupun virtual. Kartu yang hanya berlogo GPN perlu diganti dulu ke kartu Visa.",
  },
  {
    title: "Hubungkan rekening USD ke kartu",
    body: "Di Livin', buka detail kartu, pilih Hubungkan Rekening ke Kartu, lalu pilih rekening USD Multicurrency. Jumlah rekening per kartu terbatas (Visa Virtual maks. 2, Visa Gold maks. 4).",
  },
  {
    title: "Aktifkan transaksi luar negeri dengan rekening valas",
    body: "Pada bagian Transaksi Luar Negeri dengan Rekening Valas, geser toggle ke aktif, lalu pilih Lanjut ke Aktivasi.",
  },
  {
    title: "Atur limit & coba sekali",
    body: "Cek limit belanja dan tarik tunai luar negeri di menu Transaksi dan Limit. Setelah tiba, coba belanja kecil lalu pastikan di mutasi bahwa yang terpotong saldo USD, bukan Rupiah.",
  },
];

const fundSteps: Step[] = [
  {
    title: "Pastikan jalur & mata uang pencairan",
    body: "Tanyakan ke panitia PKUMI/LPDP: pencairan living allowance lewat jalur apa (formulir panitia atau menu Rekening di e-Beasiswa), apakah boleh dalam USD ke rekening Mandiri Multicurrency, dan kapan batas penyerahan data rekening.",
  },
  {
    title: "Isi data rekening USD",
    body: "Nama bank: Bank Mandiri. Nama pemilik persis seperti di rekening, nomor rekening USD, mata uang USD, kode SWIFT BMRIIDJA, dan cabang pembuka bila diminta. Jangan tertukar dengan nomor rekening Rupiah.",
  },
  {
    title: "Unggah bukti rekening",
    body: "Lampirkan screenshot detail rekening dari Livin' atau rekening koran yang menampilkan nama, nomor, mata uang, dan SWIFT. Di e-Beasiswa, verifikator LPDP memeriksa data dari bukti ini sebelum rekening dinyatakan valid.",
  },
  {
    title: "Ajukan dana hidup (fund request)",
    body: "Setelah rekening valid, ajukan pencairan dana hidup bulanan dan pilih rekening USD tadi. Kalau pilihan bank tidak muncul di halaman Fund Request, lengkapi dulu data rekening di menu Pencairan Beasiswa.",
  },
  {
    title: "Pantau sampai dana masuk",
    body: "Verifikasi dan transfer butuh beberapa hari kerja. Begitu masuk, cek saldo USD di Livin' dan bagi sendiri jadi jatah per bulan supaya tidak habis di awal program.",
  },
];

const cashSteps: Step[] = [
  {
    title: "Buka rekening Chase dulu",
    body: "Setelah tiba di Riverside, buka rekening checking di cabang Chase terdekat (alamat di bawah). Bawa paspor, DS-2019, cetakan I-94, dan alamat tinggal di AS.",
  },
  {
    title: "Catat nomor rekening & routing number",
    body: "Di aplikasi Chase Mobile, buka detail rekening untuk melihat account number dan routing number (ABA). Keduanya dibutuhkan untuk transfer dari Livin'.",
  },
  {
    title: "Kirim dari Multicurrency lewat Transfer Valas Livin'",
    body: `Di Livin', pilih Transfer Valas ke Luar Negeri, sumber dana rekening USD Multicurrency, mata uang tujuan USD (Amerika Serikat), lalu isi data rekening Chase. Biayanya sekitar $${MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")} per transfer (catatan angkatan 2026); pastikan nominal biaya tampil di layar konfirmasi.`,
  },
  {
    title: "Kirim sekaligus untuk sebulan",
    body: "Karena biayanya per transfer, kirim jatah satu bulan sekaligus, bukan sedikit-sedikit. Simpan bukti transfernya.",
  },
  {
    title: "Tarik tunai di ATM Chase",
    body: "Setelah dana masuk, tarik tunai di ATM Chase tanpa biaya. Saldo di Chase juga bisa dipakai Zelle untuk patungan sewa, HP, dan WiFi.",
  },
];

type Branch = { name: string; address: string; phone: string; note: string; maps: string };

// Cabang Chase terdekat dari kampus UCR (dicek Des 2026). Jam buka bisa
// berubah dan berbeda saat libur, jadi arahkan ke Google Maps.
const chaseBranches: Branch[] = [
  {
    name: "Chase · University Ave",
    address: "1299 University Ave, Suite 105, Riverside, CA 92507",
    phone: "+1 951-782-8805",
    note: "Paling dekat dari kampus, di sisi barat UCR sepanjang University Ave.",
    maps: "https://www.google.com/maps/search/?api=1&query=Chase+Bank+1299+University+Ave+Riverside+CA+92507",
  },
  {
    name: "Chase · Canyon Crest",
    address: "5225 Canyon Crest Dr, Building 85, Riverside, CA 92507",
    phone: "+1 951-684-4987",
    note: "Di kompleks Canyon Crest Town Center, selatan kampus; dekat banyak housing mahasiswa.",
    maps: "https://www.google.com/maps/search/?api=1&query=Chase+Bank+5225+Canyon+Crest+Dr+Riverside+CA+92507",
  },
];

// Bank AS yang umumnya bisa dibuka tanpa SSN. Promo & biaya sengaja tidak
// ditulis angkanya karena berubah-ubah; arahkan ke situs resmi bank.
const usBanks: Bank[] = [
  {
    id: "chase",
    name: "Chase",
    kind: "Bank AS · tanpa SSN",
    role: "Jaringan cabang dan ATM paling banyak; menerima paspor dan dokumen visa sebagai pengganti SSN.",
    docs: ["Paspor + visa J-1", "DS-2019 dan cetakan I-94", "Alamat tinggal di AS", "Identitas kedua (mis. kartu mahasiswa UCR)"],
    pros: [
      "Bisa Zelle untuk patungan sewa, HP, dan WiFi",
      "Bisa diisi dari Mandiri Multicurrency lewat Transfer Valas Livin' dengan biaya kecil",
      "Tarik tunai gratis di ATM Chase, termasuk di dekat kampus UCR",
      "Sering ada bonus buka rekening untuk nasabah baru",
    ],
    cons: [
      "Ada biaya bulanan kecuali memenuhi syarat pembebasan",
      "Pembukaan tanpa SSN umumnya harus datang ke cabang",
      "Perlu ditutup atau dikosongkan sebelum pulang bila tidak dipakai lagi",
    ],
    url: { href: "https://www.chase.com/personal/checking", label: "Rekening & promo Chase" },
  },
  {
    id: "wellsfargo",
    name: "Wells Fargo",
    kind: "Bank AS · tanpa SSN",
    role: "Bank besar dengan cabang di sekitar Riverside; tanpa SSN atau ITIN bisa memakai identitas resmi seperti paspor.",
    docs: ["Paspor + visa J-1", "DS-2019 dan cetakan I-94", "Alamat tinggal di AS", "Setoran awal kecil (cek nominalnya)"],
    pros: [
      "Bisa Zelle dan punya aplikasi yang lengkap",
      "Ada pilihan rekening sederhana dengan biaya bulanan rendah",
      "Cabang dan ATM mudah ditemukan",
    ],
    cons: [
      "Harus sudah tinggal di AS saat membuka rekening",
      "Biaya bulanan dan syarat pembebasannya berbeda tiap jenis rekening",
      "Tarik tunai di ATM bank lain kena biaya",
    ],
    url: { href: "https://www.wellsfargo.com/checking/", label: "Rekening & promo Wells Fargo" },
  },
  {
    id: "bofa",
    name: "Bank of America",
    kind: "Bank AS · tanpa SSN",
    role: "Punya halaman khusus pembukaan rekening untuk warga non-AS; cukup dua identitas dan alamat fisik di AS.",
    docs: ["Identitas utama: paspor", "Identitas kedua (mis. DS-2019, kartu mahasiswa)", "Alamat fisik di AS"],
    pros: [
      "Tidak mensyaratkan SSN; panduan untuk non-warga AS tersedia di situs resminya",
      "Bisa Zelle dan punya jaringan ATM luas",
      "Ada rekening tanpa cek (mis. SafeBalance) yang cocok untuk pemakaian singkat",
    ],
    cons: [
      "Biaya bulanan berlaku kecuali memenuhi syarat",
      "Proses pembukaan bisa butuh janji temu di cabang",
      "Tarik tunai di ATM bank lain kena biaya",
    ],
    url: {
      href: "https://info.bankofamerica.com/en/international/professional-bank-account",
      label: "Panduan non-warga AS & promo BofA",
    },
  },
];

const steps = [
  {
    title: "Sebelum berangkat",
    body: "Buka Mandiri Multicurrency lewat Livin' dengan USD sebagai rekening utama, hubungkan kartu debit Mandiri Visa ke saldo USD, lalu serahkan data rekening USD untuk pencairan living allowance.",
  },
  {
    title: "Saat dana LPDP cair",
    body: "Dana masuk utuh dalam Dollar ke Multicurrency. Bagi sendiri jadi jatah per bulan supaya tidak habis di awal program.",
  },
  {
    title: "Minggu pertama di Riverside",
    body: `Pakai kartu debit Mandiri untuk belanja. Buka rekening Chase di cabang dekat kampus, isi jatah sebulan dari Multicurrency lewat Transfer Valas Livin' (sekitar $${MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")}), lalu tarik tunai di ATM Chase dan pakai Zelle untuk patungan.`,
  },
  {
    title: "Sebelum pulang",
    body: "Sisa saldo USD di Multicurrency bisa disimpan untuk keperluan berikutnya atau dijual ke Rupiah di Livin'. Kosongkan dan tutup rekening bank AS bila tidak dipakai lagi; sisanya kirim ke Indonesia lewat Remitly atau Panda Remit.",
  },
];

// Aplikasi transfer antar mata uang. Biaya & kurs berubah tiap hari —
// selalu bandingkan kuotasi di aplikasi pada hari yang sama.
const idrToUsd: Bank[] = [
  {
    id: "flip",
    name: "Flip",
    kind: "Rupiah → Dollar · Flip Globe",
    role: "Kirim dari Mandiri Rupiah ke rekening bank AS dengan alur yang familiar.",
    pros: [
      "Aplikasi Indonesia: bahasa Indonesia, layanan pelanggan lokal, terdaftar di Bank Indonesia",
      "Bayar dari Mandiri Rupiah pakai transfer bank atau virtual account biasa",
      "Biaya dan jumlah yang diterima ditampilkan di depan sebelum konfirmasi",
      "Cocok untuk yang sudah biasa pakai Flip untuk transfer antarbank",
    ],
    cons: [
      "Kurs yang dipakai Flip, bukan kurs tengah, jadi sebagian biaya tersembunyi di selisih kurs",
      "Negara tujuan dan limit per transaksi lebih terbatas, jadi cek dulu apakah tujuan AS dan nominal yang mau dikirim tersedia",
      "Perlu verifikasi identitas (KTP) sebelum transfer luar negeri pertama",
      "Hanya untuk kirim; tidak bisa menyimpan saldo USD di aplikasi",
    ],
  },
  {
    id: "wise",
    name: "Wise",
    kind: "Rupiah → Dollar",
    role: "Biasanya paling hemat untuk mengisi rekening bank AS dari Rupiah.",
    pros: [
      "Memakai kurs tengah (sama dengan yang tampil di Google); biayanya terpisah dan transparan, contoh Wise: sekitar Rp62.741 untuk kirim Rp10 juta",
      "Ke bank AS biasanya dikirim sebagai transfer lokal (ACH), bukan wire internasional, jadi umumnya tidak kena potongan terima transfer",
      "Bisa menyimpan saldo USD di akun Wise dan dipakai lagi nanti",
      "Bisa dipakai dari Indonesia maupun saat sudah di AS",
    ],
    cons: [
      "Perlu verifikasi identitas (KTP/paspor) yang bisa makan waktu, jadi daftar sebelum butuh",
      "Ada biaya tetap + persentase, jadi kirim kecil-kecil berkali-kali lebih boros daripada sekali kirim besar",
      "Transfer besar bisa diminta dokumen tambahan (mis. bukti sumber dana LPDP)",
      "Bayar pakai transfer bank paling murah tapi bisa lebih lambat dibanding kartu",
    ],
  },
];

const usdToIdr: Bank[] = [
  {
    id: "remitly",
    name: "Remitly",
    kind: "Dollar → Rupiah",
    role: "Kirim sisa dana dari rekening bank AS ke Mandiri, BCA, atau e-wallet di Indonesia.",
    pros: [
      "Biaya kirim ke rekening bank Indonesia rendah, sekitar $1,99",
      "Dua pilihan: Economy (dibayar dari rekening bank AS, lebih murah) atau Express (dibayar kartu debit, uang sampai dalam hitungan menit)",
      "Kurs promo untuk transfer pertama, berlaku sampai $1.000",
      "Tujuan bisa rekening bank maupun e-wallet",
    ],
    cons: [
      "Kurs tetap mengandung margin di atas kurs tengah",
      "Kurs promo hanya untuk transfer pertama; sisanya pakai kurs biasa",
      "Express lewat kartu lebih mahal dibanding Economy",
      "Transfer besar bisa tertahan untuk pemeriksaan tambahan",
    ],
  },
  {
    id: "panda",
    name: "Panda Remit",
    kind: "Dollar → Rupiah",
    role: "Alternatif dengan kurs yang sering lebih bagus untuk nominal besar.",
    pros: [
      "Margin kurs kecil, sekitar 0,1–0,65% menurut ulasan Finder",
      "Kurs promo untuk pengguna baru",
      "Fokus ke negara Asia, termasuk Indonesia",
      "Layak dibandingkan untuk kirim $1.000 ke atas",
    ],
    cons: [
      "Biaya kirim sekitar $2–8,99, jadi kurang hemat untuk nominal kecil",
      "Kurs yang tampil di situs sering kurs promo pengguna baru, bukan kurs biasa",
      "Kurang dikenal dibanding Remitly atau Wise; layanan pelanggan tidak berbahasa Indonesia",
      "Biaya dan kurs untuk rute AS → Indonesia sebaiknya dicek langsung di aplikasi",
    ],
  },
];

// Nomor HP AS: dibutuhkan untuk Zelle dan kode OTP bank. Link memakai kode
// referral pengurus — pendaftar baru dapat kredit Tello setelah pesanan pertama.
const TELLO_REFERRAL_URL = "https://tello.com/account/register?_referral=P3RGHSQ6";

const telloPoints = {
  pros: [
    "Prabayar tanpa kontrak: bayar per bulan, bisa ganti paket atau berhenti kapan saja",
    "Pakai jaringan T-Mobile, yang sinyalnya bagus di Riverside dan sekitarnya",
    "Mendukung eSIM, jadi biasanya bisa diaktifkan sebelum berangkat dan nomor AS sudah siap saat mendarat",
    "Bisa pilih kode area, mis. 951 untuk Riverside",
    "Daftar lewat link referral dapat kredit Tello untuk pesanan pertama",
  ],
  cons: [
    "HP harus tidak terkunci operator (unlocked) dan mendukung eSIM atau jaringan T-Mobile",
    "Paket perorangan, terpisah dari paket nomor HP rombongan di halaman Tagihan",
    "Pembayaran pakai kartu; kartu debit/kredit Indonesia kadang ditolak, jadi siapkan cadangan (mis. kartu bank AS setelah tiba)",
    "Layanan pelanggan hanya berbahasa Inggris, lewat chat atau situs",
  ],
};

type StoreApp = { name: string; playStore: string; appStore: string };

// Link resmi aplikasi, dicek ke Play Store & App Store (Okt 2026).
// Link App Store tanpa kode negara supaya terbuka di toko negara pengguna.
const livin: StoreApp = {
  name: "Livin' by Mandiri",
  playStore: "https://play.google.com/store/apps/details?id=id.bmri.livin",
  appStore: "https://apps.apple.com/app/id1555414743",
};

const storeApps: Record<string, StoreApp> = {
  idr: livin,
  multi: livin,
  chase: {
    name: "Chase Mobile",
    playStore: "https://play.google.com/store/apps/details?id=com.chase.sig.android",
    appStore: "https://apps.apple.com/app/id298867247",
  },
  wellsfargo: {
    name: "Wells Fargo Mobile",
    playStore: "https://play.google.com/store/apps/details?id=com.wf.wellsfargomobile",
    appStore: "https://apps.apple.com/app/id311548709",
  },
  bofa: {
    name: "Bank of America",
    playStore: "https://play.google.com/store/apps/details?id=com.infonow.bofa",
    appStore: "https://apps.apple.com/app/id284847138",
  },
  flip: {
    name: "Flip",
    playStore: "https://play.google.com/store/apps/details?id=id.flip",
    appStore: "https://apps.apple.com/app/id1439301290",
  },
  wise: {
    name: "Wise",
    playStore: "https://play.google.com/store/apps/details?id=com.transferwise.android",
    appStore: "https://apps.apple.com/app/id612261027",
  },
  remitly: {
    name: "Remitly",
    playStore: "https://play.google.com/store/apps/details?id=com.remitly.androidapp",
    appStore: "https://apps.apple.com/app/id674258465",
  },
  panda: {
    name: "Panda Remit",
    playStore: "https://play.google.com/store/apps/details?id=com.wotransfer.pandaremit",
    appStore: "https://apps.apple.com/app/id1446518392",
  },
};

// Livin' muncul sekali saja di daftar unduhan.
const downloadList = Object.values(storeApps).filter((app, i, all) => all.indexOf(app) === i);

const storeBtn =
  "inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:bg-brand-soft hover:text-brand";

function StoreLinks({ app }: { app: StoreApp }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={app.playStore} target="_blank" rel="noopener noreferrer" className={storeBtn}>
        Play Store
        <Icon name="arrow-up-right" className="h-3 w-3" />
      </a>
      <a href={app.appStore} target="_blank" rel="noopener noreferrer" className={storeBtn}>
        App Store
        <Icon name="arrow-up-right" className="h-3 w-3" />
      </a>
    </div>
  );
}

function BankCard({ bank }: { bank: Bank }) {
  const app = storeApps[bank.id];
  return (
    <article className="flex flex-col rounded-lg border border-line bg-surface">
      <header className="border-b border-line px-4 py-4 sm:px-5">
        <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{bank.kind}</span>
        <h3 className="mt-1 font-display text-lg font-semibold text-ink">{bank.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{bank.role}</p>
      </header>
      <div className="flex flex-1 flex-col gap-5 px-4 py-4 sm:px-5">
        <div>
          <h4 className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-success">Kelebihan</h4>
          <ul className="mt-2 space-y-2">
            {bank.pros.map((p) => (
              <li key={p} className="flex gap-2 text-sm leading-relaxed text-ink">
                <Icon name="check" className="mt-[0.2rem] h-3.5 w-3.5 shrink-0 text-success" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-danger">Kekurangan</h4>
          <ul className="mt-2 space-y-2">
            {bank.cons.map((c) => (
              <li key={c} className="flex gap-2 text-sm leading-relaxed text-ink">
                <Icon name="x" className="mt-[0.2rem] h-3.5 w-3.5 shrink-0 text-danger" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {app && (
        <footer className="border-t border-line px-4 py-3 sm:px-5">
          <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
            Unduh {app.name}
          </p>
          <StoreLinks app={app} />
        </footer>
      )}
    </article>
  );
}


function StepList({ steps, start = 1 }: { steps: Step[]; start?: number }) {
  return (
    <ol className="divide-y divide-line">
      {steps.map((s, i) => (
        <li key={s.title} className="grid grid-cols-[auto_1fr] gap-x-4 px-4 py-3.5 sm:px-5">
          <span className="tnum flex h-7 w-7 items-center justify-center rounded-full border-2 border-brand/40 font-display text-xs font-semibold text-brand">
            {start + i}
          </span>
          <span>
            <span className="block text-sm font-semibold text-ink">{s.title}</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-ink-muted">{s.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Tutorial({
  id,
  eyebrow,
  title,
  intro,
  steps,
  note,
  open = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro: string;
  steps: Step[];
  note?: string;
  open?: boolean;
}) {
  return (
    <details id={id} open={open} className="group scroll-mt-20 overflow-hidden rounded-lg border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 transition-colors hover:bg-surface-2 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-[0.62rem] font-semibold uppercase tracking-eyebrow text-gold">{eyebrow}</span>
          <span className="mt-0.5 block font-display text-lg font-semibold text-ink">{title}</span>
          <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{intro}</span>
        </span>
        <Icon name="chevron-down" className="h-5 w-5 shrink-0 text-ink-subtle transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-line">
        <StepList steps={steps} />
        {note && (
          <p className="flex gap-2 border-t border-line bg-gold-soft px-4 py-3 text-xs leading-relaxed text-ink sm:px-5">
            <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
            <span>{note}</span>
          </p>
        )}
      </div>
    </details>
  );
}

function UsBankCard({ bank }: { bank: Bank }) {
  return (
    <article className="flex flex-col rounded-lg border border-line bg-surface">
      <header className="border-b border-line px-4 py-4 sm:px-5">
        <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{bank.kind}</span>
        <h3 className="mt-1 font-display text-lg font-semibold text-ink">{bank.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{bank.role}</p>
      </header>
      <div className="flex flex-1 flex-col gap-5 px-4 py-4 sm:px-5">
        {bank.docs && (
          <div>
            <h4 className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-brand">Yang biasanya dibawa</h4>
            <ul className="mt-2 space-y-1.5">
              {bank.docs.map((d) => (
                <li key={d} className="flex gap-2 text-sm leading-relaxed text-ink">
                  <Icon name="file-text" className="mt-[0.2rem] h-3.5 w-3.5 shrink-0 text-brand" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h4 className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-success">Kelebihan</h4>
          <ul className="mt-2 space-y-2">
            {bank.pros.map((p) => (
              <li key={p} className="flex gap-2 text-sm leading-relaxed text-ink">
                <Icon name="check" className="mt-[0.2rem] h-3.5 w-3.5 shrink-0 text-success" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-danger">Kekurangan</h4>
          <ul className="mt-2 space-y-2">
            {bank.cons.map((c) => (
              <li key={c} className="flex gap-2 text-sm leading-relaxed text-ink">
                <Icon name="x" className="mt-[0.2rem] h-3.5 w-3.5 shrink-0 text-danger" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <footer className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:px-5">
        {bank.url && (
          <a
            href={bank.url.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-brand px-3 py-2 text-sm font-semibold text-brand-on transition hover:bg-brand-hover"
          >
            {bank.url.label}
            <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
          </a>
        )}
        {storeApps[bank.id] && <StoreLinks app={storeApps[bank.id]} />}
      </footer>
    </article>
  );
}

export default function LpdpFundsPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 sm:px-6 py-3">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition hover:text-ink"
          >
            <Icon name="arrow-left" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <Logo size={28} />
            <span className="font-display tracking-tight">Kuy, UCR!</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <UserBadge />
            </div>
            <SiteSearch />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-16">
        <FeeProvider>
        <header className="animate-rise border-b border-line pb-7 sm:pb-10">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-surface text-brand">
              <Icon name="building" className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                Keuangan Peserta
              </span>
              <span className="mt-0.5 text-sm font-medium text-gold">Living allowance</span>
            </span>
          </div>

          <h1 className="mt-4 font-display sm:mt-6 text-display-xs font-semibold text-ink sm:text-display-md">
            Rekening untuk Dana LPDP
          </h1>
          <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink-muted sm:text-lg">
            Satu rekening yang kami sarankan untuk menerima living allowance selama di Riverside, lengkap dengan cara
            membukanya, menghubungkan kartu debit, dan mengajukan pencairan ke rekening itu.
          </p>

          <dl className="mt-6 grid grid-cols-2 sm:mt-9 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="bg-surface px-4 py-3.5">
                <dt className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{f.label}</dt>
                <dd className="tnum mt-1.5 text-sm font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <Link
            href="/dana-lpdp/langkah-awal"
            className="group mt-5 flex items-center justify-between gap-4 rounded-lg border border-brand/40 bg-brand-soft px-4 py-4 transition hover:border-brand sm:px-5"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-brand/30 bg-surface text-brand">
                <Icon name="flag" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-ink sm:text-base">Baru tiba? Mulai dari sini</span>
                <span className="block text-xs leading-relaxed text-ink-muted sm:text-sm">
                  Langkah pertama dengan video: nomor HP Amerika (Tello), lalu Chase, Wells Fargo, dan Bank of America.
                </span>
              </span>
            </span>
            <Icon name="arrow-right" className="h-5 w-5 shrink-0 text-brand transition-transform group-hover:translate-x-0.5" />
          </Link>
        </header>

        {/* Rekomendasi */}
        <section className="pt-7 sm:pt-10">
          <div className="overflow-hidden rounded-lg border border-brand/30 bg-brand-soft">
            <div className="px-4 py-5 sm:px-6 sm:py-6">
              <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-brand">
                <Icon name="bulb" className="h-4 w-4" />
                Rekomendasi
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-ink sm:text-display-sm">
                Terima dana dalam Dollar di Mandiri Multicurrency
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink sm:text-[0.95rem]">
                <li className="flex gap-2">
                  <Icon name="check" className="mt-[0.3rem] h-4 w-4 shrink-0 text-success" />
                  <span>
                    <strong>Tanpa konversi.</strong> Dana masuk utuh dalam USD dan dipakai di AS juga dalam USD, jadi
                    tidak kena admin kurs 1,5–2% di setiap transaksi.
                  </span>
                </li>
                <li className="flex gap-2">
                  <Icon name="check" className="mt-[0.3rem] h-4 w-4 shrink-0 text-success" />
                  <span>
                    <strong>Cukup satu kartu.</strong> Kartu debit Mandiri Visa yang sudah kamu punya tinggal
                    dihubungkan ke saldo USD.
                  </span>
                </li>
                <li className="flex gap-2">
                  <Icon name="check" className="mt-[0.3rem] h-4 w-4 shrink-0 text-success" />
                  <span>
                    <strong>Aman setelah pulang.</strong> Rekeningnya di Indonesia, jadi tidak ada yang perlu ditutup dan
                    sisa dana tetap tersimpan.
                  </span>
                </li>
              </ul>
            </div>
            <nav className="grid border-t border-brand/20 bg-surface/60 text-sm sm:grid-cols-2 lg:grid-cols-4">
              {[
                { href: "#buka-multicurrency", label: "1. Buka rekening" },
                { href: "#hubungkan-kartu", label: "2. Hubungkan kartu" },
                { href: "#ajukan-dana", label: "3. Ajukan pencairan" },
                { href: "#tarik-tunai", label: "4. Tarik tunai" },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="flex items-center justify-between gap-2 border-b border-brand/15 px-4 py-3 font-semibold text-brand transition hover:bg-brand-soft lg:border-b-0 lg:border-r lg:last:border-r-0"
                >
                  {l.label}
                  <Icon name="arrow-right" className="h-4 w-4" />
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* Tutorial */}
        <section className="pt-10 sm:pt-14">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Tutorial</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Kerjakan sebelum berangkat. Nama menu di Livin&apos; bisa sedikit berbeda antarversi aplikasi.
          </p>
          <div className="mt-5 space-y-3 sm:mt-7">
            <Tutorial
              id="buka-multicurrency"
              eyebrow="Langkah 1 · sekitar 10 menit"
              title="Membuka Mandiri Multicurrency di Livin'"
              intro="Satu set rekening berisi rekening utama dan sub-rekening untuk mata uang lain; cukup buka USD."
              steps={openSteps}
              note="Mandiri kadang punya promo pembukaan Multicurrency (mis. cashback dengan kode referral). Cek halaman promo resmi Bank Mandiri sebelum membuka rekening."
              open
            />
            <Tutorial
              id="hubungkan-kartu"
              eyebrow="Langkah 2 · sekitar 5 menit"
              title="Menghubungkan kartu debit ke saldo USD"
              intro="Supaya belanja dan tarik tunai di AS langsung memotong Dollar, tanpa konversi ke Rupiah."
              steps={cardSteps}
            />
            <Tutorial
              id="ajukan-dana"
              eyebrow="Langkah 3 · sebelum pencairan"
              title="Mengajukan living allowance ke rekening Multicurrency"
              intro="Alur umum berdasarkan e-Beasiswa LPDP dan pengalaman angkatan 2026; ikuti arahan panitia bila berbeda."
              steps={fundSteps}
              note="Bila rekening belum tervalidasi karena masa pembiayaan belum dimulai, statusnya tetap menunggu validasi. Isi data rekening sedini mungkin supaya pencairan tidak tertunda."
            />
          </div>
        </section>

        {/* Tarik tunai */}
        <section id="tarik-tunai" className="scroll-mt-20 pt-10 sm:pt-14">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Tarik tunai: lewat Chase</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Kartu debit Mandiri paling pas untuk <strong>belanja</strong> (langsung memotong saldo USD tanpa biaya).
            Untuk <strong>uang tunai</strong>, sebaiknya jangan tarik dari kartu Mandiri di ATM Amerika.
          </p>

          <div className="mt-5 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
            <div className="bg-surface px-4 py-4 sm:px-5">
              <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-danger">
                <Icon name="x" className="h-3.5 w-3.5" />
                Hindari
              </p>
              <p className="mt-1.5 font-display text-base font-semibold text-ink">Kartu Mandiri di ATM AS</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Setiap tarikan kena admin Mandiri (contoh: ${MULTI_ATM_FEE}) ditambah admin pemilik ATM (contoh: $
                {US_ATM_FEE}), dan biaya itu berulang tiap kali tarik.
              </p>
            </div>
            <div className="bg-success-soft/40 px-4 py-4 sm:px-5">
              <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-success">
                <Icon name="check" className="h-3.5 w-3.5" />
                Lakukan
              </p>
              <p className="mt-1.5 font-display text-base font-semibold text-ink">Isi Chase, tarik di ATM Chase</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Kirim dari Multicurrency ke rekening Chase lewat Transfer Valas Livin&apos; (sekitar $
                {MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")} sekali kirim), lalu tarik tunai di ATM Chase tanpa biaya,
                berapa kali pun.
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-line bg-surface">
            <p className="border-b border-line px-4 py-3 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-gold sm:px-5">
              Langkah-langkah
            </p>
            <StepList steps={cashSteps} />
            <p className="flex gap-2 border-t border-line bg-gold-soft px-4 py-3 text-xs leading-relaxed text-ink sm:px-5">
              <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              <span>
                Rekening Chase biasanya punya biaya bulanan kecuali memenuhi syarat pembebasan. Masukkan biaya itu di
                kalkulator di bawah untuk melihat apakah jalur ini tetap lebih hemat untuk pola tarik tunaimu.
              </span>
            </p>
          </div>

          <h3 className="mt-7 flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-gold">
            Cabang Chase terdekat dari kampus
            <span className="h-px flex-1 bg-line" />
          </h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {chaseBranches.map((b) => (
              <article key={b.name} className="flex flex-col rounded-lg border border-line bg-surface px-4 py-4 sm:px-5">
                <span className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                  <Icon name="map-pin" className="h-3.5 w-3.5 text-brand" />
                  Cabang & ATM
                </span>
                <h4 className="mt-1 font-display text-base font-semibold text-ink">{b.name}</h4>
                <p className="mt-1 text-sm font-medium text-ink">{b.address}</p>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-muted">{b.note}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <a href={b.maps} target="_blank" rel="noopener noreferrer" className={storeBtn}>
                    Buka di Google Maps
                    <Icon name="arrow-up-right" className="h-3 w-3" />
                  </a>
                  <a href={`tel:${b.phone.replace(/[^+\d]/g, "")}`} className={storeBtn}>
                    {b.phone}
                  </a>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-subtle">
            Jam buka cabang bisa berbeda di hari tertentu dan saat libur; cek di Google Maps atau situs Chase sebelum
            datang. Untuk membuka rekening, buat janji temu lewat situs Chase supaya tidak menunggu lama.
          </p>
        </section>

        {/* Perbandingan dengan Rupiah */}
        <section id="banding-rupiah" className="scroll-mt-20 pt-10 sm:pt-14">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">
              Kalau tetap memakai Rupiah
            </h2>
            <a href="#biaya" className="shrink-0 text-xs font-semibold text-brand hover:underline">
              Ubah asumsi ↓
            </a>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Perbandingan biaya kalau dana LPDP tetap dicairkan dalam Rupiah ke tabungan Mandiri biasa, lalu dipakai di AS
            selama {MONTHS} bulan.
          </p>
          <div className="mt-5 sm:mt-7">
            <FeeSummary />
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {banks.map((b) => (
              <BankCard key={b.id} bank={b} />
            ))}
          </div>

          <div className="mt-6 overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[26rem] border-collapse text-left text-sm">
              <thead className="bg-surface-2">
                <tr>
                  <th className="px-4 py-3 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle"></th>
                  <th className="px-4 py-3 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-brand">Multicurrency</th>
                  <th className="px-4 py-3 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Tetap Rupiah</th>
                </tr>
              </thead>
              <tbody className="bg-surface">
                {rows.map((r) => (
                  <tr key={r.label} className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink-muted">
                      {r.label}
                    </th>
                    {r.values.map((v, i) => (
                      <td key={i} className="px-4 py-3 text-ink">
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Rincian biaya admin */}
        <section id="biaya" className="scroll-mt-20 pt-10 sm:pt-14">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Rincian biaya admin</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Simulasi untuk dana ${MONTHLY.toLocaleString("id-ID")} per bulan yang seluruhnya dipakai di AS selama{" "}
            {MONTHS} bulan. Ubah asumsi di bawah (mis. jumlah tarik tunai per bulan); ringkasan di atas ikut berubah.
          </p>

          <div className="mt-5 sm:mt-7">
            <FeeCalculator />
          </div>

          <div className="mt-6 rounded-lg border border-line bg-surface px-4 py-4 sm:px-5">
            <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
              <Icon name="info" className="h-4 w-4" />
              Asumsi perhitungan
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
              <li>
                Contoh angkatan 2026: dana ${(MONTHLY * MONTHS).toLocaleString("id-ID")} cair <strong>sekali</strong>{" "}
                untuk {MONTHS} bulan, lalu dipakai merata ${MONTHLY.toLocaleString("id-ID")} per bulan. Untuk Rupiah,
                dana yang masuk dianggap ${(MONTHLY * MONTHS).toLocaleString("id-ID")} × kurs normal.
              </li>
              <li>
                Seluruh dana bulanan ditarik tunai atau dibelanjakan di AS. Jumlah tarikan dibagi rata, jadi tarik 2×
                berarti $1.000 sekali tarik.
              </li>
              <li>
                Rupiah: setiap dolar dibeli dengan kurs normal + admin kurs {pct}% (mis. {rp(rate)} + {rp(markup)}).
                Kurs normal diambil otomatis dari kuotasi pasar USD/IDR dan bisa diganti manual. Admin ATM AS juga
                ditagih dalam Dollar, jadi ikut kena admin kurs.
              </li>
              <li>
                Jalur &quot;tarik tunai lewat bank AS&quot; (aktif secara bawaan): sekali Transfer Valas Livin&apos; per
                bulan (${MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")}), biaya bulanan rekening bank AS sesuai isian, dan
                tarik tunai di ATM bank itu gratis. Matikan pilihan itu untuk menghitung tarik tunai langsung pakai kartu
                Mandiri.
              </li>
              <li>
                Admin ATM AS ${US_ATM_FEE} memakai contoh ATM SchoolsFirst FCU. ATM lain bisa lebih mahal, dan beberapa
                ATM membatasi jumlah sekali tarik.
              </li>
              <li>
                Biaya Multicurrency (${MULTI_MONTHLY_FEE}/bulan dan ${MULTI_ATM_FEE} per tarik tunai) adalah catatan
                angkatan 2026. Cek tabel biaya terbaru di situs Bank Mandiri.
              </li>
              <li>Admin bulanan tabungan Rupiah biasa tidak dihitung, karena tetap dibayar dengan atau tanpa program.</li>
            </ul>
          </div>
        </section>

        {/* Rekening bank AS */}
        <section id="bank-as" className="scroll-mt-20 pt-10 sm:pt-14">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Rekening bank AS tanpa SSN</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Opsional. Rekening bank AS berguna untuk <strong>Zelle</strong> (patungan sewa, HP, dan WiFi) dan tarik tunai
            gratis di ATM bank itu sendiri. Ketiga bank di bawah umumnya bisa dibuka peserta J-1 tanpa SSN setelah tiba
            di AS. Dana LPDP tetap disarankan masuk ke Mandiri Multicurrency; rekening AS cukup diisi secukupnya.
          </p>

          <div className="mt-5 rounded-lg border border-warn/40 bg-warn-soft px-4 py-4 sm:px-5">
            <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-warn">
              <Icon name="alert" className="h-4 w-4" />
              Bonus & biaya: cek langsung ke situs bank
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Bank AS sering memberi <strong>bonus buka rekening</strong> untuk nasabah baru, tetapi nominal, syarat
              (mis. jumlah transaksi atau setoran), dan masa berlakunya selalu berubah. Karena panduan ini dipakai lintas
              angkatan, kami tidak mencantumkan angkanya. Buka tautan resmi tiap bank, baca syarat promo dan biaya
              bulanan terbaru, dan pastikan bonus bisa didapat sebelum program selesai. Bonus dihitung sebagai pendapatan
              bunga, sehingga bisa dilaporkan untuk pajak.
            </p>
          </div>

          <Link
            href="/dana-lpdp/bonus-bank"
            className="group mt-4 flex items-center justify-between gap-4 rounded-lg border border-gold/50 bg-gold-soft px-4 py-4 transition hover:border-gold sm:px-5"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gold/40 bg-surface text-gold">
                <Icon name="sparkles" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-ink sm:text-base">Detail promo bonus bank AS</span>
                <span className="block text-xs leading-relaxed text-ink-muted sm:text-sm">
                  Chase, Wells Fargo, Citi, U.S. Bank, Bank of America, dan OnePay: syarat, urutan kerja, cara memutar
                  dana, dan W-8BEN. Untuk yang sudah punya SSN.
                </span>
              </span>
            </span>
            <Icon name="arrow-right" className="h-5 w-5 shrink-0 text-gold transition-transform group-hover:translate-x-0.5" />
          </Link>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {usBanks.map((b) => (
              <UsBankCard key={b.id} bank={b} />
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-line bg-surface px-4 py-4 sm:px-5">
            <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
              <Icon name="info" className="h-4 w-4" />
              Tips membuka rekening
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
              <li>Bawa dokumen asli dan buat janji temu lewat situs bank; pembukaan tanpa SSN biasanya dilayani di cabang.</li>
              <li>Siapkan nomor HP AS lebih dulu (lihat bagian di bawah) untuk verifikasi dan aktivasi Zelle.</li>
              <li>
                Isi rekening AS dari Multicurrency lewat Transfer Valas Livin&apos; (sekitar $
                {MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")}), atau lewat Wise kalau sumbernya Rupiah. Hindari transfer
                SWIFT biasa dari bank Indonesia karena kena potongan berlapis (penerima bisa memotong sekitar $
                {US_INCOMING_WIRE_FEE}).
              </li>
              <li>Tanyakan apakah rekening bisa tetap dibuka setelah pulang. Kalau tidak, kosongkan dan tutup sebelum berangkat.</li>
            </ul>
          </div>
        </section>

        {/* Nomor HP AS */}
        <section id="nomor-us" className="scroll-mt-20 pt-10 sm:pt-14">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Punya nomor HP AS</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Nomor AS dibutuhkan untuk mengaktifkan Zelle, menerima kode OTP dari bank AS, dan dihubungi pihak kampus
            atau housing. Salah satu opsinya adalah <strong>Tello</strong>.
          </p>

          <article className="mt-5 flex flex-col rounded-lg border border-line bg-surface sm:mt-7">
            <header className="flex flex-col gap-4 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                  Operator prabayar AS · eSIM
                </span>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">Tello</h3>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-muted">
                  Daftar lewat link referral di samping supaya dapat kredit Tello untuk pesanan pertama.
                </p>
              </div>
              <a
                href={TELLO_REFERRAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-brand-on shadow-subtle transition hover:bg-brand-hover"
              >
                Daftar Tello (referral)
                <Icon name="arrow-up-right" className="h-4 w-4" />
              </a>
            </header>
            <div className="grid gap-5 px-4 py-4 sm:grid-cols-2 sm:px-5">
              <div>
                <h4 className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-success">Kelebihan</h4>
                <ul className="mt-2 space-y-2">
                  {telloPoints.pros.map((p) => (
                    <li key={p} className="flex gap-2 text-sm leading-relaxed text-ink">
                      <Icon name="check" className="mt-[0.2rem] h-3.5 w-3.5 shrink-0 text-success" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-danger">Kekurangan</h4>
                <ul className="mt-2 space-y-2">
                  {telloPoints.cons.map((c) => (
                    <li key={c} className="flex gap-2 text-sm leading-relaxed text-ink">
                      <Icon name="x" className="mt-[0.2rem] h-3.5 w-3.5 shrink-0 text-danger" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-ink-muted sm:px-5">
              Kode referral: <span className="tnum font-semibold text-ink">P3RGHSQ6</span>. Cek dulu harga paket dan
              syarat kredit referral terbaru di situs Tello sebelum membeli.{" "}
              <Link href="/angkatan-2026/tagihan" className="underline hover:text-brand">
                Lihat juga paket nomor HP rombongan angkatan 2026
              </Link>
              .
            </p>
          </article>
        </section>

        {/* Transfer antar mata uang */}
        <section id="transfer" className="scroll-mt-20 pt-10 sm:pt-14">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Transfer antar mata uang</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Kalau perlu mengisi rekening bank AS dari Rupiah, atau sebaliknya ingin mengirim sisa Dollar pulang ke
            Indonesia.
          </p>

          <div className="mt-5 rounded-lg border border-danger/40 bg-danger-soft px-4 py-4 sm:px-5">
            <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-danger">
              <Icon name="alert" className="h-4 w-4" />
              Jangan transfer langsung antarbank
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              <strong>Jangan sekali-kali</strong> mengirim langsung dari bank lokal Indonesia (Mandiri Rupiah maupun
              Mandiri Multicurrency/Dollar) ke bank lokal AS seperti Chase, Wells Fargo, atau Bank of America, dan sebaliknya. Transfer antarbank lewat
              SWIFT kena banyak biaya:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink">
              <li>biaya kirim dari bank pengirim,</li>
              <li>biaya bank perantara (koresponden) yang memotong di tengah jalan,</li>
              <li>
                <strong>potongan bank penerima</strong> (sekitar ${US_INCOMING_WIRE_FEE}) setiap kali dana masuk ke bank AS,
              </li>
              <li>dan untuk Rupiah, kurs bank yang lebih jelek.</li>
            </ul>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Selalu pakai aplikasi transfer di bawah ini. Pengecualiannya: dari Mandiri Multicurrency ke rekening bank
              AS milikmu sendiri, pakai fitur <strong>Transfer Valas</strong> di Livin&apos; (tujuan USD Amerika Serikat)
              yang biayanya kecil, sekitar ${MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")} per transfer. Lihat bagian{" "}
              <a href="#tarik-tunai" className="font-semibold underline">
                Tarik tunai
              </a>
              .
            </p>
          </div>

          <h3 className="mt-6 flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-gold sm:mt-8">
            Rupiah → Dollar
            <span className="h-px flex-1 bg-line" />
          </h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {idrToUsd.map((b) => (
              <BankCard key={b.id} bank={b} />
            ))}
          </div>

          <h3 className="mt-8 flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-gold">
            Dollar → Rupiah
            <span className="h-px flex-1 bg-line" />
          </h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {usdToIdr.map((b) => (
              <BankCard key={b.id} bank={b} />
            ))}
          </div>

          <div className="mt-6 rounded-lg border border-brand/30 bg-brand-soft px-4 py-4 sm:px-5">
            <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-brand">
              <Icon name="bulb" className="h-4 w-4" />
              Tips memilih
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
              <li>
                Bandingkan <strong>jumlah yang diterima</strong>, bukan hanya biayanya. Kurs yang jelek bisa lebih mahal
                daripada biaya kirim.
              </li>
              <li>Cek kuotasi di kedua aplikasi pada hari dan jam yang sama, karena kurs bergerak terus.</li>
              <li>Kirim sekali dalam jumlah besar lebih hemat daripada berkali-kali, karena ada biaya tetap per transfer.</li>
              <li>
                Daftar dan selesaikan verifikasi identitas sebelum benar-benar butuh, karena verifikasi bisa makan waktu
                beberapa hari.
              </li>
            </ul>
          </div>
        </section>


        {/* Unduh aplikasi */}
        <section id="aplikasi" className="scroll-mt-20 pt-10 sm:pt-14">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Unduh aplikasi</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Semua aplikasi yang disebut di halaman ini, langsung ke toko resminya.
          </p>
          <ul className="mt-5 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface sm:mt-7">
            {downloadList.map((app) => (
              <li
                key={app.name}
                className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <span className="text-sm font-semibold text-ink">{app.name}</span>
                <StoreLinks app={app} />
              </li>
            ))}
          </ul>
        </section>

        {/* Alur */}
        <section className="pt-10 sm:pt-14">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Alur yang disarankan</h2>
          <ol className="mt-5 border-t border-line sm:mt-7">
            {steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[auto_1fr] gap-x-4 border-b border-line py-4 sm:gap-x-6 sm:py-5">
                <span className="tnum font-display text-base font-semibold text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block font-display text-[1.05rem] font-semibold text-ink">{s.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="pt-10 sm:pt-14">
          <div className="rounded-lg border border-warn/30 bg-warn-soft px-4 py-4 sm:px-5">
            <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-warn">
              <Icon name="alert" className="h-4 w-4" />
              Perlu dicek ulang
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
              <li>Besaran living allowance, jadwal pencairan, dan jalur penyerahan data rekening untuk angkatanmu.</li>
              <li>Apakah pencairan dalam USD ke rekening valas bank Indonesia diterima untuk program yang kamu ikuti.</li>
              <li>Biaya bulanan, setoran awal, dan biaya tarik tunai luar negeri Mandiri Multicurrency di tabel biaya terbaru.</li>
              <li>Biaya Transfer Valas Livin&apos; ke rekening bank AS (tampil di layar konfirmasi sebelum kirim).</li>
              <li>Batas tarik tunai harian kartu debit Mandiri di luar negeri.</li>
              <li>Promo, biaya bulanan, dan syarat pembukaan rekening di situs resmi Chase, Wells Fargo, dan Bank of America.</li>
            </ul>
          </div>
        </section>

        <p className="mt-10 border-t border-line pt-6 sm:mt-12 text-xs leading-relaxed text-ink-subtle">
          Ini catatan persiapan dari alumni, bukan saran keuangan resmi LPDP, Bank Mandiri, atau bank AS mana pun. Lihat
          juga tahap{" "}
          <Link href="/tahap/budget-keuangan" className="underline hover:text-brand">
            Budget &amp; Keuangan
          </Link>{" "}
          untuk estimasi biaya hidup.
        </p>
        </FeeProvider>
      </main>
    </div>
  );
}
