import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_TAFSIR_ID,
  fetchAlQuranCloudSurahTafsirEdition,
  fetchAlQuranCloudTafsirEditions,
} from "@/lib/external-apis";

const LEGACY_MAP: Record<string, string> = {
  muyassar: "ar.muyassar",
  saadi: "ar.waseet",
  jalalayn: "ar.muyassar",
  waseet: "ar.waseet",
  qurtubi: "ar.qurtubi",
  baghawi: "ar.baghawi",
  miqbas: "ar.miqbas",
};

/**
 * GET /api/quran/surahs/[id]/tafsir?edition=ar.qurtubi
 * Returns the full tafsir map (`{ "1": "...", "2": "..." }`) for a surah from AlQuran Cloud API v1.
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const surahNumber = Number(id);
    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
      return NextResponse.json({ error: "رقم السورة غير صحيح" }, { status: 400 });
    }

    const { tafsirs } = await fetchAlQuranCloudTafsirEditions();
    const rawEd = req.nextUrl.searchParams.get("edition")?.trim().toLowerCase();
    const mappedEd = rawEd ? LEGACY_MAP[rawEd] ?? rawEd : DEFAULT_TAFSIR_ID;
    const tafsirOption = tafsirs.find((t) => t.id === mappedEd);

    if (!tafsirOption) {
      return NextResponse.json(
        { error: "معرّف التفسير المطلوب غير متوفر في AlQuran Cloud API." },
        { status: 400 }
      );
    }

    const tafsir = await fetchAlQuranCloudSurahTafsirEdition(surahNumber, tafsirOption.id);
    if (!tafsir) {
      return NextResponse.json(
        { error: "تعذّر جلب التفسير من AlQuran Cloud حالياً" },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        surahNumber,
        edition: tafsirOption.id,
        editionNameAr: tafsirOption.nameAr,
        authorAr: tafsirOption.authorAr,
        styleAr: tafsirOption.styleAr,
        source: "https://api.alquran.cloud/v1",
        tafsir,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/quran/surahs/[id]/tafsir error:", err);
    return NextResponse.json({ error: "تعذّر تحميل التفسير" }, { status: 500 });
  }
}
