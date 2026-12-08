import React, { Suspense } from "react";
import type { Metadata } from "next";
import { db, isDbAvailable } from "@/db";
import { reciters } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getAllSurahs, getSurahWithAyahs } from "@/lib/quran-service";
import { fetchAlQuranCloudTafsirEditions } from "@/lib/external-apis";
import { cleanReciterName } from "@/lib/arabic";
import { QuranWorkspace } from "@/components/QuranWorkspace";
import { AyahListSkeleton } from "@/components/Skeletons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "القرآن الكريم — قراءة ومصحف وجميع التفاسير",
  description:
    "اقرأ القرآن الكريم بالرسم العثماني عبر AlQuran Cloud API بوضع النص أو صفحات المصحف، واختر من جميع التفاسير المتاحة (الميسّر، الوسيط، البغوي، القرطبي، تنوير المقباس) مع التلاوة وحفظ موضع القراءة محلياً.",
  alternates: { canonical: "/quran" },
};

export default async function QuranPage({
  searchParams,
}: {
  searchParams: Promise<{ surah?: string; ayah?: string; mode?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const parsedSurah = Number(sp.surah);
  const surahNumber =
    Number.isInteger(parsedSurah) && parsedSurah >= 1 && parsedSurah <= 114
      ? parsedSurah
      : 1;
  const parsedAyah = Number(sp.ayah);
  const initialAyahHighlight =
    Number.isInteger(parsedAyah) && parsedAyah >= 1 ? parsedAyah : undefined;
  const initialMode = sp.mode === "text" ? "text" : "mushaf";
  const parsedPage = Number(sp.page);
  const initialPage =
    Number.isInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 604
      ? parsedPage
      : undefined;

  let allReciters: typeof reciters.$inferSelect[] = [];
  if (isDbAvailable) {
    try {
      allReciters = await db.select().from(reciters).orderBy(asc(reciters.sortOrder));
    } catch {
      // Database query failed
    }
  }

  const [surahsBundle, surahData, tafsirBundle] = await Promise.all([
    getAllSurahs(),
    getSurahWithAyahs(surahNumber),
    fetchAlQuranCloudTafsirEditions(),
  ]);

  const allSurahs = surahsBundle.surahs;
  const sanitizedReciters = allReciters.map((r) => ({
    ...r,
    nameAr: cleanReciterName(r.nameAr),
  }));

  const fallbackSurah = surahData?.surah ?? allSurahs[0];

  if (!fallbackSurah) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-base font-semibold text-ink">
          لم يتم تهيئة بيانات السور بعد.
        </p>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-8">
          <AyahListSkeleton count={6} />
        </div>
      }
    >
      <QuranWorkspace
        surahs={allSurahs}
        reciters={sanitizedReciters}
        initialTafsirs={tafsirBundle.tafsirs}
        initialSurah={fallbackSurah}
        initialAyahs={surahData?.ayahs ?? []}
        initialMode={initialMode}
        initialPage={initialPage}
        initialAyahHighlight={initialAyahHighlight}
      />
    </Suspense>
  );
}
