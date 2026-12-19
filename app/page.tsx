import Link from "next/link";
import { stages } from "@/lib/stages";
import { ARCHIVE_BASE, archiveInfo } from "@/lib/archive";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import UserBadge from "@/components/UserBadge";
import RouteMap from "@/components/RouteMap";
import HeroSlider, { type HeroSlide } from "@/components/HeroSlider";
import { getCurrentUser } from "@/lib/session";
import { getRouteProgress, type RouteProgress } from "@/lib/route-progress";

const facts = [
  { label: "Institusi", value: "UC Riverside" },
  { label: "Lokasi", value: "Riverside, California" },
  { label: "Durasi umum", value: "±3 bulan" },
  { label: "Tahapan", value: `${stages.length} bagian` },
];

const heroSlides: HeroSlide[] = [
  {
    src: "/hero/rombongan-ucr.webp",
    alt: "Rombongan PKUMI–LPDP berfoto di depan tulisan UCR dan Bell Tower UC Riverside",
    caption: "Rombongan angkatan 2026 di depan Bell Tower UCR",
    position: "center 68%",
  },
  {
    src: "/hero/kebersamaan.webp",
    alt: "Rombongan PKUMI–LPDP berkumpul di ruang tengah salah satu rumah di Riverside",
    caption: "Kumpul malam di salah satu rumah rombongan, Riverside",
    position: "center 72%",
  },
];

const navLinks = [
  { href: "#tahapan", label: "Rute perjalanan" },
  { href: "/warlok", label: "Jadi Warlok" },
  { href: "/dana-lpdp", label: "Dana LPDP" },
  { href: ARCHIVE_BASE, label: "Arsip 2026" },
];

export default async function Home() {
  const user = await getCurrentUser();
  let progress: RouteProgress | null = null;
  if (user) {
    try {
      progress = await getRouteProgress(user.username);
    } catch {
      progress = null;
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      {/* ——— Banner selebar layar, header menumpang di atasnya ——— */}
      <section className="relative isolate flex min-h-[560px] flex-col overflow-hidden bg-[#0b1a33] sm:min-h-[640px] lg:min-h-[78vh]">
        <HeroSlider slides={heroSlides} />

        <header className="relative z-20">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="rounded-full bg-white/95 p-0.5 shadow-card">
                <Logo size={32} />
              </span>
              <span className="font-display text-lg font-semibold tracking-tight text-white">Kuy, UCR!</span>
            </Link>
            <nav className="hidden items-center gap-1 md:flex">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-white/85 transition hover:bg-white/10 hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <UserBadge />
              <SiteSearch variant="hero" />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pb-32 pt-6 text-center sm:px-6">
          <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[0.7rem] font-semibold uppercase tracking-eyebrow text-white/90 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            PKUMI–LPDP × UC Riverside
          </p>
          <h1 className="animate-rise mt-5 font-display text-[2.1rem] font-semibold leading-[1.1] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.35)] sm:text-display-md lg:text-display-lg">
            Ahlan wa sahlan,
            <br />
            calon keluarga Riverside!
          </h1>
          <p className="animate-rise mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-white/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.35)] sm:text-lg">
            Selamat ya, sudah terpilih ikut short course di UC Riverside! Kami rombongan yang lebih dulu berangkat
            ingin berbagi bekal: dari serunya urus visa, deg-degan di bandara, cari makanan halal di Riverside, sampai
            menyusun laporan setelah pulang. Pelan-pelan saja, ikuti tahap demi tahap, dan semoga perjalananmu lancar.
          </p>

          <div className="animate-rise mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/tahap/${stages[0].slug}`}
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:brightness-110"
            >
              Yuk, mulai dari sini
              <Icon name="arrow-right" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#tahapan"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Lihat rute perjalanan
            </a>
          </div>
        </div>
      </section>

      {/* ——— Fakta & pintasan, menumpang sedikit di bawah banner ——— */}
      <section className="relative z-10 -mt-10 px-4 sm:-mt-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line shadow-card sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="bg-surface px-5 py-4">
                <dt className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{f.label}</dt>
                <dd className="mt-1.5 text-sm font-semibold text-ink sm:text-base">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <Link
              href="/warlok"
              className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-5 py-4 transition hover:border-brand/40 hover:bg-brand-soft"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-brand">
                  <Icon name="chat" className="h-[1.1rem] w-[1.1rem]" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">Jadi Warlok</span>
                  <span className="block text-xs text-ink-muted">Bahasa gaul & kebiasaan lokal Amerika dan Riverside</span>
                </span>
              </span>
              <Icon name="arrow-right" className="h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
            </Link>
            <Link
              href="/dana-lpdp"
              className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-5 py-4 transition hover:border-brand/40 hover:bg-brand-soft"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-brand">
                  <Icon name="building" className="h-[1.1rem] w-[1.1rem]" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">Dana LPDP &amp; Pilihan Rekening</span>
                  <span className="block text-xs text-ink-muted">Hitung biaya kurs & tarik tunai sebelum memilih rekening</span>
                </span>
              </span>
              <Icon name="arrow-right" className="h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
            </Link>
            <Link
              href={ARCHIVE_BASE}
              className="group flex items-center justify-between gap-4 rounded-xl border border-dashed border-gold/50 bg-gold-soft/40 px-5 py-4 transition hover:border-gold hover:bg-gold-soft"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/40 text-gold">
                  <Icon name="clock" className="h-[1.1rem] w-[1.1rem]" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">Arsip {archiveInfo.label}</span>
                  <span className="block text-xs text-ink-muted">Intip catatan asli kami: jadwal, housing, tagihan, album</span>
                </span>
              </span>
              <Icon name="arrow-right" className="h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-gold" />
            </Link>
          </div>
        </div>
      </section>

      {/* ——— Rute perjalanan, pita latar selebar layar ——— */}
      <section id="tahapan" className="mt-12 scroll-mt-4 bg-brand-soft/50 py-12 sm:mt-16 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-display-sm">Rute Perjalanan</h2>
            <div className="mx-auto mt-3 h-1.5 w-28 rounded-full bg-brand" />
            <p className="mx-auto mt-4 max-w-xl text-sm text-ink-muted sm:text-[0.95rem]">
              {stages.length} pemberhentian, dari menyiapkan berkas sampai kembali ke tanah air. Klik tiap tahap untuk
              membaca isinya.
            </p>
            <div className="mt-3">
              {progress ? (
                <span className="tnum text-xs font-medium uppercase tracking-eyebrow text-ink-subtle">
                  Checklist kamu{" "}
                  <span className="font-display text-sm normal-case tracking-normal text-ink">
                    {progress.doneItems}/{progress.totalItems}
                  </span>
                </span>
              ) : (
                <Link
                  href="/masuk"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-brand"
                >
                  <Icon name="lock" className="h-3.5 w-3.5" />
                  Masuk supaya posisimu di rute tersimpan
                </Link>
              )}
            </div>
          </div>

          <div className="mt-8 sm:mt-10">
            <RouteMap stages={stages} progress={progress} />
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="flex items-center gap-2">
            <Logo size={26} />
            <span className="font-display text-sm font-semibold text-ink">Kuy, UCR!</span>
          </span>
          <p className="max-w-2xl text-xs leading-relaxed text-ink-subtle sm:text-right">
            Disusun dengan sepenuh hati oleh alumni rombongan PKUMI–LPDP di UC Riverside. Bukan dokumen resmi LPDP,
            UCR, atau Kemenag; aturan visa, tarif, dan prosedur bisa berubah, jadi tetap cek ulang ke sumber resmi ya.
          </p>
        </div>
      </footer>
    </div>
  );
}
