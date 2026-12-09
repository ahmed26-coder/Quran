import React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { db, isDbAvailable } from "@/db";
import { adhkar } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getDailyAyah } from "@/lib/quran-service";
import { getAllLiveReciters } from "@/lib/reciters-service";
import { fetchLiveAdhkar, type LiveReciter } from "@/lib/external-apis";
import { formatHijriDate, getSmartAdhkarPeriod } from "@/lib/arabic";
import { Hero } from "@/components/Hero";
import { PrayerCountdown } from "@/components/PrayerCountdown";
import { QuickLinks } from "@/components/QuickLinks";
import { ReciterCard } from "@/components/ReciterCard";
import { DhikrCounter } from "@/components/DhikrCounter";
import { HomeAuthCta } from "@/components/HomeAuthCta";
import { IslamicDivider } from "@/components/Ornaments";
import { ScrollReveal } from "@/components/Motion";

export default async function HomePage() {
  const now = new Date();
  const dailyAyah = getDailyAyah(now);
  const initialHijri = formatHijriDate(now);
  const initialPeriod = getSmartAdhkarPeriod(now);

  let featuredReciters: LiveReciter[] = [];
  let dailyAdhkar: (typeof adhkar.$inferSelect)[] = [];

  try {
    let fallbackAdhkar: typeof adhkar.$inferSelect[] = [];
    if (isDbAvailable) {
      try {
        fallbackAdhkar = await db.select().from(adhkar).orderBy(asc(adhkar.category), asc(adhkar.sortOrder));
      } catch {
        // Database query failed
      }
    }

    // Rotate the featured selection by day so build output stays deterministic.
    const recList = await getAllLiveReciters();
    const rotation = recList.length > 0
      ? Math.floor(now.getTime() / 86_400_000) % recList.length
      : 0;
    featuredReciters = [...recList.slice(rotation), ...recList.slice(0, rotation)].slice(0, 8);

    const { items: liveAdhkar } = await fetchLiveAdhkar(fallbackAdhkar, { fast: true });
    const featuredItems = liveAdhkar.filter((d) => d.featuredDaily).slice(0, 6);
    dailyAdhkar = featuredItems.length >= 4 ? featuredItems : liveAdhkar.slice(0, 6);
  } catch (err) {
    console.error("HomePage load error:", err);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-9 px-4 pt-5 sm:space-y-11 sm:px-6 sm:pt-7 lg:px-8">
      {/* 1. Luminous Sunlit Hero + Conditional Resume Reading Card */}
      <Hero dailyAyah={dailyAyah} />

      {/* 2. Quick Info Bar: Next Prayer Countdown + Hijri Date */}
      <PrayerCountdown initialHijri={initialHijri} />

      {/* 3. Six Large Animated Icon Shortcut Cards (Smart Morning/Evening Adhkar) */}
      <QuickLinks initialPeriod={initialPeriod} />

      <IslamicDivider />

      {/* 4. Featured Reciters Horizontal Scrollable Strip (MP3 Quran API powered) */}
      <ScrollReveal>
        <section aria-labelledby="reciters-strip-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 id="reciters-strip-heading" className="text-lg font-bold text-ink sm:text-xl">
                القراء المميزون
              </h2>
              <p className="text-xs text-ink-muted sm:text-sm">
                تشغيل فوري أو إضافة للمفضلة بنقرة واحدة — مع أكثر من ٢٤٠ قارئاً
              </p>
            </div>
            <Link
              href="/sheikhs"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full border border-line-gold bg-surface px-4 text-xs font-bold text-emerald-brand transition-all hover:-translate-x-0.5 hover:bg-emerald-subtle"
            >
              <span>جميع القراء</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="-mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-3 pt-1 no-scrollbar sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
            {featuredReciters.map((reciter) => (
              <ReciterCard
                key={reciter.id}
                reciter={reciter}
                variant="carousel"
                selectedSurah={1}
                selectedSurahName="سورة الفاتحة"
              />
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* 5. Daily Adhkar Compact One-Tap Cards (Azkar API powered) */}
      <ScrollReveal delayMs={80}>
        <section aria-labelledby="daily-adhkar-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 id="daily-adhkar-heading" className="text-lg font-bold text-ink sm:text-xl">
                الأذكار اليومية
              </h2>
              <p className="text-xs text-ink-muted sm:text-sm">
                بطاقات سريعة بنقرة واحدة — يُحفظ عدّادك ومفضلتك على جهازك تلقائياً
              </p>
            </div>
            <Link
              href={`/supplications?category=${initialPeriod}`}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full border border-line-gold bg-surface px-4 text-xs font-bold text-emerald-brand transition-all hover:-translate-x-0.5 hover:bg-emerald-subtle"
            >
              <span>كل الأذكار</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
            {dailyAdhkar.map((item) => (
              <DhikrCounter key={item.id} dhikr={item} variant="compact" />
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* 6. Local-First Favorites & Progress Summary (No Login Required!) */}
      <HomeAuthCta />
    </div>
  );
}
