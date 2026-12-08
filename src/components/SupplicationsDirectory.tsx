"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sun,
  MoonStar,
  Sparkles,
  BedDouble,
  Sunrise,
  BookOpen,
  Heart,
  RotateCcw,
  CheckCircle2,
  Search,
  CircleDot,
} from "lucide-react";
import type { DhikrRow } from "@/db/schema";
import { useUser } from "@/context/UserContext";
import { normalizeArabic, toArabicDigits } from "@/lib/arabic";
import { DhikrCounter } from "@/components/DhikrCounter";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const CATEGORIES = [
  { key: "morning", label: "الصباح", icon: Sun },
  { key: "evening", label: "المساء", icon: MoonStar },
  { key: "after_prayer", label: "بعد الصلاة", icon: CheckCircle2 },
  { key: "tasbeeh", label: "تسابيح", icon: CircleDot },
  { key: "daily", label: "أدعية يومية", icon: Sparkles },
  { key: "sleep", label: "النوم", icon: BedDouble },
  { key: "waking", label: "الاستيقاظ", icon: Sunrise },
  { key: "quranic", label: "أدعية قرآنية", icon: BookOpen },
  { key: "prophetic", label: "أدعية الأنبياء", icon: Heart },
  { key: "favorites", label: "مفضلتي", icon: Heart },
];

export function SupplicationsDirectory({
  items,
  defaultCategory,
}: {
  items: DhikrRow[];
  defaultCategory: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dhikrCounts, setDhikrCount, isFavoriteDhikr, favoriteAdhkar, totalTasbeehToday, showToast } =
    useUser();

  const initialCat = searchParams.get("category") || defaultCategory;
  const validInitial = CATEGORIES.some((c) => c.key === initialCat) ? initialCat : defaultCategory;
  const [activeCategory, setActiveCategory] = useState(validInitial);
  const [query, setQuery] = useState("");

  const availableCategories = useMemo(
    () =>
      CATEGORIES.filter(
        (c) => c.key === "favorites" || items.some((item) => item.category === c.key)
      ),
    [items]
  );

  const visibleItems = useMemo(() => {
    const nq = normalizeArabic(query);
    let base =
      activeCategory === "favorites"
        ? items.filter((d) => isFavoriteDhikr(d.id))
        : items.filter((d) => d.category === activeCategory);

    if (nq) {
      base = base.filter(
        (d) =>
          normalizeArabic(d.textAr).includes(nq) ||
          normalizeArabic(d.titleAr).includes(nq) ||
          normalizeArabic(d.benefitAr).includes(nq)
      );
    }
    return base;
  }, [items, activeCategory, isFavoriteDhikr, query]);

  const completedInCat = visibleItems.filter(
    (d) => (dhikrCounts[d.id] ?? 0) >= (d.repeatCount || 1)
  ).length;
  const pct =
    visibleItems.length > 0 ? Math.round((completedInCat / visibleItems.length) * 100) : 0;

  const handleSelectCat = (key: string) => {
    setActiveCategory(key);
    router.replace(`/supplications?category=${key}`, { scroll: false });
  };

  const handleResetCategory = () => {
    visibleItems.forEach((d) => setDhikrCount(d.id, 0, d.repeatCount || 1));
    showToast("تمت إعادة ضبط عدّادات هذه الفئة", "info");
  };

  const activeMeta = availableCategories.find((c) => c.key === activeCategory) ?? CATEGORIES[0];

  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "الأدعية والأذكار" }]} />

      {/* Luminous Light Header */}
      <header className="animate-fade-up luminous-islamic-banner relative mb-6 overflow-hidden rounded-[2rem] border border-line-gold p-6 sm:p-8 shadow-sm">
        <div className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface/90 px-3.5 py-1 text-xs font-bold text-gold-strong">
              <Heart className="h-3.5 w-3.5 text-emerald-brand" />
              Azkar API • {toArabicDigits(items.length)} ذكراً ودعاءً صحيحاً
            </span>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">الأدعية والأذكار الصحيحة</h1>
            <p className="text-sm text-ink-secondary">
              اضغط على الذكر أو العدّاد للتسبيح؛ تُحفظ أعدادك ومفضلتك محلياً على جهازك دون حساب.
            </p>
          </div>

          <div className="rounded-2xl border border-line-gold bg-surface/92 px-4 py-3.5 min-w-[215px] shadow-2xs">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-ink-secondary">إنجاز {activeMeta.label}</span>
              <span className="text-emerald-brand tabular-nums">
                {toArabicDigits(completedInCat)} / {toArabicDigits(visibleItems.length)}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-soft">
              <div
                className="h-full rounded-full bg-gradient-to-l from-emerald-brand to-gold transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] font-medium text-ink-muted tabular-nums">
              مجموع تسبيحاتك اليوم: <strong className="text-gold-strong">{toArabicDigits(totalTasbeehToday)}</strong>
            </p>
          </div>
        </div>
      </header>

      {/* Scrollable Category Tabs */}
      <div
        role="tablist"
        aria-label="تصنيفات الأذكار والأدعية"
        className="mb-4 -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-2 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {availableCategories.map((cat) => {
          const Icon = cat.icon;
          const active = activeCategory === cat.key;
          const catItems =
            cat.key === "favorites"
              ? items.filter((i) => isFavoriteDhikr(i.id))
              : items.filter((i) => i.category === cat.key);
          const allDone =
            cat.key !== "favorites" &&
            catItems.length > 0 &&
            catItems.every((i) => (dhikrCounts[i.id] ?? 0) >= (i.repeatCount || 1));

          return (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCat(cat.key)}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-xs sm:text-sm font-bold transition-all ${
                active
                  ? "border-emerald-brand bg-emerald-brand text-white shadow-sm"
                  : "border-line bg-surface text-ink-secondary hover:border-line-gold hover:text-ink"
              }`}
            >
              <Icon className={`h-4 w-4 ${cat.key === "favorites" && active ? "fill-white" : ""}`} />
              <span>{cat.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  active ? "bg-white/20 text-white" : "bg-surface-soft text-ink-muted"
                }`}
              >
                {toArabicDigits(cat.key === "favorites" ? favoriteAdhkar.length : catItems.length)}
              </span>
              {allDone && <CheckCircle2 className="h-3.5 w-3.5 text-gold-light" />}
            </button>
          );
        })}
      </div>

      {/* Instant Search within current category */}
      <div className="mb-5 relative">
        <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`ابحث داخل ${activeMeta.label}...`}
          aria-label="بحث في الأذكار"
          className="h-11 w-full rounded-2xl border border-line bg-surface pr-11 pl-4 text-sm text-ink placeholder:text-ink-muted shadow-2xs focus:border-gold focus:outline-none"
        />
      </div>

      {/* Category completion status or reset */}
      {completedInCat > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line-gold bg-emerald-subtle/70 px-4 py-2.5 text-xs">
          <span className="font-semibold text-emerald-brand">
            {completedInCat === visibleItems.length
              ? `ما شاء الله! أتممت جميع ${activeMeta.label} اليوم.`
              : `أتممت ${toArabicDigits(completedInCat)} من ${toArabicDigits(
                  visibleItems.length
                )} في هذه الفئة.`}
          </span>
          <button
            type="button"
            onClick={handleResetCategory}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-surface px-3 font-semibold text-ink-secondary hover:text-ink border border-line"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>إعادة ضبط الفئة</span>
          </button>
        </div>
      )}

      {/* Comfortable Large-Font Dhikr Cards */}
      {visibleItems.length === 0 ? (
        <div className="portal-card rounded-3xl p-10 text-center space-y-2">
          <p className="text-base font-bold text-ink">
            {activeCategory === "favorites"
              ? "لا توجد أذكار في مفضلتك بعد"
              : "لا توجد أذكار مطابقة للبحث"}
          </p>
          <p className="text-xs text-ink-muted">
            {activeCategory === "favorites"
              ? "اضغط على أيقونة القلب ♥ في أي ذكر لحفظه هنا على جهازك فوراً."
              : "جرّب كلمة بحث أبسط بدون تشكيل."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map((dhikr) => (
            <DhikrCounter key={dhikr.id} dhikr={dhikr} variant="full" />
          ))}
        </div>
      )}
    </div>
  );
}
