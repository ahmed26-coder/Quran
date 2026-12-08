"use client";

import React, { useMemo, useState } from "react";
import { Search, Headphones, Filter, RotateCcw, Heart, Sparkles, ChevronDown } from "lucide-react";
import type { SurahRow } from "@/db/schema";
import type { LiveReciter } from "@/lib/external-apis";
import { cleanReciterName, normalizeArabic, toArabicDigits } from "@/lib/arabic";
import { useUser } from "@/context/UserContext";
import { ReciterCard } from "@/components/ReciterCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";

interface SheikhsDirectoryProps {
  reciters: LiveReciter[];
  surahs: SurahRow[];
}

type ViewTab = "all" | "featured" | "favorites";
const PAGE_SIZE = 24;

export function SheikhsDirectory({ reciters, surahs }: SheikhsDirectoryProps) {
  const { isFavoriteReciter, favoriteReciters } = useUser();

  const [tab, setTab] = useState<ViewTab>("all");
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");
  const [riwayah, setRiwayah] = useState("all");
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);

  const sanitized = useMemo(
    () => reciters.map((r) => ({ ...r, nameAr: cleanReciterName(r.nameAr) })),
    [reciters]
  );

  const countries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of sanitized) counts.set(r.countryAr, (counts.get(r.countryAr) ?? 0) + 1);
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([c]) => c);
  }, [sanitized]);

  const riwayat = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of sanitized) counts.set(r.riwayahAr, (counts.get(r.riwayahAr) ?? 0) + 1);
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([rw]) => rw);
  }, [sanitized]);

  const filtered = useMemo(() => {
    const nq = normalizeArabic(query);
    return sanitized.filter((r) => {
      if (tab === "featured" && !r.featured) return false;
      if (tab === "favorites" && !isFavoriteReciter(r.id)) return false;
      if (country !== "all" && r.countryAr !== country) return false;
      if (riwayah !== "all" && r.riwayahAr !== riwayah) return false;
      if (nq) {
        return (
          normalizeArabic(r.nameAr).includes(nq) ||
          normalizeArabic(r.countryAr).includes(nq) ||
          normalizeArabic(r.riwayahAr).includes(nq) ||
          normalizeArabic(r.bioAr).includes(nq)
        );
      }
      return true;
    });
  }, [sanitized, tab, isFavoriteReciter, country, riwayah, query]);

  const shown = filtered.slice(0, visibleLimit);
  const remainingCount = Math.max(0, filtered.length - shown.length);

  const surahObj = surahs.find((s) => s.number === selectedSurah);
  const selectedSurahName = surahObj?.nameAr ?? "سورة الفاتحة";

  const hasFilters = country !== "all" || riwayah !== "all" || query.trim() !== "";

  const resetFilters = () => {
    setQuery("");
    setCountry("all");
    setRiwayah("all");
    setVisibleLimit(PAGE_SIZE);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "الشيوخ والتلاوات" }]} />

      {/* Luminous Light Header */}
      <header className="animate-fade-up luminous-islamic-banner mb-6 relative overflow-hidden rounded-[2rem] border border-line-gold p-6 sm:p-8 shadow-sm">
        <div className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface/90 px-3.5 py-1 text-xs font-bold text-emerald-brand">
              <Headphones className="h-3.5 w-3.5 text-gold-strong" />
              MP3 Quran API • {toArabicDigits(sanitized.length)} قارئاً ببث مباشر
            </span>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              الشيوخ والقرّاء المميزون
            </h1>
            <p className="text-sm leading-relaxed text-ink-secondary">
              اختر السورة ثم اضغط تشغيل مباشر أو أضف قارئك للمفضلة بضغطة زر — تُحفظ مفضلتك محلياً
              على جهازك دون الحاجة لحساب.
            </p>
          </div>

          {/* Direct Surah Selector for Instant Playback */}
          <div className="w-full lg:w-76 shrink-0">
            <label
              htmlFor="sheikhs-surah-picker"
              className="mb-1.5 block text-xs font-bold text-ink-secondary"
            >
              السورة للتشغيل المباشر:
            </label>
            <select
              id="sheikhs-surah-picker"
              value={selectedSurah}
              onChange={(e) => setSelectedSurah(Number(e.target.value))}
              className="h-12 w-full rounded-2xl border border-line-gold bg-surface px-4 text-sm font-semibold text-ink shadow-2xs focus:border-gold focus:outline-none"
            >
              {surahs.map((s) => (
                <option key={s.number} value={s.number}>
                  {toArabicDigits(s.number)}. {s.nameAr} ({toArabicDigits(s.ayahCount)} آية)
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Primary View Tabs: الكل / المميزون / مفضلتي */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          {
            key: "all" as const,
            label: `جميع القراء (${toArabicDigits(sanitized.length)})`,
            icon: Headphones,
          },
          {
            key: "featured" as const,
            label: `المميزون (${toArabicDigits(sanitized.filter((r) => r.featured).length)})`,
            icon: Sparkles,
          },
          {
            key: "favorites" as const,
            label: `مفضلتي (${toArabicDigits(favoriteReciters.length)})`,
            icon: Heart,
          },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-xs sm:text-sm font-bold transition-all ${
                active
                  ? "border-emerald-brand bg-emerald-brand text-white shadow-xs"
                  : "border-line bg-surface text-ink-secondary hover:border-line-gold hover:text-ink"
              }`}
            >
              <Icon className={`h-4 w-4 ${t.key === "favorites" && active ? "fill-white" : ""}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Country / Riwayah Filters */}
      <div className="mb-6 space-y-3 rounded-3xl border border-line bg-surface p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              placeholder="ابحث باسم القارئ (مثلاً العفاسي، الحصري، الغامدي، القطامي) أو الرواية..."
              aria-label="ابحث عن قارئ"
              className="h-11 w-full rounded-2xl border border-line bg-surface-soft pr-10 pl-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:bg-surface focus:outline-none"
            />
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface-soft px-4 text-xs font-semibold text-ink-secondary hover:border-line-gold hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إزالة الفلاتر</span>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5 text-xs">
          {/* Country filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <span className="inline-flex shrink-0 items-center gap-1 font-bold text-ink-muted ml-1">
              <Filter className="h-3.5 w-3.5 text-emerald-brand" />
              البلد:
            </span>
            <button
              type="button"
              onClick={() => {
                setCountry("all");
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`min-h-[36px] shrink-0 rounded-full px-3.5 font-semibold transition-colors ${
                country === "all"
                  ? "bg-emerald-brand text-white"
                  : "bg-surface-soft text-ink-secondary hover:text-ink"
              }`}
            >
              الكل
            </button>
            {countries.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCountry(c);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={`min-h-[36px] shrink-0 rounded-full px-3.5 font-semibold transition-colors ${
                  country === c
                    ? "bg-emerald-brand text-white"
                    : "bg-surface-soft text-ink-secondary hover:text-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Riwayah filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <span className="shrink-0 font-bold text-ink-muted ml-1">الرواية:</span>
            <button
              type="button"
              onClick={() => {
                setRiwayah("all");
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`min-h-[36px] shrink-0 rounded-full px-3.5 font-semibold transition-colors ${
                riwayah === "all"
                  ? "bg-gold text-[#14221d]"
                  : "bg-surface-soft text-ink-secondary hover:text-ink"
              }`}
            >
              الكل
            </button>
            {riwayat.map((rw) => (
              <button
                key={rw}
                type="button"
                onClick={() => {
                  setRiwayah(rw);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={`min-h-[36px] shrink-0 rounded-full px-3.5 font-semibold transition-colors ${
                  riwayah === rw
                    ? "bg-gold text-[#14221d]"
                    : "bg-surface-soft text-ink-secondary hover:text-ink"
                }`}
              >
                {rw}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <p className="mb-4 text-xs font-medium text-ink-muted">
        عرض {toArabicDigits(shown.length)} من أصل {toArabicDigits(filtered.length)} قارئاً
      </p>

      {filtered.length === 0 ? (
        <div className="portal-card rounded-3xl p-12 text-center space-y-3">
          <p className="text-base font-bold text-ink">
            {tab === "favorites"
              ? "لم تضف قراء إلى مفضلتك بعد"
              : "لا يوجد قارئ يطابق معايير البحث"}
          </p>
          <p className="text-xs text-ink-muted">
            {tab === "favorites"
              ? "اضغط على أيقونة القلب ♥ في بطاقة أي قارئ لحفظه هنا فوراً على جهازك."
              : "جرّب اختيار «الكل» في البلد أو الرواية أو البحث باسم مختلف."}
          </p>
          {tab === "favorites" && (
            <button
              type="button"
              onClick={() => setTab("all")}
              className="inline-flex min-h-[42px] items-center rounded-full bg-emerald-brand px-5 text-xs font-bold text-white"
            >
              تصفح جميع القراء
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 sm:gap-5">
            {shown.map((reciter) => (
              <ReciterCard
                key={reciter.id}
                reciter={reciter}
                variant="grid"
                selectedSurah={selectedSurah}
                selectedSurahName={selectedSurahName}
              />
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line-gold bg-surface px-7 text-sm font-bold text-emerald-brand shadow-xs transition-all hover:-translate-y-0.5 hover:bg-emerald-subtle"
              >
                <span>
                  عرض المزيد من القراء (متبقٍ {toArabicDigits(remainingCount)})
                </span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
