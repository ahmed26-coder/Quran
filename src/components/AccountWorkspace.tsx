"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Heart,
  Bookmark,
  BookOpen,
  Headphones,
  ScrollText,
  Trophy,
  Trash2,
  ArrowLeft,
  Download,
  Upload,
  Play,
  Pause,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Cloud,
  ChevronDown,
  ChevronUp,
  LogOut,
  Loader2,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { useAudio } from "@/context/AudioContext";
import { toArabicDigits } from "@/lib/arabic";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ReciterMonogram } from "@/components/Ornaments";
import { ShareHadith, ShareSupplication } from "@/components/share";

const CAT_NAMES: Record<string, string> = {
  all: "اختبار شامل",
  surahs: "سور القرآن",
  verses: "آيات وهدايات",
  prophets: "قصص الأنبياء",
  tajweed: "التجويد والقراءات",
};

type FavTab = "bookmarks" | "reciters" | "adhkar" | "hadiths" | "progress" | "backup";

export function AccountWorkspace() {
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    user,
    progress,
    readSurahs,
    bookmarks,
    favoriteReciters,
    favoriteAdhkar,
    favoriteHadiths,
    quizHistory,
    totalTasbeehToday,
    toggleBookmark,
    toggleFavoriteReciter,
    toggleFavoriteDhikr,
    toggleFavoriteHadith,
    exportLocalBackup,
    importLocalBackup,
    clearLocalData,
    refreshUser,
    logout,
    showToast,
  } = useUser();

  const { currentTrack, isPlaying, playTrack } = useAudio();

  const initialTabParam = searchParams.get("tab") as FavTab | null;
  const validTabs: FavTab[] = ["bookmarks", "reciters", "adhkar", "hadiths", "progress", "backup"];
  const [activeTab, setActiveTab] = useState<FavTab>(
    initialTabParam && validTabs.includes(initialTabParam) ? initialTabParam : "bookmarks"
  );

  // Completely optional collapsed cloud sync section (zero requirement!)
  const [showOptionalSync, setShowOptionalSync] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const khatmahPct = Math.round((readSurahs.length / 114) * 100);

  const handleDownloadBackup = () => {
    const json = exportLocalBackup();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `quran-portal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تنزيل النسخة الاحتياطية على جهازك", "success");
  };

  const handleUploadBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        importLocalBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleOptionalAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload = authMode === "register" ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "تعذّرت العملية");
      } else {
        await refreshUser();
        showToast("تم ربط المزامنة السحابية الاختيارية", "success");
        setPassword("");
      }
    } catch {
      setFormError("تعذّر الاتصال حالياً — بياناتك محفوظة محلياً بأمان.");
    } finally {
      setSubmitting(false);
    }
  };

  const tabs: Array<{
    key: FavTab;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: "bookmarks", label: "الآيات", count: bookmarks.length, icon: Bookmark },
    { key: "reciters", label: "القراء", count: favoriteReciters.length, icon: Headphones },
    { key: "adhkar", label: "الأذكار", count: favoriteAdhkar.length, icon: Heart },
    { key: "hadiths", label: "الأحاديث", count: favoriteHadiths.length, icon: ScrollText },
    { key: "progress", label: "الختمة والاختبارات", icon: Trophy },
    { key: "backup", label: "نسخة احتياطية", icon: Download },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumbs items={[{ label: "مفضلتي وتقدمي" }]} />

      {/* Radiant Local-First Header */}
      <header className="animate-fade-up luminous-islamic-banner relative overflow-hidden rounded-[2rem] border border-line-gold p-6 sm:p-8 shadow-sm">
        <div className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-75" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface/90 px-3.5 py-1 text-xs font-bold text-emerald-brand shadow-2xs">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-strong" />
              حفظ محلي تلقائي • لا يتطلب إنشاء حساب
            </span>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">مفضلتي وتقدمي</h1>
            <p className="max-w-xl text-sm text-ink-secondary">
              جميع آياتك المحفوظة، وقرائك المفضلين، والأذكار، والأحاديث، وآخر موضع قراءة، ونتائج
              الاختبارات محفوظة فوراً على جهازك بخصوصية تامة.
            </p>
          </div>

          {/* 4 Quick Stat Tiles */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 shrink-0">
            {[
              { label: "آية محفوظة", val: bookmarks.length, tone: "text-emerald-brand" },
              { label: "قارئ مفضل", val: favoriteReciters.length, tone: "text-gold-strong" },
              { label: "تسبيحة اليوم", val: totalTasbeehToday, tone: "text-emerald-brand" },
              { label: "سورة مقروءة", val: readSurahs.length, tone: "text-gold-strong" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-line-gold/70 bg-surface/92 px-4 py-2.5 text-center shadow-2xs"
              >
                <div className={`text-xl font-bold tabular-nums ${s.tone}`}>
                  {toArabicDigits(s.val)}
                </div>
                <div className="text-[11px] font-medium text-ink-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Quick Resume Reading Strip */}
      {progress && (
        <div className="portal-card flex flex-wrap items-center justify-between gap-3 rounded-3xl border-line-gold bg-gradient-to-l from-emerald-subtle/60 via-surface to-gold-subtle/30 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-brand text-white">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold text-gold-strong">آخر موضع قراءة محفوظ</p>
              <p className="text-sm sm:text-base font-bold text-ink">
                {progress.surahNameAr} — الآية {toArabicDigits(progress.ayahNumber)}{" "}
                <span className="text-xs font-normal text-ink-muted">
                  (صفحة {toArabicDigits(progress.pageNumber)})
                </span>
              </p>
            </div>
          </div>
          <Link
            href={`/quran?surah=${progress.surahNumber}&ayah=${progress.ayahNumber}&mode=${progress.viewMode}`}
            className="btn-emerald-glow inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-bold"
          >
            <span>أكمل القراءة</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="أقسام مفضلتي"
        className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-xs sm:text-sm font-bold transition-all ${
                active
                  ? "border-emerald-brand bg-emerald-brand text-white shadow-xs"
                  : "border-line bg-surface text-ink-secondary hover:border-line-gold hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
              {t.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-surface-soft text-ink-muted"
                  }`}
                >
                  {toArabicDigits(t.count)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <section className="portal-card rounded-[2rem] p-5 sm:p-7 min-h-[260px]">
        {/* 1. Saved Ayah Bookmarks */}
        {activeTab === "bookmarks" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">الآيات المحفوظة (العلامات المرجعية)</h2>
              <Link href="/quran" className="text-xs font-bold text-emerald-brand hover:underline">
                + أضف من المصحف
              </Link>
            </div>
            {bookmarks.length === 0 ? (
              <div className="rounded-2xl bg-surface-soft p-8 text-center space-y-3">
                <Bookmark className="mx-auto h-8 w-8 text-gold" />
                <p className="text-sm font-semibold text-ink">لا توجد آيات محفوظة بعد</p>
                <p className="text-xs text-ink-muted">
                  اضغط على أي آية في صفحة القرآن الكريم واختر «حفظ علامة» لتظهر هنا فوراً.
                </p>
                <Link
                  href="/quran"
                  className="inline-flex min-h-[42px] items-center rounded-full bg-emerald-brand px-5 text-xs font-bold text-white"
                >
                  افتح القرآن الكريم
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {bookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-surface-soft/55 p-4 transition-colors hover:border-line-gold"
                  >
                    <Link
                      href={`/quran?surah=${bm.surahNumber}&ayah=${bm.ayahNumber}`}
                      className="min-w-0 flex-1 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-subtle px-2.5 py-0.5 text-xs font-bold text-emerald-brand">
                          {bm.surahNameAr} • الآية {toArabicDigits(bm.ayahNumber)}
                        </span>
                        {bm.note && (
                          <span className="text-xs text-gold-strong font-medium">{bm.note}</span>
                        )}
                      </div>
                      {bm.ayahText && (
                        <p className="font-quran text-xl leading-[2.1] text-ink line-clamp-2">
                          {bm.ayahText}
                        </p>
                      )}
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        void toggleBookmark({
                          surahNumber: bm.surahNumber,
                          surahNameAr: bm.surahNameAr,
                          ayahNumber: bm.ayahNumber,
                        })
                      }
                      aria-label={`حذف ${bm.surahNameAr} آية ${bm.ayahNumber}`}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. Favorite Reciters */}
        {activeTab === "reciters" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">القراء المفضلون</h2>
              <Link href="/sheikhs" className="text-xs font-bold text-emerald-brand hover:underline">
                + تصفح +٢٤٠ قارئاً
              </Link>
            </div>
            {favoriteReciters.length === 0 ? (
              <div className="rounded-2xl bg-surface-soft p-8 text-center space-y-3">
                <Headphones className="mx-auto h-8 w-8 text-gold" />
                <p className="text-sm font-semibold text-ink">لا يوجد قراء في مفضلتك بعد</p>
                <p className="text-xs text-ink-muted">
                  اضغط أيقونة القلب ♥ على بطاقة أي قارئ للوصول السريع لتلاواته هنا.
                </p>
                <Link
                  href="/sheikhs"
                  className="inline-flex min-h-[42px] items-center rounded-full bg-emerald-brand px-5 text-xs font-bold text-white"
                >
                  استكشف القراء
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {favoriteReciters.map((r) => {
                  const tId = `reciter-${r.id}-s1`;
                  const playing = currentTrack?.id === tId && isPlaying;
                  const base = r.surahServerUrl.endsWith("/")
                    ? r.surahServerUrl
                    : `${r.surahServerUrl}/`;
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-soft/55 p-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-line-gold">
                          <ReciterMonogram
                            nameAr={r.nameAr}
                            seedKey={r.id}
                            sizeClass="h-12 w-12 text-xs"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink">{r.nameAr}</p>
                          <p className="truncate text-[11px] text-ink-muted">
                            {r.countryAr} • {r.riwayahAr}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            playTrack({
                              id: tId,
                              titleAr: "سورة الفاتحة",
                              subtitleAr: `${r.riwayahAr} • ${r.styleAr}`,
                              reciterId: r.id,
                              reciterNameAr: r.nameAr,
                              reciterAvatar: undefined,
                              surahNumber: 1,
                              audioUrl: `${base}001.mp3`,
                              fallbackUrl: "https://audio.qurancdn.com/Alafasy/mp3/001001.mp3",
                            })
                          }
                          aria-label={playing ? "إيقاف" : `تشغيل ${r.nameAr}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-brand text-white hover:bg-emerald-hover"
                        >
                          {playing ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4 fill-current -mr-0.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavoriteReciter(r)}
                          aria-label={`إزالة ${r.nameAr}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 3. Favorite Adhkar */}
        {activeTab === "adhkar" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">الأذكار والأدعية المفضلة</h2>
              <Link
                href="/supplications"
                className="text-xs font-bold text-emerald-brand hover:underline"
              >
                + تصفح الأذكار
              </Link>
            </div>
            {favoriteAdhkar.length === 0 ? (
              <div className="rounded-2xl bg-surface-soft p-8 text-center space-y-3">
                <Heart className="mx-auto h-8 w-8 text-gold" />
                <p className="text-sm font-semibold text-ink">لا توجد أذكار محفوظة بعد</p>
                <Link
                  href="/supplications"
                  className="inline-flex min-h-[42px] items-center rounded-full bg-emerald-brand px-5 text-xs font-bold text-white"
                >
                  افتح الأذكار والأدعية
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {favoriteAdhkar.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-surface-soft/55 p-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-emerald-brand">{d.titleAr}</span>
                        <span className="rounded-full bg-gold-subtle px-2 py-0.5 text-[10px] font-bold text-gold-strong">
                          {toArabicDigits(d.repeatCount)}×
                        </span>
                      </div>
                      <p className="font-quran text-xl leading-[2.1] text-ink">{d.textAr}</p>
                      <p className="text-[11px] text-ink-muted">{d.referenceAr}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <ShareSupplication
                        titleAr={d.titleAr}
                        text={d.textAr}
                        source={d.referenceAr}
                        repeatCount={d.repeatCount}
                        shareUrl={`/supplications?category=${d.category}`}
                        iconOnly
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-emerald-subtle hover:text-emerald-brand"
                      />
                      <button
                        type="button"
                        onClick={() => toggleFavoriteDhikr(d)}
                        aria-label={`إزالة ${d.titleAr}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. Favorite Hadiths */}
        {activeTab === "hadiths" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">الأحاديث النبوية المفضلة</h2>
              <Link href="/hadith" className="text-xs font-bold text-emerald-brand hover:underline">
                + تصفح الأحاديث
              </Link>
            </div>
            {favoriteHadiths.length === 0 ? (
              <div className="rounded-2xl bg-surface-soft p-8 text-center space-y-3">
                <ScrollText className="mx-auto h-8 w-8 text-gold" />
                <p className="text-sm font-semibold text-ink">لا توجد أحاديث محفوظة بعد</p>
                <Link
                  href="/hadith"
                  className="inline-flex min-h-[42px] items-center rounded-full bg-emerald-brand px-5 text-xs font-bold text-white"
                >
                  افتح الأحاديث النبوية
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {favoriteHadiths.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-surface-soft/55 p-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-full bg-emerald-subtle px-2.5 py-0.5 font-bold text-emerald-brand">
                          {h.topicAr}
                        </span>
                        <span className="text-ink-muted">
                          {h.collectionAr} ({h.referenceNumber})
                        </span>
                      </div>
                      <p className="font-quran text-xl leading-[2.1] text-ink">«{h.textAr}»</p>
                      <p className="text-xs text-ink-muted">عن {h.narratorAr}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <ShareHadith
                        text={h.textAr}
                        bookNameAr={h.collectionAr}
                        hadithNumber={h.referenceNumber}
                        gradeAr={h.gradeAr}
                        chapterNameAr={h.topicAr}
                        narratorAr={h.narratorAr}
                        shareUrl="/hadith"
                        iconOnly
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-emerald-subtle hover:text-emerald-brand"
                      />
                      <button
                        type="button"
                        onClick={() => toggleFavoriteHadith(h)}
                        aria-label="إزالة الحديث من المفضلة"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. Khatmah Progress & Quiz Results */}
        {activeTab === "progress" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-line-gold bg-gold-subtle/40 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-ink flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gold-strong" />
                  تقدم الختمة (السور التي قرأتها)
                </h2>
                <span className="text-sm font-bold text-emerald-brand tabular-nums">
                  {toArabicDigits(readSurahs.length)} / ١١٤ ({toArabicDigits(khatmahPct)}٪)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-emerald-brand to-gold transition-all duration-500"
                  style={{ width: `${Math.max(readSurahs.length > 0 ? 3 : 0, khatmahPct)}%` }}
                />
              </div>
              <p className="text-xs text-ink-muted">
                تُسجَّل السورة تلقائياً بمجرد قراءتها في صفحة القرآن الكريم.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-ink flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-gold-strong" />
                  سجل نتائج الاختبارات ({toArabicDigits(quizHistory.length)})
                </h3>
                <Link href="/quiz" className="text-xs font-bold text-emerald-brand hover:underline">
                  ابدأ اختباراً جديداً
                </Link>
              </div>

              {quizHistory.length === 0 ? (
                <p className="rounded-2xl bg-surface-soft p-6 text-center text-xs text-ink-muted">
                  لم تُكمل أي اختبار بعد — تُحفظ نتائجك هنا تلقائياً عند إنهاء أي اختبار.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {quizHistory.slice(0, 10).map((q) => (
                    <div
                      key={q.id}
                      className="flex items-center justify-between rounded-2xl border border-line bg-surface-soft/60 px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-ink">
                          {CAT_NAMES[q.category] ?? q.category}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {new Date(q.createdAt).toLocaleDateString("ar-SA")}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-subtle px-3 py-1 font-bold text-emerald-brand tabular-nums">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {toArabicDigits(q.score)} / {toArabicDigits(q.total)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6. Local JSON Backup & Restore (no account needed to switch devices!) */}
        {activeTab === "backup" && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-bold text-ink">النسخ الاحتياطي ونقل بياناتك</h2>
              <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
                صدّر جميع علاماتك المرجعية وقرائك وأذكارك المفضلة وتقدمك كملف JSON صغير، وأعد
                استيراده على أي هاتف أو كمبيوتر آخر بدون أي حساب.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="btn-emerald-glow flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl px-5 text-sm font-bold"
              >
                <Download className="h-5 w-5" />
                <span>تصدير نسخة احتياطية (JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border border-line-gold bg-gold-subtle/60 px-5 text-sm font-bold text-ink transition-colors hover:bg-gold-subtle"
              >
                <Upload className="h-5 w-5 text-gold-strong" />
                <span>استيراد نسخة احتياطية</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleUploadBackup}
                className="hidden"
              />
            </div>

            <div className="border-t border-line pt-4">
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                >
                  مسح البيانات المحلية المحفوظة على هذا الجهاز
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs dark:bg-red-950/30">
                  <span className="font-semibold text-red-700 dark:text-red-300">
                    هل أنت متأكد من مسح المفضلة وسجل التقدم من المتصفح؟
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearLocalData();
                      setConfirmClear(false);
                    }}
                    className="rounded-full bg-red-600 px-3.5 py-1.5 font-bold text-white"
                  >
                    نعم، امسح
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-full bg-surface px-3.5 py-1.5 font-semibold text-ink border border-line"
                  >
                    إلغاء
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Quiet, Completely Optional Cloud Sync Accordion (never required!) */}
      <div className="rounded-3xl border border-line bg-surface/80 overflow-hidden">
        <button
          type="button"
          aria-expanded={showOptionalSync}
          onClick={() => setShowOptionalSync((v) => !v)}
          className="flex min-h-[54px] w-full items-center justify-between gap-3 px-5 py-3 text-right text-xs sm:text-sm font-semibold text-ink-secondary hover:bg-surface-soft"
        >
          <span className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-emerald-brand" />
            <span>
              {user
                ? `المزامنة السحابية مفعّلة (${user.name})`
                : "مزامنة سحابية اختيارية تماماً (غير مطلوبة لاستخدام أي ميزة)"}
            </span>
          </span>
          {showOptionalSync ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" />
          )}
        </button>

        {showOptionalSync && (
          <div className="border-t border-line p-5">
            {user ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink-secondary">
                  حسابك <strong className="text-ink">{user.email}</strong> متصل بالمزامنة.
                </p>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-surface-soft px-4 text-xs font-semibold text-ink"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>فصل المزامنة</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleOptionalAuth} className="mx-auto max-w-md space-y-3">
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-soft p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setAuthMode("login")}
                    className={`min-h-[34px] rounded-lg font-bold ${
                      authMode === "login" ? "bg-surface text-emerald-brand" : "text-ink-muted"
                    }`}
                  >
                    تسجيل دخول
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode("register")}
                    className={`min-h-[34px] rounded-lg font-bold ${
                      authMode === "register" ? "bg-surface text-emerald-brand" : "text-ink-muted"
                    }`}
                  >
                    حساب جديد
                  </button>
                </div>
                {authMode === "register" && (
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="الاسم"
                    className="h-11 w-full rounded-xl border border-line bg-surface-soft px-3.5 text-xs text-ink"
                  />
                )}
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-11 w-full rounded-xl border border-line bg-surface-soft px-3.5 text-left text-xs text-ink"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="كلمة المرور"
                  className="h-11 w-full rounded-xl border border-line bg-surface-soft px-3.5 text-left text-xs text-ink"
                />
                {formError && <p className="text-xs text-red-600">{formError}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-emerald-brand px-5 text-xs font-bold text-white"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{authMode === "register" ? "إنشاء وتفعيل المزامنة" : "تفعيل المزامنة"}</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
