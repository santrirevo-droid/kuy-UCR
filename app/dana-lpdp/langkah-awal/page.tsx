import Link from "next/link";
import { getStepVideos } from "@/lib/content";
import { youtubeId } from "@/lib/youtube";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import UserBadge from "@/components/UserBadge";

// Link video diambil dari content/halaman/langkah-awal-video.json lewat GitHub,
// jadi video bisa ditambahkan tanpa deploy ulang.
export const revalidate = 300;

export const metadata = {
  title: "Langkah Pertama Keuangan di AS",
  description:
    "Urutan hal yang dikerjakan pertama kali setelah tiba di AS: nomor HP Amerika (Tello), lalu rekening Chase, Wells Fargo, dan Bank of America, lengkap dengan video panduan.",
};

const TELLO_REFERRAL_CODE = "P3RGHSQ6";
const TELLO_REFERRAL_URL = `https://tello.com/account/register?_referral=${TELLO_REFERRAL_CODE}`;

type LinkItem = { href: string; label: string; internal?: boolean };

type Step = {
  id: string;
  title: string;
  tag: string;
  why: string;
  prepare: string[];
  todo: string[];
  links: LinkItem[];
  tip?: string;
};

const steps: Step[] = [
  {
    id: "tello",
    title: "Punya nomor HP Amerika",
    tag: "Paling krusial",
    why: "Hampir semua urusan berikutnya butuh nomor AS: kode OTP saat membuka dan masuk aplikasi bank, Zelle untuk patungan, sampai daftar akun kampus. Tanpa nomor AS, pembukaan rekening sering tertahan. Kami memakai Tello.",
    prepare: [
      "HP tidak terkunci operator (unlocked) dan mendukung eSIM atau jaringan T-Mobile",
      "Email aktif",
      "Kartu debit/kredit untuk bayar paket (kartu Indonesia kadang ditolak, siapkan cadangan)",
    ],
    todo: [
      "Daftar akun Tello lewat link referral di bawah supaya dapat kredit untuk pesanan pertama",
      "Pilih paket bulanan sesuai kebutuhan data",
      "Pilih nomor dengan kode area 951 (Riverside)",
      "Aktifkan eSIM. Bisa dilakukan sebelum berangkat, jadi nomor sudah siap saat mendarat",
      "Catat nomor AS Anda dan pakai untuk semua pendaftaran bank",
    ],
    links: [
      { href: TELLO_REFERRAL_URL, label: "Daftar Tello (referral)" },
      { href: "/dana-lpdp#nomor-us", label: "Detail Tello di halaman Dana LPDP", internal: true },
    ],
  },
  {
    id: "chase",
    title: "Buka rekening Chase",
    tag: "Rekening pusat",
    why: "Chase menjadi rekening utama di AS: tempat menerima transfer dari Mandiri Multicurrency, tarik tunai gratis di ATM Chase dekat kampus, dan Zelle. Bank lain nanti diisi dari Chase.",
    prepare: [
      "Paspor dan visa J-1",
      "DS-2019 dan cetakan I-94",
      "Alamat tinggal di AS (kontrak sewa atau surat dari kampus)",
      "Nomor HP AS dari langkah 1",
      "Identitas kedua, misalnya kartu mahasiswa UCR",
    ],
    todo: [
      "Ambil kupon bonus Chase dulu di halaman penawaran Chase. Tanpa kupon, bonus tidak berlaku",
      "Datang ke cabang Chase (pembukaan tanpa SSN umumnya harus di cabang) dan buka Chase Total Checking dengan kupon tadi",
      "Pasang aplikasi Chase Mobile dan aktifkan Zelle",
      "Isi saldo dari Mandiri Multicurrency lewat Transfer Valas Livin'",
      "Pahami syarat bebas biaya bulanan supaya tidak terpotong",
    ],
    links: [
      { href: "https://www.chase.com/personal/checking", label: "Situs resmi Chase" },
      { href: "/dana-lpdp#tarik-tunai", label: "Alamat cabang Chase terdekat", internal: true },
      { href: "/dana-lpdp/bonus-bank#chase-total-checking", label: "Detail bonus Chase", internal: true },
    ],
  },
  {
    id: "wellsfargo",
    title: "Buka rekening Wells Fargo",
    tag: "Bonus paling ringan",
    why: "Syarat bonus Wells Fargo biasanya ringan dan dananya bisa dikirim dari Chase, jadi cocok dibuka setelah Chase aktif.",
    prepare: ["Dokumen yang sama dengan Chase", "Kode penawaran bonus Wells Fargo", "Setoran awal kecil"],
    todo: [
      "Ambil kode penawaran di situs Wells Fargo",
      "Buka Everyday Checking online atau di cabang dengan kode tersebut",
      "Tautkan Wells Fargo ke Chase dua arah (di aplikasi masing-masing)",
      "Kirim dana dari Chase lewat ACH sampai syarat direct deposit terpenuhi",
    ],
    links: [
      { href: "https://www.wellsfargo.com/checking/", label: "Situs resmi Wells Fargo" },
      { href: "/dana-lpdp/bonus-bank#wells-fargo-everyday-checking", label: "Detail bonus Wells Fargo", internal: true },
    ],
  },
  {
    id: "bofa",
    title: "Buka rekening Bank of America",
    tag: "Bonus bertingkat",
    why: "BofA menerima nasabah non-warga AS dengan paspor dan identitas kedua. Bonusnya bertingkat sesuai total setoran, dan dana bisa diputar dari Chase.",
    prepare: ["Paspor sebagai identitas utama", "Identitas kedua, misalnya DS-2019 atau kartu mahasiswa", "Alamat fisik di AS"],
    todo: [
      "Cek penawaran bonus yang sedang aktif dan pastikan promonya tercatat saat membuka rekening",
      "Buat janji temu di cabang BofA",
      "Saat ditanya formulir pajak, serahkan W-8BEN, bukan W-9",
      "Tautkan ke Chase dan putar dana sesuai syarat bonus",
    ],
    links: [
      { href: "https://info.bankofamerica.com/en/international/professional-bank-account", label: "Panduan non-warga AS (BofA)" },
      { href: "/dana-lpdp/bonus-bank#bank-of-america-advantage-plus", label: "Detail bonus BofA", internal: true },
    ],
  },
];

function Video({ url, title }: { url?: string; title: string }) {
  const id = youtubeId(url);
  if (!id) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-surface-2/60 text-ink-subtle">
        <Icon name="camera" className="h-6 w-6" />
        <span className="text-sm font-semibold">Video menyusul</span>
      </div>
    );
  }
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg border border-line bg-black">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
        title={title}
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

function StepLink({ l }: { l: LinkItem }) {
  const cls =
    "inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand";
  return l.internal ? (
    <Link href={l.href} className={cls}>
      {l.label}
      <Icon name="arrow-right" className="h-3.5 w-3.5" />
    </Link>
  ) : (
    <a href={l.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {l.label}
      <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
    </a>
  );
}

export default async function LangkahAwalPage() {
  const videos = await getStepVideos();

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link href="/dana-lpdp" className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition hover:text-ink">
            <Icon name="arrow-left" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <Logo size={28} />
            <span className="font-display tracking-tight">Rekening Dana LPDP</span>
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

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-16">
        <header className="animate-rise border-b border-line pb-7 sm:pb-10">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md border border-brand/30 bg-brand-soft text-brand">
              <Icon name="flag" className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Keuangan Peserta</span>
              <span className="mt-0.5 text-sm font-medium text-gold">Dikerjakan di minggu pertama</span>
            </span>
          </div>
          <h1 className="mt-4 font-display text-display-xs font-semibold text-ink sm:mt-6 sm:text-display-md">
            Langkah Pertama Keuangan di AS
          </h1>
          <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink-muted sm:text-lg">
            Urutan yang menurut pengalaman kami paling lancar: punya nomor Amerika dulu, baru membuka rekening bank satu per
            satu. Tiap langkah dilengkapi video panduan.
          </p>

          <ol className="mt-6 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:mt-9 sm:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex h-full items-start gap-3 bg-surface px-4 py-3.5 transition hover:bg-surface-2">
                  <span className="tnum flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-brand-on">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-snug text-ink">{s.title}</span>
                    <span className="mt-0.5 block text-xs text-ink-subtle">{s.tag}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </header>

        <div className="mt-8 space-y-8 sm:mt-12 sm:space-y-12">
          {steps.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <div className="flex items-center gap-3">
                <span className="tnum flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand font-display text-base font-bold text-brand-on">
                  {i + 1}
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{s.title}</h2>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-gold">{s.tag}</p>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface shadow-subtle">
                <div className="p-4 sm:p-5">
                  <Video url={videos[s.id]} title={`Video: ${s.title}`} />
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-muted">{s.why}</p>
                </div>

                {s.id === "tello" && (
                  <div className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold/50 bg-gold-soft px-4 py-3 sm:mx-5">
                    <span>
                      <span className="block text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Kode referral Tello</span>
                      <span className="tnum font-display text-lg font-semibold tracking-wide text-ink">{TELLO_REFERRAL_CODE}</span>
                    </span>
                    <a
                      href={TELLO_REFERRAL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-on transition hover:bg-brand-hover"
                    >
                      Daftar lewat referral
                      <Icon name="arrow-up-right" className="h-4 w-4" />
                    </a>
                  </div>
                )}

                <div className="grid gap-px border-t border-line bg-line sm:grid-cols-[2fr_3fr]">
                  <div className="bg-surface px-4 py-4 sm:px-5">
                    <p className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Siapkan</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-ink">
                      {s.prepare.map((x) => (
                        <li key={x} className="flex gap-2">
                          <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-surface px-4 py-4 sm:px-5">
                    <p className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Yang dilakukan</p>
                    <ol className="mt-2 space-y-1.5 text-sm text-ink">
                      {s.todo.map((x, j) => (
                        <li key={x} className="flex gap-2.5">
                          <span className="tnum w-4 shrink-0 text-right text-ink-subtle">{j + 1}.</span>
                          {x}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-line bg-surface-2/50 px-4 py-3 sm:px-5">
                  {s.links.map((l) => (
                    <StepLink key={l.href} l={l} />
                  ))}
                </div>
              </div>
            </section>
          ))}

          <section className="rounded-xl border border-dashed border-line-strong bg-surface/50 px-5 py-6 text-center">
            <p className="font-display text-lg font-semibold text-ink">Langkah berikutnya menyusul</p>
            <p className="mx-auto mt-1 max-w-lg text-sm text-ink-muted">
              Bank dan promo lain akan ditambahkan bertahap. Sementara itu, lihat rangkuman lengkap di halaman Bonus Bank AS.
            </p>
            <Link
              href="/dana-lpdp/bonus-bank"
              className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-gold/50 bg-gold-soft px-4 py-2 text-sm font-semibold text-ink transition hover:border-gold"
            >
              Buka Bonus Bank AS
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </section>
        </div>

        <p className="mt-12 border-t border-line pt-6 text-xs leading-relaxed text-ink-subtle">
          Disusun dari pengalaman peserta. Syarat, biaya, dan promo bank berubah sewaktu-waktu, jadi selalu cek ulang di
          situs resmi masing-masing sebelum membuka rekening. Bukan saran keuangan resmi.
        </p>
      </main>
    </div>
  );
}
