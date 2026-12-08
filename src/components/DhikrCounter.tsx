"use client";

import React, { useState } from "react";
import { RotateCcw, Copy, CheckCircle2, Heart } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { toArabicDigits } from "@/lib/arabic";
import { ShareSupplication } from "@/components/share";
import type { DhikrRow } from "@/db/schema";

interface DhikrCounterProps {
  dhikr: DhikrRow;
  variant?: "compact" | "full";
}

export function DhikrCounter({ dhikr, variant = "full" }: DhikrCounterProps) {
  const { dhikrCounts, setDhikrCount, isFavoriteDhikr, toggleFavoriteDhikr, showToast } = useUser();
  const [popping, setPopping] = useState(false);

  const count = dhikrCounts[dhikr.id] ?? 0;
  const target = dhikr.repeatCount || 1;
  const completed = count >= target;
  const remaining = Math.max(0, target - count);
  const ratio = Math.min(1, count / target);
  const favorited = isFavoriteDhikr(dhikr.id);

  const handleTap = () => {
    if (completed) return;
    const next = count + 1;
    setDhikrCount(dhikr.id, next, target);
    setPopping(true);
    setTimeout(() => setPopping(false), 240);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(next >= target ? [18, 28, 18] : 8);
      } catch {}
    }
    if (next >= target) {
      showToast(`تقبّل الله! أتممت «${dhikr.titleAr}»`, "success");
    }
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDhikrCount(dhikr.id, 0, target);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavoriteDhikr({
      id: dhikr.id,
      category: dhikr.category,
      titleAr: dhikr.titleAr,
      textAr: dhikr.textAr,
      referenceAr: dhikr.referenceAr,
      repeatCount: target,
    });
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const payload = `${dhikr.titleAr}\n\n${dhikr.textAr}\n\n(${dhikr.referenceAr})`;
    try {
      await navigator.clipboard.writeText(payload);
      showToast("تم نسخ الذكر بنجاح", "success");
    } catch {
      showToast("تعذّر النسخ التلقائي", "error");
    }
  };

  if (variant === "compact") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleTap}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleTap();
          }
        }}
        aria-label={`${dhikr.titleAr} — المتبقي ${remaining} من ${target}`}
        className={`portal-card portal-card-interactive group flex h-full w-full cursor-pointer flex-col justify-between rounded-3xl p-4 sm:p-5 text-right transition-all select-none ${
          completed
            ? "border-emerald-brand/50 bg-gradient-to-bl from-emerald-subtle/85 via-surface to-gold-subtle/25"
            : "bg-surface"
        } ${popping ? "animate-pop-tap" : ""}`}
      >
        <div>
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-emerald-brand line-clamp-1">
              {dhikr.titleAr}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <ShareSupplication
                titleAr={dhikr.titleAr}
                text={dhikr.textAr}
                source={dhikr.referenceAr}
                virtue={dhikr.benefitAr}
                repeatCount={target}
                shareUrl={`/supplications?category=${dhikr.category}`}
                iconOnly
                stopPropagation
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface-soft/80 text-ink-muted hover:text-emerald-brand"
              />
              <button
                type="button"
                onClick={handleFavorite}
                aria-label={favorited ? "إزالة من المفضلة" : "حفظ الذكر في المفضلة"}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface-soft/80 text-ink-muted hover:text-gold-strong"
              >
                <Heart className={`h-3.5 w-3.5 ${favorited ? "fill-gold text-gold-strong" : ""}`} />
              </button>
              {completed ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-brand px-2.5 py-0.5 text-[10px] font-bold text-white">
                  <CheckCircle2 className="h-3 w-3" />
                  تم
                </span>
              ) : (
                <span className="rounded-full bg-gold-subtle px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-gold-strong">
                  {toArabicDigits(count)} / {toArabicDigits(target)}
                </span>
              )}
            </div>
          </div>
          <p className="font-quran text-lg leading-[2] text-ink line-clamp-3">
            {dhikr.textAr}
          </p>
        </div>

        <div className="mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-soft">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                completed
                  ? "bg-emerald-brand"
                  : "bg-gradient-to-l from-emerald-brand to-gold"
              }`}
              style={{ width: `${Math.round(ratio * 100)}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
            <span className="font-medium">
              {completed ? "اكتمل بحمد الله" : "اضغط للعدّ التلقائي"}
            </span>
            {count > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="font-semibold underline hover:text-ink"
              >
                إعادة
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full comfortable reading card for /supplications
  const ringRadius = 27;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeOffset = circumference * (1 - ratio);

  return (
    <article
      className={`portal-card relative overflow-hidden rounded-3xl p-5 sm:p-7 transition-all ${
        completed
          ? "border-emerald-brand/50 bg-gradient-to-bl from-emerald-subtle/55 via-surface to-gold-subtle/20"
          : ""
      }`}
    >
      {/* Header Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-base font-bold text-ink sm:text-lg line-clamp-1">{dhikr.titleAr}</h3>
          {completed && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-brand px-2.5 py-0.5 text-xs font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" />
              مكتمل
            </span>
          )}
        </div>
        <span className="rounded-full border border-line-gold bg-gold-subtle/70 px-3 py-1 text-xs font-semibold text-gold-strong shrink-0">
          التكرار: {toArabicDigits(target)} {target === 1 ? "مرة" : target <= 10 ? "مرات" : "مرة"}
        </span>
      </div>

      {/* Large comfortable clickable Dhikr text */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleTap}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleTap();
          }
        }}
        aria-label={`تسبيح: ${dhikr.titleAr}. الحالي ${count} من ${target}`}
        className="cursor-pointer rounded-2xl border border-line bg-surface-soft/55 p-4 sm:p-6 transition-colors hover:border-line-gold hover:bg-surface-soft/90 active:scale-[0.996] select-none"
      >
        <p className="font-quran text-2xl sm:text-[1.85rem] leading-[2.3] text-ink whitespace-pre-line">
          {dhikr.textAr}
        </p>
      </div>

      {/* Benefit & Reference */}
      <div className="mt-4 space-y-1 text-xs sm:text-sm">
        <p className="text-emerald-brand font-medium">{dhikr.benefitAr}</p>
        <p className="text-ink-muted">{dhikr.referenceAr}</p>
      </div>

      {/* Interactive Footer: Progress Ring Counter + Favorite/Copy/Share/Reset */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <button
          type="button"
          onClick={handleTap}
          disabled={completed}
          className={`inline-flex min-h-[56px] items-center gap-3.5 rounded-full pl-5 pr-2 py-1.5 transition-all active:scale-95 ${
            completed
              ? "bg-emerald-subtle text-emerald-brand cursor-default border border-emerald-brand/30"
              : "btn-emerald-glow"
          } ${popping ? "animate-pop-tap" : ""}`}
        >
          <span className="relative flex h-12 w-12 items-center justify-center">
            <svg viewBox="0 0 64 64" className="h-12 w-12 -rotate-90" aria-hidden="true">
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="4.5"
              />
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke={completed ? "currentColor" : "#F3DFB0"}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-300"
              />
            </svg>
            <span className="absolute text-xs font-bold tabular-nums">
              {completed ? "✓" : toArabicDigits(remaining)}
            </span>
          </span>
          <span className="text-right">
            <span className="block text-sm font-bold leading-tight">
              {completed ? "أتممت الذكر" : "اضغط للعدّ"}
            </span>
            <span className="block text-[11px] opacity-90 tabular-nums">
              {toArabicDigits(count)} من {toArabicDigits(target)}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={favorited ? "إزالة الذكر من المفضلة" : "حفظ الذكر في المفضلة"}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all active:scale-90 ${
              favorited
                ? "border-gold bg-gold-subtle text-gold-strong"
                : "border-line bg-surface-soft text-ink-secondary hover:border-line-gold hover:text-gold-strong"
            }`}
          >
            <Heart className={`h-4 w-4 ${favorited ? "fill-gold text-gold-strong" : ""}`} />
          </button>
          {count > 0 && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="إعادة ضبط العداد"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface-soft text-ink-secondary transition-colors hover:border-line-gold hover:text-ink"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            aria-label="نسخ الذكر"
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface-soft px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-gold hover:text-ink"
          >
            <Copy className="h-4 w-4" />
            <span className="hidden xs:inline">نسخ</span>
          </button>
          <ShareSupplication
            titleAr={dhikr.titleAr}
            text={dhikr.textAr}
            source={dhikr.referenceAr}
            virtue={dhikr.benefitAr}
            repeatCount={target}
            shareUrl={`/supplications?category=${dhikr.category}`}
            stopPropagation
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface-soft px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-gold hover:text-ink"
          />
        </div>
      </div>
    </article>
  );
}
