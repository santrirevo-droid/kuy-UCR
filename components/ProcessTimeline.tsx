/*
  Timeline proses yang ditulis langsung di markdown sebagai blok kode
  berbahasa "timeline", supaya bisa diedit lewat panel admin:

    ```timeline
    # Judul fase
    PKUMI | Judul langkah | Catatan singkat (opsional)
    Peserta | Langkah berikutnya
    ```

  Baris "# ..." membuka fase baru. Baris lain: pihak | langkah | catatan.
*/

type Step = { actor: string; title: string; note?: string };
type Phase = { title: string; steps: Step[] };

export function parseTimeline(src: string): Phase[] {
  const phases: Phase[] = [];
  for (const raw of src.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) {
      phases.push({ title: line.replace(/^#+\s*/, ""), steps: [] });
      continue;
    }
    const [actor = "", title = "", ...rest] = line.split("|").map((s) => s.trim());
    if (!title) continue;
    if (phases.length === 0) phases.push({ title: "", steps: [] });
    phases[phases.length - 1].steps.push({ actor, title, note: rest.join(" | ") || undefined });
  }
  return phases;
}

const ACTOR_TONE: Record<string, string> = {
  pkumi: "border-brand/30 bg-brand-soft text-brand",
  ucr: "border-gold/40 bg-gold-soft text-gold",
  peserta: "border-success/30 bg-success-soft text-success",
  lpdp: "border-warn/30 bg-warn-soft text-warn",
};
const DEFAULT_TONE = "border-line-strong bg-surface-2 text-ink-muted";

function actorTone(actor: string) {
  return ACTOR_TONE[actor.toLowerCase().split(/[\s/]/)[0]] ?? DEFAULT_TONE;
}

export default function ProcessTimeline({ source }: { source: string }) {
  const phases = parseTimeline(source);
  const actors = Array.from(new Set(phases.flatMap((p) => p.steps.map((s) => s.actor)).filter(Boolean)));
  let n = 0;

  return (
    <div className="not-prose my-6 rounded-xl border border-line bg-surface px-4 py-5 sm:my-8 sm:px-6 sm:py-6">
      {actors.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-1.5 border-b border-line pb-4">
          <span className="mr-1 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Pihak</span>
          {actors.map((a) => (
            <span key={a} className={`rounded-full border px-2 py-0.5 text-[0.66rem] font-semibold ${actorTone(a)}`}>
              {a}
            </span>
          ))}
        </div>
      )}

      {phases.map((phase, p) => (
        <section key={p} className={p > 0 ? "mt-6" : ""}>
          {phase.title && (
            <h4 className="mb-3 flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-eyebrow text-gold">
              <span className="h-px w-5 bg-gold/50" />
              {phase.title}
            </h4>
          )}
          <ol className="relative">
            {phase.steps.map((s, i) => {
              n += 1;
              const last = i === phase.steps.length - 1;
              return (
                <li key={i} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {!last && <span className="absolute left-[15px] top-8 bottom-0 w-px bg-line-strong" aria-hidden="true" />}
                  <span className="tnum relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-brand/40 bg-surface font-display text-xs font-semibold text-brand">
                    {n}
                  </span>
                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-sm font-semibold leading-snug text-ink">{s.title}</span>
                      {s.actor && (
                        <span className={`rounded-full border px-2 py-px text-[0.62rem] font-semibold ${actorTone(s.actor)}`}>
                          {s.actor}
                        </span>
                      )}
                    </div>
                    {s.note && <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-muted">{s.note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
