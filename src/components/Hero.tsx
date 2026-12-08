"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Headphones,
  Play,
  Pause,
  ArrowLeft,
  BookmarkCheck,
  Sparkles,
  Bookmark,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { useAudio } from "@/context/AudioContext";
import { toArabicDigits } from "@/lib/arabic";
import type { DailyAyahData } from "@/lib/quran-service";
import { AyahRosette } from "@/components/Ornaments";
import { AudioWave, FloatingStar } from "@/components/Motion";

interface HeroProps {
  dailyAyah: DailyAyahData;
}

export function Hero({ dailyAyah }: HeroProps) {
  const { progress, isBookmarked, toggleBookmark } = useUser();
  const { currentTrack, isPlaying, playTrack } = useAudio();

  const dailyTrackId = `daily-qurancdn-${dailyAyah.surahNumber}-${dailyAyah.ayahNumber}`;
  const isDailyPlaying = currentTrack?.id === dailyTrackId && isPlaying;
  const dailySaved = isBookmarked(dailyAyah.surahNumber, dailyAyah.ayahNumber);

  const handlePlayDailyAyah = () => {
    playTrack({
      id: dailyTrackId,
      titleAr: `${dailyAyah.surahNameAr} — الآية ${toArabicDigits(dailyAyah.ayahNumber)}`,
      subtitleAr: "آية اليوم • Audio Quran CDN",
      reciterId: "alafasy",
      reciterNameAr: "الشيخ مشاري راشد العفاسي",
      reciterAvatar: undefined,
      surahNumber: dailyAyah.surahNumber,
      ayahNumber: dailyAyah.ayahNumber,
      globalAyahNumber: dailyAyah.globalNumber,
      audioUrl: dailyAyah.audioUrl,
      fallbackUrl: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${dailyAyah.globalNumber}.mp3`,
    });
  };

  const progressPercent =
    progress && progress.surahAyahCount
      ? Math.min(100, Math.max(4, Math.round((progress.ayahNumber / progress.surahAyahCount) * 100)))
      : progress
      ? Math.min(100, Math.max(2, Math.round((progress.pageNumber / 604) * 100)))
      : 0;

  return (
    <section aria-label="الترحيب وآية اليوم" className="space-y-4">
      {/* Conditional "أكمل من حيث توقفت" card — saved locally with zero sign-up */}
      {progress && (
        <Link
          href={`/quran?surah=${progress.surahNumber}&ayah=${progress.ayahNumber}&mode=${progress.viewMode}`}
          className="animate-fade-up portal-card portal-card-interactive flex flex-wrap items-center justify-between gap-3 rounded-2xl border-line-gold bg-gradient-to-l from-emerald-subtle/80 via-surface to-gold-subtle/50 px-4 py-3 sm:px-5"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-brand text-white shadow-sm">
              <BookmarkCheck className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-gold-strong">أكمل من حيث توقفت</p>
              <p className="truncate text-sm font-bold text-ink">
                {progress.surahNameAr} • الآية {toArabicDigits(progress.ayahNumber)}
                <span className="mr-2 hidden sm:inline text-xs font-normal text-ink-muted">
                  (صفحة {toArabicDigits(progress.pageNumber)})
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 mr-auto sm:mr-0">
            <div className="hidden sm:flex items-center gap-2">
              <div className="h-2 w-24 overflow-hidden rounded-full bg-surface-soft border border-line">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-emerald-brand to-gold transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-xs font-bold tabular-nums text-emerald-brand">
                {toArabicDigits(progressPercent)}٪
              </span>
            </div>
            <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-brand px-4 text-xs font-bold text-white shadow-xs transition-transform group-hover:-translate-x-0.5">
              <span>متابعة القراءة</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      )}

      {/* Luminous Sunlit Islamic Sanctuary Hero Card (Light, Modern, Animated!) */}
      <div className="animate-fade-up luminous-islamic-banner relative overflow-hidden rounded-[2.25rem] border border-line-gold shadow-[0_24px_60px_-24px_rgba(13,115,88,0.18)]">
        {/* Sunlit Mosque Architecture Photo gently diffused in daylight */}
        <Image
          src="/images/hero-sanctuary.jpg"
          alt="عمارة إسلامية مشرقة بنور الصباح الذهبي"
          fill
          priority
          quality={82}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 92vw, 1220px"
          className="object-cover object-center opacity-[0.22] dark:opacity-[0.2]"
        />

        {/* Radiant light translucent glass scrim preserving architectural glow & crisp readability */}
        <div
          className="pointer-events-none absolute inset-0 dark:hidden"
          style={{
            background:
              "radial-gradient(circle at 82% 16%, rgba(24,152,117,0.14) 0%, transparent 45%), radial-gradient(circle at 15% 84%, rgba(207,160,73,0.19) 0%, transparent 48%), linear-gradient(160deg, rgba(255,254,249,0.88) 0%, rgba(249,245,235,0.78) 48%, rgba(232,246,240,0.88) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 hidden dark:block"
          style={{
            background:
              "radial-gradient(circle at 82% 16%, rgba(38,160,125,0.22) 0%, transparent 48%), linear-gradient(160deg, rgba(16,28,31,0.86) 0%, rgba(13,34,29,0.9) 100%)",
          }}
        />

        {/* Delicate Islamic geometric star lattice */}
        <div className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-85" />

        {/* Ambient floating luminous orbs & slow-rotating star medallions */}
        <div className="animate-float-slow pointer-events-none absolute -top-16 -right-12 h-56 w-56 rounded-full bg-emerald-soft/15 blur-3xl" />
        <div className="animate-float-reverse pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-gold/22 blur-3xl" />
        <FloatingStar className="absolute -top-14 -left-14 h-52 w-52 text-gold hidden sm:block" />
        <FloatingStar className="absolute -bottom-16 -right-16 h-56 w-56 text-emerald-brand hidden sm:block" />

        {/* Subtle golden hairline top & bottom & corner brackets */}
        <div className="pointer-events-none absolute inset-x-12 top-0 h-[2px] bg-gradient-to-r from-transparent via-gold/75 to-transparent" />
        <div className="pointer-events-none absolute inset-x-12 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
        <span className="pointer-events-none absolute top-4 right-4 h-6 w-6 rounded-tr-2xl border-t-2 border-r-2 border-gold/55 hidden sm:block" />
        <span className="pointer-events-none absolute top-4 left-4 h-6 w-6 rounded-tl-2xl border-t-2 border-l-2 border-gold/55 hidden sm:block" />

        <div className="relative z-10 mx-auto max-w-4xl px-5 py-10 text-center sm:px-10 sm:py-14 lg:py-16">
          {/* Modern Islamic luminous eyebrow pill */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-line-gold bg-surface/90 px-4 py-1.5 text-xs font-semibold text-emerald-brand shadow-xs backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-gold-strong" />
            <span>بوابة القرآن • تجربة قرآنية مشرقة ومجانية بلا تسجيل</span>
          </div>

          <h1 className="mx-auto max-w-2xl text-2xl font-bold leading-snug text-ink sm:text-4xl lg:text-[2.65rem]">
            اقرأ، استمع، وتدبّر{" "}
            <span className="bg-gradient-to-l from-emerald-brand via-emerald-soft to-gold-strong bg-clip-text text-transparent">
              كتاب الله
            </span>{" "}
            بسكينة
          </h1>

          {/* Frosted Pearl-Gold Ayah of the Day Card */}
          <div className="glass-ayah-box mx-auto mt-6 max-w-3xl rounded-[1.85rem] px-5 py-6 sm:px-9 sm:py-8 transition-all hover:border-gold">
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-subtle px-3 py-0.5 text-gold-strong">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-strong pulse-dot" />
                آية اليوم
              </span>
              <Link
                href={`/quran?surah=${dailyAyah.surahNumber}&ayah=${dailyAyah.ayahNumber}`}
                className="text-emerald-brand underline decoration-gold/60 underline-offset-4 hover:opacity-80"
              >
                {dailyAyah.surahNameAr} ({toArabicDigits(dailyAyah.ayahNumber)})
              </Link>
            </div>

            <blockquote className="font-quran text-[1.75rem] leading-[2.35] text-ink sm:text-[2.2rem] lg:text-[2.5rem]">
              {dailyAyah.textUthmani}
              <AyahRosette number={dailyAyah.ayahNumber} size="sm" active={isDailyPlaying} />
            </blockquote>

            <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-ink-secondary sm:text-sm">
              {dailyAyah.tafsirMuyassar}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handlePlayDailyAyah}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                  isDailyPlaying
                    ? "border-emerald-brand bg-emerald-brand text-white shadow-sm"
                    : "border-line-gold bg-gold-subtle/80 text-ink hover:bg-gold-subtle"
                }`}
              >
                {isDailyPlaying ? (
                  <>
                    <AudioWave className="h-3" barClassName="bg-white" />
                    <Pause className="h-3.5 w-3.5" />
                    <span>إيقاف آية اليوم</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-emerald-brand text-emerald-brand" />
                    <span>استمع لآية اليوم بصوت العفاسي</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  void toggleBookmark({
                    surahNumber: dailyAyah.surahNumber,
                    surahNameAr: dailyAyah.surahNameAr,
                    ayahNumber: dailyAyah.ayahNumber,
                    ayahText: dailyAyah.textUthmani,
                    note: "آية اليوم",
                  })
                }
                aria-label={dailySaved ? "إزالة آية اليوم من المفضلة" : "حفظ آية اليوم في المفضلة"}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-all active:scale-95 ${
                  dailySaved
                    ? "border-gold bg-gold-subtle text-gold-strong"
                    : "border-line bg-surface text-ink-secondary hover:border-line-gold hover:text-ink"
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${dailySaved ? "fill-current" : ""}`} />
                <span>{dailySaved ? "في مفضلتك" : "حفظ"}</span>
              </button>
            </div>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={
                progress
                  ? `/quran?surah=${progress.surahNumber}&ayah=${progress.ayahNumber}`
                  : "/quran?surah=1"
              }
              className="btn-emerald-glow inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full px-8 text-sm font-bold sm:w-auto sm:text-base"
            >
              <BookOpen className="h-5 w-5" />
              <span>ابدأ القراءة</span>
            </Link>

            <Link
              href="/sheikhs"
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full border border-line-gold bg-surface/92 px-8 text-sm font-bold text-ink shadow-xs backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-gold hover:bg-gold-subtle/60 sm:w-auto sm:text-base"
            >
              <Headphones className="h-5 w-5 text-emerald-brand" />
              <span>استمع للقرّاء</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
