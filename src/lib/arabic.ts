/**
 * Arabic typography, search normalization, Hijri date, and sanitizer helpers.
 */

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function toArabicDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

/**
 * Converts Eastern Arabic/Persian numerals to ASCII digits for search queries.
 */
export function toWesternDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Strips Quranic tashkeel/harakat and normalizes alef/yaa/taa marbuta for instant search.
 */
export function normalizeArabic(text: string): string {
  return toWesternDigits(text)
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Fixes the legacy bug where a stray "ام" prefix appeared before reciter names.
 */
export function cleanReciterName(rawName: string): string {
  return rawName
    .trim()
    .replace(/^(ام|أم|إم)\s+(?=الشيخ|القارئ|مشاري|محمود|عبد|ماهر|ياسر|سعد|محمد|أحمد|عمر|إدريس|خالد)/u, "")
    .replace(/^ام\s+/u, "")
    .replace(/^(الشيخ\s+){2,}/u, "الشيخ ")
    .trim();
}

/**
 * Formats today's Hijri date in clean Arabic (Umm al-Qura calendar with fallback).
 */
export function formatHijriDate(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat("ar-SA-u-ca-islamic", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date);
    } catch {
      return new Intl.DateTimeFormat("ar-EG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date);
    }
  }
}

export function formatGregorianDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export type AdhkarTimePeriod = "morning" | "evening";

/**
 * Smart morning/evening detector: morning from 03:30 to 14:59, evening from 15:00 to 03:29.
 */
export function getSmartAdhkarPeriod(date: Date = new Date()): AdhkarTimePeriod {
  const minutes = date.getHours() * 60 + date.getMinutes();
  return minutes >= 210 && minutes < 900 ? "morning" : "evening";
}

/**
 * Removes leading Basmalah from ayah 1 of surahs other than Al-Fatihah and At-Tawbah
 * when displayed separately in a decorative header banner.
 */
export function stripLeadingBasmalah(text: string, surahNumber: number, ayahNumber: number): string {
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) {
    return text;
  }
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/);
  if (words.length > 4) {
    const firstFour = normalizeArabic(words.slice(0, 4).join(" "));
    if (firstFour === "بسم الله الرحمن الرحيم") {
      return words.slice(4).join(" ").trim() || trimmed;
    }
  }
  return trimmed;
}

/* ==========================================================================
   Hadith Arabic helpers — split the isnad (chain of narration) from the
   matn (body of the hadith) and extract the Arabic narrator.
   ========================================================================== */

export interface ParsedHadithArabic {
  isnad: string;
  matn: string;
  narratorAr: string | null;
}

/** Strong markers that reliably introduce the body of the hadith (متن الحديث). */
const STRONG_MATN_MARKERS: RegExp[] = [
  /قَالَ رَسُولُ ٱللَّهِ/,
  /قَالَ رَسُولُ اللَّهِ/,
  /قَالَ رَسُولُ ٱللَّهِ ﷺ/,
  /قَالَ النَّبِيُّ/,
  /قَالَ النبيُّ/,
  /عَنِ النَّبِيِّ/,
  /عَنِ النبيِّ/,
];

/** Markers that may introduce the matn but only after a narrator's name. */
const WEAK_MATN_MARKERS: RegExp[] = [
  /قَالَ أَبُو هُرَيْرَةَ/,
  /قَالَ أَبُو هُريرة/,
  /قَالَ ابْنُ عُمَرَ/,
  /قَالَ ابْنُ عَبَّاسٍ/,
  /قَالَ عُمَرُ/,
  /قَالَ عائشة/,
  /قَالَ أَنَسٌ/,
  /قَالَ جَابِرٌ/,
  /قَالَ ابْنُ مَسْعُودٍ/,
  /قَالَ أَبُو ذَرٍّ/,
  /قَالَ سَلْمَانُ/,
  /قَالَ ابْنُ سِبْرِينَ/,
  /قَالَ عَبْدُ اللَّهِ/,
  /قَالَ عَلِيٌّ/,
];

/**
 * Splits a Hadith API Arabic text into its isnad and matn, and extracts the
 * Arabic narrator (the last "عن X" before the matn begins).
 */
export function parseHadithArabic(raw: string): ParsedHadithArabic {
  const text = (raw ?? "").replace(/\s+/g, " ").trim();
  if (!text) return { isnad: "", matn: "", narratorAr: null };

  let matnIndex = -1;

  // 1) Prefer a strong marker that leaves a substantial isnad before it
  for (const marker of STRONG_MATN_MARKERS) {
    const idx = text.search(marker);
    if (idx >= 30 && (matnIndex === -1 || idx < matnIndex)) {
      matnIndex = idx;
    }
  }

  // 2) Otherwise a named-narrator marker (e.g. "قال أبو هريرة")
  if (matnIndex === -1) {
    for (const marker of WEAK_MATN_MARKERS) {
      const idx = text.search(marker);
      if (idx >= 30 && (matnIndex === -1 || idx < matnIndex)) {
        matnIndex = idx;
      }
    }
  }

  // 3) Otherwise the speech marker that directly follows the LAST "عن" in the chain
  if (matnIndex === -1) {
    const aboutMatches = [...text.matchAll(/عَنْ|عَنِ/g)];
    if (aboutMatches.length > 0) {
      const lastAbout = aboutMatches[aboutMatches.length - 1];
      const after = text.slice(lastAbout.index);
      const saidIdx = after.search(/قَالَت|قَالِ|قَالَ/);
      if (saidIdx > 10) {
        matnIndex = lastAbout.index + saidIdx;
      }
    }
  }

  if (matnIndex === -1) {
    return { isnad: "", matn: text, narratorAr: null };
  }

  const isnad = text.slice(0, matnIndex).trim().replace(/[،,]\s*$/, "");
  let matn = text.slice(matnIndex).trim();
  // Clean the narration prefix from the matn start (e.g. "قال:" / "قال رسول الله صلى الله عليه وسلم:")
  matn = matn
    .replace(/^قَالَ\s*:?\s*/, "")
    .replace(/^قَالَت\s*:?\s*/, "")
    .trim();

  return { isnad, matn: matn || text, narratorAr: extractArabicNarrator(isnad) };
}

/**
 * Extracts the Arabic narrator from an isnad chain: the last "عن X" segment,
 * cleaned from honorifics and trailing punctuation.
 */
export function extractArabicNarrator(isnad: string): string | null {
  if (!isnad) return null;

  const aboutMatches = [...isnad.matchAll(/عَنْ|عَنِ/g)];
  const source = aboutMatches.length > 0 ? isnad.slice(aboutMatches[aboutMatches.length - 1].index) : isnad;

  // Cut the narrator name at the first speech/verb marker
  const stopIdx = source.search(
    /قَالَ|قَالِ|قَالَت|أَنَّ|إِنَّ|أَخْبَرَنِي|أَخْبَرَنَا|حَدَّثَنَا|حَدَّثَنِي|سَمِعْتُ|رَأَيْتُ/,
  );
  let name = (stopIdx > 0 ? source.slice(0, stopIdx) : source).trim();

  name = name
    .replace(/^(عَنْ|عَنِ)\s*/, "")
    .replace(/[،,.\s]+$/, "")
    .trim();

  if (!name || name.length < 3) return null;

  // Remove honorific suffixes and any trailing isnad fragments
  name = name
    .replace(/\s*[-–—]\s*رض[ىي] الله عن[هها]?\s*$/u, "")
    .replace(/\s*رض[ىي] الله عن[هها]?\s*$/u, "")
    .replace(/\s*ؓ?أُمُّ الْمُؤْمِنِينَ?\s*$/u, "")
    .replace(/\s*أَنَّ\s*$/u, "")
    .replace(/[،,\s]+$/u, "")
    .trim();

  // A narrator name is a short phrase (usually 2–5 words); reject noisy fragments
  const wordCount = name.split(/\s+/).filter(Boolean).length;
  if (wordCount > 6 || name.length > 60) return null;

  return name.length >= 3 ? name : null;
}

/**
 * Normalizes Arabic-Indic digits and removes tatweel for display-friendly text.
 */
export function cleanArabicDisplay(text: string): string {
  return (text ?? "")
    .replace(/ـ/g, "") // tatweel
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([،.:؛])/g, "$1")
    .trim();
}
