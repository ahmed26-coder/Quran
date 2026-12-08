import { NextRequest, NextResponse } from "next/server";
import {
  fetchQuranComRecitationByChapter,
  QURAN_COM_RECITATIONS,
} from "@/lib/external-apis";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const chapter = Number(sp.get("chapter"));
    const recitationId = Number(sp.get("recitationId")) || 7;

    if (Number.isInteger(chapter) && chapter >= 1 && chapter <= 114) {
      const audioMap = await fetchQuranComRecitationByChapter(recitationId, chapter);
      return NextResponse.json(
        {
          recitationId,
          chapter,
          cdnBase: "https://audio.qurancdn.com/",
          audioFiles: audioMap,
        },
        {
          headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
        }
      );
    }

    return NextResponse.json(
      {
        recitations: QURAN_COM_RECITATIONS,
        source: "https://api.quran.com/api/v4",
        cdnBase: "https://audio.qurancdn.com/",
      },
      {
        headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
      }
    );
  } catch (err) {
    console.error("GET /api/quran/recitations error:", err);
    return NextResponse.json({ error: "تعذّر تحميل قائمة التلاوات" }, { status: 500 });
  }
}
