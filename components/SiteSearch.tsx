"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";

type Kind = "panduan" | "warlok" | "arsip" | "halaman";
type Hit = { kind: Kind; title: string; context: string; href: string; snippet: string };

const KIND_LABEL: Record<Kind, string> = {
  panduan: "Panduan",
  halaman: "Halaman",
  warlok: "Jadi Warlok",
  arsip: "Arsip 2026",
};
const KIND_ORDER: Kind[] = ["panduan", "halaman", "warlok", "arsip"];
const SUGGESTIONS = ["visa J-1", "power bank", "SEVIS", "makanan halal", "deposit", "Costco", "KJRI", "slang"];

function highlight(text: string, terms: string[]): ReactNode {
  if (terms.length === 0) return text;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return text.split(re).map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded-sm bg-gold-soft px-0.5 text-ink">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/*
  Tombol "Cari" untuk header + jendela pencarian seluruh situs.
  Buka dengan klik, Ctrl/⌘ + K, atau "/" (kalau tidak sedang mengetik).
  variant "hero" dipakai di atas banner foto beranda.
*/
export default function SiteSearch({ variant = "default" }: { variant?: "default" | "hero" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  // Pintasan keyboard global.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing && !open) {
        // Halaman Jadi Warlok punya kolom cari sendiri untuk "/".
        if (document.querySelector("[data-local-search]")) return;
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setTimeout(() => inputRef.current?.focus(), 10);
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Ambil hasil dengan jeda singkat setelah berhenti mengetik.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cari?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        const data = (await res.json()) as { results: Hit[] };
        const sorted = [...data.results].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
        setHits(sorted);
        setActive(0);
      } catch {
        /* dibatalkan atau gagal: biarkan hasil lama */
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [query]);

  const close = useCallback(() => setOpen(false), []);

  const go = useCallback(
    (h: Hit) => {
      setOpen(false);
      router.push(h.href);
    },
    [router],
  );

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, hits.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && hits[active]) {
      e.preventDefault();
      go(hits[active]);
    } else if (e.key === "Escape") {
      close();
    }
  }

  const terms = query
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const button =
    variant === "hero" ? (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-white/30 bg-white/10 px-2.5 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20 sm:px-3"
        aria-label="Cari di Kuy, UCR!"
      >
        <Icon name="search" className="h-4 w-4" />
        <span className="hidden sm:inline">Cari</span>
        <kbd className="hidden rounded border border-white/30 px-1 font-sans text-[0.62rem] text-white/80 lg:inline">Ctrl K</kbd>
      </button>
    ) : (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-sm font-medium text-ink-muted transition hover:border-brand/40 hover:text-brand sm:px-3"
        aria-label="Cari di Kuy, UCR!"
      >
        <Icon name="search" className="h-4 w-4" />
        <span className="hidden sm:inline">Cari</span>
        <kbd className="hidden rounded border border-line px-1 font-sans text-[0.62rem] text-ink-subtle lg:inline">Ctrl K</kbd>
      </button>
    );

  let lastKind: Kind | null = null;

  const dialog = open ? (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-[#0b1a33]/55 px-3 pt-[8vh] backdrop-blur-sm sm:pt-[12vh]" onMouseDown={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cari di Kuy, UCR!"
        onMouseDown={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line bg-canvas shadow-card"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Icon name="search" className="h-5 w-5 shrink-0 text-ink-subtle" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Cari visa, bagasi, halal, slang, housing…"
            className="h-14 w-full bg-transparent text-base text-ink outline-none ring-0 placeholder:text-ink-subtle focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
            aria-controls="hasil-cari"
            aria-activedescendant={hits[active] ? `hasil-${active}` : undefined}
          />
          {loading && <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-line-strong border-t-brand" />}
          <button
            type="button"
            onClick={close}
            className="shrink-0 rounded border border-line px-1.5 py-0.5 text-[0.65rem] font-semibold text-ink-subtle transition hover:text-ink"
          >
            Esc
          </button>
        </div>

        <div ref={listRef} id="hasil-cari" role="listbox" className="overflow-y-auto">
          {query.trim().length < 2 ? (
            <div className="px-4 py-5">
              <p className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Coba cari</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink-muted transition hover:border-brand/40 hover:text-brand"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-ink-subtle">
                Mencari di tahap panduan, Jadi Warlok, Dana LPDP, dan arsip angkatan 2026.
              </p>
            </div>
          ) : hits.length === 0 && !loading ? (
            <p className="px-4 py-10 text-center text-sm text-ink-muted">
              Belum ketemu untuk &ldquo;{query.trim()}&rdquo;. Coba kata lain yang lebih umum.
            </p>
          ) : (
            <ul className="py-2">
              {hits.map((h, i) => {
                const header = h.kind !== lastKind ? KIND_LABEL[h.kind] : null;
                lastKind = h.kind;
                return (
                  <li key={`${h.href}|${h.title}|${i}`}>
                    {header && (
                      <p className="px-4 pb-1 pt-3 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-gold">{header}</p>
                    )}
                    <button
                      type="button"
                      id={`hasil-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={i === active}
                      onMouseMove={() => setActive(i)}
                      onClick={() => go(h)}
                      className={`block w-full px-4 py-2.5 text-left transition-colors ${i === active ? "bg-brand-soft" : ""}`}
                    >
                      <span className="block text-sm font-semibold text-ink">{highlight(h.title, terms)}</span>
                      <span className="mt-0.5 block text-[0.7rem] font-medium text-ink-subtle">{h.context}</span>
                      <span className="mt-1 line-clamp-2 block text-[0.82rem] leading-relaxed text-ink-muted">
                        {highlight(h.snippet, terms)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="hidden items-center gap-4 border-t border-line bg-surface px-4 py-2 text-[0.68rem] text-ink-subtle sm:flex">
          <span>
            <kbd className="rounded border border-line px-1">↑</kbd> <kbd className="rounded border border-line px-1">↓</kbd> pilih
          </span>
          <span>
            <kbd className="rounded border border-line px-1">Enter</kbd> buka
          </span>
          <span>
            <kbd className="rounded border border-line px-1">Esc</kbd> tutup
          </span>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {button}
      {mounted && dialog ? createPortal(dialog, document.body) : null}
    </>
  );
}
