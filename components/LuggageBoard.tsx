"use client";

import { useRef, useState, type ReactNode } from "react";
import Icon from "@/components/Icon";
import type { LuggageEntry, LuggageItem, LuggagePlace, Origin, Person } from "@/lib/luggage";

const PLACES: { id: LuggagePlace; label: string; short: string }[] = [
  { id: "bagasi", label: "Koper bagasi", short: "Bagasi" },
  { id: "kabin", label: "Kabin", short: "Kabin" },
  { id: "titip", label: "Dititipkan / dikirim", short: "Titip/kirim" },
];
const placeShort = (p: LuggagePlace) => PLACES.find((x) => x.id === p)?.short ?? p;

type Row = { name: string; qty: string; place: LuggagePlace; weightKg: string; imei: boolean; origin: Origin | "" };
const emptyRow = (): Row => ({ name: "", qty: "1", place: "bagasi", weightKg: "", imei: false, origin: "" });

const toRows = (items: LuggageItem[] | undefined): Row[] =>
  items && items.length
    ? items.map((i) => ({ name: i.name, qty: String(i.qty), place: i.place, weightKg: i.weightKg ? String(i.weightKg) : "", imei: !!i.imei, origin: i.origin ?? "" }))
    : [emptyRow(), emptyRow(), emptyRow()];

const totalWeight = (e?: LuggageEntry) => (e?.items ?? []).reduce((a, i) => a + (i.weightKg ?? 0), 0);
const totalQty = (e?: LuggageEntry) => (e?.items ?? []).reduce((a, i) => a + i.qty, 0);
const kg = (n: number) => `${n.toLocaleString("id-ID", { maximumFractionDigits: 1 })} kg`;
const when = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Los_Angeles" })
    : "";

const originLabel = (o: Origin) => (o === "id" ? "Indonesia" : "US");

type ImeiFilter = "semua" | "iya" | "tidak";
const hasImei = (e?: LuggageEntry) => (e?.items ?? []).some((i) => i.imei);
const imeiQty = (e?: LuggageEntry) => (e?.items ?? []).filter((i) => i.imei).reduce((a, i) => a + i.qty, 0);

const input =
  "h-10 w-full rounded-md border border-line bg-canvas px-3 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand focus:ring-2 focus:ring-brand/15";

function MobileLabel({ children }: { children: ReactNode }) {
  return <span className="mb-1 block text-[0.6rem] font-semibold uppercase tracking-eyebrow text-ink-subtle sm:hidden">{children}</span>;
}

export default function LuggageBoard({
  people,
  initialEntries,
  dbError,
}: {
  people: Person[];
  initialEntries: Record<string, LuggageEntry>;
  dbError: boolean;
}) {
  const [entries, setEntries] = useState(initialEntries);
  const [person, setPerson] = useState("");
  const [rows, setRows] = useState<Row[]>(toRows(undefined));
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<{ kind: "idle" | "saving" | "ok" | "err"; msg?: string }>({ kind: "idle" });
  const [filter, setFilter] = useState("");
  const [imeiFilter, setImeiFilter] = useState<ImeiFilter>("semua");
  const [open, setOpen] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const filled = people.filter((p) => (entries[p.id]?.items.length ?? 0) > 0);
  const allItems = Object.values(entries).reduce((a, e) => a + totalQty(e), 0);
  const allImei = Object.values(entries).reduce((a, e) => a + e.items.filter((i) => i.imei).reduce((b, i) => b + i.qty, 0), 0);
  const allWeight = Object.values(entries).reduce((a, e) => a + totalWeight(e), 0);

  function pick(id: string) {
    setPerson(id);
    setRows(toRows(entries[id]?.items));
    setNote(entries[id]?.note ?? "");
    setStatus({ kind: "idle" });
  }

  function edit(id: string) {
    pick(id);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setRow(i: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    setStatus({ kind: "idle" });
  }

  async function save() {
    if (!person) return;
    setStatus({ kind: "saving" });
    try {
      const res = await fetch("/api/barang-bawaan", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          person,
          note,
          items: rows.map((r) => ({ name: r.name, qty: Number(r.qty) || 1, place: r.place, weightKg: r.weightKg.replace(",", "."), imei: r.imei, origin: r.origin })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      setEntries((e) => ({ ...e, [person]: data.entry }));
      setRows(toRows(data.entry.items));
      setStatus({ kind: "ok", msg: "Tersimpan" });
    } catch (err) {
      setStatus({ kind: "err", msg: err instanceof Error ? err.message : "Gagal menyimpan" });
    }
  }

  function exportCsv() {
    const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = ["Nama,Barang,Jumlah,Tempat,Berat (kg),Asal,Daftar IMEI,Catatan"];
    for (const p of people) {
      const e = entries[p.id];
      if (!e || e.items.length === 0) {
        lines.push([q(p.name), "", "", "", "", "", "", ""].join(","));
        continue;
      }
      e.items.forEach((i, idx) =>
        lines.push(
          [q(p.name), q(i.name), i.qty, q(placeShort(i.place)), i.weightKg ?? "", i.origin ? originLabel(i.origin) : "", i.imei ? "Iya" : "Tidak", idx === 0 ? q(e.note) : ""].join(","),
        ),
      );
    }
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "barang-bawaan-pulang-2026.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const imeiYes = people.filter((p) => hasImei(entries[p.id]));
  const imeiNo = people.filter((p) => (entries[p.id]?.items.length ?? 0) > 0 && !hasImei(entries[p.id]));

  const shown = people.filter((p) => {
    const e = entries[p.id];
    if (imeiFilter === "iya" && !hasImei(e)) return false;
    if (imeiFilter === "tidak" && !((e?.items.length ?? 0) > 0 && !hasImei(e))) return false;
    const f = filter.trim().toLowerCase();
    if (!f) return true;
    return p.name.toLowerCase().includes(f) || (e?.items ?? []).some((i) => i.name.toLowerCase().includes(f));
  });

  const selected = people.find((p) => p.id === person);
  const formWeight = rows.reduce((a, r) => a + (Number(r.weightKg.replace(",", ".")) || 0), 0);

  return (
    <div>
      {dbError && (
        <p className="mb-6 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-ink">
          Database belum terhubung, jadi isian belum bisa disimpan. Hubungi admin situs.
        </p>
      )}

      {/* Ringkasan */}
      <dl className="grid grid-cols-2 gap-px sm:grid-cols-4 overflow-hidden rounded-lg border border-line bg-line">
        {[
          { label: "Sudah mengisi", value: `${filled.length}/${people.length}` },
          { label: "Total barang", value: allItems.toLocaleString("id-ID") },
          { label: "Total berat", value: kg(allWeight) },
          { label: "Daftar IMEI", value: `${allImei} barang` },
        ].map((f) => (
          <div key={f.label} className="bg-surface px-4 py-3.5">
            <dt className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">{f.label}</dt>
            <dd className="tnum mt-1.5 font-display text-lg font-semibold text-ink">{f.value}</dd>
          </div>
        ))}
      </dl>

      {/* Form */}
      <div ref={formRef} className="mt-6 scroll-mt-24 overflow-hidden rounded-xl border border-line bg-surface shadow-subtle">
        <div className="border-b border-line px-4 py-4 sm:px-5">
          <h2 className="font-display text-lg font-semibold text-ink">Isi barang bawaan</h2>
          <p className="mt-1 text-sm text-ink-muted">Pilih nama, tulis barang yang dibawa pulang, lalu simpan. Bisa diubah kapan saja.</p>
        </div>

        <div className="px-4 py-4 sm:px-5">
          <label htmlFor="nama" className="text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
            Nama
          </label>
          <select id="nama" value={person} onChange={(e) => pick(e.target.value)} className={`${input} mt-1.5`}>
            <option value="">Pilih nama…</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {(entries[p.id]?.items.length ?? 0) > 0 ? " ✓" : ""}
              </option>
            ))}
          </select>
          {selected && entries[selected.id] && (
            <p className="mt-1.5 text-xs text-ink-subtle">Terakhir diperbarui {when(entries[selected.id].updatedAt)} (waktu Riverside)</p>
          )}
        </div>

        {person && (
          <>
            <div className="border-t border-line px-4 py-4 sm:px-5">
              <div className="hidden grid-cols-[1fr_4rem_7rem_7.5rem_5rem_5.5rem_2rem] gap-2 pb-2 text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle sm:grid">
                <span>Barang</span>
                <span>Jumlah</span>
                <span>Asal</span>
                <span>Tempat</span>
                <span>Berat (kg)</span>
                <span>Daftar IMEI</span>
                <span />
              </div>
              <ul className="space-y-3 sm:space-y-2">
                {rows.map((r, i) => (
                  <li
                    key={i}
                    className="grid grid-cols-[1fr_2rem] gap-2 rounded-lg border border-line p-2.5 sm:grid-cols-[1fr_4rem_7rem_7.5rem_5rem_5.5rem_2rem] sm:border-0 sm:p-0"
                  >
                    <input
                      value={r.name}
                      onChange={(e) => setRow(i, { name: e.target.value })}
                      placeholder="mis. Koper besar berisi pakaian"
                      maxLength={80}
                      className={`${input} col-span-1`}
                      aria-label={`Barang ${i + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((_, j) => j !== i) : [emptyRow()]))}
                      className="flex h-10 w-8 items-center justify-center rounded-md text-ink-subtle transition hover:bg-danger-soft hover:text-danger sm:order-last"
                      aria-label={`Hapus barang ${i + 1}`}
                    >
                      <Icon name="x" className="h-4 w-4" />
                    </button>
                    <div className="col-span-2 grid grid-cols-2 gap-2 sm:col-span-5 sm:col-start-2 sm:row-start-1 sm:grid-cols-[4rem_7rem_7.5rem_5rem_5.5rem]">
                      <label className="block">
                      <MobileLabel>Jumlah</MobileLabel>
                      <input
                        value={r.qty}
                        onChange={(e) => setRow(i, { qty: e.target.value.replace(/[^\d]/g, "").slice(0, 3) })}
                        inputMode="numeric"
                        className={`${input} tnum`}
                        aria-label="Jumlah"
                      />
                      </label>
                      <label className="block">
                      <MobileLabel>Asal</MobileLabel>
                      <select
                        value={r.origin}
                        onChange={(e) => setRow(i, { origin: e.target.value as Origin | "" })}
                        className={`${input} ${r.origin ? "" : "text-ink-subtle"}`}
                        aria-label="Asal barang"
                      >
                        <option value="">Pilih…</option>
                        <option value="id">Indonesia</option>
                        <option value="us">US</option>
                      </select>
                      </label>
                      <label className="block">
                      <MobileLabel>Tempat</MobileLabel>
                      <select value={r.place} onChange={(e) => setRow(i, { place: e.target.value as LuggagePlace })} className={input} aria-label="Tempat">
                        {PLACES.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.short}
                          </option>
                        ))}
                      </select>
                      </label>
                      <label className="block">
                      <MobileLabel>Berat (kg)</MobileLabel>
                      <input
                        value={r.weightKg}
                        onChange={(e) => setRow(i, { weightKg: e.target.value.replace(/[^\d.,]/g, "").slice(0, 5) })}
                        inputMode="decimal"
                        placeholder="—"
                        className={`${input} tnum`}
                        aria-label="Berat (kg)"
                      />
                      </label>
                      <label className="block">
                      <MobileLabel>Daftar IMEI</MobileLabel>
                      <select
                        value={r.imei ? "iya" : "tidak"}
                        onChange={(e) => setRow(i, { imei: e.target.value === "iya" })}
                        className={`${input} ${r.imei ? "border-gold/60 font-semibold" : ""}`}
                        aria-label="Daftar IMEI"
                      >
                        <option value="tidak">Tidak</option>
                        <option value="iya">Iya</option>
                      </select>
                      </label>
                    </div>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setRows((rs) => [...rs, emptyRow()])}
                disabled={rows.length >= 60}
                className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-dashed border-line-strong px-3 py-2 text-sm font-semibold text-ink-muted transition hover:border-brand hover:text-brand"
              >
                + Tambah barang
              </button>

              <label htmlFor="catatan" className="mt-5 block text-[0.62rem] font-semibold uppercase tracking-eyebrow text-ink-subtle">
                Catatan (opsional)
              </label>
              <textarea
                id="catatan"
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setStatus({ kind: "idle" });
                }}
                maxLength={500}
                rows={2}
                placeholder="mis. kelebihan bagasi, butuh bantuan angkat, titip ke siapa"
                className="mt-1.5 w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-2/60 px-4 py-3 sm:px-5">
              <span className="tnum text-xs text-ink-muted">
                {rows.filter((r) => r.name.trim()).length} barang · {kg(formWeight)}
              </span>
              <span className="flex items-center gap-3">
                {status.kind === "ok" && (
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-success">
                    <Icon name="check" className="h-4 w-4" />
                    {status.msg}
                  </span>
                )}
                {status.kind === "err" && <span className="text-sm font-semibold text-danger">{status.msg}</span>}
                <button
                  type="button"
                  onClick={save}
                  disabled={status.kind === "saving" || dbError}
                  className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-on transition hover:bg-brand-hover disabled:opacity-60"
                >
                  {status.kind === "saving" ? "Menyimpan…" : "Simpan"}
                </button>
              </span>
            </div>
          </>
        )}
      </div>

      {/* Rekap */}
      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">Rekap peserta S2</h2>
            <p className="mt-1 text-sm text-ink-muted">Klik nama untuk melihat barangnya.</p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Cari nama atau barang"
              className={`${input} sm:w-64`}
              type="search"
            />
            <button
              type="button"
              onClick={exportCsv}
              className="h-10 shrink-0 rounded-md border border-line bg-surface px-3 text-sm font-semibold text-ink-muted transition hover:border-brand hover:text-brand"
            >
              Unduh CSV
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter daftar IMEI">
          {(
            [
              { id: "semua", label: "Semua", n: people.length },
              { id: "iya", label: "Daftar IMEI", n: imeiYes.length },
              { id: "tidak", label: "Tidak daftar IMEI", n: imeiNo.length },
            ] as { id: ImeiFilter; label: string; n: number }[]
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setImeiFilter(o.id)}
              aria-pressed={imeiFilter === o.id}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                imeiFilter === o.id
                  ? "border-brand bg-brand text-brand-on"
                  : "border-line bg-surface text-ink-muted hover:border-brand hover:text-brand"
              }`}
            >
              {o.label}
              <span className={`tnum rounded-full px-1.5 text-xs ${imeiFilter === o.id ? "bg-white/20" : "bg-surface-2"}`}>{o.n}</span>
            </button>
          ))}
        </div>
        {imeiFilter === "tidak" && (
          <p className="mt-2 text-xs text-ink-subtle">Hanya yang sudah mengisi dan tidak menandai barang apa pun untuk didaftarkan IMEI-nya.</p>
        )}

        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {shown.map((p) => {
            const e = entries[p.id];
            const done = (e?.items.length ?? 0) > 0;
            const isOpen = open === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : p.id)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-surface-2 sm:px-5"
                  aria-expanded={isOpen}
                >
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${done ? "bg-success" : "bg-line-strong"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{p.name}</span>
                    {hasImei(e) && (
                      <span className="mt-0.5 inline-block rounded bg-gold/15 px-1.5 py-0.5 text-[0.68rem] font-semibold text-ink">
                        Daftar IMEI · {imeiQty(e)}
                      </span>
                    )}
                  </span>
                  <span className="tnum shrink-0 text-right text-xs text-ink-muted">
                    {done ? (
                      <>
                        {totalQty(e)} barang
                        {totalWeight(e) > 0 && <span className="block">{kg(totalWeight(e))}</span>}
                      </>
                    ) : (
                      "Belum mengisi"
                    )}
                  </span>
                  <Icon name="chevron-down" className={`h-4 w-4 shrink-0 text-ink-subtle transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <div className="border-t border-line bg-canvas/60 px-4 py-3 sm:px-5 sm:pl-10">
                    {done ? (
                      <ul className="space-y-1.5">
                        {e!.items.map((i, idx) => (
                          <li key={idx} className="flex items-baseline justify-between gap-3 text-sm">
                            <span className="text-ink">
                              <span className="tnum text-ink-subtle">{i.qty}×</span> {i.name}
                            </span>
                            <span className="tnum shrink-0 text-xs text-ink-muted">
                              {placeShort(i.place)}
                              {i.weightKg ? ` · ${kg(i.weightKg)}` : ""}
                              {i.origin ? ` · dari ${originLabel(i.origin)}` : ""}
                              {i.imei && <span className="ml-1.5 rounded bg-gold/15 px-1.5 py-0.5 font-semibold text-ink">IMEI</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-ink-muted">Belum ada barang.</p>
                    )}
                    {e?.note && <p className="mt-2 border-l-2 border-gold/50 pl-2.5 text-xs italic text-ink-muted">{e.note}</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-ink-subtle">{e ? `Diperbarui ${when(e.updatedAt)}` : ""}</span>
                      <button type="button" onClick={() => edit(p.id)} className="text-xs font-semibold text-brand hover:underline">
                        {done ? "Ubah" : "Isi sekarang"}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
          {shown.length === 0 && <li className="px-5 py-8 text-center text-sm text-ink-muted">Tidak ada yang cocok.</li>}
        </ul>
      </section>
    </div>
  );
}
