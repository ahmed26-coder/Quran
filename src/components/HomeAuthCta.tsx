"use client";

import React from "react";
import Link from "next/link";
import { Heart, Bookmark, Headphones, Sparkles, ArrowLeft, ShieldCheck } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { toArabicDigits } from "@/lib/arabic";
import { ScrollReveal } from "@/components/Motion";

/**
 * Calm local-first highlights card — NO account required!
 * Shows real live localStorage counts for bookmarks, favorite reciters, adhkar, and daily tasbeeh.
 */
export function HomeAuthCta() {
  const {
    bookmarks,
    favoriteReciters,
    favoriteAdhkar,
    favoriteHadiths,
    totalTasbeehToday,
    readSurahs,
  } = useUser();

  return (
    <ScrollReveal>
      <section aria-label="حفظ المفضلة والتقدم محلياً">
        <div className="luminous-islamic-banner relative overflow-hidden rounded-[2rem] border border-line-gold px-6 py-8 shadow-sm sm:px-10 sm:py-9">
          <div className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-70" />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface/90 px-3.5 py-1 text-xs font-bold text-emerald-brand shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5 text-gold-strong" />
                بلا تسجيل حساب • حفظ تلقائي على جهازك
              </span>
              <h2 className="text-xl font-bold text-ink sm:text-2xl">
                مفضلتك وختمتك محفوظة دائماً في متصفحك
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                لا نقيّد أي ميزة بإنشاء حساب؛ احفظ الآيات والقراء والأذكار والأحاديث المفضلة وعدّاد
                التسبيح وسجل ختمتك تلقائياً، مع إمكانية تصدير نسخة احتياطية بضغطة زر.
              </p>

              {/* Quick Live Local Stats Pills */}
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/90 border border-line px-3 py-1.5 text-ink">
                  <Bookmark className="h-3.5 w-3.5 text-gold-strong" />
                  {toArabicDigits(bookmarks.length)} آية محفوظة
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/90 border border-line px-3 py-1.5 text-ink">
                  <Headphones className="h-3.5 w-3.5 text-emerald-brand" />
                  {toArabicDigits(favoriteReciters.length)} قارئ مفضل
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/90 border border-line px-3 py-1.5 text-ink">
                  <Heart className="h-3.5 w-3.5 text-gold-strong" />
                  {toArabicDigits(favoriteAdhkar.length + favoriteHadiths.length)} ذكر وحديث
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-subtle border border-emerald-brand/20 px-3 py-1.5 text-emerald-brand">
                  <Sparkles className="h-3.5 w-3.5" />
                  {toArabicDigits(totalTasbeehToday)} تسبيحة اليوم • {toArabicDigits(readSurahs.length)}/١١٤ سورة
                </span>
              </div>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row lg:shrink-0">
              <Link
                href="/account"
                className="btn-emerald-glow inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 text-sm font-bold"
              >
                <Heart className="h-4 w-4" />
                <span>فتح مفضلتي وتقدمي</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/account?tab=backup"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-line-gold bg-surface/90 px-5 text-sm font-semibold text-ink transition-colors hover:bg-gold-subtle/60"
              >
                نسخة احتياطية
              </Link>
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
