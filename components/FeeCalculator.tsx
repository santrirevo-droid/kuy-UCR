"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import Icon from "@/components/Icon";
import { input, label } from "@/lib/ui";
import {
  DEFAULT_ASSUMPTIONS,
  MONTHS,
  MONTHLY_USD,
  TOTAL_USD,
  MANDIRI_IDR_ATM_FEE,
  MULTI_ATM_FEE,
  MULTI_MONTHLY_FEE,
  MANDIRI_US_TRANSFER_FEE,
  US_ATM_FEE,
  cardRateOf,
  computeCosts,
  type Assumptions,
  type BankCost,
} from "@/lib/dana-lpdp";

const usd = (n: number) =>
  `${n < 0 ? "−" : ""}$${Math.abs(n).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const idr = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const money = (n: number, c: BankCost["currency"]) => (c === "IDR" ? idr(n) : usd(n));
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

type LiveRate = { rate: number; source: string; updatedAt: string };

// Kalkulator biaya admin: Multicurrency vs Rupiah dihitung dari asumsi yang sama,
// pengunjung bisa mengubah kurs, admin kurs, dan frekuensi tarik tunai.
// Kurs normal default-nya otomatis dari /api/kurs. State disimpan di
// FeeProvider supaya ringkasan (atas halaman) dan kalkulator (bawah) sinkron.
function useFeeState() {
  const [a, setA] = useState<Assumptions>(DEFAULT_ASSUMPTIONS);
  const [auto, setAuto] = useState(true);
  const [live, setLive] = useState<LiveRate | null>(null);
  const [liveError, setLiveError] = useState(false);
  // Dana Rupiah mengikuti $6.000 × kurs normal sampai pengunjung mengisinya sendiri.
  const [idrFollowsRate, setIdrFollowsRate] = useState(true);
  const [markupText, setMarkupText] = useState(DEFAULT_ASSUMPTIONS.markupPct.toLocaleString("id-ID"));

  useEffect(() => {
    fetch("/api/kurs")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: LiveRate) => setLive(d))
      .catch(() => setLiveError(true));
  }, []);

  const effective = useMemo<Assumptions>(() => {
    const rate = auto && live ? live.rate : a.rate;
    return { ...a, rate, idrReceived: idrFollowsRate ? Math.round(TOTAL_USD * rate) : a.idrReceived };
  }, [a, auto, live, idrFollowsRate]);
  const costs = useMemo(() => computeCosts(effective), [effective]);
  const best = costs.reduce((b, c) => (c.spendableUsd > b.spendableUsd ? c : b));
  const cardRate = cardRateOf(effective);

  const set = (key: keyof Assumptions) => (e: ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value.replace(/\D/g, ""));
    setA((p) => ({ ...p, [key]: Math.max(key === "rate" ? 1 : 0, Number.isFinite(v) ? v : 0) }));
  };

  function setMarkup(e: ChangeEvent<HTMLInputElement>) {
    const text = e.target.value.replace(/[^\d,.]/g, "");
    setMarkupText(text);
    const v = Number(text.replace(",", "."));
    if (Number.isFinite(v)) setA((p) => ({ ...p, markupPct: Math.min(Math.max(v, 0), 20) }));
  }

  function toggleAuto() {
    // Saat pindah ke manual, mulai dari kurs live terakhir supaya tidak lompat.
    if (auto && live) setA((p) => ({ ...p, rate: Math.round(live.rate) }));
    setAuto(!auto);
  }

  return {
    a,
    setA,
    auto,
    live,
    liveError,
    idrFollowsRate,
    setIdrFollowsRate,
    markupText,
    effective,
    costs,
    best,
    cardRate,
    set,
    setMarkup,
    toggleAuto,
  };
}

const FeeContext = createContext<ReturnType<typeof useFeeState> | null>(null);

export function FeeProvider({ children }: { children: ReactNode }) {
  const value = useFeeState();
  return <FeeContext.Provider value={value}>{children}</FeeContext.Provider>;
}

function useFee() {
  const value = useContext(FeeContext);
  if (!value) throw new Error("FeeSummary/FeeCalculator harus berada di dalam FeeProvider");
  return value;
}

// Ringkasan berdampingan: satu kolom per rekening, angka ikut asumsi kalkulator.
export function FeeSummary() {
  const { a, effective, costs, best, cardRate } = useFee();
  const byId = Object.fromEntries(costs.map((c) => [c.id, c])) as Record<BankCost["id"], BankCost>;
  const n = a.withdrawalsPerMonth;
  const multi = byId.multi;
  const rupiah = byId.idr;
  const summary: { label: string; values: [string, string] }[] = [
    { label: "Saldo", values: ["Dollar (USD)", "Rupiah"] },
    { label: "Admin kurs", values: ["Gratis", `+${effective.markupPct.toLocaleString("id-ID")}%`] },
    {
      label: "Biaya bulanan",
      values: [
        a.viaUsBank ? `$${MULTI_MONTHLY_FEE} + $${a.usBankMonthlyFee.toLocaleString("id-ID")} bank AS` : `$${MULTI_MONTHLY_FEE}`,
        "—",
      ],
    },
    ...(a.viaUsBank
      ? [{ label: "Isi bank AS", values: [`$${MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")} / bulan`, "—"] as [string, string] }]
      : []),
    {
      label: "Per tarik tunai",
      values: [
        a.viaUsBank ? "Gratis di ATM bank AS" : `$${MULTI_ATM_FEE + US_ATM_FEE}`,
        idr(MANDIRI_IDR_ATM_FEE + US_ATM_FEE * cardRate),
      ],
    },
    {
      label: `Total ${MONTHS} bulan`,
      values: [usd(multi.totalFees), `${idr(rupiah.totalFees)} (≈ ${usd(rupiah.totalFeesUsd)})`],
    },
  ];
  const diff = multi.spendableUsd - rupiah.spendableUsd;

  return (
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <table className="w-full table-fixed border-collapse text-left text-[0.8rem] sm:text-sm">
          <caption className="border-b border-line px-3 py-2.5 text-left text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle sm:px-4">
            Ringkasan · tarik tunai {n}× per bulan
          </caption>
          <colgroup>
            <col className="w-[30%] sm:w-[26%]" />
            <col />
            <col />
          </colgroup>
          <thead className="bg-surface-2">
            <tr>
              <th className="px-3 py-2.5 sm:px-4" />
              {costs.map((c) => (
                <th key={c.id} className="px-2 py-2.5 align-bottom break-words font-display font-semibold text-ink sm:px-4">
                  {c.id === "multi" ? "Multi\u00ADcurrency" : "Tetap Rupiah"}
                  <span className="block font-sans text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                    {c.id === "multi" ? "Disarankan" : "Mandiri biasa"}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {summary.map((r) => (
              <tr key={r.label} className="border-t border-line">
                <th scope="row" className="px-3 py-2.5 font-medium text-ink-muted sm:px-4">
                  {r.label}
                </th>
                {r.values.map((v, i) => (
                  <td key={i} className="tnum break-words px-2 py-2.5 text-ink sm:px-4">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t-2 border-line-strong bg-surface-2">
              <th scope="row" className="px-3 py-3 font-semibold text-ink sm:px-4">
                Bisa dipakai di AS
              </th>
              {costs.map((c) => (
                <td key={c.id} className="tnum px-2 py-3 sm:px-4">
                  <span className={`block font-semibold ${c.id === best.id ? "text-success" : "text-ink"}`}>
                    {usd(c.spendableUsd)}
                  </span>
                  {c.id === best.id && (
                    <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-success">
                      Paling hemat
                    </span>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        <p className="tnum border-t border-line px-3 py-2.5 text-xs leading-relaxed text-ink-muted sm:px-4">
          Dengan asumsi ini, Multicurrency menyisakan sekitar{" "}
          <strong className={diff >= 0 ? "text-success" : "text-danger"}>{usd(Math.abs(diff))}</strong>{" "}
          {diff >= 0 ? "lebih banyak" : "lebih sedikit"} untuk dipakai di AS selama {MONTHS} bulan dibanding tetap memakai
          Rupiah.
        </p>
      </div>
  );
}

export default function FeeCalculator() {
  const {
    a,
    setA,
    auto,
    live,
    liveError,
    idrFollowsRate,
    setIdrFollowsRate,
    markupText,
    effective,
    costs,
    best,
    cardRate,
    set,
    setMarkup,
    toggleAuto,
  } = useFee();

  return (
    <div>
      <p className="mb-3 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
        Ubah asumsi
      </p>
      <div className="grid gap-4 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="rate" className={label}>
              Kurs normal (Rp/$)
            </label>
            <button
              type="button"
              onClick={toggleAuto}
              aria-pressed={auto}
              className={`rounded px-1.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-eyebrow transition ${
                auto ? "bg-success-soft text-success" : "bg-surface-2 text-ink-muted hover:text-ink"
              }`}
            >
              {auto ? "Otomatis" : "Manual"}
            </button>
          </div>
          <input
            id="rate"
            inputMode="numeric"
            className={`${input} tnum mt-1.5 read-only:bg-surface-2`}
            value={auto ? (live ? Math.round(live.rate) : "") : a.rate}
            placeholder={auto ? "Memuat kurs…" : undefined}
            readOnly={auto}
            onChange={set("rate")}
          />
          <p className="mt-1 text-xs text-ink-subtle">
            {!auto
              ? "Diisi manual. Klik Manual untuk kembali ke kurs otomatis."
              : live
                ? `${live.source} · ${fmtTime(live.updatedAt)}`
                : liveError
                  ? `Kurs otomatis gagal dimuat, memakai ${idr(a.rate)}`
                  : "Mengambil kurs terbaru…"}
          </p>
        </div>
        <div>
          <label htmlFor="markup" className={label}>
            Admin kurs (%)
          </label>
          <input
            id="markup"
            inputMode="decimal"
            className={`${input} tnum mt-1.5`}
            value={markupText}
            onChange={setMarkup}
          />
          <p className="tnum mt-1 text-xs text-ink-subtle">
            ≈ {idr(cardRate - effective.rate)} per $1, jadi {idr(cardRate)}
          </p>
        </div>
        <div>
          <label htmlFor="idr" className={label}>
            Dana Rupiah 3 bulan
          </label>
          <input
            id="idr"
            inputMode="numeric"
            className={`${input} tnum mt-1.5`}
            value={effective.idrReceived}
            onChange={(e) => {
              setIdrFollowsRate(false);
              set("idrReceived")(e);
            }}
          />
          <p className="mt-1 text-xs text-ink-subtle">
            {idrFollowsRate ? (
              `$${TOTAL_USD.toLocaleString("id-ID")} × kurs normal`
            ) : (
              <button
                type="button"
                className="underline hover:text-brand"
                onClick={() => setIdrFollowsRate(true)}
              >
                Kembali ke ${TOTAL_USD.toLocaleString("id-ID")} × kurs
              </button>
            )}
          </p>
        </div>
        <div>
          <span className={label}>Tarik tunai / bulan</span>
          <div className="mt-1.5 flex items-center gap-2">
            <button
              type="button"
              aria-label="Kurangi"
              className="h-10 w-10 rounded-md border border-line text-ink transition hover:border-line-strong disabled:opacity-40"
              disabled={a.withdrawalsPerMonth <= 1}
              onClick={() => setA((p) => ({ ...p, withdrawalsPerMonth: p.withdrawalsPerMonth - 1 }))}
            >
              −
            </button>
            <span className="tnum w-10 text-center text-lg font-semibold text-ink">{a.withdrawalsPerMonth}×</span>
            <button
              type="button"
              aria-label="Tambah"
              className="flex h-10 w-10 items-center justify-center rounded-md border border-line text-ink transition hover:border-line-strong disabled:opacity-40"
              disabled={a.withdrawalsPerMonth >= 10}
              onClick={() => setA((p) => ({ ...p, withdrawalsPerMonth: p.withdrawalsPerMonth + 1 }))}
            >
              <Icon name="plus" className="h-4 w-4" />
            </button>
          </div>
          <p className="tnum mt-1 text-xs text-ink-subtle">
            ≈ {usd(MONTHLY_USD / Math.max(1, a.withdrawalsPerMonth))} sekali tarik
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-[rgb(var(--c-brand))]"
            checked={a.viaUsBank}
            onChange={(e) => setA((p) => ({ ...p, viaUsBank: e.target.checked }))}
          />
          <span>
            <span className="block font-semibold">Multicurrency: tarik tunai lewat bank AS (disarankan)</span>
            <span className="block text-xs text-ink-muted">
              Isi rekening Chase dkk. lewat Transfer Valas Livin&apos; sebulan sekali (${MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")}), lalu
              tarik tunai gratis di ATM bank itu.
            </span>
          </span>
        </label>
        {a.viaUsBank && (
          <div className="shrink-0 sm:w-48">
            <label htmlFor="usfee" className={label}>
              Biaya bulanan bank AS ($)
            </label>
            <input
              id="usfee"
              inputMode="decimal"
              className={`${input} tnum mt-1.5`}
              defaultValue={a.usBankMonthlyFee.toLocaleString("id-ID")}
              onChange={(e) => {
                const v = Number(e.target.value.replace(",", ".").replace(/[^\d.]/g, ""));
                if (Number.isFinite(v)) setA((p) => ({ ...p, usBankMonthlyFee: Math.min(Math.max(v, 0), 50) }));
              }}
            />
            <p className="mt-1 text-xs text-ink-subtle">Isi 0 bila dibebaskan</p>
          </div>
        )}
      </div>

      <p className="mb-3 mt-8 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
        Rincian per rekening
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {costs.map((c) => (
          <article
            key={c.id}
            className={`flex flex-col rounded-lg border bg-surface ${c.id === best.id ? "border-success/50" : "border-line"}`}
          >
            <header className="flex items-start justify-between gap-2 border-b border-line px-4 py-3.5">
              <span>
                <span className="block font-display text-base font-semibold text-ink">{c.name}</span>
                <span className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                  Saldo {c.currency === "IDR" ? "Rupiah" : "USD"}
                </span>
              </span>
              {c.id === best.id && (
                <span className="rounded bg-success-soft px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-success">
                  Paling hemat
                </span>
              )}
            </header>

            <div className="flex-1 px-4 py-3">
              {c.oneTime.length > 0 && (
                <>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                    Sekali selama program
                  </p>
                  <ul className="mb-4 mt-2 space-y-2">
                    {c.oneTime.map((l) => (
                      <li key={l.label} className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="min-w-0">
                          <span className="block text-ink">{l.label}</span>
                          <span className="tnum block text-xs text-ink-subtle">{l.detail}</span>
                        </span>
                        <span className={`tnum shrink-0 ${l.amount < 0 ? "text-success" : "text-ink"}`}>
                          {money(l.amount, c.currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">Biaya per bulan</p>
              <ul className="mt-2 space-y-2">
                {c.monthly.map((l) => (
                  <li key={l.label} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="min-w-0">
                      <span className="block text-ink">{l.label}</span>
                      <span className="tnum block text-xs text-ink-subtle">{l.detail}</span>
                    </span>
                    <span className="tnum shrink-0 text-ink">{money(l.amount, c.currency)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <dl className="border-t border-line px-4 py-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Total / bulan</dt>
                <dd className="tnum font-semibold text-ink">{money(c.monthlyTotal, c.currency)}</dd>
              </div>
              <div className="mt-1.5 flex justify-between gap-3">
                <dt className="text-ink-muted">Total {MONTHS} bulan</dt>
                <dd className="tnum font-semibold text-ink">
                  {money(c.totalFees, c.currency)}
                  {c.currency === "IDR" && (
                    <span className="block text-right text-xs font-normal text-ink-subtle">≈ {usd(c.totalFeesUsd)}</span>
                  )}
                </dd>
              </div>
              <div className="mt-3 flex justify-between gap-3 border-t border-line pt-3">
                <dt className="text-ink-muted">Bisa dipakai di AS</dt>
                <dd className={`tnum font-semibold ${c.id === best.id ? "text-success" : "text-ink"}`}>
                  {usd(c.spendableUsd)}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
