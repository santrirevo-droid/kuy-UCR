import Link from "next/link";
import { stageNumber, type Stage } from "@/lib/stages";
import type { RouteProgress, StageRouteInfo } from "@/lib/route-progress";
import Icon from "@/components/Icon";

/*
  Peta rute tahapan — dibaca seperti peta perjalanan: jalan berkelok dari
  titik "Mulai" sampai "Selesai", tiap tahap jadi satu pemberhentian.

  - Desktop: jalan berkelok di tengah digambar sebagai satu path SVG; node
    duduk di jalan, label bergantian di sisi kiri dan kanan.
  - HP: jalan lurus di sisi kiri, kartu tahap di kanan.

  Kalau peserta masuk, ruas jalan yang sudah dilewati diwarnai dan ada
  penanda "Anda di sini". Tanpa login, petanya netral.
*/

// Geometri desktop (unit viewBox: lebar 1000, tinggi dalam px sebenarnya).
const ROW = 124;
const PAD_TOP = 76;
const PAD_BOTTOM = 76;
const X_LEFT = 375;
const X_RIGHT = 625;
const X_MID = 500;

type Pt = { x: number; y: number };

function nodePoint(i: number): Pt {
  return { x: i % 2 === 0 ? X_LEFT : X_RIGHT, y: PAD_TOP + ROW * i + ROW / 2 };
}

function curve(points: Pt[]): string {
  if (points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const my = (a.y + b.y) / 2;
    d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
  }
  return d;
}

type NodeState = "selesai" | "sekarang" | "lewat" | "depan" | "netral";

function nodeState(i: number, info: StageRouteInfo | undefined, progress: RouteProgress | null): NodeState {
  if (!progress || !info) return "netral";
  const cur = progress.currentIndex === -1 ? Infinity : progress.currentIndex;
  if (i === cur) return "sekarang";
  if (info.status === "selesai") return "selesai";
  if (i < cur) return "lewat";
  return "depan";
}

const nodeClass: Record<NodeState, string> = {
  selesai: "border-success bg-success text-surface",
  sekarang: "border-brand bg-brand text-brand-on ring-[6px] ring-brand/15",
  lewat: "border-brand/50 bg-brand-soft text-brand",
  depan: "border-line-strong bg-surface text-ink-subtle",
  netral: "border-line-strong bg-surface text-ink-muted group-hover:border-brand group-hover:text-brand",
};

function StatusChip({ info, state }: { info?: StageRouteInfo; state: NodeState }) {
  if (!info || state === "netral") return null;
  if (info.status === "info") {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wide text-ink-subtle">
        Bacaan
      </span>
    );
  }
  if (info.status === "selesai") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-success-soft px-1.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wide text-success">
        <Icon name="check" className="h-3 w-3" strokeWidth={2} />
        Selesai
      </span>
    );
  }
  const pct = Math.round((info.done / info.total) * 100);
  return (
    <span
      className={`tnum inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wide ${
        info.done > 0 ? "bg-brand-soft text-brand" : "border border-line text-ink-subtle"
      }`}
    >
      {info.done}/{info.total} checklist
      {info.done > 0 && <span className="font-display normal-case">{pct}%</span>}
    </span>
  );
}

function NodeDot({ stage, i, state, size = "lg" }: { stage: Stage; i: number; state: NodeState; size?: "lg" | "sm" }) {
  const dim = size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const icon = size === "lg" ? "h-5 w-5" : "h-[1.1rem] w-[1.1rem]";
  return (
    <span
      className={`relative flex ${dim} shrink-0 items-center justify-center rounded-full border-2 shadow-subtle transition-colors ${nodeClass[state]}`}
    >
      <Icon name={state === "selesai" ? "check" : stage.icon} className={icon} strokeWidth={state === "selesai" ? 2.25 : 1.6} />
      <span className="tnum absolute -bottom-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-line bg-canvas px-1 font-display text-[0.6rem] font-semibold text-ink-muted">
        {stageNumber(i)}
      </span>
    </span>
  );
}

function HereFlag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`pointer-events-none inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gold px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-surface shadow-card ${className}`}
    >
      <Icon name="map-pin" className="h-3 w-3" strokeWidth={2} />
      Anda di sini
    </span>
  );
}

function Terminal({ kind, reached }: { kind: "mulai" | "selesai"; reached: boolean }) {
  const isStart = kind === "mulai";
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
          reached ? "border-gold bg-gold-soft text-gold" : "border-line-strong bg-surface text-ink-subtle"
        }`}
      >
        <Icon name={isStart ? "map-pin" : "flag"} className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[0.6rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
          {isStart ? "Titik awal" : "Garis akhir"}
        </span>
        <span className="text-xs font-semibold text-ink">{isStart ? "Mulai persiapan" : "Program tuntas"}</span>
      </span>
    </span>
  );
}

export default function RouteMap({ stages, progress }: { stages: Stage[]; progress: RouteProgress | null }) {
  const n = stages.length;
  const height = PAD_TOP + ROW * n + PAD_BOTTOM;
  const start: Pt = { x: X_MID, y: 26 };
  const end: Pt = { x: X_MID, y: height - 26 };
  const nodes = stages.map((_, i) => nodePoint(i));
  const pts = [start, ...nodes, end];
  const fullPath = curve(pts);

  const finished = progress?.currentIndex === -1;
  // Node ke-i ada di pts[i + 1]; ruas yang diwarnai berakhir di node posisi sekarang.
  const donePath = progress ? curve(pts.slice(0, finished ? pts.length : progress.currentIndex + 2)) : "";
  const doneColor = finished ? "rgb(var(--c-success))" : "rgb(var(--c-brand))";

  return (
    <div>
      {/* ——— Desktop: jalan berkelok ——— */}
      <div className="relative hidden sm:block" style={{ height }}>
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 1000 ${height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* badan jalan */}
          <path d={fullPath} fill="none" stroke="rgb(var(--c-line-strong))" strokeWidth={18} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={fullPath} fill="none" stroke="rgb(var(--c-surface-2))" strokeWidth={14} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          {/* ruas yang sudah dilewati */}
          {donePath && (
            <path d={donePath} fill="none" stroke={doneColor} strokeOpacity={0.9} strokeWidth={14} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          )}
          {/* marka tengah jalan */}
          <path
            d={fullPath}
            fill="none"
            stroke="rgb(var(--c-canvas))"
            strokeWidth={1.75}
            strokeDasharray="7 9"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-canvas py-1 pl-1 pr-3" style={{ left: "50%", top: start.y }}>
          <Terminal kind="mulai" reached={!!progress} />
        </div>
        <div className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-canvas py-1 pl-1 pr-3" style={{ left: "50%", top: end.y }}>
          <Terminal kind="selesai" reached={finished} />
        </div>

        <ol>
          {stages.map((s, i) => {
            const p = nodes[i];
            const info = progress?.stages[i];
            const state = nodeState(i, info, progress);
            const left = i % 2 === 0;
            const xPct = (p.x / 1000) * 100;
            return (
              <li key={s.slug}>
                <Link
                  href={`/tahap/${s.slug}`}
                  className={`group absolute flex -translate-y-1/2 items-center gap-4 rounded-lg py-2 ${
                    left ? "flex-row-reverse text-right" : "flex-row text-left"
                  }`}
                  style={{
                    top: p.y,
                    ...(left
                      ? { right: `calc(${100 - xPct}% - 24px)`, left: 0 }
                      : { left: `calc(${xPct}% - 24px)`, right: 0 }),
                  }}
                >
                  <span className="relative">
                    {state === "sekarang" && (
                      <HereFlag className="absolute -top-7 left-1/2 -translate-x-1/2" />
                    )}
                    <NodeDot stage={s} i={i} state={state} />
                  </span>
                  <span className={`flex min-w-0 flex-col ${left ? "items-end" : "items-start"}`}>
                    <span className="font-display text-[1.02rem] font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
                      {s.title}
                    </span>
                    <span className="mt-0.5 text-[0.82rem] leading-snug text-ink-muted">{s.subtitle}</span>
                    {info && state !== "netral" && (
                      <span className="mt-1.5">
                        <StatusChip info={info} state={state} />
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      {/* ——— HP: jalan lurus di kiri ——— */}
      <div className="sm:hidden">
        <div className="mb-1 pl-[3px]">
          <Terminal kind="mulai" reached={!!progress} />
        </div>
        <ol>
          {stages.map((s, i) => {
            const info = progress?.stages[i];
            const state = nodeState(i, info, progress);
            const passedIn = progress ? (finished ? true : i <= progress.currentIndex) : false;
            const passedOut = progress ? (finished ? true : i < progress.currentIndex) : false;
            return (
              <li key={s.slug} className="relative">
                {/* ruas jalan: separuh atas (masuk) & separuh bawah (keluar) */}
                <span className={`absolute left-[19px] top-0 h-1/2 w-[6px] -translate-x-1/2 ${passedIn ? (finished ? "bg-success" : "bg-brand") : "bg-line-strong"}`} />
                <span className={`absolute bottom-0 left-[19px] h-1/2 w-[6px] -translate-x-1/2 ${passedOut ? (finished ? "bg-success" : "bg-brand") : "bg-line-strong"}`} />
                <Link href={`/tahap/${s.slug}`} className="group relative flex items-center gap-3.5 py-3">
                  <NodeDot stage={s} i={i} state={state} size="sm" />
                  <span className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3.5 py-2.5 transition group-hover:border-brand/40">
                    {state === "sekarang" && <HereFlag className="mb-1.5" />}
                    <span className="block font-display text-[0.98rem] font-semibold leading-snug text-ink">{s.title}</span>
                    <span className="mt-0.5 block text-[0.8rem] leading-snug text-ink-muted">{s.subtitle}</span>
                    {info && state !== "netral" && (
                      <span className="mt-1.5 block">
                        <StatusChip info={info} state={state} />
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="mt-1 pl-[3px]">
          <Terminal kind="selesai" reached={finished} />
        </div>
      </div>
    </div>
  );
}
