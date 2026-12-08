import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_TAFSIR_ID,
  fetchAlQuranCloudAyahAllTafsirs,
  fetchAlQuranCloudAyahTafsir,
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
 * GET /api/quran/ayah/[ref]/tafsir?edition=ar.qurtubi
 * GET /api/quran/ayah/[ref]/tafsir?edition=all
 *
 * Fast single-ayah Tafsir endpoint backed by AlQuran Cloud API v1:
 *   - Single edition (~0.25s even for large tafsirs like Al-Qurtubi on 2:255)
 *   - `edition=all` fetches all available Tafsir editions in one upstream call (~0.6s)
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  try {
    const { ref } = await context.params;
    const match = ref.trim().match(/^(\d{1,3}):(\d{1,3})$/);
    if (!match) {
      return NextResponse.json(
        { error: "صيغة الآية غير صحيحة؛ استخدم مثلاً 2:255" },
        { status: 400 }
      );
    }

    const surahNumber = Number(match[1]);
    const ayahNumber = Number(match[2]);
    if (
      !Number.isInteger(surahNumber) ||
      surahNumber < 1 ||
      surahNumber > 114 ||
      !Number.isInteger(ayahNumber) ||
      ayahNumber < 1 ||
      ayahNumber > 286
    ) {
      return NextResponse.json({ error: "رقم السورة أو الآية خارج النطاق" }, { status: 400 });
    }

    const { tafsirs } = await fetchAlQuranCloudTafsirEditions();
    const rawEdition = req.nextUrl.searchParams.get("edition")?.trim().toLowerCase();

    if (rawEdition === "all") {
      const texts = await fetchAlQuranCloudAyahAllTafsirs(surahNumber, ayahNumber, tafsirs);
      if (Object.keys(texts).length === 0) {
        return NextResponse.json(
          { error: "تعذّر جلب التفاسير من AlQuran Cloud حالياً" },
          { status: 502 }
        );
      }
      return NextResponse.json(
        {
          ref: `${surahNumber}:${ayahNumber}`,
          surahNumber,
          ayahNumber,
          source: "https://api.alquran.cloud/v1",
          tafsirs: tafsirs.map((t) => ({
            ...t,
            text: texts[t.id] ?? null,
          })),
        },
        {
          headers: {
            "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        }
      );
    }

    const mappedEd = rawEdition ? LEGACY_MAP[rawEdition] ?? rawEdition : DEFAULT_TAFSIR_ID;
    const option = tafsirs.find((t) => t.id === mappedEd);
    if (!option) {
      return NextResponse.json(
        { error: "معرّف التفسير غير متوفر في AlQuran Cloud API" },
        { status: 400 }
      );
    }

    const text = await fetchAlQuranCloudAyahTafsir(surahNumber, ayahNumber, option.id);
    if (!text) {
      return NextResponse.json(
        { error: "تعذّر جلب التفسير لهذه الآية حالياً" },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ref: `${surahNumber}:${ayahNumber}`,
        surahNumber,
        ayahNumber,
        edition: option.id,
        editionNameAr: option.nameAr,
        authorAr: option.authorAr,
        styleAr: option.styleAr,
        text,
        source: "https://api.alquran.cloud/v1",
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/quran/ayah/[ref]/tafsir error:", err);
    return NextResponse.json({ error: "تعذّر تحميل التفسير" }, { status: 500 });
  }
}
