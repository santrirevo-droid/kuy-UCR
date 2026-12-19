import Link from "next/link";
import { getWarlokGuide, guideStats, warlokGuides, WARLOK_SNAPSHOT } from "@/lib/warlok";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import UserBadge from "@/components/UserBadge";

export const metadata = {
  title: "Jadi Warlok",
  description:
    "Bahasa gaul, kebiasaan sehari-hari, merek, dan rujukan budaya supaya cepat nyambung dengan warga lokal di Riverside, dan bisa bercerita tentang Indonesia.",
};

export default function WarlokHome() {
  const guides = warlokGuides
    .map((m) => ({ meta: m, guide: getWarlokGuide(m.slug) }))
    .filter((g): g is { meta: (typeof warlokGuides)[number]; guide: NonNullable<ReturnType<typeof getWarlokGuide>> } => !!g.guide);

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition hover:text-ink">
            <Icon name="arrow-left" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <Logo size={30} />
            <span className="font-display tracking-tight">Kuy, UCR!</span>
          </Link>
          <div className="flex items-center gap-2">
            <UserBadge />
            <SiteSearch />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <section className="animate-rise py-10 sm:py-16">
          <p className="flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-gold">
            <span className="h-px w-8 bg-gold/50" />
            Pedoman menjadi warga lokal
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-display-sm font-semibold text-ink sm:text-display-md">
            Jadi warlok, bukan sekadar turis.
          </h1>
          <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-ink-muted sm:text-lg">
            Kumpulan bahasa gaul, kebiasaan sehari-hari, merek, dan obrolan hangat yang bikin kamu cepat nyambung dengan
            orang Riverside. Ada juga versi Indonesia, buat bahan cerita waktu teman kampus bertanya soal tanah air.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {guides.map(({ meta, guide }) => {
              const st = guideStats(guide);
              return (
                <Link
                  key={meta.slug}
                  href={`/warlok/${meta.slug}`}
                  className="group flex flex-col rounded-xl border border-line bg-surface p-5 shadow-subtle transition hover:border-brand/40 hover:shadow-card sm:p-6"
                >
                  <span className="flex items-center justify-between">
                    <span className="rounded-md border border-line bg-surface-2 px-2 py-1 font-display text-xs font-semibold tracking-wide text-ink-muted">
                      {guide.flag}
                    </span>
                    <Icon name="arrow-right" className="h-4 w-4 text-ink-subtle transition group-hover:translate-x-0.5 group-hover:text-brand" />
                  </span>
                  <span className="mt-4 font-display text-xl font-semibold text-ink group-hover:text-brand">{guide.name}</span>
                  <span className="mt-0.5 text-sm font-medium text-gold">{guide.subtitle}</span>
                  <span className="mt-3 text-sm leading-relaxed text-ink-muted">{meta.blurb}</span>
                  <span className="tnum mt-5 flex gap-4 border-t border-line pt-4 text-xs text-ink-subtle">
                    <span>
                      <span className="font-semibold text-ink">{st.sections}</span> bagian
                    </span>
                    <span>
                      <span className="font-semibold text-ink">{st.entries}</span> entri
                    </span>
                  </span>
                  <span className="mt-4 flex flex-wrap gap-1.5">
                    {guide.parts
                      .flatMap((p) => p.clusters)
                      .filter((c) => c.title !== "Umum")
                      .slice(0, 6)
                      .map((c) => (
                        <span key={c.title} className="rounded-full border border-line px-2 py-0.5 text-[0.68rem] text-ink-muted">
                          {c.title}
                        </span>
                      ))}
                  </span>
                </Link>
              );
            })}
          </div>

          <p className="mt-6 flex max-w-3xl items-start gap-2.5 rounded-lg border border-gold/30 bg-gold-soft px-4 py-3 text-sm leading-relaxed text-ink">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <span>
              Snapshot pengetahuan: {WARLOK_SNAPSHOT}. Bahasa gaul, harga, tokoh, dan isu terkini cepat berubah, jadi
              anggap ini bekal awal untuk mulai ngobrol, bukan kamus resmi.
            </span>
          </p>
        </section>
      </main>
    </div>
  );
}
