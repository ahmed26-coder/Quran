"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat1,
  Volume2,
  VolumeX,
  X,
  Loader2,
} from "lucide-react";
import { useAudio } from "@/context/AudioContext";
import { toArabicDigits } from "@/lib/arabic";
import { AudioWave } from "@/components/Motion";
import { ReciterMonogram } from "@/components/Ornaments";

function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "٠:٠٠";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${toArabicDigits(m)}:${toArabicDigits(String(s).padStart(2, "0"))}`;
}

const RATES = [0.75, 1, 1.25, 1.5];

export function AudioPlayer() {
  const {
    currentTrack,
    queue,
    queueIndex,
    isPlaying,
    isLoading,
    errorMsg,
    currentTime,
    duration,
    playbackRate,
    repeatOne,
    isMuted,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekTo,
    setPlaybackRate,
    toggleRepeatOne,
    toggleMute,
    closePlayer,
  } = useAudio();

  if (!currentTrack) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const hasPrev = queueIndex > 0;
  const hasNext = queueIndex >= 0 && queueIndex < queue.length - 1;

  const cycleRate = () => {
    const idx = RATES.indexOf(playbackRate);
    setPlaybackRate(RATES[(idx + 1) % RATES.length]);
  };

  const targetHref = currentTrack.ayahNumber
    ? `/quran?surah=${currentTrack.surahNumber}&ayah=${currentTrack.ayahNumber}`
    : `/quran?surah=${currentTrack.surahNumber}`;

  return (
    <aside
      role="region"
      aria-label="مشغل التلاوة الصوتي"
      className="glass-player fixed inset-x-0 bottom-16 z-40 md:bottom-0 transition-all"
    >
      {/* Interactive top progress bar */}
      <div
        className="relative h-1.5 w-full cursor-pointer bg-surface-soft"
        onClick={(e) => {
          if (!duration) return;
          const rect = e.currentTarget.getBoundingClientRect();
          // RTL progress goes right-to-left visually
          const clickFromRight = rect.right - e.clientX;
          const ratio = Math.max(0, Math.min(1, clickFromRight / rect.width));
          seekTo(ratio * duration);
        }}
        role="slider"
        tabIndex={0}
        aria-label="تقديم أو تأخير التلاوة"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration || 100)}
        aria-valuenow={Math.round(currentTime)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") seekTo(Math.min(duration, currentTime + 5));
          if (e.key === "ArrowRight") seekTo(Math.max(0, currentTime - 5));
        }}
      >
        <div
          className="h-full bg-gradient-to-l from-emerald-brand to-gold transition-all duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
        {/* Track Info */}
        <Link
          href={targetHref}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl py-1 hover:opacity-90"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-line-gold bg-emerald-subtle">
            {currentTrack.reciterAvatar ? (
              <Image
                src={currentTrack.reciterAvatar}
                alt={currentTrack.reciterNameAr}
                fill
                sizes="44px"
                className="object-cover object-[50%_22%]"
              />
            ) : (
              <ReciterMonogram
                nameAr={currentTrack.reciterNameAr}
                seedKey={currentTrack.reciterId}
                sizeClass="h-11 w-11 text-xs"
              />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-bold text-ink">{currentTrack.titleAr}</p>
              {isPlaying && (
                <AudioWave className="h-3.5 shrink-0" barClassName="bg-emerald-brand" />
              )}
            </div>
            <p className="truncate text-xs text-ink-muted">
              {errorMsg ? (
                <span className="text-red-600 dark:text-red-400">{errorMsg}</span>
              ) : (
                <>
                  {currentTrack.reciterNameAr}
                  {currentTrack.subtitleAr ? ` • ${currentTrack.subtitleAr}` : ""}
                </>
              )}
            </p>
          </div>
        </Link>

        {/* Playback Controls (RTL: right icon = previous, left icon = next) */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={prevTrack}
            disabled={!hasPrev && currentTime < 3}
            aria-label="الآية السابقة"
            className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-soft hover:text-ink disabled:opacity-35"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل التلاوة"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-brand text-[#faf7f0] shadow-md transition-transform hover:scale-105 hover:bg-emerald-hover active:scale-95"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 fill-current -mr-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={nextTrack}
            disabled={!hasNext}
            aria-label="الآية التالية"
            className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-soft hover:text-ink disabled:opacity-35"
          >
            <SkipBack className="h-4 w-4" />
          </button>
        </div>

        {/* Time & Extras */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <span className="hidden lg:inline-block min-w-[78px] text-center text-xs tabular-nums text-ink-muted">
            {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
          </span>

          <button
            type="button"
            onClick={cycleRate}
            aria-label={`سرعة التلاوة ${playbackRate}x`}
            className="hidden md:inline-flex h-9 min-w-[44px] items-center justify-center rounded-full border border-line bg-surface-soft px-2 text-xs font-semibold tabular-nums text-ink-secondary hover:border-line-gold hover:text-ink"
          >
            {playbackRate}×
          </button>

          <button
            type="button"
            onClick={toggleRepeatOne}
            aria-label="تكرار الآية الحالية"
            aria-pressed={repeatOne}
            className={`hidden md:inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              repeatOne
                ? "bg-emerald-subtle text-emerald-brand"
                : "text-ink-muted hover:bg-surface-soft hover:text-ink"
            }`}
          >
            <Repeat1 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "إلغاء كتم الصوت" : "كتم الصوت"}
            className="hidden lg:inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-surface-soft hover:text-ink"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={closePlayer}
            aria-label="إغلاق المشغل الصوتي"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-surface-soft hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
