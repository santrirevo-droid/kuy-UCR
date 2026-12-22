// Asumsi biaya admin untuk halaman /dana-lpdp: perbandingan menerima dana
// LPDP di Mandiri Multicurrency (USD) vs tetap di Mandiri Rupiah. Angka
// berasal dari catatan peserta angkatan 2026 dan bisa berubah; cek ulang ke
// bank sebelum dipakai sebagai patokan.

export const MONTHLY_USD = 2000;
export const MONTHS = 3;
export const TOTAL_USD = MONTHLY_USD * MONTHS;

export type Assumptions = {
  /** Total dana yang masuk ke Mandiri Rupiah selama 3 bulan. */
  idrReceived: number;
  /** Kurs normal (tengah) Rp per $1. */
  rate: number;
  /** Admin kurs dari jaringan kartu + bank, persen di atas kurs normal. */
  markupPct: number;
  /** Berapa kali tarik tunai di ATM AS setiap bulan. */
  withdrawalsPerMonth: number;
  /**
   * Multicurrency: isi rekening bank AS (mis. Chase) lewat Transfer Valas
   * Livin' sebulan sekali, lalu tarik tunai gratis di ATM bank itu.
   */
  viaUsBank: boolean;
  /** Biaya bulanan rekening bank AS (0 bila dibebaskan). */
  usBankMonthlyFee: number;
};

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  idrReceived: 107_840_000,
  rate: 17_800,
  // Rp324 di atas kurs Rp17.800, sesuai catatan peserta (rentang 1,5–2%).
  markupPct: 1.82,
  withdrawalsPerMonth: 1,
  viaUsBank: true,
  usBankMonthlyFee: 4.95,
};

/** Biaya ATM pemilik mesin di AS, mis. SchoolsFirst FCU. */
export const US_ATM_FEE = 3;
/** Mandiri Rupiah: biaya tarik tunai di ATM luar negeri. */
export const MANDIRI_IDR_ATM_FEE = 25_000;
/** Mandiri Multicurrency: biaya bulanan saldo USD dan biaya tarik tunai luar negeri. */
export const MULTI_MONTHLY_FEE = 1;
export const MULTI_ATM_FEE = 2;
/** Transfer Valas Livin' dari Multicurrency ke rekening bank AS (catatan angkatan 2026). */
export const MANDIRI_US_TRANSFER_FEE = 2.5;
/** Contoh potongan bank AS saat menerima transfer internasional (SWIFT/wire). */
export const US_INCOMING_WIRE_FEE = 15;

export type FeeLine = { label: string; detail: string; amount: number };

export type BankCost = {
  id: "idr" | "multi";
  name: string;
  currency: "IDR" | "USD";
  /** Biaya sekali bayar selama program (mis. potongan dana masuk). */
  oneTime: FeeLine[];
  /** Rincian biaya per bulan, dalam mata uang rekening. */
  monthly: FeeLine[];
  monthlyTotal: number;
  totalFees: number;
  /** Biaya 3 bulan dalam USD, untuk perbandingan lintas bank. */
  totalFeesUsd: number;
  /** Dolar yang benar-benar bisa dipakai di AS setelah semua biaya, selama 3 bulan. */
  spendableUsd: number;
};

export function computeCosts(a: Assumptions): BankCost[] {
  const n = Math.max(0, Math.round(a.withdrawalsPerMonth));
  const markup = (a.rate * a.markupPct) / 100;
  const cardRate = a.rate + markup;

  // Mandiri Rupiah: tiap dolar yang ditarik dibeli dengan kurs + markup.
  const idrMonthly: FeeLine[] = [
    {
      label: "Selisih kurs",
      detail: `$${MONTHLY_USD.toLocaleString("id-ID")} × ${rp(markup)} (${a.markupPct.toLocaleString("id-ID")}%)`,
      amount: MONTHLY_USD * markup,
    },
    {
      label: "Admin Mandiri tarik tunai",
      detail: `${n} × Rp${MANDIRI_IDR_ATM_FEE.toLocaleString("id-ID")}`,
      amount: n * MANDIRI_IDR_ATM_FEE,
    },
    {
      label: "Admin ATM AS",
      detail: `${n} × $${US_ATM_FEE} × ${rp(cardRate)} (kurs + admin kurs)`,
      amount: n * US_ATM_FEE * cardRate,
    },
  ];
  const idrMonthlyTotal = sum(idrMonthly);
  const idrTotal = idrMonthlyTotal * MONTHS;
  // Biaya tetap (di luar selisih kurs) dipotong dari saldo Rupiah, sisanya
  // dibelanjakan dengan kurs kartu.
  const idrFixedTotal = (idrMonthly[1].amount + idrMonthly[2].amount) * MONTHS;
  const idrSpendable = (a.idrReceived - idrFixedTotal) / cardRate;

  const multiMonthly: FeeLine[] = a.viaUsBank
    ? [
        { label: "Biaya bulanan saldo USD", detail: "1 × $1", amount: MULTI_MONTHLY_FEE },
        {
          label: "Transfer Valas Livin' ke bank AS",
          detail: `1 × $${MANDIRI_US_TRANSFER_FEE.toLocaleString("id-ID")} (sekali sebulan)`,
          amount: MANDIRI_US_TRANSFER_FEE,
        },
        {
          label: "Biaya bulanan rekening bank AS",
          detail: a.usBankMonthlyFee > 0 ? `1 × $${a.usBankMonthlyFee.toLocaleString("id-ID")}` : "Dibebaskan",
          amount: a.usBankMonthlyFee,
        },
        { label: "Tarik tunai di ATM bank sendiri", detail: `${n} × $0`, amount: 0 },
      ]
    : [
        { label: "Biaya bulanan saldo USD", detail: "1 × $1", amount: MULTI_MONTHLY_FEE },
        { label: "Admin Mandiri tarik tunai", detail: `${n} × $${MULTI_ATM_FEE}`, amount: n * MULTI_ATM_FEE },
        { label: "Admin ATM AS", detail: `${n} × $${US_ATM_FEE}`, amount: n * US_ATM_FEE },
      ];
  const multiTotal = sum(multiMonthly) * MONTHS;

  return [
    {
      id: "multi",
      name: "Mandiri Multicurrency",
      currency: "USD",
      oneTime: [],
      monthly: multiMonthly,
      monthlyTotal: sum(multiMonthly),
      totalFees: multiTotal,
      totalFeesUsd: multiTotal,
      spendableUsd: TOTAL_USD - multiTotal,
    },
    {
      id: "idr",
      name: "Mandiri Rupiah",
      currency: "IDR",
      oneTime: [],
      monthly: idrMonthly,
      monthlyTotal: idrMonthlyTotal,
      totalFees: idrTotal,
      totalFeesUsd: idrTotal / a.rate,
      spendableUsd: idrSpendable,
    },
  ];
}

/** Kurs kartu: kurs normal + admin kurs, Rp per $1. */
export function cardRateOf(a: Pick<Assumptions, "rate" | "markupPct">) {
  return a.rate * (1 + a.markupPct / 100);
}

function rp(n: number) {
  return `Rp${Math.round(n).toLocaleString("id-ID")}`;
}

function sum(lines: FeeLine[]) {
  return lines.reduce((n, l) => n + l.amount, 0);
}
