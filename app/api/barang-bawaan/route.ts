import { NextResponse } from "next/server";
import { getAllLuggage, isValidPerson, sanitizeEntry, saveLuggage } from "@/lib/luggage";

export const dynamic = "force-dynamic";

// Semua isian barang bawaan (dibaca halaman rekap).
export async function GET() {
  try {
    return NextResponse.json({ entries: await getAllLuggage() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Database belum terhubung" }, { status: 503 });
  }
}

// Simpan daftar barang satu peserta. Terbuka untuk siapa saja (tanpa login),
// sesuai permintaan: teman bisa saling membantu mengisi.
export async function PUT(req: Request) {
  let body: { person?: unknown; items?: unknown; note?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request tidak valid" }, { status: 400 });
  }
  if (typeof body.person !== "string" || !isValidPerson(body.person)) {
    return NextResponse.json({ error: "Nama tidak ditemukan di daftar rombongan" }, { status: 400 });
  }
  const entry = sanitizeEntry(body);
  if (!entry) return NextResponse.json({ error: "Isian tidak valid" }, { status: 400 });

  try {
    const saved = await saveLuggage(body.person, entry);
    return NextResponse.json({ ok: true, entry: saved });
  } catch {
    return NextResponse.json({ error: "Database belum terhubung" }, { status: 503 });
  }
}
