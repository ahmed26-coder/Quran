import { db, isDbAvailable } from "@/db";
import { reciters } from "@/db/schema";
import { asc } from "drizzle-orm";
import { cleanReciterName } from "@/lib/arabic";
import {
  fetchMp3QuranReciters,
  QURAN_COM_RECITATIONS,
  type LiveReciter,
} from "@/lib/external-apis";

const SLUG_TO_QC_ID: Record<string, number> = Object.fromEntries(
  QURAN_COM_RECITATIONS.map((r) => [r.slug, r.id])
);

export async function getAllLiveReciters(options?: {
  featuredOnly?: boolean;
}): Promise<LiveReciter[]> {
  let dbRows: typeof reciters.$inferSelect[] = [];

  if (isDbAvailable) {
    try {
      dbRows = await db.select().from(reciters).orderBy(asc(reciters.sortOrder));
    } catch {
      // Database query failed - will use API fallback
    }
  }

  const featuredBase: LiveReciter[] = dbRows.map((r) => ({
    id: r.id,
    nameAr: cleanReciterName(r.nameAr),
    countryAr: r.countryAr,
    countryCode: r.countryCode,
    riwayahAr: r.riwayahAr,
    styleAr: r.styleAr,
    bioAr: r.bioAr,
    // No scholar photos: elegant Islamic monograms are used instead.
    avatarUrl: null,
    audioEdition: r.audioEdition,
    quranComRecitationId: SLUG_TO_QC_ID[r.id],
    surahServerUrl: r.surahServerUrl,
    surahTotal: 114,
    sampleSurah: r.sampleSurah,
    sampleAyah: r.sampleAyah,
    featured: r.featured,
    sortOrder: r.sortOrder,
    source: "featured",
  }));

  if (options?.featuredOnly) {
    return featuredBase.filter((r) => r.featured);
  }

  return fetchMp3QuranReciters(featuredBase);
}
