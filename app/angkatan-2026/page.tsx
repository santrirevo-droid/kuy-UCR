import Link from "next/link";
import { archiveInfo, archivePages, archiveStages, ARCHIVE_BASE } from "@/lib/archive";
import { stageNumber } from "@/lib/stages";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import UserBadge from "@/components/UserBadge";

export const metadata = {
  title: "Arsip Angkatan 2026",
  description:
    "Catatan kerja rombongan PKUMI–LPDP angkatan 2026 di UC Riverside: jadwal, kepengurusan, housing, tagihan, dan album kegiatan.",
};

export default function ArchiveHome() {
  const facts = [
    { label: "Angkatan", value: archiveInfo.label },
    { label: "Periode", value: archiveInfo.period },
    { label: "Rombongan", value: archiveInfo.participants },
    { label: "Catatan", value: `${archiveStages.length} bagian` },
  ];

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/" className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition hover:text-ink">
            <Icon name="arrow-left" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <Logo size={30} />
            <span className="font-display tracking-tight">Panduan Kuy, UCR!</span>
          </Link>
          <div className="flex items-center gap-2">
            <UserBadge />
            <SiteSearch />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6">
        <section className="animate-rise border-b border-line py-9 sm:py-16">
          <p className="flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-gold">
            <span className="h-px w-8 bg-gold/50" />
            Arsip · {archiveInfo.program}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-display-sm font-semibold text-ink sm:mt-6 sm:text-display-md">
            Catatan kerja {archiveInfo.label}.
          </h1>
          <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-ink-muted sm:text-lg">
            Dokumen yang dipakai rombongan selama program berjalan, disimpan apa adanya: tanggal, nama pengurus,
            rute tiket, housing, sampai tagihan bulanan. Untuk persiapan angkatan berikutnya, pakai{" "}
            <Link href="/" className="font-semibold text-brand underline-offset-2 hover:underline">
              panduan umum
            </Link>
            ; arsip ini berguna sebagai contoh nyata.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:mt-10 sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="bg-surface px-4 py-3.5">
                <dt className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{f.label}</dt>
                <dd className="mt-1.5 text-sm font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {archivePages.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="group flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3.5 transition hover:border-brand/40 hover:bg-brand-soft"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line text-brand">
                  <Icon name={p.icon} className="h-[1.05rem] w-[1.05rem]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink">{p.title}</span>
                  <span className="block text-xs text-ink-muted">{p.subtitle}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-ink sm:text-display-sm">Catatan per tahap</h2>
            <span className="tnum text-xs font-medium uppercase tracking-eyebrow text-ink-subtle">Baca-saja</span>
          </div>

          <ol className="mt-5 border-t border-line sm:mt-7">
            {archiveStages.map((s, i) => (
              <li key={s.slug}>
                <Link
                  href={`${ARCHIVE_BASE}/catatan/${s.slug}`}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 border-b border-line px-2 py-4 transition-colors hover:bg-surface sm:gap-x-6 sm:px-4"
                >
                  <span className="flex items-center gap-3 sm:gap-4">
                    <span className="tnum w-6 font-display text-base font-semibold text-ink-subtle transition-colors group-hover:text-gold">
                      {stageNumber(i)}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-ink-muted transition-colors group-hover:border-brand/40 group-hover:bg-brand-soft group-hover:text-brand">
                      <Icon name={s.icon} className="h-[1.15rem] w-[1.15rem]" />
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[1.02rem] font-semibold text-ink">{s.title}</span>
                    <span className="mt-0.5 block text-sm text-ink-muted">
                      {s.subtitle} <span className="text-gold">· {s.when}</span>
                    </span>
                  </span>
                  <Icon
                    name="arrow-right"
                    className="h-4 w-4 text-ink-subtle opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-brand group-hover:opacity-100"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <p className="max-w-2xl text-xs leading-relaxed text-ink-subtle">
            Arsip internal rombongan {archiveInfo.label}. Angka, aturan, dan kontak di dalamnya berlaku pada saat
            itu dan bisa sudah berubah. Bukan dokumen resmi LPDP/UCR/Kemenag.
          </p>
        </div>
      </footer>
    </div>
  );
}
