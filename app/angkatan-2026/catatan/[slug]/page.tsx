import { notFound } from "next/navigation";
import Link from "next/link";
import { archiveInfo, archiveStages, getArchiveStageIndex, ARCHIVE_BASE, ARCHIVE_ID } from "@/lib/archive";
import { stageNumber } from "@/lib/stages";
import { getArchiveMarkdown } from "@/lib/content";
import { getCurrentUser } from "@/lib/session";
import { getArchiveProgress, countChecklistItems } from "@/lib/progress";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import UserBadge from "@/components/UserBadge";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const idx = getArchiveStageIndex(params.slug);
  if (idx === -1) return {};
  return { title: `${archiveStages[idx].title} · Arsip 2026`, description: archiveStages[idx].subtitle };
}

export default async function ArchiveNotePage({ params }: { params: { slug: string } }) {
  const idx = getArchiveStageIndex(params.slug);
  if (idx === -1) notFound();

  const stage = archiveStages[idx];
  const content = await getArchiveMarkdown(ARCHIVE_ID, stage.slug);
  const prev = idx > 0 ? archiveStages[idx - 1] : null;
  const next = idx < archiveStages.length - 1 ? archiveStages[idx + 1] : null;

  const user = await getCurrentUser();
  const totalItems = countChecklistItems(content);
  const doneItems = user && totalItems > 0 ? await getArchiveProgress(user.username, stage.slug) : [];

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link href={ARCHIVE_BASE} className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition hover:text-ink">
            <Icon name="arrow-left" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <Logo size={28} />
            <span className="font-display tracking-tight">Arsip 2026</span>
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

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-gold/30 bg-gold-soft px-4 py-3 text-sm leading-relaxed text-ink">
          <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <span>
            Ini catatan {archiveInfo.label} ({archiveInfo.period}), disimpan apa adanya. Tanggal, harga, dan kontak
            bisa sudah berubah. Versi umumnya ada di{" "}
            <Link href="/" className="font-semibold text-brand hover:underline">
              panduan utama
            </Link>
            .
          </span>
        </div>

        <header className="animate-rise border-b border-line pb-6 sm:pb-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-surface text-brand">
              <Icon name={stage.icon} className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                Catatan {stageNumber(idx)} dari {stageNumber(archiveStages.length - 1)}
              </span>
              <span className="mt-0.5 text-sm font-medium text-gold">{stage.when}</span>
            </span>
          </div>
          <h1 className="mt-4 font-display text-display-xs font-semibold text-ink sm:mt-6 sm:text-display-md">{stage.title}</h1>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-muted sm:text-lg">{stage.subtitle}</p>
          {user && totalItems > 0 && (
            <p className="tnum mt-5 text-xs text-ink-muted">
              Centangan Anda waktu itu: <span className="font-semibold text-ink">{doneItems.length}</span> dari {totalItems}{" "}
              item (baca-saja).
            </p>
          )}
        </header>

        <div className="mt-7 sm:mt-10">
          <MarkdownRenderer
            source={content}
            tracker={user ? { stageSlug: stage.slug, initialDone: doneItems, readOnly: true } : undefined}
          />
        </div>

        <nav className="mt-16 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
          {prev ? (
            <Link href={`${ARCHIVE_BASE}/catatan/${prev.slug}`} className="group flex flex-col gap-1 bg-surface px-5 py-4 transition hover:bg-surface-2">
              <span className="inline-flex items-center gap-1.5 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                <Icon name="arrow-left" className="h-3 w-3" />
                Sebelumnya
              </span>
              <span className="font-display text-[0.95rem] font-semibold text-ink group-hover:text-brand">{prev.title}</span>
            </Link>
          ) : (
            <div className="hidden bg-surface sm:block" />
          )}
          <Link
            href={next ? `${ARCHIVE_BASE}/catatan/${next.slug}` : ARCHIVE_BASE}
            className="group flex flex-col items-end gap-1 bg-surface px-5 py-4 text-right transition hover:bg-surface-2"
          >
            <span className="inline-flex items-center gap-1.5 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
              {next ? "Selanjutnya" : "Selesai"}
              <Icon name="arrow-right" className="h-3 w-3" />
            </span>
            <span className="font-display text-[0.95rem] font-semibold text-ink group-hover:text-brand">
              {next ? next.title : "Kembali ke beranda arsip"}
            </span>
          </Link>
        </nav>
      </main>
    </div>
  );
}
