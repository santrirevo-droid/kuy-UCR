"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Icon from "@/components/Icon";
import { headingSlug } from "@/lib/slug";

/*
  Tutorial yang bisa dibuka-tutup, ditulis di markdown sebagai blok kode
  berbahasa "tutorial" supaya tetap bisa diedit lewat panel admin:

    ```tutorial
    ## Judul berkas | Label singkat (opsional)
    Isi tutorial dalam markdown biasa: daftar bernomor, tautan, **tebal**.
    ## Berkas berikutnya
    ...
    ```

  Tiap "## " membuka satu dropdown. Id-nya dari judul, jadi hasil pencarian
  bisa membuka dropdown yang tepat lewat #anchor.
*/

type Item = { title: string; tag?: string; body: string; id: string };

export function parseTutorial(src: string): Item[] {
  const items: Item[] = [];
  let cur: Item | null = null;
  for (const line of src.split("\n")) {
    const m = /^##\s+(.+)$/.exec(line);
    if (m) {
      const [title, tag] = m[1].split("|").map((s) => s.trim());
      cur = { title, tag: tag || undefined, body: "", id: headingSlug(title) };
      items.push(cur);
    } else if (cur) {
      cur.body += line + "\n";
    }
  }
  return items;
}

function Body({ source }: { source: string }) {
  return (
    <div
      className="max-w-none text-[0.88rem] leading-relaxed text-ink-muted
        [&_p]:my-2
        [&_strong]:font-semibold [&_strong]:text-ink [&_em]:italic
        [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_ol]:marker:font-semibold [&_ol]:marker:text-brand
        [&_ul]:my-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ul]:marker:text-ink-subtle
        [&_li>ul]:mt-1 [&_li>ol]:mt-1 [&_li]:pl-0.5
        [&_a]:font-medium [&_a]:text-brand hover:[&_a]:underline
        [&_code]:rounded [&_code]:bg-surface-2 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.85em] [&_code]:font-medium [&_code]:text-ink
        [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[0.82rem]
        [&_th]:border-b [&_th]:border-line-strong [&_th]:py-2 [&_th]:pr-3 [&_th]:text-left [&_th]:font-semibold [&_th]:text-ink
        [&_td]:border-b [&_td]:border-line [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top
        [&_td:last-child]:whitespace-nowrap [&_td:last-child]:font-semibold [&_td:last-child]:text-ink"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
                {children}
                {external && <Icon name="arrow-up-right" className="ml-0.5 inline h-3 w-3 align-[-1px]" />}
              </a>
            );
          },
          blockquote: ({ children }) => (
            <div className="my-3 rounded-md border border-gold/30 bg-gold-soft px-3 py-2 text-[0.82rem] text-ink [&>p]:my-0">
              {children}
            </div>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}

export default function TutorialAccordion({ source }: { source: string }) {
  const items = parseTutorial(source);
  const [hash, setHash] = useState("");

  // Buka otomatis dropdown yang dituju lewat #anchor (mis. dari hasil Cari).
  useEffect(() => {
    const read = () => setHash(decodeURIComponent(window.location.hash.slice(1)));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (!hash || !items.some((i) => i.id === hash)) return;
    const el = document.getElementById(hash);
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      setTimeout(() => el.scrollIntoView({ block: "start" }), 50);
    }
  }, [hash, items]);

  return (
    <div className="not-prose my-5 overflow-hidden rounded-xl border border-line bg-surface">
      {items.map((it) => (
        <details key={it.id} id={it.id} className="group scroll-mt-24 border-b border-line last:border-b-0">
          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-canvas text-brand transition group-open:border-brand/40 group-open:bg-brand-soft">
              <Icon name="file-text" className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-ink">{it.title}</span>
            {it.tag && (
              <span className="hidden shrink-0 rounded-full border border-line px-2 py-0.5 text-[0.62rem] font-semibold text-ink-subtle sm:inline">
                {it.tag}
              </span>
            )}
            <Icon name="chevron-down" className="h-4 w-4 shrink-0 text-ink-subtle transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-line bg-canvas/60 px-4 pb-4 pt-1 sm:pl-14">
            <Body source={it.body} />
          </div>
        </details>
      ))}
    </div>
  );
}
