"use client";

import React from "react";
import Link from "next/link";
import { Play, Pause, MapPin, BookOpen, Heart } from "lucide-react";
import { useAudio } from "@/context/AudioContext";
import { useUser } from "@/context/UserContext";
import { cleanReciterName, toArabicDigits } from "@/lib/arabic";
import { ReciterMonogram } from "@/components/Ornaments";
import { AudioWave } from "@/components/Motion";
import type { LiveReciter } from "@/lib/external-apis";

interface ReciterCardProps {
  reciter: LiveReciter;
  variant?: "carousel" | "grid";
  selectedSurah?: number;
  selectedSurahName?: string;
}

export function ReciterCard({
  reciter,
  variant = "grid",
  selectedSurah = 1,
  selectedSurahName = "سورة الفاتحة",
}: ReciterCardProps) {
  const { currentTrack, isPlaying, playTrack } = useAudio();
  const { isFavoriteReciter, toggleFavoriteReciter } = useUser();

  const displayName = cleanReciterName(reciter.nameAr);
  const favorited = isFavoriteReciter(reciter.id);

  // If this MP3 Quran reciter has a partial moshaf and doesn't include selectedSurah, play their first available surah
  const effectiveSurah =
    reciter.surahList &&
    reciter.surahList.length > 0 &&
    !reciter.surahList.includes(selectedSurah)
      ? reciter.surahList[0]
      : selectedSurah;

  const isFallbackSurah = effectiveSurah !== selectedSurah;
  const trackId = `reciter-${reciter.id}-s${effectiveSurah}`;
  const active = currentTrack?.id === trackId && isPlaying;

  const paddedSurah = String(effectiveSurah).padStart(3, "0");
  const baseServer = reciter.surahServerUrl.endsWith("/")
    ? reciter.surahServerUrl
    : `${reciter.surahServerUrl}/`;

  const handleDirectPlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const surahMp3 = `${baseServer}${paddedSurah}.mp3`;
    const cdnFallback = `https://audio.qurancdn.com/Alafasy/mp3/${paddedSurah}001.mp3`;

    playTrack({
      id: trackId,
      titleAr: isFallbackSurah ? `سورة رقم ${toArabicDigits(effectiveSurah)}` : selectedSurahName,
      subtitleAr: `${reciter.riwayahAr} • ${reciter.styleAr}`,
      reciterId: reciter.id,
      reciterNameAr: displayName,
      reciterAvatar: undefined,
      surahNumber: effectiveSurah,
      audioUrl: surahMp3,
      fallbackUrl: cdnFallback,
    });
  };

  const handleToggleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavoriteReciter({
      id: reciter.id,
      nameAr: displayName,
      countryAr: reciter.countryAr,
      riwayahAr: reciter.riwayahAr,
      styleAr: reciter.styleAr,
      avatarUrl: null,
      surahServerUrl: reciter.surahServerUrl,
      audioEdition: reciter.audioEdition,
    });
  };

  if (variant === "carousel") {
    return (
      <article className="portal-card portal-card-interactive relative flex w-[190px] sm:w-[214px] shrink-0 snap-start flex-col items-center rounded-3xl p-4 text-center">
        {/* Top-left quick heart favorite (localStorage) */}
        <button
          type="button"
          onClick={handleToggleFav}
          aria-label={favorited ? `إزالة ${displayName} من المفضلة` : `إضافة ${displayName} للمفضلة`}
          className={`absolute top-2.5 left-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full transition-all active:scale-90 ${
            favorited
              ? "bg-gold-subtle text-gold-strong"
              : "bg-surface-soft/80 text-ink-muted hover:text-gold-strong"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${favorited ? "fill-gold text-gold-strong" : ""}`} />
        </button>

        <div className="relative mb-3 mt-1">
          <div
            className={`relative h-22 w-22 sm:h-24 sm:w-24 overflow-hidden rounded-full border-2 transition-all ${
              active
                ? "border-emerald-brand ring-4 ring-emerald-brand/18 animate-gold-halo"
                : "border-line-gold"
            }`}
          >
            <ReciterMonogram
              nameAr={displayName}
              seedKey={reciter.id}
              sizeClass="h-full w-full text-2xl"
            />
          </div>

          <button
            type="button"
            onClick={handleDirectPlay}
            aria-label={
              active ? `إيقاف تلاوة ${displayName}` : `تشغيل تلاوة قصيرة بصوت ${displayName}`
            }
            className={`absolute -bottom-1 -left-1 inline-flex h-11 w-11 items-center justify-center rounded-full shadow-md transition-transform hover:scale-110 active:scale-95 ${
              active
                ? "bg-gold text-[#14221d]"
                : "bg-emerald-brand text-white hover:bg-emerald-hover"
            }`}
          >
            {active ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 fill-current -mr-0.5" />
            )}
          </button>
        </div>

        <h3 className="text-sm font-bold text-ink leading-snug line-clamp-2 min-h-[2.5rem] flex items-center">
          {displayName}
        </h3>
        <p className="mt-1 text-[11px] font-medium text-ink-muted line-clamp-1">
          {reciter.countryAr} • {reciter.riwayahAr}
        </p>

        {active && (
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-subtle px-2.5 py-0.5 text-[10px] font-bold text-emerald-brand">
            <AudioWave className="h-2.5" barClassName="bg-emerald-brand" />
            قيد التشغيل
          </span>
        )}
      </article>
    );
  }

  return (
    <article
      className={`portal-card portal-card-interactive relative flex h-full flex-col justify-between rounded-3xl p-5 ${
        active ? "border-emerald-brand/50 bg-gradient-to-bl from-emerald-subtle/50 via-surface to-surface" : ""
      }`}
    >
      <div>
        <div className="flex items-start gap-3.5">
          <div
            className={`relative h-18 w-18 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-full border-2 transition-all ${
              active ? "border-emerald-brand ring-4 ring-emerald-brand/15" : "border-line-gold"
            }`}
          >
            <ReciterMonogram
              nameAr={displayName}
              seedKey={reciter.id}
              sizeClass="h-full w-full text-xl"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-ink leading-snug">{displayName}</h3>
              <button
                type="button"
                onClick={handleToggleFav}
                aria-label={
                  favorited ? `إزالة ${displayName} من المفضلة` : `إضافة ${displayName} للمفضلة`
                }
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all active:scale-90 ${
                  favorited
                    ? "border-gold bg-gold-subtle text-gold-strong"
                    : "border-line bg-surface-soft text-ink-muted hover:border-line-gold hover:text-gold-strong"
                }`}
              >
                <Heart className={`h-4 w-4 ${favorited ? "fill-gold text-gold-strong" : ""}`} />
              </button>
            </div>

            <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-medium">
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-soft px-2.5 py-0.5 text-ink-secondary">
                <MapPin className="h-3 w-3 text-gold-strong" />
                {reciter.countryAr}
              </span>
              <span className="rounded-full bg-emerald-subtle px-2.5 py-0.5 text-emerald-brand">
                {reciter.riwayahAr}
              </span>
              <span className="rounded-full bg-gold-subtle px-2.5 py-0.5 text-gold-strong">
                {reciter.surahTotal >= 114
                  ? "مصحف كامل"
                  : `${toArabicDigits(reciter.surahTotal)} سورة`}
              </span>
            </div>
          </div>
        </div>

        {/* Unique concise bio per reciter */}
        <p className="mt-3.5 text-xs sm:text-sm leading-relaxed text-ink-secondary line-clamp-3">
          {reciter.bioAr}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={handleDirectPlay}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-xs sm:text-sm font-bold transition-all active:scale-[0.98] ${
            active
              ? "bg-gold text-[#14221d] shadow-xs"
              : "bg-emerald-brand text-white hover:bg-emerald-hover shadow-xs"
          }`}
        >
          {active ? (
            <>
              <AudioWave className="h-3" barClassName="bg-[#14221d]" />
              <Pause className="h-4 w-4" />
              <span>إيقاف التلاوة</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span className="truncate">
                {isFallbackSurah
                  ? `تشغيل سورة ${toArabicDigits(effectiveSurah)}`
                  : `تشغيل ${selectedSurahName}`}
              </span>
            </>
          )}
        </button>

        <Link
          href={`/quran?surah=${effectiveSurah}${
            reciter.quranComRecitationId ? `&reciter=${reciter.id}` : ""
          }`}
          aria-label={`افتح المصحف للقراءة مع ${displayName}`}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface-soft px-3.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-gold hover:bg-gold-subtle/40 hover:text-ink"
        >
          <BookOpen className="h-4 w-4" />
          <span className="hidden xs:inline">اقرأ</span>
        </Link>
      </div>
    </article>
  );
}
