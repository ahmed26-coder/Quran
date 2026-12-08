import { db, isDbAvailable } from "@/db";
import { ayahs, surahs, type AyahRow, type SurahRow } from "@/db/schema";
import { asc, eq, sql } from "drizzle-orm";
import { normalizeArabic } from "@/lib/arabic";
import { SURAHS_SEED } from "@/db/data/surahs-meta";

const SURAH_NAME_MAP = new Map(SURAHS_SEED.map((s) => [s.number, s.nameAr]));

function resolveSurahName(surahNumber: number): string {
  return SURAH_NAME_MAP.get(surahNumber) ?? `سورة ${surahNumber}`;
}
import {
  buildQuranCdnAyahUrl,
  fetchAlQuranCloudPagePrimary,
  fetchAlQuranCloudSurahList,
  fetchAlQuranCloudSurahPrimary,
  fetchQuranComChapterVerses,
  fetchQuranComPageVerses,
} from "@/lib/external-apis";

export interface DailyAyahData {
  surahNumber: number;
  surahNameAr: string;
  ayahNumber: number;
  globalNumber: number;
  textUthmani: string;
  tafsirMuyassar: string;
  audioUrl: string;
}

export const CURATED_DAILY_AYAHS: DailyAyahData[] = [
  {
    surahNumber: 13,
    surahNameAr: "سورة الرعد",
    ayahNumber: 28,
    globalNumber: 1735,
    textUthmani: "ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ",
    tafsirMuyassar: "الذين آمنوا وسكنت قلوبهم بتوحيد الله وذكره، ألا بذكر الله وحده تطمئن القلوب وتزول وحشتها.",
    audioUrl: "https://audio.qurancdn.com/Alafasy/mp3/013028.mp3",
  },
  {
    surahNumber: 94,
    surahNameAr: "سورة الشرح",
    ayahNumber: 5,
    globalNumber: 6095,
    textUthmani: "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا",
    tafsirMuyassar: "فلا يَثْقُل عليك أذى أعدائك؛ فإن مع الضيق والشدة سعةً وفرجاً قريباً، إن مع العسر يسراً.",
    audioUrl: "https://audio.qurancdn.com/Alafasy/mp3/094005.mp3",
  },
  {
    surahNumber: 2,
    surahNameAr: "سورة البقرة",
    ayahNumber: 186,
    globalNumber: 193,
    textUthmani: "وَإِذَا سَأَلَكَ عِبَادِى عَنِّى فَإِنِّى قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ ٱلدَّاعِ إِذَا دَعَانِ",
    tafsirMuyassar: "وإذا سألك عبادي عني فقل لهم: إني قريب منهم، أجيب دعوة الداعي إذا دعاني مخلصاً لي.",
    audioUrl: "https://audio.qurancdn.com/Alafasy/mp3/002186.mp3",
  },
  {
    surahNumber: 2,
    surahNameAr: "سورة البقرة",
    ayahNumber: 286,
    globalNumber: 293,
    textUthmani: "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ",
    tafsirMuyassar: "دين الله يسر لا مشقة فيه، فلا يطالب الله نفساً إلا بما تقدر عليه وتطيقه.",
    audioUrl: "https://audio.qurancdn.com/Alafasy/mp3/002286.mp3",
  },
  {
    surahNumber: 93,
    surahNameAr: "سورة الضحى",
    ayahNumber: 5,
    globalNumber: 6084,
    textUthmani: "وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ",
    tafsirMuyassar: "ولسوف يعطيك ربك من الخير والنصر والثواب والكرامة في الدنيا والآخرة حتى ترضى.",
    audioUrl: "https://audio.qurancdn.com/Alafasy/mp3/093005.mp3",
  },
  {
    surahNumber: 39,
    surahNameAr: "سورة الزمر",
    ayahNumber: 53,
    globalNumber: 4111,
    textUthmani: "قُلْ يَٰعِبَادِىَ ٱلَّذِينَ أَسْرَفُوا۟ عَلَىٰٓ أَنفُسِهِمْ لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ ۚ إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا",
    tafsirMuyassar: "قل لعبادي الذين تمادوا في المعاصي: لا تيأسوا من رحمة الله لكثرة ذنوبكم، إن الله يغفر الذنوب جميعاً لمن تاب.",
    audioUrl: "https://audio.qurancdn.com/Alafasy/mp3/039053.mp3",
  },
  {
    surahNumber: 17,
    surahNameAr: "سورة الإسراء",
    ayahNumber: 9,
    globalNumber: 2038,
    textUthmani: "إِنَّ هَٰذَا ٱلْقُرْءَانَ يَهْدِى لِلَّتِى هِىَ أَقْوَمُ وَيُبَشِّرُ ٱلْمُؤْمِنِينَ ٱلَّذِينَ يَعْمَلُونَ ٱلصَّٰلِحَٰتِ أَنَّ لَهُمْ أَجْرًا كَبِيرًا",
    tafsirMuyassar: "إن هذا القرآن الذي أنزلناه يرشد الناس إلى أعدل الطرق وأصوبها، ويبشر المؤمنين الصالحين بالأجر العظيم.",
    audioUrl: "https://audio.qurancdn.com/Alafasy/mp3/017009.mp3",
  },
];

export function getDailyAyah(date: Date = new Date()): DailyAyahData {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return CURATED_DAILY_AYAHS[dayOfYear % CURATED_DAILY_AYAHS.length];
}

export interface AyahWithAudio extends AyahRow {
  audioUrl?: string;
}

export function getAyahAudioUrl(
  reciterSlug: string,
  surahNumber: number,
  ayahNumber: number
): string {
  return buildQuranCdnAyahUrl(reciterSlug, surahNumber, ayahNumber);
}

export function getSurahAudioUrl(surahServerUrl: string, surahNumber: number): string {
  const padded = String(surahNumber).padStart(3, "0");
  const base = surahServerUrl.endsWith("/") ? surahServerUrl : `${surahServerUrl}/`;
  return `${base}${padded}.mp3`;
}

/**
 * Returns the complete 114-surah index.
 * If the PostgreSQL table is missing entries, hydrates directly from
 * AlQuran Cloud API (`https://api.alquran.cloud/v1/surah`) merged with
 * Madinah Mushaf page/juz metadata.
 */
export async function getAllSurahs(): Promise<{ surahs: SurahRow[]; source: string }> {
  let rows: SurahRow[] = [];

  if (isDbAvailable) {
    try {
      rows = await db.select().from(surahs).orderBy(asc(surahs.number));
    } catch {
      // Database query failed - will use API fallback
    }
  }

  if (rows.length >= 114) {
    return { surahs: rows, source: "api.alquran.cloud/v1 (cached)" };
  }

  const remote = await fetchAlQuranCloudSurahList();
  const seedMap = new Map(SURAHS_SEED.map((s) => [s.number, s]));

  if (remote && remote.length === 114) {
    const merged: SurahRow[] = remote.map((r) => {
      const seed = seedMap.get(r.number);
      const cleanName = seed?.nameSimple ?? r.name.replace(/^سُورَةُ\s+/u, "").trim();
      return {
        number: r.number,
        nameAr: seed?.nameAr ?? `سورة ${cleanName}`,
        nameSimple: cleanName,
        nameEn: r.englishName || seed?.nameEn || `Surah ${r.number}`,
        revelationType: r.revelationType?.toLowerCase() === "medinan" ? "medinan" : "meccan",
        ayahCount: r.numberOfAyahs || seed?.ayahCount || 1,
        juzStart: seed?.juzStart ?? 1,
        juzEnd: seed?.juzEnd ?? 1,
        pageStart: seed?.pageStart ?? 1,
        pageEnd: seed?.pageEnd ?? 1,
        descriptionAr: seed?.descriptionAr ?? r.englishNameTranslation ?? "",
      };
    });

    if (isDbAvailable) {
      try {
        await db.insert(surahs).values(merged).onConflictDoNothing();
        const updated = await db.select().from(surahs).orderBy(asc(surahs.number));
        return { surahs: updated, source: "api.alquran.cloud/v1" };
      } catch {
        // Database query failed - return API data directly
        return { surahs: merged, source: "api.alquran.cloud/v1" };
      }
    }

    return { surahs: merged, source: "api.alquran.cloud/v1" };
  }

  return { surahs: rows.length > 0 ? rows : SURAHS_SEED, source: "local-seed" };
}

/**
 * Primary loader for a Surah & its Ayahs:
 * - Primary: AlQuran Cloud API v1 (`https://api.alquran.cloud/v1/surah/{id}/editions/quran-uthmani,ar.muyassar`)
 * - Fallback: Quran.com API v4 (`https://api.quran.com/api/v4`) if AlQuran Cloud is temporarily unreachable
 * - Audio: Audio Quran CDN (`https://audio.qurancdn.com/`)
 * - Persistent cache in PostgreSQL for instant repeat loads
 */
export async function getSurahWithAyahs(
  surahNumber: number,
  recitationId = 7
): Promise<{
  surah: SurahRow;
  ayahs: AyahWithAudio[];
  isPartial: boolean;
  sources: { text: string; tafsir: string; audio: string };
} | null> {
  let surah: SurahRow | undefined;

  if (isDbAvailable) {
    try {
      [surah] = await db
        .select()
        .from(surahs)
        .where(eq(surahs.number, surahNumber))
        .limit(1);
    } catch {
      // Database query failed
    }
  }

  if (!surah) {
    const all = await getAllSurahs();
    surah = all.surahs.find((s) => s.number === surahNumber) as SurahRow;
    if (!surah) return null;
  }

  let existingAyahs: AyahRow[] = [];

  if (isDbAvailable) {
    try {
      existingAyahs = await db
        .select()
        .from(ayahs)
        .where(eq(ayahs.surahNumber, surahNumber))
        .orderBy(asc(ayahs.ayahNumber));
    } catch {
      // Database query failed
    }
  }

  let textSource = "api.alquran.cloud/v1 (cached)";
  let tafsirSource = "api.alquran.cloud/v1";
  const audioSource = "audio.qurancdn.com";

  if (existingAyahs.length < surah.ayahCount) {
    try {
      // 1. PRIMARY: AlQuran Cloud API v1 (Uthmani text + Al-Muyassar)
      const acEditions = await fetchAlQuranCloudSurahPrimary(surahNumber);
      if (acEditions && acEditions.length >= 2) {
        textSource = "api.alquran.cloud/v1";
        tafsirSource = "api.alquran.cloud/v1";
        const [uthEd, muyEd] = acEditions;

        const rowsToInsert = uthEd.ayahs.map((a, idx) => ({
          globalNumber: a.number,
          surahNumber,
          ayahNumber: a.numberInSurah,
          textUthmani: a.text.trim(),
          textPlain: normalizeArabic(a.text),
          juz: a.juz,
          page: a.page,
          hizbQuarter: a.hizbQuarter ?? 1,
          tafsirMuyassar:
            muyEd.ayahs[idx]?.text?.trim() ?? "التفسير الميسّر غير متاح لهذه الآية حالياً.",
          tafsirSaadi: null,
          tafsirJalalayn: null,
        }));

        if (rowsToInsert.length > 0 && isDbAvailable) {
          try {
            await db
              .insert(ayahs)
              .values(rowsToInsert)
              .onConflictDoUpdate({
                target: [ayahs.surahNumber, ayahs.ayahNumber],
                set: {
                  textUthmani: sql`excluded.text_uthmani`,
                  textPlain: sql`excluded.text_plain`,
                  tafsirMuyassar: sql`excluded.tafsir_muyassar`,
                  tafsirJalalayn: sql`excluded.tafsir_jalalayn`,
                  juz: sql`excluded.juz`,
                  page: sql`excluded.page`,
                },
              });

            existingAyahs = await db
              .select()
              .from(ayahs)
              .where(eq(ayahs.surahNumber, surahNumber))
              .orderBy(asc(ayahs.ayahNumber));
          } catch {
            // Database query failed - use API data directly
            existingAyahs = rowsToInsert as AyahRow[];
          }
        } else if (rowsToInsert.length > 0) {
          existingAyahs = rowsToInsert as AyahRow[];
        }
      } else {
        // 2. FALLBACK: Quran.com v4 only if AlQuran Cloud didn't respond
        const qcVerses = await fetchQuranComChapterVerses(surahNumber, recitationId);
        if (qcVerses && qcVerses.length > 0) {
          textSource = "api.quran.com/v4 (fallback)";
          const rowsToInsert = qcVerses.map((v) => ({
            globalNumber: v.id,
            surahNumber,
            ayahNumber: v.verse_number,
            textUthmani: v.text_uthmani.trim(),
            textPlain: normalizeArabic(v.text_uthmani),
            juz: v.juz_number,
            page: v.page_number,
            hizbQuarter: v.rub_el_hizb_number ?? 1,
            tafsirMuyassar: "التفسير متاح عند الاتصال بخدمة AlQuran Cloud API.",
            tafsirSaadi: null,
            tafsirJalalayn: null,
          }));

          if (isDbAvailable) {
            try {
              await db.insert(ayahs).values(rowsToInsert).onConflictDoNothing();
              existingAyahs = await db
                .select()
                .from(ayahs)
                .where(eq(ayahs.surahNumber, surahNumber))
                .orderBy(asc(ayahs.ayahNumber));
            } catch {
              existingAyahs = rowsToInsert as AyahRow[];
            }
          } else {
            existingAyahs = rowsToInsert as AyahRow[];
          }
        }
      }
    } catch {
      // Return locally cached/seeded ayahs gracefully
    }
  }

  return {
    surah,
    ayahs: existingAyahs.map((a) => ({
      ...a,
      audioUrl: buildQuranCdnAyahUrl(recitationId, a.surahNumber, a.ayahNumber),
    })),
    isPartial: existingAyahs.length < surah.ayahCount,
    sources: { text: textSource, tafsir: tafsirSource, audio: audioSource },
  };
}

/**
 * Primary loader for a Madinah Mushaf page (1..604):
 * - Primary: AlQuran Cloud API v1 (`GET /v1/page/{page}/quran-uthmani` + `ar.muyassar`)
 * - Automatically detects and completes multi-surah shared pages
 * - Cached persistently in PostgreSQL
 */
export async function getMushafPage(pageNumber: number): Promise<{
  page: number;
  juz: number;
  ayahs: (AyahWithAudio & { surahNameAr: string })[];
  source: string;
}> {
  const safePage = Math.max(1, Math.min(604, pageNumber));

  const queryLocal = async () =>
    db
      .select({
        id: ayahs.id,
        globalNumber: ayahs.globalNumber,
        surahNumber: ayahs.surahNumber,
        ayahNumber: ayahs.ayahNumber,
        textUthmani: ayahs.textUthmani,
        textPlain: ayahs.textPlain,
        juz: ayahs.juz,
        page: ayahs.page,
        hizbQuarter: ayahs.hizbQuarter,
        tafsirMuyassar: ayahs.tafsirMuyassar,
        tafsirSaadi: ayahs.tafsirSaadi,
        tafsirJalalayn: ayahs.tafsirJalalayn,
        surahNameAr: surahs.nameAr,
      })
      .from(ayahs)
      .innerJoin(surahs, eq(ayahs.surahNumber, surahs.number))
      .where(eq(ayahs.page, safePage))
      .orderBy(asc(ayahs.globalNumber));

  let pageSurahs: { number: number }[] = [];
  if (isDbAvailable) {
    try {
      pageSurahs = await db
        .select({ number: surahs.number })
        .from(surahs)
        .where(sql`${surahs.pageStart} <= ${safePage} AND ${surahs.pageEnd} >= ${safePage}`);
    } catch {
      // Database query failed
    }
  }

  let local: Awaited<ReturnType<typeof queryLocal>> = [];
  if (isDbAvailable) {
    try {
      local = await queryLocal();
    } catch {
      // Database query failed
    }
  }

  let source = "api.alquran.cloud/v1 (cached)";

  const presentSurahSet = new Set(local.map((a) => a.surahNumber));
  const missingSurahOnPage = pageSurahs.some((ps) => !presentSurahSet.has(ps.number));

  // Also ensure a page with a partial seeded surah (like page 2 or 42) gets hydrated completely
  // Skip this check if DB is not available
  const suspiciouslySmall = isDbAvailable && safePage > 2 && safePage < 600 && local.length < 3;

  if (local.length === 0 || missingSurahOnPage || suspiciouslySmall) {
    try {
      // 1. PRIMARY: AlQuran Cloud API v1
      const acPage = await fetchAlQuranCloudPagePrimary(safePage);
      if (acPage && acPage.uthmani.length > 0) {
        source = "api.alquran.cloud/v1";
        const rows = acPage.uthmani
          .map((a) => {
            const surahNum = a.surah?.number;
            if (!surahNum || surahNum < 1 || surahNum > 114) return null;
            const key = `${surahNum}:${a.numberInSurah}`;
            return {
              globalNumber: a.number,
              surahNumber: surahNum,
              ayahNumber: a.numberInSurah,
              textUthmani: a.text.trim(),
              textPlain: normalizeArabic(a.text),
              juz: a.juz,
              page: a.page,
              hizbQuarter: a.hizbQuarter ?? 1,
              tafsirMuyassar:
                acPage.muyassar.get(key) ?? "التفسير الميسّر للآية الكريمة.",
              tafsirSaadi: null,
              tafsirJalalayn: null,
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        if (rows.length > 0 && isDbAvailable) {
          try {
            await db.insert(ayahs).values(rows).onConflictDoNothing();
            local = await queryLocal();
          } catch {
            // Database query failed - use API data directly
            local = rows.map((r) => ({
              ...r,
              surahNameAr: resolveSurahName(r.surahNumber),
            })) as Awaited<ReturnType<typeof queryLocal>>;
          }
        } else if (rows.length > 0) {
          local = rows.map((r) => ({
            ...r,
            surahNameAr: resolveSurahName(r.surahNumber),
          })) as Awaited<ReturnType<typeof queryLocal>>;
        }
      } else {
        // 2. FALLBACK: Quran.com v4
        const qcVerses = await fetchQuranComPageVerses(safePage, 7);
        if (qcVerses && qcVerses.length > 0) {
          source = "api.quran.com/v4 (fallback)";
          const rows = qcVerses
            .map((v) => {
              const [sStr] = v.verse_key.split(":");
              const surahNum = Number(sStr);
              if (!Number.isInteger(surahNum) || surahNum < 1 || surahNum > 114) return null;
              return {
                globalNumber: v.id,
                surahNumber: surahNum,
                ayahNumber: v.verse_number,
                textUthmani: v.text_uthmani.trim(),
                textPlain: normalizeArabic(v.text_uthmani),
                juz: v.juz_number,
                page: v.page_number,
                hizbQuarter: v.rub_el_hizb_number ?? 1,
                tafsirMuyassar: "التفسير الميسّر للآية الكريمة.",
                tafsirSaadi: null,
                tafsirJalalayn: null,
              };
            })
            .filter((x): x is NonNullable<typeof x> => x !== null);

          if (rows.length > 0 && isDbAvailable) {
            try {
              await db.insert(ayahs).values(rows).onConflictDoNothing();
              local = await queryLocal();
            } catch {
              local = rows.map((r) => ({
                ...r,
                surahNameAr: resolveSurahName(r.surahNumber),
              })) as Awaited<ReturnType<typeof queryLocal>>;
            }
          } else if (rows.length > 0) {
            local = rows.map((r) => ({
              ...r,
              surahNameAr: resolveSurahName(r.surahNumber),
            })) as Awaited<ReturnType<typeof queryLocal>>;
          }
        }
      }
    } catch {
      // ignore network failure gracefully
    }
  }

  return {
    page: safePage,
    juz: local[0]?.juz ?? Math.min(30, Math.max(1, Math.ceil(safePage / 20))),
    ayahs: local.map((a) => ({
      ...a,
      audioUrl: buildQuranCdnAyahUrl(7, a.surahNumber, a.ayahNumber),
    })),
    source,
  };
}
