"use client";

import React from "react";
import { Bookmark, Play, Pause, BookOpenText, ChevronLeft } from "lucide-react";
import { AyahRosette } from "@/components/Ornaments";
import { AudioWave } from "@/components/Motion";
import { ShareAyah } from "@/components/share";
import { stripLeadingBasmalah, toArabicDigits } from "@/lib/arabic";
import type { AyahRow } from "@/db/schema";

export interface InlineTafsirPreview {
  nameAr: string;
  styleAr?: string;
  text?: string | null;
  loading?: boolean;
}

interface AyahCardProps {
  ayah: AyahRow;
  surahNameAr: string;
  fontScale: number;
  isSelected: boolean;
  isPlaying: boolean;
  isBookmarked: boolean;
  inlineTafsir?: InlineTafsirPreview | null;
  onSelect: (ayah: AyahRow) => void;
  onQuickPlay: (ayah: AyahRow) => void;
}

const INLINE_PREVIEW_MAX = 460;

export function AyahCard({
  ayah,
  surahNameAr,
  fontScale,
  isSelected,
  isPlaying,
  isBookmarked,
  inlineTafsir,
  onSelect,
  onQuickPlay,
}: AyahCardProps) {
  const displayText = stripLeadingBasmalah(
    ayah.textUthmani,
    ayah.surahNumber,
    ayah.ayahNumber
  );

  // Base 28px scaled gracefully between 21px and 44px
  const computedFontSize = `${Math.round(28 * (fontScale / 100))}px`;

  const rawTafsirText = inlineTafsir?.text?.trim() || "";
  const isTruncated = rawTafsirText.length > INLINE_PREVIEW_MAX;
  const shownTafsir = isTruncated
    ? `${rawTafsirText.slice(0, INLINE_PREVIEW_MAX).trim()}...`
    : rawTafsirText;

  return (
    <article
      id={`ayah-${ayah.ayahNumber}`}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(ayah)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(ayah);
        }
      }}
      aria-label={`${surahNameAr}، الآية ${ayah.ayahNumber} — اضغط لعرض التفسير والخيارات`}
      className={`group relative cursor-pointer rounded-3xl border px-4 py-5 sm:px-7 sm:py-6 transition-all ${
        isPlaying
          ? "border-emerald-brand bg-emerald-subtle/70 shadow-md ring-1 ring-emerald-brand/30"
          : isSelected
          ? "border-gold bg-gold-subtle/50 shadow-sm"
          : "border-line bg-surface hover:border-line-gold hover:bg-surface-elevated"
      }`}
    >
      {/* Subtle meta header bar */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
              isPlaying
                ? "bg-emerald-brand text-white shadow-2xs"
                : "bg-surface-soft text-ink-secondary"
            }`}
          >
            {isPlaying && <AudioWave className="h-2.5" barClassName="bg-white" />}
            {toArabicDigits(ayah.surahNumber)}:{toArabicDigits(ayah.ayahNumber)}
          </span>
          <span className="text-[11px] text-ink-muted">
            ص {toArabicDigits(ayah.page)} • ج {toArabicDigits(ayah.juz)}
          </span>
          {isBookmarked && (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-gold-subtle px-2 py-0.5 text-[10px] font-semibold text-gold-strong"
              title="آية محفوظة في العلامات المرجعية"
            >
              <Bookmark className="h-3 w-3 fill-current" />
              محفوظة
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickPlay(ayah);
            }}
            aria-label={isPlaying ? "إيقاف الآية" : `تشغيل الآية ${ayah.ayahNumber}`}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isPlaying
                ? "bg-emerald-brand text-white"
                : "bg-surface-soft text-ink-secondary hover:bg-emerald-subtle hover:text-emerald-brand"
            }`}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current -mr-0.5" />
            )}
          </button>

          <ShareAyah
            text={ayah.textUthmani}
            ayahNumber={ayah.ayahNumber}
            surahNumber={ayah.surahNumber}
            surahNameAr={surahNameAr}
            juz={ayah.juz}
            page={ayah.page}
            explanation={inlineTafsir?.text || ayah.tafsirMuyassar || null}
            explanationTitle={inlineTafsir?.nameAr || "التفسير الميسّر"}
            shareUrl={`/quran?surah=${ayah.surahNumber}&ayah=${ayah.ayahNumber}&mode=text`}
            iconOnly
            stopPropagation
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-soft text-ink-secondary transition-colors hover:bg-gold-subtle hover:text-gold-strong"
          />

          <span
            className="hidden sm:inline-flex h-10 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-ink-muted transition-colors group-hover:bg-gold-subtle group-hover:text-gold-strong"
            aria-hidden="true"
          >
            <BookOpenText className="h-3.5 w-3.5" />
            التفاسير
          </span>
        </div>
      </div>

      {/* Quranic Uthmani Text */}
      <p
        className="font-quran text-right text-ink leading-[2.35]"
        style={{ fontSize: computedFontSize }}
      >
        {displayText}
        <AyahRosette number={ayah.ayahNumber} active={isPlaying || isSelected} size="md" />
      </p>

      {/* Optional Inline Tafsir Drawer right beneath the Ayah */}
      {inlineTafsir && (
        <div className="mt-4 rounded-2xl border border-line-gold/70 bg-gradient-to-l from-gold-subtle/45 via-surface-elevated to-emerald-subtle/25 px-4 py-3.5 text-right">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-brand">
              <BookOpenText className="h-3.5 w-3.5 text-gold-strong" />
              {inlineTafsir.nameAr}
            </span>
            {inlineTafsir.styleAr && (
              <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-gold-strong border border-line-gold/50">
                {inlineTafsir.styleAr}
              </span>
            )}
          </div>

          {inlineTafsir.loading && !shownTafsir ? (
            <div className="space-y-2 py-1" role="status" aria-label="جارٍ تجهيز التفسير">
              <div className="skeleton-shimmer h-3.5 w-full rounded-md" />
              <div className="skeleton-shimmer h-3.5 w-4/5 rounded-md" />
            </div>
          ) : shownTafsir ? (
            <>
              <p className="text-xs sm:text-sm leading-[1.95] text-ink-secondary">
                {shownTafsir}
              </p>
              {isTruncated && (
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-brand">
                  <span>اقرأ التفسير كاملاً أو قارن كل التفاسير</span>
                  <ChevronLeft className="h-3.5 w-3.5" />
                </span>
              )}
            </>
          ) : (
            <p className="text-xs text-ink-muted">
              اضغط على الآية لعرض {inlineTafsir.nameAr} أو مقارنة باقي التفاسير.
            </p>
          )}
        </div>
      )}
    </article>
  );
}
