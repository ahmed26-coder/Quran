"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Play,
  Pause,
  Copy,
  Bookmark,
  BookOpenText,
  Check,
  Columns2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import { ShareAyah } from "@/components/share";
import { toArabicDigits } from "@/lib/arabic";
import { normalizeTafsirId, TAFSIRS, type TafsirOption } from "@/lib/external-apis";
import { useUser } from "@/context/UserContext";
import type { AyahRow } from "@/db/schema";

interface AyahSheetProps {
  ayah: AyahRow | null;
  surahNameAr: string;
  isPlaying: boolean;
  tafsirs?: TafsirOption[];
  onClose: () => void;
  onPlayToggle: (ayah: AyahRow) => void;
}

const LONG_TAFSIR_PREVIEW = 1350;

export function AyahSheet({
  ayah,
  surahNameAr,
  isPlaying,
  tafsirs = TAFSIRS,
  onClose,
  onPlayToggle,
}: AyahSheetProps) {
  const { preferences, updatePreferences, isBookmarked, toggleBookmark, showToast } = useUser();
  const [draftKey, setDraftKey] = useState("");
  const [note, setNote] = useState("");
  const [copiedAyah, setCopiedAyah] = useState(false);
  const [copiedTafsir, setCopiedTafsir] = useState(false);
  const [compareAll, setCompareAll] = useState(false);
  const [expandedLong, setExpandedLong] = useState(false);
  const [expandedCompareIds, setExpandedCompareIds] = useState<Record<string, boolean>>({});
  const [retryNonce, setRetryNonce] = useState(0);

  // Cache keyed by `${surah}:${ayah}:${editionId}` -> text
  const [ayahTafsirCache, setAyahTafsirCache] = useState<Record<string, string>>({});
  const [failedKeys, setFailedKeys] = useState<Record<string, boolean>>({});
  const [compareLoadedRef, setCompareLoadedRef] = useState<Record<string, boolean>>({});
  const [compareFailedRef, setCompareFailedRef] = useState<Record<string, boolean>>({});

  const availableTafsirs = tafsirs.length > 0 ? tafsirs : TAFSIRS;
  const activeTafsir = normalizeTafsirId(preferences.preferredTafsir, availableTafsirs);
  const activeTafsirOption =
    availableTafsirs.find((t) => t.id === activeTafsir) ?? availableTafsirs[0];

  const currentKey = ayah ? `${ayah.surahNumber}:${ayah.ayahNumber}` : "";
  if (currentKey !== draftKey) {
    setDraftKey(currentKey);
    setNote("");
    setCopiedAyah(false);
    setCopiedTafsir(false);
    setExpandedLong(false);
  }

  // Fast single-ayah fetch (~0.25s even for Al-Qurtubi on 2:255)
  useEffect(() => {
    if (!ayah || compareAll) return;
    const ref = `${ayah.surahNumber}:${ayah.ayahNumber}`;
    const cacheKey = `${ref}:${activeTafsir}`;
    if (ayahTafsirCache[cacheKey] || failedKeys[cacheKey]) return;

    const controller = new AbortController();
    fetch(`/api/quran/ayah/${ref}/tafsir?edition=${encodeURIComponent(activeTafsir)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (controller.signal.aborted) return;
        if (typeof data?.text === "string" && data.text.trim()) {
          setAyahTafsirCache((prev) => ({
            ...prev,
            [cacheKey]: data.text.trim(),
          }));
        } else {
          setFailedKeys((prev) => ({ ...prev, [cacheKey]: true }));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFailedKeys((prev) => ({ ...prev, [cacheKey]: true }));
        }
      });

    return () => controller.abort();
  }, [ayah, activeTafsir, compareAll, ayahTafsirCache, failedKeys, retryNonce]);

  // Fast "Compare All" fetch (~0.6s for ALL 6 editions in one AlQuran Cloud API request)
  useEffect(() => {
    if (!ayah || !compareAll) return;
    const ref = `${ayah.surahNumber}:${ayah.ayahNumber}`;
    if (compareLoadedRef[ref] || compareFailedRef[ref]) return;

    const controller = new AbortController();
    fetch(`/api/quran/ayah/${ref}/tafsir?edition=all`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (controller.signal.aborted) return;
        if (Array.isArray(data?.tafsirs) && data.tafsirs.length > 0) {
          const patch: Record<string, string> = {};
          for (const item of data.tafsirs) {
            if (item?.id && typeof item.text === "string" && item.text.trim()) {
              patch[`${ref}:${item.id}`] = item.text.trim();
            }
          }
          setAyahTafsirCache((prev) => ({ ...prev, ...patch }));
          setCompareLoadedRef((prev) => ({ ...prev, [ref]: true }));
        } else {
          setCompareFailedRef((prev) => ({ ...prev, [ref]: true }));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setCompareFailedRef((prev) => ({ ...prev, [ref]: true }));
        }
      });

    return () => controller.abort();
  }, [ayah, compareAll, compareLoadedRef, compareFailedRef, retryNonce]);

  useEffect(() => {
    if (!ayah) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ayah, onClose]);

  if (!ayah) return null;

  const ref = `${ayah.surahNumber}:${ayah.ayahNumber}`;
  const bookmarked = isBookmarked(ayah.surahNumber, ayah.ayahNumber);
  const singleKey = `${ref}:${activeTafsir}`;

  const getLocalSeedFallback = (editionId: string): string | null => {
    if (editionId === "ar.muyassar" && ayah.tafsirMuyassar) return ayah.tafsirMuyassar;
    if (editionId === "ar.waseet" && ayah.tafsirSaadi) return ayah.tafsirSaadi;
    return null;
  };

  const liveSingleText = ayahTafsirCache[singleKey];
  const localSingleFallback = getLocalSeedFallback(activeTafsir);
  const singleLoading = !liveSingleText && !failedKeys[singleKey] && !compareAll;
  const singleText = liveSingleText || localSingleFallback || "";
  const isLongSingle = singleText.length > LONG_TAFSIR_PREVIEW;
  const displaySingleText =
    isLongSingle && !expandedLong
      ? `${singleText.slice(0, LONG_TAFSIR_PREVIEW).trim()}...`
      : singleText;

  const compareLoading = compareAll && !compareLoadedRef[ref] && !compareFailedRef[ref];

  const handleSelectEdition = (id: string) => {
    updatePreferences({ preferredTafsir: id });
    setExpandedLong(false);
    setCopiedTafsir(false);
  };

  const handleRetrySingle = () => {
    setFailedKeys((prev) => {
      const next = { ...prev };
      delete next[singleKey];
      return next;
    });
    setRetryNonce((n) => n + 1);
  };

  const handleRetryCompare = () => {
    setCompareFailedRef((prev) => {
      const next = { ...prev };
      delete next[ref];
      return next;
    });
    setRetryNonce((n) => n + 1);
  };

  const handleCopyAyah = async () => {
    const content = `﴿${ayah.textUthmani}﴾\n[${surahNameAr} — الآية ${toArabicDigits(
      ayah.ayahNumber
    )}]`;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedAyah(true);
      showToast("تم نسخ الآية الكريمة", "success");
      setTimeout(() => setCopiedAyah(false), 1800);
    } catch {
      showToast("تعذّر النسخ", "error");
    }
  };

  const handleCopyTafsir = async (titleAr: string, text: string) => {
    if (!text) return;
    const content = `﴿${ayah.textUthmani}﴾\n[${surahNameAr}: ${toArabicDigits(
      ayah.ayahNumber
    )}]\n\n${titleAr}:\n${text}\n— عبر بوابة القرآن (AlQuran Cloud API)`;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedTafsir(true);
      showToast(`تم نسخ ${titleAr}`, "success");
      setTimeout(() => setCopiedTafsir(false), 1800);
    } catch {
      showToast("تعذّر النسخ", "error");
    }
  };

  const handleBookmark = async () => {
    await toggleBookmark({
      surahNumber: ayah.surahNumber,
      surahNameAr,
      ayahNumber: ayah.ayahNumber,
      ayahText: ayah.textUthmani,
      note: note.trim() || undefined,
    });
  };

  const sheetBody = (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-line bg-gradient-to-l from-emerald-subtle/55 via-surface to-gold-subtle/40 px-5 py-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-strong">
            <BookOpenText className="h-3.5 w-3.5 text-emerald-brand" />
            {toArabicDigits(availableTafsirs.length)} تفاسير متاحة • AlQuran Cloud
          </span>
          <h3 className="text-base font-bold text-ink">
            {surahNameAr} • الآية {toArabicDigits(ayah.ayahNumber)}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق لوحة الآية"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary hover:border-line-gold hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 space-y-5">
        {/* Selected Ayah highlight box */}
        <div className="rounded-3xl border border-line-gold bg-surface-soft/75 p-4 sm:p-5">
          <p className="font-quran text-2xl leading-[2.25] text-ink text-right">
            {ayah.textUthmani}
          </p>
          <p className="mt-2 text-[11px] font-medium text-ink-muted">
            صفحة {toArabicDigits(ayah.page)} • الجزء {toArabicDigits(ayah.juz)}
          </p>
        </div>

        {/* 4 Quick Actions */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
          <button
            type="button"
            onClick={() => onPlayToggle(ayah)}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 text-xs font-bold transition-colors ${
              isPlaying
                ? "bg-gold text-[#14221d]"
                : "bg-emerald-brand text-white hover:bg-emerald-hover"
            }`}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            <span>{isPlaying ? "إيقاف" : "تشغيل الآية"}</span>
          </button>

          <button
            type="button"
            onClick={handleBookmark}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-semibold transition-colors ${
              bookmarked
                ? "border-gold bg-gold-subtle text-gold-strong"
                : "border-line bg-surface-soft text-ink hover:border-line-gold"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} />
            <span>{bookmarked ? "محفوظة" : "حفظ علامة"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyAyah}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-line bg-surface-soft px-3 text-xs font-semibold text-ink transition-colors hover:border-line-gold"
          >
            {copiedAyah ? (
              <Check className="h-4 w-4 text-emerald-brand" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>{copiedAyah ? "تم النسخ" : "نسخ الآية"}</span>
          </button>

          <ShareAyah
            text={ayah.textUthmani}
            ayahNumber={ayah.ayahNumber}
            surahNumber={ayah.surahNumber}
            surahNameAr={surahNameAr}
            juz={ayah.juz}
            page={ayah.page}
            explanation={singleText || null}
            explanationTitle={activeTafsirOption.nameAr}
            shareUrl={`/quran?surah=${ayah.surahNumber}&ayah=${ayah.ayahNumber}&mode=text`}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-line bg-surface-soft px-3 text-xs font-semibold text-ink transition-colors hover:border-line-gold"
          />
        </div>

        {/* Optional Bookmark Note */}
        {!bookmarked && (
          <div>
            <label
              htmlFor="ayah-bookmark-note"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              ملاحظة تدبرية اختيارية عند الحفظ:
            </label>
            <input
              id="ayah-bookmark-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: آية تبعث على الطمأنينة..."
              maxLength={200}
              className="h-11 w-full rounded-2xl border border-line bg-surface px-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
            />
          </div>
        )}

        {/* ALL Available Tafsirs Section (AlQuran Cloud API) */}
        <div className="space-y-3.5 border-t border-line pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-ink">التفسير</h4>
              <p className="text-[11px] text-ink-muted">
                اختر أي تفسير من الـ {toArabicDigits(availableTafsirs.length)} المتاحة أو قارن بينها
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-line bg-surface-soft p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setCompareAll(false)}
                className={`min-h-[34px] rounded-lg px-2.5 transition-colors ${
                  !compareAll
                    ? "bg-emerald-brand text-white shadow-2xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                تفسير واحد
              </button>
              <button
                type="button"
                onClick={() => setCompareAll(true)}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 transition-colors ${
                  compareAll
                    ? "bg-emerald-brand text-white shadow-2xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                <span>قارن الكل</span>
              </button>
            </div>
          </div>

          {!compareAll ? (
            <>
              {/* Selectable Grid of ALL 6+ AlQuran Cloud Tafsir Editions */}
              <div
                role="radiogroup"
                aria-label="اختر كتاب التفسير"
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2"
              >
                {availableTafsirs.map((t) => {
                  const active = activeTafsir === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleSelectEdition(t.id)}
                      className={`flex min-h-[54px] flex-col items-start justify-between rounded-2xl border px-3 py-2 text-right transition-all ${
                        active
                          ? "border-emerald-brand bg-emerald-brand text-white shadow-sm"
                          : "border-line bg-surface-soft/75 text-ink hover:border-line-gold hover:bg-gold-subtle/45"
                      }`}
                    >
                      <span className="text-xs font-bold leading-snug line-clamp-1">
                        {t.shortAr}
                      </span>
                      <span
                        className={`mt-0.5 text-[10px] font-medium ${
                          active ? "text-gold-light" : "text-ink-muted"
                        }`}
                      >
                        {t.styleAr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Tafsir Reading Card */}
              <div className="rounded-3xl border border-line-gold bg-surface-elevated p-4 sm:p-5 shadow-2xs space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                  <div className="min-w-0">
                    <h5 className="text-sm font-bold text-emerald-brand leading-snug">
                      {activeTafsirOption.nameAr}
                    </h5>
                    <p className="mt-0.5 text-[11px] font-medium text-gold-strong">
                      {activeTafsirOption.authorAr}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-muted leading-relaxed">
                      {activeTafsirOption.descAr}
                    </p>
                  </div>
                  {singleText && (
                    <button
                      type="button"
                      onClick={() => handleCopyTafsir(activeTafsirOption.nameAr, singleText)}
                      aria-label={`نسخ ${activeTafsirOption.nameAr}`}
                      title="نسخ التفسير"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary hover:border-line-gold hover:text-emerald-brand"
                    >
                      {copiedTafsir ? (
                        <Check className="h-4 w-4 text-emerald-brand" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {singleLoading && !localSingleFallback ? (
                  <div className="space-y-2.5 py-2" role="status" aria-label="جارٍ تحميل التفسير">
                    <div className="skeleton-shimmer h-4 w-full rounded-md" />
                    <div className="skeleton-shimmer h-4 w-11/12 rounded-md" />
                    <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
                    <div className="skeleton-shimmer h-4 w-3/4 rounded-md" />
                    <p className="pt-1 text-[11px] font-medium text-ink-muted">
                      جارٍ جلب {activeTafsirOption.nameAr} من AlQuran Cloud...
                    </p>
                  </div>
                ) : singleText ? (
                  <>
                    <div className="text-sm leading-[2.05] text-ink whitespace-pre-line">
                      {displaySingleText}
                    </div>
                    {isLongSingle && (
                      <button
                        type="button"
                        onClick={() => setExpandedLong((v) => !v)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line-gold bg-gold-subtle/70 px-4 text-xs font-bold text-gold-strong hover:bg-gold-subtle"
                      >
                        {expandedLong ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" />
                            <span>اختصار النص</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" />
                            <span>
                              قراءة التفسير كاملاً ({toArabicDigits(singleText.length)} حرف)
                            </span>
                          </>
                        )}
                      </button>
                    )}
                  </>
                ) : (
                  <div className="py-4 text-center space-y-2.5">
                    <p className="text-xs font-medium text-ink-muted">
                      تعذّر جلب {activeTafsirOption.nameAr} لهذه الآية حالياً.
                    </p>
                    <button
                      type="button"
                      onClick={handleRetrySingle}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-emerald-subtle px-4 text-xs font-bold text-emerald-brand hover:bg-emerald-brand hover:text-white transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>إعادة المحاولة</span>
                    </button>
                  </div>
                )}

                <p className="border-t border-line pt-2 text-[10px] font-medium text-ink-muted">
                  المعرّف: <span dir="ltr">{activeTafsirOption.id}</span> • المصدر: AlQuran Cloud API
                </p>
              </div>
            </>
          ) : (
            /* Compare ALL Available Tafsirs View */
            <div className="space-y-3">
              {compareLoading ? (
                <div className="space-y-3" role="status" aria-label="جارٍ تحميل جميع التفاسير">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-line bg-surface-soft/60 p-4 space-y-2.5"
                    >
                      <div className="skeleton-shimmer h-4 w-36 rounded-full" />
                      <div className="skeleton-shimmer h-3.5 w-full rounded-md" />
                      <div className="skeleton-shimmer h-3.5 w-5/6 rounded-md" />
                    </div>
                  ))}
                  <p className="text-center text-[11px] font-medium text-ink-muted">
                    جارٍ جلب الـ {toArabicDigits(availableTafsirs.length)} تفاسير للمقارنة من AlQuran Cloud...
                  </p>
                </div>
              ) : compareFailedRef[ref] ? (
                <div className="rounded-2xl border border-line bg-surface-soft p-6 text-center space-y-2.5">
                  <p className="text-xs text-ink-muted">
                    تعذّر تحميل مقارنة التفاسير الآن؛ تحقق من الاتصال.
                  </p>
                  <button
                    type="button"
                    onClick={handleRetryCompare}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-brand px-4 text-xs font-bold text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>إعادة المحاولة</span>
                  </button>
                </div>
              ) : (
                availableTafsirs.map((t) => {
                  const text = ayahTafsirCache[`${ref}:${t.id}`] || getLocalSeedFallback(t.id) || "";
                  const isExp = Boolean(expandedCompareIds[t.id]);
                  const tooLong = text.length > 520;
                  const snippet = tooLong && !isExp ? `${text.slice(0, 520).trim()}...` : text;
                  const isPreferred = activeTafsir === t.id;

                  return (
                    <div
                      key={t.id}
                      className={`rounded-2xl border p-4 space-y-2 transition-colors ${
                        isPreferred
                          ? "border-emerald-brand bg-emerald-subtle/35"
                          : "border-line bg-surface-elevated"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h5 className="text-xs font-bold text-emerald-brand">{t.nameAr}</h5>
                            <span className="rounded-full bg-gold-subtle px-2 py-0.5 text-[10px] font-semibold text-gold-strong">
                              {t.styleAr}
                            </span>
                          </div>
                          <p className="text-[10px] text-ink-muted mt-0.5">{t.authorAr}</p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {!isPreferred && (
                            <button
                              type="button"
                              onClick={() => handleSelectEdition(t.id)}
                              className="rounded-full border border-line bg-surface px-2.5 py-1 text-[10px] font-bold text-ink-secondary hover:border-emerald-brand hover:text-emerald-brand"
                            >
                              اعتمده
                            </button>
                          )}
                          {text && (
                            <button
                              type="button"
                              onClick={() => handleCopyTafsir(t.nameAr, text)}
                              aria-label={`نسخ ${t.nameAr}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-ink-muted hover:text-ink"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {text ? (
                        <>
                          <p className="text-xs sm:text-sm leading-[1.95] text-ink-secondary whitespace-pre-line">
                            {snippet}
                          </p>
                          {tooLong && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCompareIds((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-brand hover:underline"
                            >
                              {isExp ? "اختصار" : `عرض المزيد (${toArabicDigits(text.length)} حرف)`}
                            </button>
                          )}
                        </>
                      ) : (
                        <p className="text-xs text-ink-muted">غير متوفر لهذه الآية.</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile / Tablet Bottom Sheet (< lg) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`تفسير ${surahNameAr} الآية ${ayah.ayahNumber}`}
        className="fixed inset-0 z-[55] flex items-end justify-center bg-black/40 backdrop-blur-xs lg:hidden"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="animate-fade-up pb-safe flex h-[88dvh] min-h-0 w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] border-t border-line-gold bg-surface shadow-2xl">
          <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-line-strong" />
          {sheetBody}
        </div>
      </div>

      {/* Desktop Left Side Panel (>= lg) */}
      <aside
        role="dialog"
        aria-label={`تفسير ${surahNameAr} الآية ${ayah.ayahNumber}`}
        className="hidden lg:flex fixed top-[72px] bottom-0 left-0 z-40 w-[440px] flex-col border-r border-line-gold bg-surface shadow-2xl"
      >
        {sheetBody}
      </aside>
    </>
  );
}
