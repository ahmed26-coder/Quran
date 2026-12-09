import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db, isDbAvailable } from "@/db";
import { reciters, surahs } from "@/db/schema";
import { SURAHS_SEED } from "@/db/data/surahs-meta";
import { asc, eq } from "drizzle-orm";
import { getAllSurahs, getSurahWithAyahs } from "@/lib/quran-service";
import { fetchAlQuranCloudTafsirEditions } from "@/lib/external-apis";
import { cleanReciterName, toArabicDigits } from "@/lib/arabic";
import { QuranWorkspace } from "@/components/QuranWorkspace";
import { AyahListSkeleton } from "@/components/Skeletons";

export const dynamicParams = false;

export function generateStaticParams() {
  return SURAHS_SEED.map((surah) => ({ id: String(surah.number) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num < 1 || num > 114) {
    return { title: "القرآن الكريم" };
  }
  let surah: typeof surahs.$inferSelect | undefined;
  if (isDbAvailable) {
    try {
      const [row] = await db.select().from(surahs).where(eq(surahs.number, num)).limit(1);
      surah = row;
    } catch {
      // Fallback to static metadata
    }
  }
  if (!surah) {
    surah = SURAHS_SEED.find((s) => s.number === num);
  }
  if (!surah) return { title: "القرآن الكريم" };

  return {
    title: `${surah.nameAr} — قراءة واستماع وتفسير`,
    description: `${surah.nameAr} (${surah.revelationType === "meccan" ? "مكية" : "مدنية"}، ${toArabicDigits(
      surah.ayahCount
    )} آية): ${surah.descriptionAr}`,
    alternates: { canonical: `/quran/${surah.number}` },
  };
}

export default async function SurahDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num < 1 || num > 114) {
    notFound();
  }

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
    getSurahWithAyahs(num),
    fetchAlQuranCloudTafsirEditions(),
  ]);

  if (!surahData) notFound();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-8">
          <AyahListSkeleton count={6} />
        </div>
      }
    >
      <QuranWorkspace
        surahs={surahsBundle.surahs}
        reciters={allReciters.map((r) => ({ ...r, nameAr: cleanReciterName(r.nameAr) }))}
        initialTafsirs={tafsirBundle.tafsirs}
        initialSurah={surahData.surah}
        initialAyahs={surahData.ayahs}
      />
    </Suspense>
  );
}
