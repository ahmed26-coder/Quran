import { NextRequest, NextResponse } from "next/server";
import { normalizeArabic } from "@/lib/arabic";
import { getAllLiveReciters } from "@/lib/reciters-service";

export async function GET(req: NextRequest) {
  try {
    const country = req.nextUrl.searchParams.get("country")?.trim() ?? "";
    const riwayah = req.nextUrl.searchParams.get("riwayah")?.trim() ?? "";
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const featuredOnly = req.nextUrl.searchParams.get("featured") === "true";

    const all = await getAllLiveReciters({ featuredOnly });

    const filtered = all.filter((r) => {
      if (country && country !== "all" && r.countryAr !== country) return false;
      if (riwayah && riwayah !== "all" && r.riwayahAr !== riwayah) return false;
      if (q) {
        const nq = normalizeArabic(q);
        return (
          normalizeArabic(r.nameAr).includes(nq) ||
          normalizeArabic(r.countryAr).includes(nq) ||
          normalizeArabic(r.riwayahAr).includes(nq) ||
          normalizeArabic(r.bioAr).includes(nq)
        );
      }
      return true;
    });

    return NextResponse.json(
      {
        reciters: filtered,
        total: all.length,
        source: "https://mp3quran.net/api/v3/reciters",
      },
      {
        headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
      }
    );
  } catch (err) {
    console.error("GET /api/reciters error:", err);
    return NextResponse.json({ error: "تعذّر تحميل قائمة القراء" }, { status: 500 });
  }
}
