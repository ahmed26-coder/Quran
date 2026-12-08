import { NextResponse } from "next/server";
import { fetchAlQuranCloudTafsirEditions } from "@/lib/external-apis";

/**
 * GET /api/quran/tafsirs
 * Dynamically retrieves ALL Tafsir editions published on AlQuran Cloud API
 * (`GET https://api.alquran.cloud/v1/edition?type=tafsir`).
 */
export async function GET() {
  try {
    const { tafsirs, live } = await fetchAlQuranCloudTafsirEditions();
    return NextResponse.json(
      {
        count: tafsirs.length,
        live,
        tafsirs,
        source: "https://api.alquran.cloud/v1/edition?type=tafsir",
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/quran/tafsirs error:", err);
    return NextResponse.json({ error: "تعذّر جلب قائمة التفاسير" }, { status: 500 });
  }
}
