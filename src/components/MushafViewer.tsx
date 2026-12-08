"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, BookOpen } from "lucide-react";
import { AyahRosette } from "@/components/Ornaments";
import { MushafPageSkeleton } from "@/components/Skeletons";
import { stripLeadingBasmalah, toArabicDigits, toWesternDigits } from "@/lib/arabic";
import type { AyahRow } from "@/db/schema";

interface PageAyah extends AyahRow {
  surahNameAr: string;
}

interface MushafViewerProps {
  pageNumber: number;
  fontScale: number;
  selectedAyahKey: string | null;
  playingAyahKey: string | null;
  onChangePage: (page: number) => void;
  onSelectAyah: (ayah: PageAyah) => void;
}

export function MushafViewer({
  pageNumber,
  fontScale,
  selectedAyahKey,
  playingAyahKey,
  onChangePage,
  onSelectAyah,
}: MushafViewerProps) {
  const [loadedPage, setLoadedPage] = useState<number | null>(null);
  const [juz, setJuz] = useState(1);
  const [ayahs, setAyahs] = useState<PageAyah[]>([]);
  const [jumpInput, setJumpInput] = useState(String(pageNumber));
  const [prevPageProp, setPrevPageProp] = useState(pageNumber);
  const [renderError, setRenderError] = useState(false);

  if (pageNumber !== prevPageProp) {
    setPrevPageProp(pageNumber);
    setJumpInput(String(pageNumber));
    setRenderError(false);
  }

  const loading = loadedPage !== pageNumber && !renderError;

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/quran/pages/${pageNumber}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("failed");
        return res.json();
      })
      .then((data) => {
        setAyahs(data.ayahs ?? []);
        setJuz(data.juz ?? Math.ceil(pageNumber / 20));
        setRenderError(false);
        setLoadedPage(pageNumber);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setRenderError(true);
        setLoadedPage(pageNumber);
      });

    return () => controller.abort();
  }, [pageNumber]);

  // Keyboard page navigation (RTL: ArrowLeft = next page, ArrowRight = previous page)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft" && pageNumber < 604) onChangePage(pageNumber + 1);
      if (e.key === "ArrowRight" && pageNumber > 1) onChangePage(pageNumber - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pageNumber, onChangePage]);

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(toWesternDigits(jumpInput));
    if (Number.isInteger(num) && num >= 1 && num <= 604) {
      onChangePage(num);
    }
  };

  if (loading) {
    return <MushafPageSkeleton />;
  }

  // Group ayahs by surah transitions on this page
  const surahNamesOnPage = Array.from(new Set(ayahs.map((a) => a.surahNameAr)));
  const scaledSize = `${Math.round(25 * (fontScale / 100))}px`;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Top Page Info & Fast Local Source Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-brand">
          <Sparkles className="h-3.5 w-3.5 text-gold-strong" />
          مصحف المدينة التفاعلي • AlQuran Cloud API
        </span>

        <form onSubmit={handleJump} className="flex items-center gap-1.5">
          <label htmlFor="mushaf-page-jump" className="text-ink-muted">
            صفحة:
          </label>
          <input
            id="mushaf-page-jump"
            type="text"
            inputMode="numeric"
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            className="h-9 w-16 rounded-xl border border-line bg-surface-soft px-2 text-center text-xs font-bold tabular-nums text-ink focus:border-gold focus:outline-none"
          />
          <span className="text-ink-muted">/ {toArabicDigits(604)}</span>
          <button
            type="submit"
            className="inline-flex h-9 items-center rounded-xl bg-emerald-subtle px-2.5 text-xs font-semibold text-emerald-brand hover:bg-emerald-brand hover:text-[#faf7f0] transition-colors"
          >
            انتقال
          </button>
        </form>
      </div>

      {/* Illuminated Madinah Mushaf Frame */}
      <div
        className="relative overflow-hidden rounded-[2rem] border-2 border-[var(--mushaf-gold)] bg-[var(--mushaf-paper)] p-3 sm:p-5 shadow-xl"
        aria-label={`صفحة المصحف رقم ${pageNumber}`}
      >
        {/* Outer double geometric frame */}
        <div className="relative rounded-[1.5rem] border border-[var(--mushaf-frame)]/35 p-4 sm:p-8 lg:p-10">
          {/* Decorative corner rosettes */}
          <span className="pointer-events-none absolute top-2 right-2 h-4 w-4 rounded-tr-lg border-t-2 border-r-2 border-gold" />
          <span className="pointer-events-none absolute top-2 left-2 h-4 w-4 rounded-tl-lg border-t-2 border-l-2 border-gold" />
          <span className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 rounded-br-lg border-b-2 border-r-2 border-gold" />
          <span className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 rounded-bl-lg border-b-2 border-l-2 border-gold" />

          {/* Running Mushaf Header */}
          <div className="mb-5 flex items-center justify-between border-b border-line-gold pb-2.5 text-xs sm:text-sm font-semibold text-ink-secondary">
            <span>الجزء {toArabicDigits(juz)}</span>
            <span className="text-emerald-brand">
              {surahNamesOnPage.length > 0 ? surahNamesOnPage.join(" • ") : `صفحة ${toArabicDigits(pageNumber)}`}
            </span>
          </div>

          {renderError || ayahs.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <BookOpen className="mx-auto h-10 w-10 text-gold" />
              <p className="text-sm font-semibold text-ink">
                هذه الصفحة غير مخزنة محلياً بعد ويتطلب جلبها اتصالاً بالإنترنت.
              </p>
              <p className="text-xs text-ink-muted">
                الصفحات المتوفرة مباشرة: ١ (الفاتحة)، ٢ (البقرة)، ٤٢ (آية الكرسي)، ٥٩٦ (الضحى والشرح)، ٦٠١–٦٠٤ (المعوذات).
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {[1, 2, 42, 596, 604].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onChangePage(p)}
                    className="inline-flex h-10 items-center rounded-full border border-line-gold bg-surface px-4 text-xs font-semibold text-emerald-brand hover:bg-emerald-subtle"
                  >
                    صفحة {toArabicDigits(p)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Render continuous classic Mushaf lines grouped when a new surah begins */}
              <div
                className="font-quran text-justify text-ink leading-[2.45]"
                style={{ fontSize: scaledSize, textAlignLast: pageNumber === 1 || pageNumber === 2 ? "center" : "center" }}
              >
                {ayahs.map((ayah, idx) => {
                  const isStartOfSurah = ayah.ayahNumber === 1;
                  const showBasmalah = isStartOfSurah && ayah.surahNumber !== 1 && ayah.surahNumber !== 9;
                  const key = `${ayah.surahNumber}:${ayah.ayahNumber}`;
                  const isSelected = selectedAyahKey === key;
                  const isPlaying = playingAyahKey === key;
                  const text = stripLeadingBasmalah(
                    ayah.textUthmani,
                    ayah.surahNumber,
                    ayah.ayahNumber
                  );

                  return (
                    <React.Fragment key={key}>
                      {isStartOfSurah && (
                        <div
                          className={`${
                            idx > 0 ? "mt-7" : ""
                          } mb-4 overflow-hidden rounded-2xl border border-line-gold bg-gradient-to-l from-[#0f4c3a]/12 via-[#c6a15b]/16 to-[#0f4c3a]/12 px-4 py-2.5 text-center`}
                        >
                          <span className="font-quran text-2xl sm:text-3xl text-emerald-brand dark:text-gold">
                            {ayah.surahNameAr}
                          </span>
                        </div>
                      )}
                      {showBasmalah && (
                        <div className="mb-3 text-center font-quran text-xl sm:text-2xl text-ink-secondary">
                          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                        </div>
                      )}
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={() => onSelectAyah(ayah)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onSelectAyah(ayah);
                          }
                        }}
                        className={`inline cursor-pointer rounded-xl px-1 py-0.5 transition-colors ${
                          isPlaying
                            ? "bg-emerald-brand/20 text-ink ring-1 ring-emerald-brand/40"
                            : isSelected
                            ? "bg-gold/25 text-ink"
                            : "hover:bg-gold/15"
                        }`}
                      >
                        {text}
                        <AyahRosette
                          number={ayah.ayahNumber}
                          active={isPlaying || isSelected}
                          size="sm"
                        />
                      </span>{" "}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}

          {/* Running Mushaf Page Number Footer */}
          <div className="mt-7 flex items-center justify-center border-t border-line-gold pt-3">
            <span className="inline-flex h-8 min-w-[44px] items-center justify-center rounded-full border border-line-gold bg-gold-subtle px-3 text-xs font-bold tabular-nums text-ink">
              {toArabicDigits(pageNumber)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Prev / Next Page Bar (RTL accurate: Right = Prev, Left = Next) */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={pageNumber <= 1}
          onClick={() => onChangePage(pageNumber - 1)}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-line-gold hover:bg-emerald-subtle disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
          <span>الصفحة السابقة</span>
        </button>

        <span className="text-xs font-medium text-ink-muted hidden sm:inline">
          اضغط على أي آية للتفسير أو التشغيل
        </span>

        <button
          type="button"
          disabled={pageNumber >= 604}
          onClick={() => onChangePage(pageNumber + 1)}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-line-gold hover:bg-emerald-subtle disabled:opacity-40"
        >
          <span>الصفحة التالية</span>
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
