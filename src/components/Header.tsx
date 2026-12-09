"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Heart,
  X,
  BookOpen,
  Sparkles,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { PortalLogo } from "@/components/Ornaments";
import { useUser } from "@/context/UserContext";
import { toArabicDigits } from "@/lib/arabic";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/quran", label: "القرآن" },
  { href: "/sheikhs", label: "الاستماع" },
  { href: "/supplications", label: "الأذكار" },
  { href: "/prayer-times", label: "المواقيت" },
];

interface SearchResult {
  surahs: Array<{
    number: number;
    nameAr: string;
    nameSimple: string;
    ayahCount: number;
    revelationType: string;
  }>;
  ayahs: Array<{
    surahNumber: number;
    surahNameAr: string;
    ayahNumber: number;
    textUthmani: string;
  }>;
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalFavoritesCount } = useUser();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<SearchResult>({ surahs: [], ayahs: [] });
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    setResults({ surahs: [], ayahs: [] });
    setSearching(false);
  };

  useEffect(() => {
    if (searchOpen) {
      const id = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(id);
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/quran/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setResults({ surahs: data.surahs ?? [], ayahs: data.ayahs ?? [] });
        }
      } catch {
        // ignore abort
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (!val.trim()) {
      setResults({ surahs: [], ayahs: [] });
      setSearching(false);
    }
  };

  const navigateTo = (href: string) => {
    closeSearch();
    router.push(href);
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header className="glass-header sticky top-0 z-40 w-full transition-colors">
        <div className="mx-auto flex h-16 md:h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-2xl py-1 focus-visible:ring-2 focus-visible:ring-gold"
            aria-label="بوابة القرآن — الصفحة الرئيسية"
          >
            <PortalLogo className="h-9 w-9 md:h-10 md:w-10 shrink-0 shadow-sm" />
            <div className="flex flex-col leading-tight">
              <span className="text-base md:text-lg font-bold tracking-tight text-ink whitespace-nowrap">
                بوابة القرآن
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-gold-strong whitespace-nowrap">
                تلاوة • تدبر • سكينة
              </span>
            </div>
          </Link>

          {/* Desktop 5 Primary Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-1 rounded-full border border-line bg-surface/70 p-1 shadow-xs"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-[40px] items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-all ${
                    active
                      ? "bg-emerald-brand text-[#faf7f0] shadow-xs"
                      : "text-ink-secondary hover:bg-surface-soft hover:text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions: Search, Theme Toggle, Account */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث فوري في القرآن"
              className="inline-flex h-11 w-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-surface/80 px-0 text-sm text-ink-secondary transition-colors hover:border-line-gold hover:text-ink xl:w-[250px] xl:min-w-[250px] xl:px-4"
              suppressHydrationWarning
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline whitespace-nowrap text-xs text-ink-muted">
                ابحث عن سورة أو آية...
              </span>
            </button>

            <Link
              href="/account"
              aria-label="مفضلتي وتقدمي المحفوظ محلياً"
              className={`relative inline-flex h-11 min-w-[40px] items-center justify-center gap-2 rounded-full border px-3 text-sm font-semibold whitespace-nowrap transition-all hover:-translate-y-0.5 sm:px-4 ${
                pathname === "/account"
                  ? "border-gold bg-gold-subtle text-ink shadow-xs"
                  : "border-line-gold bg-surface/90 text-ink hover:bg-gold-subtle/60"
              }`}
            >
              <Heart
                className={`h-[18px] w-[18px] shrink-0 transition-transform ${
                  totalFavoritesCount > 0
                    ? "fill-gold text-gold-strong"
                    : "text-emerald-brand"
                }`}
              />
              
              {totalFavoritesCount > 0 && (
                <span
                  className="absolute -top-1 -left-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-brand px-1 text-[10px] font-bold text-white shadow-xs tabular-nums"
                  title={`${totalFavoritesCount} عنصر محفوظ في جهازك`}
                >
                  {toArabicDigits(totalFavoritesCount)}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Instant Quran Search Modal */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="البحث الفوري في القرآن الكريم"
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 p-4 pt-16 sm:pt-24 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeSearch();
          }}
        >
          <div className="animate-fade-up w-full max-w-2xl overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-2xl">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5 sm:px-5">
              <Search className="h-5 w-5 shrink-0 text-emerald-brand" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="ابحث باسم السورة، رقمها (مثلاً ١٨ أو 2:255)، أو كلمة من آية..."
                className="w-full bg-transparent text-base text-ink placeholder:text-ink-muted focus:outline-none"
              />
              {searching && <Loader2 className="h-4 w-4 animate-spin text-gold shrink-0" />}
              <button
                type="button"
                onClick={closeSearch}
                aria-label="إغلاق البحث"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-surface-soft hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5">
              {!query.trim() ? (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-ink-muted">وصول سريع للسور الأكثر قراءة</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { n: 1, label: "الفاتحة" },
                      { n: 18, label: "الكهف" },
                      { n: 36, label: "يس" },
                      { n: 55, label: "الرحمن" },
                      { n: 67, label: "الملك" },
                      { n: 93, label: "الضحى" },
                      { n: 94, label: "الشرح" },
                      { n: 112, label: "الإخلاص" },
                    ].map((s) => (
                      <button
                        key={s.n}
                        type="button"
                        onClick={() => navigateTo(`/quran?surah=${s.n}`)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-line bg-surface-soft px-4 text-sm font-medium text-ink transition-colors hover:border-line-gold hover:bg-emerald-subtle"
                      >
                        <span className="text-xs font-bold text-gold-strong">
                          {toArabicDigits(s.n)}
                        </span>
                        <span>سورة {s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : results.surahs.length === 0 && results.ayahs.length === 0 && !searching ? (
                <div className="py-10 text-center">
                  <Sparkles className="mx-auto mb-2 h-7 w-7 text-gold/70" />
                  <p className="text-sm font-medium text-ink">لا توجد نتائج مطابقة لعبارة «{query}»</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    جرّب البحث دون تشكيل، مثل: تطمئن، العسر، الكرسي، أو رقم السورة.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {results.surahs.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-xs font-semibold text-ink-muted">السور</h3>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {results.surahs.map((s) => (
                          <button
                            key={s.number}
                            type="button"
                            onClick={() => navigateTo(`/quran?surah=${s.number}`)}
                            className="flex min-h-[52px] items-center justify-between rounded-2xl border border-line bg-surface-soft/70 px-4 py-2.5 text-right transition-colors hover:border-line-gold hover:bg-emerald-subtle"
                          >
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-brand/10 text-xs font-bold text-emerald-brand">
                                {toArabicDigits(s.number)}
                              </span>
                              <div>
                                <div className="text-sm font-semibold text-ink">{s.nameAr}</div>
                                <div className="text-[11px] text-ink-muted">
                                  {s.revelationType === "meccan" ? "مكية" : "مدنية"} •{" "}
                                  {toArabicDigits(s.ayahCount)} آية
                                </div>
                              </div>
                            </div>
                            <ArrowLeft className="h-4 w-4 text-ink-muted" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.ayahs.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-xs font-semibold text-ink-muted">الآيات المطابقة</h3>
                      <div className="space-y-2">
                        {results.ayahs.map((a) => (
                          <button
                            key={`${a.surahNumber}-${a.ayahNumber}`}
                            type="button"
                            onClick={() =>
                              navigateTo(`/quran?surah=${a.surahNumber}&ayah=${a.ayahNumber}`)
                            }
                            className="block w-full rounded-2xl border border-line bg-surface-soft/50 p-3.5 text-right transition-colors hover:border-line-gold hover:bg-emerald-subtle"
                          >
                            <p className="font-quran text-xl leading-[2.1] text-ink line-clamp-2">
                              {a.textUthmani}
                            </p>
                            <div className="mt-1.5 flex items-center gap-2 text-xs text-emerald-brand font-medium">
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>
                                {a.surahNameAr} — الآية {toArabicDigits(a.ayahNumber)}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
