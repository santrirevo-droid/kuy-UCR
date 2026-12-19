import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-session";
import { deleteUser, normalizeUsername, updatePassword, generateTempPassword } from "@/lib/users";
import { getRedis } from "@/lib/kv";
import { stages } from "@/lib/stages";
import { archiveStages } from "@/lib/archive";
import { progressKeys } from "@/lib/progress";

// Reset password seorang user — dipakai admin kalau ada peserta lupa password-nya
// (atau untuk reset massal ke password default). Body opsional { password }
// buat set password tertentu; kalau kosong, digenerate acak seperti biasa.
// Password hasil reset admin selalu wajib diganti peserta saat login berikutnya.
export async function PUT(req: Request, { params }: { params: { username: string } }) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const username = normalizeUsername(params.username);
  if (!username) return NextResponse.json({ error: "Username tidak valid" }, { status: 400 });

  let body: { password?: string } = {};
  try {
    body = await req.json();
  } catch {
    // body kosong itu valid — generate password acak seperti biasa
  }

  const newPassword = body.password?.trim() || generateTempPassword();
  try {
    const user = await updatePassword(username, newPassword, true);
    if (!user) return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    return NextResponse.json({ ok: true, user, password: newPassword });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal reset password";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: { username: string } }) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const username = normalizeUsername(params.username);
  if (!username) return NextResponse.json({ error: "Username tidak valid" }, { status: 400 });

  try {
    await deleteUser(username);
    // Bersihkan progres checklist yang tersimpan di bawah username ini juga,
    // biar tidak jadi data yatim kalau nanti username yang sama dipakai lagi.
    const redis = getRedis();
    const slugs = Array.from(new Set([...stages, ...archiveStages].map((s) => s.slug)));
    await Promise.all(slugs.flatMap((slug) => progressKeys(username, slug)).map((k) => redis.del(k)));
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal menghapus user";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
