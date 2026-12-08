import React from "react";
import type { Metadata } from "next";
import { db, isDbAvailable } from "@/db";
import { surahs } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getAllLiveReciters } from "@/lib/reciters-service";
import { getAllSurahs } from "@/lib/quran-service";
import { SheikhsDirectory } from "@/components/SheikhsDirectory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الشيوخ والقرّاء — أكثر من ٢٤٠ قارئاً ببث مباشر",
  description:
    "استمع إلى تلاوات القرآن الكريم لأكثر من ٢٤٠ قارئاً عبر MP3 Quran API بجميع الروايات، مع حفظ القراء المفضلين محلياً بدون تسجيل.",
  alternates: { canonical: "/sheikhs" },
};

export default async function SheikhsPage() {
  let allSurahs: typeof surahs.$inferSelect[] = [];

  if (isDbAvailable) {
    try {
      allSurahs = await db.select().from(surahs).orderBy(asc(surahs.number));
    } catch {
      // Database query failed - use API fallback
    }
  }

  // If no surahs from DB, fetch from API
  if (allSurahs.length === 0) {
    const surahsBundle = await getAllSurahs();
    allSurahs = surahsBundle.surahs;
  }

  const allReciters = await getAllLiveReciters();

  return <SheikhsDirectory reciters={allReciters} surahs={allSurahs} />;
}
