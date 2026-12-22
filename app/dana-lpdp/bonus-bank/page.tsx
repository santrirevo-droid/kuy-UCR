import Link from "next/link";
import { getPageMarkdown } from "@/lib/content";
import { headingSlug } from "@/lib/slug";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SiteSearch from "@/components/SiteSearch";
import UserBadge from "@/components/UserBadge";
import MarkdownRenderer from "@/components/MarkdownRenderer";

// Isi diambil dari content/halaman/bonus-bank.md (lewat GitHub), jadi bisa
// diperbarui tanpa mengubah kode.
export const revalidate = 300;

export const metadata = {
  title: "Bonus Bank AS",
  description:
    "Rangkuman promo bonus pembukaan rekening bank AS untuk peserta J-1 ber-SSN: Chase, Wells Fargo, Citi, U.S. Bank, Bank of America, OnePay, cara memutar dana, dan W-8BEN.",
};

const facts = [
  { label: "Bank", value: "6 promo" },
  { label: "Perkiraan bonus", value: "$2.200–$2.800" },
  { label: "Dana putar", value: "± $2.600" },
  { label: "Snapshot", value: "Desember 2026" },
];

export default async function BonusBankPage() {
  const md = await getPageMarkdown("bonus-bank");
  const toc = Array.from(md.matchAll(/^##\s+(.+)$/gm)).map((m) => m[1].trim());

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link
            href="/dana-lpdp#bank-as"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-muted transition hover:text-ink"
          >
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
            <span className="flex h-11 w-11 items-center justify-center rounded-md border border-gold/40 bg-gold-soft text-gold">
              <Icon name="sparkles" className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                Keuangan Peserta
              </span>
              <span className="mt-0.5 text-sm font-medium text-gold">Opsional, untuk yang punya SSN</span>
            </span>
          </div>
          <h1 className="mt-4 font-display text-display-xs font-semibold text-ink sm:mt-6 sm:text-display-md">
            Bonus Bank AS
          </h1>
          <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink-muted sm:text-lg">
            Rangkuman promo bonus pembukaan rekening yang bisa dikumpulkan selama program: syarat tiap bank, urutan
            kerja, jadwal memutar dana, sampai W-8BEN dan pelaporan pajak.
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:mt-9 sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="bg-surface px-4 py-3.5">
                <dt className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{f.label}</dt>
                <dd className="tnum mt-1.5 text-sm font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          {toc.length > 0 && (
            <nav className="mt-6 rounded-lg border border-line bg-surface px-4 py-4 sm:px-5" aria-label="Daftar isi">
              <p className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Daftar isi</p>
              <ol className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                {toc.map((t, i) => (
                  <li key={t}>
                    <a href={`#${headingSlug(t)}`} className="flex gap-2 text-ink-muted transition hover:text-brand">
                      <span className="tnum w-5 shrink-0 text-ink-subtle">{i + 1}.</span>
                      {t}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </header>

        <div className="mt-7 sm:mt-10">
          <MarkdownRenderer source={md} />
        </div>

        <p className="mt-12 border-t border-line pt-6 text-xs leading-relaxed text-ink-subtle">
          Rangkuman ini disusun alumni dari data The Bonus Stack dan situs resmi bank. Bukan saran keuangan atau pajak
          resmi. Promo bank bisa berubah atau berakhir kapan saja.{" "}
          <Link href="/dana-lpdp" className="underline hover:text-brand">
            Kembali ke Rekening untuk Dana LPDP
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
