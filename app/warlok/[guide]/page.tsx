import { notFound } from "next/navigation";
import Link from "next/link";
import { getWarlokGuide, guideStats, warlokGuides, WARLOK_SNAPSHOT } from "@/lib/warlok";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import WarlokGuideView from "@/components/WarlokGuideView";

export function generateStaticParams() {
  return warlokGuides.map((g) => ({ guide: g.slug }));
}

export function generateMetadata({ params }: { params: { guide: string } }) {
  const g = getWarlokGuide(params.guide);
  if (!g) return {};
  return { title: `Jadi Warlok · ${g.name}`, description: g.subtitle };
}

export default function WarlokGuidePage({ params }: { params: { guide: string } }) {
  const guide = getWarlokGuide(params.guide);
  if (!guide) notFound();
  const st = guideStats(guide);
  const other = warlokGuides.find((g) => g.slug !== params.guide);
  const otherGuide = other ? getWarlokGuide(other.slug) : null;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/warlok" className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition hover:text-ink">
            <Icon name="arrow-left" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <Logo size={28} />
            <span className="font-display tracking-tight">Jadi Warlok</span>
          </Link>
          <div className="flex items-center gap-2">
            {other && otherGuide && (
              <Link
                href={`/warlok/${other.slug}`}
                className="hidden h-9 items-center gap-1.5 rounded-md border border-line px-3 text-sm font-semibold text-ink-muted transition hover:border-brand hover:text-brand sm:inline-flex"
              >
                Ke {otherGuide.name}
              </Link>
            )}
            <SiteSearch />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <section className="py-8 sm:py-12">
          <p className="flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-gold">
            <span className="h-px w-8 bg-gold/50" />
            Jadi Warlok · {guide.flag}
          </p>
          <h1 className="mt-3 font-display text-display-xs font-semibold text-ink sm:text-display-md">{guide.name}</h1>
          <p className="mt-2 text-[0.95rem] text-ink-muted sm:text-lg">{guide.subtitle}</p>
          <p className="tnum mt-3 text-xs text-ink-subtle">
            {st.sections} bagian · {st.entries} entri · snapshot {WARLOK_SNAPSHOT}
          </p>
        </section>

        <WarlokGuideView guide={guide} />
      </main>
    </div>
  );
}
