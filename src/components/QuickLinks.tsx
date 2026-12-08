"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Headphones,
  Sun,
  MoonStar,
  ScrollText,
  Clock,
  Trophy,
  ArrowLeft,
} from "lucide-react";
import { getSmartAdhkarPeriod, type AdhkarTimePeriod } from "@/lib/arabic";
import { ScrollReveal } from "@/components/Motion";

export function QuickLinks({ initialPeriod }: { initialPeriod: AdhkarTimePeriod }) {
  const [period, setPeriod] = useState<AdhkarTimePeriod>(initialPeriod);

  useEffect(() => {
    const id = setTimeout(() => setPeriod(getSmartAdhkarPeriod(new Date())), 0);
    return () => clearTimeout(id);
  }, []);

  const isMorning = period === "morning";

  const cards = [
    {
      href: "/quran",
      title: "القرآن الكريم",
      desc: "سور وصفحات وآيات مع ٥ تفاسير عربية عبر AlQuran Cloud",
      badge: "٥ تفاسير",
      icon: BookOpen,
      iconBg: "from-[#dff4ec] to-[#c7ecdf] text-[#0b6b51]",
      cardWash: "hover:from-emerald-subtle/60",
      isSmart: false,
    },
    {
      href: "/sheikhs",
      title: "الاستماع والتلاوات",
      desc: "أكثر من ٢٤٠ قارئاً من MP3 Quran ببث مباشر",
      badge: "+٢٤٠ قارئاً",
      icon: Headphones,
      iconBg: "from-[#fcf1d4] to-[#f6e1ae] text-[#946719]",
      cardWash: "hover:from-gold-subtle/60",
      isSmart: false,
    },
    {
      href: `/supplications?category=${period}`,
      title: isMorning ? "أذكار الصباح والأدعية" : "أذكار المساء والأدعية",
      desc: isMorning
        ? "ورد الصباح الكامل مع عدّاد تفاعلي ومفضلة"
        : "ورد المساء الكامل مع عدّاد تفاعلي ومفضلة",
      badge: isMorning ? "وقت الصباح" : "وقت المساء",
      icon: isMorning ? Sun : MoonStar,
      iconBg: "from-[#f9e7b7] to-[#f4d78f] text-[#8a5d10]",
      cardWash: "hover:from-gold-subtle/80",
      isSmart: true,
    },
    {
      href: "/hadith",
      title: "الأحاديث النبوية",
      desc: "مختارات صحيحة مع شرحها الميسّر وحفظ المفضلة",
      badge: "موثّقة",
      icon: ScrollText,
      iconBg: "from-[#e2f2f6] to-[#cbe6ed] text-[#0d6275]",
      cardWash: "hover:from-teal-subtle/70",
      isSmart: false,
    },
    {
      href: "/prayer-times",
      title: "مواقيت الصلاة",
      desc: "الصلوات الخمس والثلث الأخير والعدّ التنازلي",
      badge: "حسب موقعك",
      icon: Clock,
      iconBg: "from-[#f6eedb] to-[#ece0c2] text-[#7c5d20]",
      cardWash: "hover:from-gold-subtle/50",
      isSmart: false,
    },
    {
      href: "/quiz",
      title: "الاختبارات القرآنية",
      desc: "أسئلة ماتعة في السور والتجويد بحفظ فوري للنتائج",
      badge: "تفاعلي",
      icon: Trophy,
      iconBg: "from-[#e5f5ea] to-[#cdecd7] text-[#146e40]",
      cardWash: "hover:from-emerald-subtle/55",
      isSmart: false,
    },
  ];

  return (
    <section aria-labelledby="quick-links-heading">
      <div className="mb-4 flex items-end justify-between gap-2">
        <div>
          <h2 id="quick-links-heading" className="text-lg font-bold text-ink sm:text-xl">
            وصول سريع للمحتوى
          </h2>
          <p className="text-xs text-ink-muted sm:text-sm">
            جميع الأقسام مفتوحة مباشرة دون حساب وبأداء فائق السرعة
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <ScrollReveal key={card.href} delayMs={idx * 55}>
              <Link
                href={card.href}
                className={`group portal-card portal-card-interactive relative flex h-full min-h-[144px] sm:min-h-[160px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-bl from-surface via-surface to-surface p-4 sm:p-5 transition-all ${
                  card.cardWash
                } ${
                  card.isSmart
                    ? "border-line-gold from-gold-subtle/55 via-surface to-emerald-subtle/25"
                    : ""
                }`}
              >
                {/* Decorative corner shimmer circle */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -left-10 h-24 w-24 rounded-full bg-gold/10 blur-xl transition-transform duration-500 group-hover:scale-150"
                />

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${card.iconBg} shadow-2xs transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 dark:from-emerald-subtle dark:to-surface-soft dark:text-gold`}
                  >
                    <Icon className="h-6 w-6" strokeWidth={1.85} />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${
                      card.isSmart
                        ? "bg-emerald-brand text-white shadow-2xs"
                        : "bg-surface-soft text-ink-secondary"
                    }`}
                  >
                    {card.badge}
                  </span>
                </div>

                <div className="relative z-10 mt-4 flex items-end justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-ink sm:text-base group-hover:text-emerald-brand transition-colors">
                      {card.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted sm:text-xs line-clamp-2">
                      {card.desc}
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-soft text-ink-muted transition-all duration-300 group-hover:-translate-x-1 group-hover:bg-emerald-brand group-hover:text-white">
                    <ArrowLeft className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
