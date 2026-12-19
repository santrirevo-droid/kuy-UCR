import { NextResponse } from "next/server";
import { searchSite } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 100) ?? "";
  const results = await searchSite(q);
  return NextResponse.json({ q, results }, { headers: { "Cache-Control": "no-store" } });
}
