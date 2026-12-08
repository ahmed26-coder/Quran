import { stripLeadingBasmalah, toArabicDigits } from "@/lib/arabic";
import { SURAHS_SEED } from "@/db/data/surahs-meta";

const SURAH_NAME_BY_NUMBER = new Map(SURAHS_SEED.map((s) => [s.number, s.nameAr]));

export function resolveShareSurahName(surahNameAr: string, surahNumber?: number): string {
  if (typeof surahNumber === "number") {
    const known = SURAH_NAME_BY_NUMBER.get(surahNumber);
    if (known) return known;
  }
  const match = surahNameAr.trim().match(/^سورة\s+(\d+)$/);
  if (match) {
    const known = SURAH_NAME_BY_NUMBER.get(Number(match[1]));
    if (known) return known;
  }
  return surahNameAr.trim();
}

export interface ShareAyahData {
  type: "ayah";
  text: string;
  ayahNumber: number;
  surahNumber?: number;
  surahNameAr: string;
  juz: number;
  page: number;
  explanation?: string | null;
  explanationTitle?: string;
  shareUrl?: string;
}

export interface ShareHadithData {
  type: "hadith";
  text: string;
  bookNameAr: string;
  hadithNumber: string | number;
  gradeAr: string;
  chapterNameAr?: string | null;
  narratorAr?: string | null;
  explanation?: string | null;
  shareUrl?: string;
}

export interface ShareSupplicationData {
  type: "supplication";
  titleAr?: string;
  text: string;
  source: string;
  virtue?: string | null;
  repeatCount?: number;
  shareUrl?: string;
}

export type SharePayload = ShareAyahData | ShareHadithData | ShareSupplicationData;

export interface ExplanationMeta {
  hasExplanation: boolean;
  label: string;
  toggleLabel: string;
  text: string;
}

export function getExplanationMeta(payload: SharePayload): ExplanationMeta {
  if (payload.type === "ayah") {
    const text = payload.explanation?.trim() || "";
    const label = payload.explanationTitle?.trim() || "التفسير الميسّر";
    return {
      hasExplanation: Boolean(text),
      label,
      toggleLabel: `تضمين ${label} في الصورة والنص`,
      text,
    };
  }

  if (payload.type === "hadith") {
    const text = payload.explanation?.trim() || "";
    return {
      hasExplanation: Boolean(text),
      label: "الشرح الميسّر",
      toggleLabel: "تضمين شرح الحديث في الصورة والنص",
      text,
    };
  }

  const text = payload.virtue?.trim() || "";
  return {
    hasExplanation: Boolean(text),
    label: "فضل الذكر",
    toggleLabel: "تضمين فضل الذكر في الصورة والنص",
    text,
  };
}

export function buildShareTitle(payload: SharePayload): string {
  if (payload.type === "ayah") {
    const surahName = resolveShareSurahName(payload.surahNameAr, payload.surahNumber);
    return `${surahName} — الآية ${toArabicDigits(payload.ayahNumber)}`;
  }
  if (payload.type === "hadith") {
    return `حديث شريف — ${payload.bookNameAr}`;
  }
  return payload.titleAr || "ذكر ودعاء — بوابة القرآن";
}

export function buildShareFileName(payload: SharePayload): string {
  if (payload.type === "ayah") {
    const surahPart = payload.surahNumber ?? "surah";
    return `ayah-${surahPart}-${payload.ayahNumber}.png`;
  }
  if (payload.type === "hadith") {
    return `hadith-${String(payload.hadithNumber).replace(/[^\w-]/g, "") || "share"}.png`;
  }
  return "dhikr-share.png";
}

export function buildShareText(
  payload: SharePayload,
  includeExplanation: boolean,
  pageUrl: string
): string {
  const lines: string[] = [];

  if (payload.type === "ayah") {
    const surahName = resolveShareSurahName(payload.surahNameAr, payload.surahNumber);
    const cleanText =
      typeof payload.surahNumber === "number"
        ? stripLeadingBasmalah(payload.text, payload.surahNumber, payload.ayahNumber)
        : payload.text.trim();
    lines.push(`﴿${cleanText}﴾`);
    lines.push(
      `[${surahName} • الآية ${toArabicDigits(payload.ayahNumber)} • الجزء ${toArabicDigits(
        payload.juz
      )} • صفحة ${toArabicDigits(payload.page)}]`
    );
    if (includeExplanation && payload.explanation?.trim()) {
      const title = payload.explanationTitle?.trim() || "التفسير الميسّر";
      const snippet = payload.explanation.trim().slice(0, 900);
      lines.push(`\n${title}:\n${snippet}${payload.explanation.trim().length > 900 ? "..." : ""}`);
    }
  } else if (payload.type === "hadith") {
    lines.push(`«${payload.text.trim()}»`);
    const metaParts = [
      payload.bookNameAr,
      `حديث رقم ${toArabicDigits(payload.hadithNumber)}`,
      payload.gradeAr,
    ];
    if (payload.chapterNameAr?.trim()) {
      metaParts.push(payload.chapterNameAr.trim());
    }
    lines.push(`\n— ${metaParts.join(" • ")}`);
    if (includeExplanation && payload.explanation?.trim()) {
      const snippet = payload.explanation.trim().slice(0, 900);
      lines.push(`\nالشرح الميسّر:\n${snippet}${payload.explanation.trim().length > 900 ? "..." : ""}`);
    }
  } else {
    if (payload.titleAr?.trim()) {
      lines.push(payload.titleAr.trim());
    }
    lines.push(payload.text.trim());
    if (includeExplanation && payload.virtue?.trim()) {
      lines.push(`\nالفضل: ${payload.virtue.trim()}`);
    }
    lines.push(`\n— ${payload.source.trim()}`);
  }

  lines.push(`\nعبر بوابة القرآن:\n${pageUrl}`);
  return lines.join("\n");
}
