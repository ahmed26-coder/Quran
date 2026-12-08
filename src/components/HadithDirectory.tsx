"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  ScrollText,
  Copy,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Heart,
  LibraryBig,
  Filter,
  RotateCcw,
  WifiOff,
  UserRound,
  Link2,
  Lightbulb,
} from "lucide-react";
import type { HadithRow } from "@/db/schema";
import type { HadithBook, HadithChapter, HadithItem, HadithResult } from "@/lib/hadith-api";
import { toArabicDigits } from "@/lib/arabic";
import { ShareHadith } from "@/components/share";
import { useUser } from "@/context/UserContext";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const PER_PAGE = 10;
const GRADES = [
  { value: "", label: "جميع الدرجات" },
  { value: "Sahih", label: "صحيح" },
  { value: "Hasan", label: "حسن" },
  { value: "Da`eef", label: "ضعيف" },
];

function localPreview(rows: HadithRow[]): HadithResult {
  return {
    source: "local",
    hadiths: rows.map((h) => ({
      id: h.id,
      textAr: h.textAr,
      isnadAr: "",
      matnAr: h.textAr,
      bookSlug: h.bookSlug ?? "",
      bookNameAr: h.collectionAr,
      chapterNumber: null,
      chapterNameAr: h.topicAr,
      grade: h.gradeAr === "صحيح" || h.gradeAr === "متفق عليه" ? "Sahih" : h.gradeAr,
      gradeAr: h.gradeAr,
      hadithNumber: h.hadithNumber ?? h.referenceNumber,
      headingAr: h.topicAr,
      narratorAr: h.narratorAr,
      explanationAr: h.explanationAr,
      hasCuratedExplanation: true,
      source: "local",
    })),
    pagination: {
      page: 1,
      lastPage: 1,
      perPage: PER_PAGE,
      total: rows.length,
      hasNext: false,
      hasPrevious: false,
    },
  };
}

export function HadithDirectory({ items }: { items: HadithRow[] }) {
  const { showToast, isFavoriteHadith, toggleFavoriteHadith, favoriteHadiths } = useUser();
  const [books, setBooks] = useState<HadithBook[]>([]);
  const [chapters, setChapters] = useState<HadithChapter[]>([]);
  const [book, setBook] = useState("");
  const [chapter, setChapter] = useState("");
  const [grade, setGrade] = useState("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyExplained, setOnlyExplained] = useState(false);
  const [curatedResult, setCuratedResult] = useState<HadithResult | null>(null);
  const [loadingCurated, setLoadingCurated] = useState(false);
  const [result, setResult] = useState<HadithResult>(() => localPreview(items));
  const [loading, setLoading] = useState(true);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showIsnadIds, setShowIsnadIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/hadiths/books", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (Array.isArray(body?.books)) setBooks(body.books);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!book) return;
    const controller = new AbortController();
    const timer = setTimeout(() => setLoadingChapters(true), 0);
    fetch(`/api/hadiths/chapters?book=${encodeURIComponent(book)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (Array.isArray(body?.chapters)) setChapters(body.chapters);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoadingChapters(false);
      });
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [book]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  // Load the curated (explained) hadiths collection once
  useEffect(() => {
    if (curatedResult) return;
    const controller = new AbortController();
    const timer = setTimeout(() => setLoadingCurated(true), 0);
    fetch("/api/hadiths?curated=true", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.hadiths) setCuratedResult(data as HadithResult);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCurated(false);
      });
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [curatedResult]);

  useEffect(() => {
    if (onlyFavorites) return;
    const controller = new AbortController();
    const startTimer = setTimeout(() => setLoading(true), 0);
    const params = new URLSearchParams({ page: String(page), perPage: String(PER_PAGE) });
    if (book) params.set("book", book);
    if (chapter) params.set("chapter", chapter);
    if (grade) params.set("status", grade);
    if (search) params.set("hadithArabic", search);

    fetch(`/api/hadiths?${params.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error("تعذّر جلب الأحاديث");
        return (await res.json()) as HadithResult;
      })
      .then((data) => setResult(data))
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({
            ...localPreview(items),
            notice:
              "تعذّر الاتصال بخدمة الأحاديث؛ نعرض المختارات المحفوظة محلياً حتى عودة الاتصال.",
          });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {
      clearTimeout(startTimer);
      controller.abort();
    };
  }, [book, chapter, grade, search, page, onlyFavorites, items]);

  const favorites: HadithItem[] = favoriteHadiths.map((h) => ({
    id: h.id,
    textAr: h.textAr,
    isnadAr: "",
    matnAr: h.textAr,
    bookSlug: "",
    bookNameAr: h.collectionAr,
    chapterNumber: null,
    chapterNameAr: h.topicAr,
    grade: h.gradeAr,
    gradeAr: h.gradeAr,
    hadithNumber: h.referenceNumber,
    headingAr: h.topicAr,
    narratorAr: h.narratorAr,
    explanationAr: null,
    hasCuratedExplanation: false,
    source: "local",
  }));
  const baseVisible = onlyFavorites
    ? favorites
    : onlyExplained
    ? curatedResult?.hadiths ?? []
    : result.hadiths;
  const visible = onlyExplained
    ? baseVisible.filter((h) => h.hasCuratedExplanation)
    : baseVisible;
  const activeFilters = Boolean(book || chapter || grade || query);
  const explainedCount = curatedResult?.hadiths.length ?? 0;

  const handleCopy = async (h: HadithItem, withTafsir = true) => {
    const parts = [`${h.matnAr || h.textAr}`];
    if (withTafsir && h.explanationAr) parts.push(`\nالشرح الميسّر:\n${h.explanationAr}`);
    parts.push(`\n— ${h.bookNameAr}، حديث رقم ${toArabicDigits(h.hadithNumber)} (${h.gradeAr})`);
    const text = parts.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("تم نسخ الحديث الشريف", "success");
    } catch {
      showToast("تعذّر النسخ", "error");
    }
  };

  const changeBook = (value: string) => {
    setBook(value);
    setChapter("");
    setChapters([]);
    setPage(1);
  };

  const resetFilters = () => {
    setBook("");
    setChapter("");
    setChapters([]);
    setGrade("");
    setQuery("");
    setSearch("");
    setPage(1);
    setOnlyFavorites(false);
    setOnlyExplained(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "الأحاديث النبوية" }]} />

      <header className="animate-fade-up luminous-islamic-banner mb-6 rounded-[2rem] border border-line-gold p-6 sm:p-8 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface/90 px-3.5 py-1 text-xs font-bold text-emerald-brand">
          <LibraryBig className="h-3.5 w-3.5 text-gold-strong" />
          المكتبة الحديثية • Hadith API
        </span>
        <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">الأحاديث النبوية الشريفة</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-secondary">
          تصفّح الكتب والفصول، وابحث في النص العربي، وفلتر حسب درجة الحديث، مع عرض الراوي والسند
          والمتن والشرح الميسّر. احفظ أحاديثك المفضلة على جهازك دون حساب.
        </p>
        {books.length > 0 && (
          <p className="mt-3 text-xs font-semibold text-gold-strong">
            {toArabicDigits(books.length)} كتب حديثية • أكثر من{" "}
            {toArabicDigits(books.reduce((n, b) => n + b.hadithCount, 0))} حديث متاح
          </p>
        )}
      </header>

      <section aria-label="بحث وتصفية الأحاديث" className="portal-card mb-5 space-y-4 rounded-3xl p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-emerald-brand" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بكلمة من نص الحديث بالعربية..."
            aria-label="ابحث في نصوص الأحاديث العربية"
            className="h-12 w-full rounded-2xl border border-line bg-surface-soft pr-11 pl-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="hadith-book" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
              <LibraryBig className="h-3.5 w-3.5 text-emerald-brand" /> الكتاب الحديثي
            </label>
            <select
              id="hadith-book"
              value={book}
              onChange={(e) => changeBook(e.target.value)}
              className="h-11 w-full rounded-2xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-gold focus:outline-none"
            >
              <option value="">جميع الكتب</option>
              {books.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.nameAr} ({toArabicDigits(b.hadithCount)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="hadith-chapter" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
              <BookOpenCheck className="h-3.5 w-3.5 text-emerald-brand" /> الفصل
            </label>
            <select
              id="hadith-chapter"
              value={chapter}
              disabled={!book || loadingChapters}
              onChange={(e) => { setChapter(e.target.value); setPage(1); }}
              className="h-11 w-full rounded-2xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-gold focus:outline-none disabled:opacity-55"
            >
              <option value="">{loadingChapters ? "تجهيز الفصول..." : book ? "جميع الفصول" : "اختر الكتاب أولاً"}</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.number}>
                  {toArabicDigits(c.number)}. {c.nameAr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="hadith-grade" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
              <Filter className="h-3.5 w-3.5 text-emerald-brand" /> درجة الحديث
            </label>
            <select
              id="hadith-grade"
              value={grade}
              onChange={(e) => { setGrade(e.target.value); setPage(1); }}
              className="h-11 w-full rounded-2xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-gold focus:outline-none"
            >
              {GRADES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <button
            type="button"
            onClick={() => { setOnlyFavorites(false); setPage(1); }}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors ${!onlyFavorites ? "bg-emerald-brand text-white" : "bg-surface-soft text-ink-secondary hover:text-ink"}`}
          >
            <ScrollText className="h-4 w-4" /> كل الأحاديث
          </button>
          <button
            type="button"
            onClick={() => setOnlyFavorites(true)}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors ${onlyFavorites ? "bg-gold text-[#14221d]" : "bg-gold-subtle text-gold-strong hover:bg-gold/20"}`}
          >
            <Heart className={`h-4 w-4 ${onlyFavorites ? "fill-current" : ""}`} />
            مفضلتي ({toArabicDigits(favoriteHadiths.length)})
          </button>
          <button
            type="button"
            onClick={() => setOnlyExplained((v) => !v)}
            aria-pressed={onlyExplained}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors ${onlyExplained ? "bg-emerald-brand text-white" : "bg-emerald-subtle text-emerald-brand hover:bg-emerald-brand hover:text-white"}`}
          >
            <Lightbulb className="h-4 w-4" />
            المفسّرة ({toArabicDigits(explainedCount)})
          </button>
          {activeFilters && (
            <button type="button" onClick={resetFilters} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-line px-4 text-xs font-semibold text-ink-secondary hover:text-ink">
              <RotateCcw className="h-3.5 w-3.5" /> مسح الفلاتر
            </button>
          )}
          {!onlyFavorites && explainedCount > 0 && (
            <span className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-line-gold bg-gold-subtle/70 px-4 text-xs font-bold text-gold-strong">
              <Lightbulb className="h-3.5 w-3.5" />
              {toArabicDigits(explainedCount)} من الأحاديث المعروضة لها شرح ميسّر
            </span>
          )}
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-muted" aria-live="polite">
        <span>
          {onlyFavorites
            ? `${toArabicDigits(favorites.length)} حديثاً محفوظاً`
            : loading
            ? "يتم تحديث النتائج..."
            : `${toArabicDigits(result.pagination.total)} حديثاً مطابقاً • الصفحة ${toArabicDigits(result.pagination.page)} من ${toArabicDigits(result.pagination.lastPage)}`}
        </span>
        {!onlyFavorites && (
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-emerald-brand">
            {result.source === "hadithapi" ? "المصدر: Hadith API" : "مختارات محلية"}
          </span>
        )}
      </div>

      {!onlyFavorites && result.notice && (
        <div className="mb-4 flex items-start gap-2 rounded-2xl border border-line-gold bg-gold-subtle/60 px-4 py-3 text-xs text-ink-secondary" role="status">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-gold-strong" /> {result.notice}
        </div>
      )}

      {loadingCurated && !curatedResult && onlyExplained ? (
        <div className="portal-card rounded-3xl p-10 text-center text-sm text-ink-muted" role="status">
          جارٍ تحميل الأحاديث المفسّرة...
        </div>
      ) : loading && !onlyFavorites ? (
        <div className="space-y-4" role="status" aria-label="جارٍ تحميل الأحاديث">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="portal-card space-y-4 rounded-3xl p-6">
              <div className="skeleton-shimmer h-6 w-40 rounded-full" />
              <div className="skeleton-shimmer h-7 w-full rounded-lg" />
              <div className="skeleton-shimmer h-7 w-4/5 rounded-lg" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="portal-card rounded-3xl p-10 text-center text-sm text-ink-muted">
          {onlyFavorites
            ? "لا توجد أحاديث محفوظة بعد. اضغط على أيقونة القلب بجانب الحديث لإضافته هنا."
            : "لم يُعثر على أحاديث مطابقة. جرّب تغيير الكتاب أو الدرجة أو عبارة البحث."}
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((h) => {
            const expanded = Boolean(expandedIds[h.id]);
            const showIsnad = Boolean(showIsnadIds[h.id]);
            const favorited = isFavoriteHadith(h.id);
            const hasIsnad = Boolean(h.isnadAr);

            return (
              <article key={h.id} className="portal-card rounded-3xl p-5 sm:p-7">
                {/* Meta header */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-emerald-subtle px-3 py-1 font-semibold text-emerald-brand">
                      {h.bookNameAr}
                    </span>
                    {h.chapterNameAr && (
                      <span className="rounded-full border border-line bg-surface-soft px-3 py-1 font-medium text-ink-secondary">
                        {h.chapterNameAr}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-subtle px-3 py-1 font-semibold text-gold-strong">
                      <BookOpenCheck className="h-3.5 w-3.5" /> {h.gradeAr}
                    </span>
                  </div>
                  <span className="text-ink-muted font-medium">
                    حديث رقم {toArabicDigits(h.hadithNumber)}
                  </span>
                </div>

                {/* Narrator */}
                {h.narratorAr && (
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-brand">
                    <UserRound className="h-3.5 w-3.5" />
                    عن {h.narratorAr}
                  </p>
                )}

                {/* Matn (main hadith body) — the prominent part */}
                <blockquote className="rounded-2xl bg-surface-soft/60 p-4 sm:p-5 font-quran text-2xl sm:text-[1.75rem] leading-[2.2] text-ink whitespace-pre-line">
                  {h.matnAr || h.textAr}
                </blockquote>

                {/* Isnad (chain of narration) — collapsible */}
                {hasIsnad && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() =>
                        setShowIsnadIds((prev) => ({ ...prev, [h.id]: !prev[h.id] }))
                      }
                      aria-expanded={showIsnad}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[11px] font-bold text-ink-secondary transition-colors hover:border-line-gold hover:text-ink"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>{showIsnad ? "إخفاء السند" : "عرض السند"}</span>
                      {showIsnad ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {showIsnad && (
                      <div className="animate-fade-up mt-2.5 rounded-2xl border border-line bg-surface-soft/50 p-4">
                        <p className="mb-1 text-[11px] font-bold text-ink-muted">سند الحديث</p>
                        <p className="text-xs leading-[2] text-ink-secondary whitespace-pre-line">
                          {h.isnadAr}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Explanation (الشرح الميسّر) */}
                {h.explanationAr ? (
                  <div className="animate-fade-up mt-4 rounded-2xl border border-line-gold bg-gradient-to-l from-gold-subtle/55 via-surface-elevated to-emerald-subtle/25 p-4">
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-gold-strong">
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>الشرح الميسّر</span>
                    </div>
                    <p className="text-sm leading-[1.95] text-ink-secondary">{h.explanationAr}</p>
                  </div>
                ) : expanded ? (
                  <div className="animate-fade-up mt-4 rounded-2xl border border-line bg-surface-soft/60 p-4 text-sm leading-relaxed text-ink-secondary">
                    {h.headingAr && (
                      <p>
                        <strong className="font-semibold text-ink">الباب: </strong>
                        {h.headingAr}
                      </p>
                    )}
                    <p>
                      <strong className="font-semibold text-ink">المرجع: </strong>
                      {h.bookNameAr} • حديث {toArabicDigits(h.hadithNumber)} • {h.gradeAr}
                    </p>
                    <p className="mt-2 text-xs text-ink-muted">
                      لم يتوفر شرح ميسّر معتمد لهذا الحديث بعد؛ يمكنك الرجوع إلى أهل العلم في بابه.
                    </p>
                  </div>
                ) : null}

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedIds((prev) => ({ ...prev, [h.id]: !prev[h.id] }))}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-surface-soft px-4 text-xs font-semibold text-emerald-brand transition-colors hover:bg-emerald-subtle"
                  >
                    <span>{expanded ? "إخفاء المصدر والتفاصيل" : "المصدر والتفاصيل"}</span>
                    {expanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        toggleFavoriteHadith({
                          id: h.id,
                          collectionAr: h.bookNameAr,
                          topicAr: h.chapterNameAr || h.headingAr,
                          narratorAr: h.narratorAr || "",
                          textAr: h.matnAr || h.textAr,
                          gradeAr: h.gradeAr,
                          referenceNumber: h.hadithNumber,
                        })
                      }
                      aria-label={favorited ? "إزالة الحديث من المفضلة" : "حفظ الحديث في المفضلة"}
                      aria-pressed={favorited}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all active:scale-90 ${favorited ? "border-gold bg-gold-subtle text-gold-strong" : "border-line bg-surface-soft text-ink-secondary hover:border-line-gold hover:text-gold-strong"}`}
                    >
                      <Heart className={`h-4 w-4 ${favorited ? "fill-current" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(h)}
                      aria-label="نسخ الحديث"
                      className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface-soft px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-gold hover:text-ink"
                    >
                      <Copy className="h-3.5 w-3.5" /> <span>نسخ</span>
                    </button>
                    <ShareHadith
                      text={h.matnAr || h.textAr}
                      bookNameAr={h.bookNameAr}
                      hadithNumber={h.hadithNumber}
                      gradeAr={h.gradeAr}
                      chapterNameAr={h.chapterNameAr || h.headingAr}
                      narratorAr={h.narratorAr}
                      explanation={h.explanationAr}
                      shareUrl="/hadith"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!onlyFavorites && !loading && result.pagination.lastPage > 1 && (
        <nav aria-label="تصفح صفحات الأحاديث" className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={!result.pagination.hasPrevious}
            onClick={() => { setPage((n) => Math.max(1, n - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line-gold bg-surface px-4 text-xs font-bold text-ink transition-colors hover:bg-emerald-subtle disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" /> السابقة
          </button>
          <span className="rounded-full bg-emerald-subtle px-4 py-2.5 text-xs font-bold tabular-nums text-emerald-brand">
            {toArabicDigits(result.pagination.page)} / {toArabicDigits(result.pagination.lastPage)}
          </span>
          <button
            type="button"
            disabled={!result.pagination.hasNext}
            onClick={() => { setPage((n) => n + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line-gold bg-surface px-4 text-xs font-bold text-ink transition-colors hover:bg-emerald-subtle disabled:opacity-40"
          >
            التالية <ChevronLeft className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
