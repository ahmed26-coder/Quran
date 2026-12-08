import { NextRequest, NextResponse } from "next/server";
import { normalizeArabic, toWesternDigits } from "@/lib/arabic";
import { getAllSurahs } from "@/lib/quran-service";

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const { surahs: all, source } = await getAllSurahs();

    if (!q) {
      return NextResponse.json(
        { surahs: all, total: all.length, source },
        { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
      );
    }

    const normQ = normalizeArabic(q);
    const numericQ = Number(toWesternDigits(q));

    const filtered = all.filter((s) => {
      if (!Number.isNaN(numericQ) && numericQ > 0 && s.number === numericQ) return true;
      return (
        normalizeArabic(s.nameSimple).includes(normQ) ||
        normalizeArabic(s.nameAr).includes(normQ) ||
        s.nameEn.toLowerCase().includes(q.toLowerCase())
      );
    });

    return NextResponse.json({ surahs: filtered, total: filtered.length, source });
  } catch (err) {
    console.error("GET /api/quran/surahs error:", err);
    return NextResponse.json({ error: "تعذّر تحميل فهرس السور" }, { status: 500 });
  }
}
