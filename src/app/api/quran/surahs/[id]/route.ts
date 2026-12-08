import { NextRequest, NextResponse } from "next/server";
import { getSurahWithAyahs } from "@/lib/quran-service";
import { fetchQuranComRecitationByChapter } from "@/lib/external-apis";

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

    const rawRecId = Number(req.nextUrl.searchParams.get("recitationId"));
    const recitationId =
      Number.isInteger(rawRecId) && rawRecId >= 1 && rawRecId <= 20 ? rawRecId : 7;

    const data = await getSurahWithAyahs(surahNumber, recitationId);
    if (!data) {
      return NextResponse.json({ error: "السورة غير موجودة" }, { status: 404 });
    }

    // Optional live Quran.com v4 audio map when user requests a specific recitationId
    if (req.nextUrl.searchParams.has("withAudio")) {
      const audioMap = await fetchQuranComRecitationByChapter(recitationId, surahNumber);
      if (Object.keys(audioMap).length > 0) {
        data.ayahs = data.ayahs.map((a) => ({
          ...a,
          audioUrl: audioMap[`${a.surahNumber}:${a.ayahNumber}`] ?? a.audioUrl,
        }));
      }
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("GET /api/quran/surahs/[id] error:", err);
    return NextResponse.json({ error: "تعذّر تحميل آيات السورة" }, { status: 500 });
  }
}
