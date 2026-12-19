"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Icon from "@/components/Icon";
import type { WarlokGuide, WarlokSection } from "@/lib/warlok";

function anchor(code: string) {
  return `bagian-${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

/* Sorot kata yang dicari. */
function highlight(text: string, q: string, key = 0): ReactNode {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i === -1) return text;
  return (
    <span key={key}>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-gold-soft px-0.5 text-ink">{text.slice(i, i + q.length)}</mark>
      {highlight(text.slice(i + q.length), q, key + 1)}
    </span>
  );
}

/* Teks data memakai **tebal** gaya markdown. */
function Rich({ text, q }: { text: string; q: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-ink">
            {highlight(p, q)}
          </strong>
        ) : (
          <span key={i}>{highlight(p, q)}</span>
        ),
      )}
    </>
  );
}

const has = (t: string, q: string) => t.toLowerCase().includes(q);

/* Saring isi bagian sesuai kata kunci; null kalau tidak ada yang cocok. */
function filterSection(s: WarlokSection, q: string): WarlokSection | null {
  if (!q) return s;
  if (has(s.title, q) || s.intro.some((t) => has(t, q))) return s;
  const subgroups = s.subgroups
    .map((sg) => ({ ...sg, rows: sg.rows.filter((r) => r.some((c) => has(c, q)) || (sg.label ? has(sg.label, q) : false)) }))
    .filter((sg) => sg.rows.length > 0);
  const prose = s.prose.filter((p) => has(p.title, q) || p.paragraphs.some((t) => has(t, q)));
  if (subgroups.length === 0 && prose.length === 0) return null;
  return { ...s, subgroups, prose };
}

type Pick = { code: string; title: string; headers: string[]; row: string[] };

function randomPick(guide: WarlokGuide): Pick | null {
  const pool: Pick[] = [];
  for (const p of guide.parts)
    for (const c of p.clusters)
      for (const s of c.sections)
        for (const sg of s.subgroups) for (const row of sg.rows) pool.push({ code: s.code, title: s.title, headers: sg.headers, row });
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}

function SectionBlock({ s, q }: { s: WarlokSection; q: string }) {
  return (
    <section id={anchor(s.code)} className="scroll-mt-28 border-b border-line pb-10 pt-8 first:pt-2 last:border-0">
      <div className="flex items-baseline gap-3">
        <span className="tnum shrink-0 rounded border border-gold/40 bg-gold-soft px-1.5 py-0.5 font-display text-xs font-semibold text-gold">
          {s.code}
        </span>
        <h3 className="font-display text-lg font-semibold leading-snug text-ink sm:text-xl">{highlight(s.title, q)}</h3>
      </div>
      {s.intro.map((t, i) => (
        <p key={i} className="mt-3 max-w-3xl text-[0.92rem] leading-relaxed text-ink-muted">
          <Rich text={t} q={q} />
        </p>
      ))}

      {s.subgroups.map((sg, gi) => (
        <div key={gi} className="mt-5">
          {sg.label && (
            <h4 className="mb-2 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{sg.label}</h4>
          )}
          {/* Desktop: tabel */}
          <div className="hidden overflow-hidden rounded-lg border border-line bg-surface md:block">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-surface-2">
                <tr>
                  {sg.headers.map((h, i) => (
                    <th
                      key={i}
                      className={`border-b border-line px-4 py-2.5 text-left text-[0.66rem] font-semibold uppercase tracking-eyebrow text-ink-muted ${i === 0 ? "w-[24%]" : i === 1 ? "w-[38%]" : ""}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sg.rows.map((r, ri) => (
                  <tr key={ri} className="align-top transition-colors hover:bg-surface-2/50 [&:last-child>td]:border-b-0">
                    {r.map((c, ci) => (
                      <td
                        key={ci}
                        className={`border-b border-line px-4 py-3 leading-relaxed ${
                          ci === 0 ? "font-semibold text-ink" : ci === 2 ? "italic text-ink-muted" : "text-ink-muted"
                        }`}
                      >
                        <Rich text={c} q={q} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* HP: kartu */}
          <ul className="space-y-2 md:hidden">
            {sg.rows.map((r, ri) => (
              <li key={ri} className="rounded-lg border border-line bg-surface px-4 py-3">
                <p className="text-sm font-semibold text-ink">
                  <Rich text={r[0]} q={q} />
                </p>
                {r[1] && (
                  <p className="mt-1 text-[0.85rem] leading-relaxed text-ink-muted">
                    <Rich text={r[1]} q={q} />
                  </p>
                )}
                {r[2] && (
                  <p className="mt-2 border-l-2 border-gold/50 pl-2.5 text-[0.82rem] italic leading-relaxed text-ink-muted">
                    <Rich text={r[2]} q={q} />
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}

      {s.prose.map((p, pi) => (
        <article key={pi} className="mt-5 rounded-lg border border-line bg-surface px-5 py-4">
          <h4 className="font-display text-base font-semibold text-ink">{highlight(p.title, q)}</h4>
          {p.paragraphs.map((t, i) => (
            <p key={i} className="mt-2 text-[0.9rem] leading-relaxed text-ink-muted">
              <Rich text={t} q={q} />
            </p>
          ))}
        </article>
      ))}
    </section>
  );
}

export default function WarlokGuideView({ guide }: { guide: WarlokGuide }) {
  const [query, setQuery] = useState("");
  const [pick, setPick] = useState<Pick | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();

  // Tekan "/" di mana saja untuk langsung mencari.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && t?.tagName !== "INPUT" && t?.tagName !== "TEXTAREA") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(
    () =>
      guide.parts
        .map((p) => ({
          ...p,
          clusters: p.clusters
            .map((c) => ({ ...c, sections: c.sections.map((s) => filterSection(s, q)).filter((s): s is WarlokSection => !!s) }))
            .filter((c) => c.sections.length > 0),
        }))
        .filter((p) => p.clusters.length > 0),
    [guide, q],
  );
  const matchCount = filtered.reduce((a, p) => a + p.clusters.reduce((b, c) => b + c.sections.length, 0), 0);

  return (
    <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
      {/* Navigasi samping */}
      <aside className="hidden lg:block">
        <nav className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-10 pr-2 text-sm">
          {filtered.map((p) => (
            <div key={p.code} className="mb-5">
              <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-gold">
                {p.code} · {p.title}
              </p>
              {p.clusters.map((c) => (
                <div key={c.title} className="mb-2.5">
                  {c.title !== "Umum" && <p className="mb-1 text-xs font-semibold text-ink">{c.title}</p>}
                  <ul className="space-y-0.5 border-l border-line">
                    {c.sections.map((s) => (
                      <li key={s.code}>
                        <a
                          href={`#${anchor(s.code)}`}
                          className="-ml-px block border-l border-transparent py-0.5 pl-3 text-[0.8rem] leading-snug text-ink-muted transition hover:border-brand hover:text-brand"
                        >
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        {/* Bilah cari, menempel di atas */}
        <div className="sticky top-[61px] z-20 -mx-4 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-b-lg lg:px-0">
          <div className="flex items-center gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Cari di panduan ini</span>
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                ref={inputRef}
                data-local-search
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari istilah, merek, kebiasaan…  (tekan /)"
                className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </label>
            <button
              type="button"
              onClick={() => setPick(randomPick(guide))}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-gold/50 bg-gold-soft px-3 text-sm font-semibold text-gold transition hover:border-gold"
            >
              <Icon name="sparkles" className="h-4 w-4" />
              <span className="hidden sm:inline">Kartu acak</span>
            </button>
          </div>
          <select
            aria-label="Lompat ke bagian"
            value=""
            onChange={(e) => {
              if (e.target.value) document.getElementById(e.target.value)?.scrollIntoView({ behavior: "smooth" });
            }}
            className="mt-2 h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-sm text-ink-muted lg:hidden"
          >
            <option value="">Daftar isi: lompat ke bagian…</option>
            {filtered.map((p) =>
              p.clusters.map((c) => (
                <optgroup key={p.code + c.title} label={c.title === "Umum" ? p.title : c.title}>
                  {c.sections.map((s) => (
                    <option key={s.code} value={anchor(s.code)}>
                      {s.code} {s.title}
                    </option>
                  ))}
                </optgroup>
              )),
            )}
          </select>
          {q && (
            <p className="tnum mt-2 text-xs text-ink-muted">
              {matchCount > 0 ? `${matchCount} bagian cocok dengan "${query.trim()}"` : `Tidak ada yang cocok dengan "${query.trim()}"`}
            </p>
          )}
        </div>

        {pick && (
          <div className="relative mt-5 rounded-xl border border-gold/40 bg-gold-soft/60 px-5 py-4">
            <button
              type="button"
              onClick={() => setPick(null)}
              aria-label="Tutup kartu acak"
              className="absolute right-3 top-3 rounded p-1 text-ink-subtle transition hover:text-ink"
            >
              <Icon name="x" className="h-4 w-4" />
            </button>
            <p className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-gold">
              Kartu acak · {pick.code} {pick.title}
            </p>
            <p className="mt-2 font-display text-lg font-semibold text-ink">
              <Rich text={pick.row[0]} q="" />
            </p>
            {pick.row[1] && (
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                <Rich text={pick.row[1]} q="" />
              </p>
            )}
            {pick.row[2] && (
              <p className="mt-2 border-l-2 border-gold/60 pl-2.5 text-sm italic text-ink-muted">
                <Rich text={pick.row[2]} q="" />
              </p>
            )}
            <div className="mt-3 flex gap-3 text-xs font-semibold">
              <button type="button" onClick={() => setPick(randomPick(guide))} className="text-gold hover:underline">
                Kocok lagi
              </button>
              <a href={`#${anchor(pick.code)}`} className="text-brand hover:underline">
                Buka bagiannya
              </a>
            </div>
          </div>
        )}

        <div className="mt-4">
          {filtered.map((p) => (
            <div key={p.code}>
              <h2 className="mt-8 border-b-2 border-brand pb-2 font-display text-xl font-semibold text-ink first:mt-2 sm:text-2xl">
                <span className="text-gold">{p.code}.</span> {p.title}
              </h2>
              {p.clusters.map((c) => (
                <div key={c.title}>
                  {c.title !== "Umum" && (
                    <p className="mt-8 text-[0.7rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{c.title}</p>
                  )}
                  {c.sections.map((s) => (
                    <SectionBlock key={s.code} s={s} q={q} />
                  ))}
                </div>
              ))}
            </div>
          ))}
          {q && matchCount === 0 && (
            <div className="mt-10 rounded-lg border border-dashed border-line-strong px-5 py-10 text-center text-sm text-ink-muted">
              Coba kata lain, atau{" "}
              <button type="button" onClick={() => setQuery("")} className="font-semibold text-brand hover:underline">
                hapus pencarian
              </button>
              .
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
