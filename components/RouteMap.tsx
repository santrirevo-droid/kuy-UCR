import Link from "next/link";
import { stageNumber, type Stage } from "@/lib/stages";
import type { RouteProgress, StageRouteInfo } from "@/lib/route-progress";
import Icon from "@/components/Icon";

/*
  Peta rute tahapan, mengikuti pola timeline bertahap: kotak ikon dengan
  lencana status di pojok, judul, lalu jadwal. Antar-tahap dihubungkan panah,
  dan di ujung baris ada garis lengkung yang membawa alur ke baris berikutnya.

  - md ke atas: 4 atau 5 tahap per baris, tergantung jumlah tahap.
  - HP: daftar menurun, ikon di kiri dan teks di kanan.

  Kalau peserta masuk, lencana dan panah mengikuti progres checklist-nya, dan
  tahap aktif diberi penanda "Anda di sini". Tanpa login, petanya netral.
*/

// 8 tahap → 4 + 4; lebih dari itu → 5 per baris.
function perRow(n: number) {
  return n <= 8 ? 4 : 5;
}
const GRID: Record<number, string> = { 4: "grid-cols-4", 5: "grid-cols-5" };

type NodeState = "selesai" | "sekarang" | "lewat" | "depan" | "netral";

function nodeState(i: number, info: StageRouteInfo | undefined, progress: RouteProgress | null): NodeState {
  if (!progress || !info) return "netral";
  const cur = progress.currentIndex === -1 ? Infinity : progress.currentIndex;
  if (i === cur) return "sekarang";
  if (info.status === "selesai") return "selesai";
  if (i < cur) return "lewat";
  return "depan";
}

function isPassed(i: number, progress: RouteProgress | null) {
  if (!progress) return false;
  return progress.currentIndex === -1 || i < progress.currentIndex;
}

const tileClass: Record<NodeState, string> = {
  selesai: "border-success/70 text-success",
  sekarang: "border-brand text-brand ring-4 ring-brand/15",
  lewat: "border-brand/50 text-brand",
  depan: "border-line-strong text-ink-subtle",
  netral: "border-brand/45 text-brand group-hover:border-brand",
};

/* Lencana status kecil di pojok kanan atas kotak ikon. */
function StatusBadge({ state }: { state: NodeState }) {
  if (state === "netral") return null;
  const base = "absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface text-surface";
  if (state === "selesai" || state === "lewat") {
    return (
      <span className={`${base} ${state === "selesai" ? "bg-success" : "bg-brand"}`} title={state === "selesai" ? "Selesai" : "Sudah dilewati"}>
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
          <path d="M2.5 6.2 5 8.5l4.5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  if (state === "sekarang") {
    return (
      <span className={`${base} bg-gold`} title="Sedang berjalan">
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
          <path d="M9.5 6A3.5 3.5 0 1 1 6 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M6 1v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  return (
    <span className={`${base} bg-ink-subtle/70`} title="Belum dimulai">
      <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
        <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6 3.8V6l1.4 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function Tile({ stage, state }: { stage: Stage; state: NodeState }) {
  return (
    <span
      className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 bg-surface shadow-subtle transition ${tileClass[state]}`}
    >
      <Icon name={stage.icon} className="h-7 w-7" strokeWidth={1.4} />
      <StatusBadge state={state} />
    </span>
  );
}

function ProgressNote({ info, state }: { info?: StageRouteInfo; state: NodeState }) {
  if (!info || state === "netral") return null;
  if (info.status === "info") {
    return <span className="text-[0.66rem] font-medium uppercase tracking-wide text-ink-subtle">Bacaan</span>;
  }
  if (info.status === "selesai") {
    return <span className="text-[0.66rem] font-semibold uppercase tracking-wide text-success">Checklist lengkap</span>;
  }
  const pct = Math.round((info.done / info.total) * 100);
  return (
    <span className="flex w-full max-w-[8.5rem] flex-col gap-1">
      <span className="tnum text-[0.66rem] font-semibold uppercase tracking-wide text-ink-muted">
        {info.done}/{info.total} checklist
      </span>
      <span className="h-1 w-full overflow-hidden rounded-full bg-surface-2">
        <span className="block h-1 rounded-full bg-brand" style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}

function HereFlag() {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gold px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-wide text-surface shadow-card">
      <Icon name="map-pin" className="h-3 w-3" strokeWidth={2} />
      Anda di sini
    </span>
  );
}

function Chevron({ active, down = false }: { active: boolean; down?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`h-5 w-5 ${active ? "text-brand" : "text-line-strong"} ${down ? "" : "-rotate-90"}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Garis lengkung dari ujung kanan satu baris ke awal baris berikutnya. */
function RowReturn({ active, cols }: { active: boolean; cols: number }) {
  // Titik tengah kolom pertama & terakhir, dalam unit viewBox 0–1000.
  const first = 1000 / cols / 2;
  const last = 1000 - first;
  const color = active ? "rgb(var(--c-brand))" : "rgb(var(--c-line-strong))";
  return (
    <div className="relative h-10" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 40" preserveAspectRatio="none">
        <path
          d={`M ${last} 0 V 8 Q ${last} 20 ${last - 20} 20 H ${first + 20} Q ${first} 20 ${first} 32 V 40`}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg viewBox="0 0 16 16" className="absolute -bottom-2 h-4 w-4 -translate-x-1/2" style={{ left: `${first / 10}%` }} fill="none">
        <path d="M3 6l5 5 5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export default function RouteMap({ stages, progress }: { stages: Stage[]; progress: RouteProgress | null }) {
  const cols = perRow(stages.length);
  const rows: Stage[][] = [];
  for (let i = 0; i < stages.length; i += cols) rows.push(stages.slice(i, i + cols));
  const finished = progress?.currentIndex === -1;

  return (
    <div className="rounded-2xl border border-line bg-surface shadow-card">
      {/* ——— md ke atas: grid dengan alur balik antarbaris ——— */}
      <div className="hidden px-4 py-8 md:block lg:px-6">
        {rows.map((row, r) => {
          const offset = r * cols;
          return (
            <div key={r}>
              <ol className={`grid ${GRID[cols]}`}>
                {row.map((s, k) => {
                  const i = offset + k;
                  const info = progress?.stages[i];
                  const state = nodeState(i, info, progress);
                  const last = k === row.length - 1;
                  return (
                    <li key={s.slug} className="relative">
                      <Link
                        href={`/tahap/${s.slug}`}
                        className="group flex flex-col items-center gap-2 rounded-xl px-2 pb-3 pt-6 text-center transition hover:bg-surface-2"
                      >
                        <span className="absolute left-1/2 top-0 -translate-x-1/2">
                          {state === "sekarang" && <HereFlag />}
                        </span>
                        <Tile stage={s} state={state} />
                        <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                          Tahap {stageNumber(i)}
                        </span>
                        <span className="font-display text-[0.92rem] font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
                          {s.title}
                        </span>
                        <span className="text-xs font-semibold text-gold">{s.when}</span>
                        <ProgressNote info={info} state={state} />
                      </Link>
                      {!last && (
                        <span className="pointer-events-none absolute right-0 top-[3.25rem] translate-x-1/2">
                          <Chevron active={isPassed(i, progress)} />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
              {r < rows.length - 1 && <RowReturn cols={cols} active={isPassed(offset + row.length - 1, progress)} />}
            </div>
          );
        })}

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-5 text-xs text-ink-muted">
          <Icon name="flag" className={`h-4 w-4 ${finished ? "text-success" : "text-ink-subtle"}`} />
          {finished ? "Semua tahap tuntas. Selamat kembali ke tanah air!" : "Garis akhir: kembali ke tanah air dan pelaporan selesai"}
        </div>
      </div>

      {/* ——— HP: daftar menurun ——— */}
      <ol className="flex flex-col items-center px-4 py-6 md:hidden">
        {stages.map((s, i) => {
          const info = progress?.stages[i];
          const state = nodeState(i, info, progress);
          return (
            <li key={s.slug} className="flex w-full max-w-sm flex-col items-center">
              <Link href={`/tahap/${s.slug}`} className="group flex w-full items-center gap-4 rounded-xl px-2 py-2 transition hover:bg-surface-2">
                <Tile stage={s} state={state} />
                <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                  {state === "sekarang" && (
                    <span className="mb-1">
                      <HereFlag />
                    </span>
                  )}
                  <span className="text-[0.6rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Tahap {stageNumber(i)}</span>
                  <span className="font-display text-[0.95rem] font-semibold leading-snug text-ink">{s.title}</span>
                  <span className="text-xs font-semibold text-gold">{s.when}</span>
                  <span className="mt-1 w-full">
                    <ProgressNote info={info} state={state} />
                  </span>
                </span>
              </Link>
              {i < stages.length - 1 && (
                <span className="my-0.5 ml-[30px] self-start">
                  <Chevron active={isPassed(i, progress)} down />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
