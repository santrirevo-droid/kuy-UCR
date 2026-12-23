import Link from "next/link";
import { getAllLuggage, people, type LuggageEntry } from "@/lib/luggage";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import LuggageBoard from "@/components/LuggageBoard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Barang Bawaan Pulang · Arsip 2026",
  description: "Form daftar barang bawaan pulang peserta S2 angkatan 2026: tiap peserta mengisi barang yang dibawa.",
};

export default async function LuggagePage() {
  let entries: Record<string, LuggageEntry> = {};
  let dbError = false;
  try {
    entries = await getAllLuggage();
  } catch {
    dbError = true;
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link href="/angkatan-2026" className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition hover:text-ink">
            <Icon name="arrow-left" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <Logo size={28} />
            <span className="font-display tracking-tight">Arsip 2026</span>
          </Link>
          <div className="flex items-center gap-2">
            <SiteSearch />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-14">
        <header className="animate-rise pb-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-surface text-brand">
              <Icon name="suitcase" className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Angkatan 2026 · Kepulangan S2</span>
              <span className="mt-0.5 text-sm font-medium text-gold">Diisi masing-masing peserta</span>
            </span>
          </div>
          <h1 className="mt-4 font-display text-display-xs font-semibold text-ink sm:mt-6 sm:text-display-md">Barang Bawaan Pulang</h1>
          <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink-muted sm:text-lg">
            Daftar barang yang dibawa tiap peserta S2 (11 orang) saat pulang ke Indonesia, supaya koordinasi bagasi, titipan, dan
            kelebihan berat lebih mudah. Siapa pun bisa mengisi atau membantu mengisikan untuk nama di daftar.
          </p>
        </header>

        <LuggageBoard people={people} initialEntries={entries} dbError={dbError} />
      </main>
    </div>
  );
}
