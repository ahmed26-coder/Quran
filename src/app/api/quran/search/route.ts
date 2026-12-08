import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ayahs, surahs } from "@/db/schema";
import { asc, eq, ilike } from "drizzle-orm";
import { normalizeArabic, toWesternDigits } from "@/lib/arabic";

export async function GET(req: NextRequest) {
  try {
    const raw = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    if (!raw) {
      return NextResponse.json({ surahs: [], ayahs: [] });
    }

    const norm = normalizeArabic(raw);
    const numeric = Number(toWesternDigits(raw));

    // Match surahs
    const allSurahs = await db.select().from(surahs).orderBy(asc(surahs.number));
    const matchedSurahs = allSurahs
      .filter((s) => {
        if (!Number.isNaN(numeric) && numeric >= 1 && numeric <= 114 && s.number === numeric) {
          return true;
        }
        return (
          normalizeArabic(s.nameSimple).includes(norm) ||
          normalizeArabic(s.nameAr).includes(norm) ||
          s.nameEn.toLowerCase().includes(raw.toLowerCase())
        );
      })
      .slice(0, 8);

    // Match local cached ayahs by normalized plain text
    let matchedAyahs: {
      surahNumber: number;
      surahNameAr: string;
      ayahNumber: number;
      globalNumber: number;
      textUthmani: string;
      page: number;
    }[] = [];

    if (norm.length >= 2 && Number.isNaN(numeric)) {
      matchedAyahs = await db
        .select({
          surahNumber: ayahs.surahNumber,
          surahNameAr: surahs.nameAr,
          ayahNumber: ayahs.ayahNumber,
          globalNumber: ayahs.globalNumber,
          textUthmani: ayahs.textUthmani,
          page: ayahs.page,
        })
        .from(ayahs)
        .innerJoin(surahs, eq(ayahs.surahNumber, surahs.number))
        .where(ilike(ayahs.textPlain, `%${norm}%`))
        .orderBy(asc(ayahs.globalNumber))
        .limit(18);

      // Supplement with AlQuran Cloud full-Quran search if local cache has few matches
      if (matchedAyahs.length < 5 && norm.length >= 3) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3500);
          const remoteRes = await fetch(
            `https://api.alquran.cloud/v1/search/${encodeURIComponent(raw)}/all/quran-simple-clean`,
            { signal: controller.signal }
          );
          clearTimeout(timer);
          if (remoteRes.ok) {
            const json = (await remoteRes.json()) as {
              data?: {
                matches?: Array<{
                  number: number;
                  numberInSurah: number;
                  text: string;
                  surah: { number: number; name: string };
                }>;
              };
            };
            const existingKeys = new Set(
              matchedAyahs.map((m) => `${m.surahNumber}:${m.ayahNumber}`)
            );
            const surahMap = new Map(allSurahs.map((s) => [s.number, s]));
            for (const m of (json.data?.matches ?? []).slice(0, 12)) {
              const key = `${m.surah.number}:${m.numberInSurah}`;
              if (!existingKeys.has(key)) {
                const sInfo = surahMap.get(m.surah.number);
                matchedAyahs.push({
                  surahNumber: m.surah.number,
                  surahNameAr: sInfo?.nameAr ?? m.surah.name,
                  ayahNumber: m.numberInSurah,
                  globalNumber: m.number,
                  textUthmani: m.text,
                  page: sInfo?.pageStart ?? 1,
                });
                existingKeys.add(key);
              }
            }
          }
        } catch {
          // Local results returned gracefully
        }
      }
    }

    // Handle direct surah:ayah syntax e.g. "2:255"
    const refMatch = toWesternDigits(raw).match(/^(\d{1,3}):(\d{1,3})$/);
    if (refMatch) {
      const sNum = Number(refMatch[1]);
      const aNum = Number(refMatch[2]);
      const sMeta = allSurahs.find((s) => s.number === sNum);
      if (sMeta && aNum >= 1 && aNum <= sMeta.ayahCount) {
        matchedSurahs.unshift(sMeta);
      }
    }

    return NextResponse.json({
      query: raw,
      surahs: matchedSurahs,
      ayahs: matchedAyahs.slice(0, 16),
    });
  } catch (err) {
    console.error("GET /api/quran/search error:", err);
    return NextResponse.json({ error: "تعذّر إجراء البحث" }, { status: 500 });
  }
}
