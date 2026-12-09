"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  BookOpen,
  FileText,
  Layers,
  ListOrdered,
  Play,
  Pause,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  Volume2,
  BookOpenText,
} from "lucide-react";
import type { AyahRow, ReciterRow, SurahRow } from "@/db/schema";
import { JUZ_INDEX } from "@/db/data/surahs-meta";
import { cleanReciterName, normalizeArabic, toArabicDigits, toWesternDigits } from "@/lib/arabic";
import {
  buildQuranCdnAyahUrl,
  normalizeTafsirId,
  QURAN_COM_RECITATIONS,
  TAFSIRS,
  type TafsirOption,
} from "@/lib/external-apis";
import { useUser } from "@/context/UserContext";
import { useAudio, type AudioTrack } from "@/context/AudioContext";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SurahCartouche } from "@/components/Ornaments";
import { AyahCard } from "@/components/AyahCard";
import { AyahSheet } from "@/components/AyahSheet";
import { MushafViewer } from "@/components/MushafViewer";
import { AyahListSkeleton } from "@/components/Skeletons";

interface QuranWorkspaceProps {
  surahs: SurahRow[];
  reciters: ReciterRow[];
  initialTafsirs?: TafsirOption[];
  initialSurah: SurahRow;
  initialAyahs: AyahRow[];
  initialMode?: "text" | "mushaf";
  initialPage?: number;
  initialAyahHighlight?: number;
}

type IndexTab = "surahs" | "juz" | "pages";
type ViewMode = "text" | "mushaf";

export function QuranWorkspace({
  surahs,
  reciters,
  initialTafsirs,
  initialSurah,
  initialAyahs,
  initialMode = "text",
  initialPage,
  initialAyahHighlight,
}: QuranWorkspaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { preferences, updatePreferences, saveProgress, isBookmarked } = useUser();
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = useAudio();

  const [indexTab, setIndexTab] = useState<IndexTab>("surahs");
  const [indexQuery, setIndexQuery] = useState("");
  const [ayahSearchMatches, setAyahSearchMatches] = useState<
    Array<{ surahNumber: number; surahNameAr: string; ayahNumber: number; textUthmani: string }>
  >([]);

  const [viewMode, setViewMode] = useState<ViewMode>(initialMode);
  const [activeSurah, setActiveSurah] = useState<SurahRow>(initialSurah);
  const [ayahs, setAyahs] = useState<AyahRow[]>(initialAyahs);
  const [isPartial, setIsPartial] = useState(initialAyahs.length < initialSurah.ayahCount);
  const [loadingSurah, setLoadingSurah] = useState(false);

  const [activePage, setActivePage] = useState<number>(initialPage ?? initialSurah.pageStart);
  const [selectedAyah, setSelectedAyah] = useState<{ ayah: AyahRow; surahNameAr: string } | null>(
    null
  );
  const [mobileIndexOpen, setMobileIndexOpen] = useState(false);
  const [toolbarExpanded, setToolbarExpanded] = useState(false);

  const availableTafsirs = useMemo(
    () => (initialTafsirs && initialTafsirs.length > 0 ? initialTafsirs : TAFSIRS),
    [initialTafsirs]
  );
  const activeTafsirId = normalizeTafsirId(preferences.preferredTafsir, availableTafsirs);
  const activeTafsirOption = useMemo(
    () => availableTafsirs.find((t) => t.id === activeTafsirId) ?? availableTafsirs[0],
    [availableTafsirs, activeTafsirId]
  );
  const showInlineTafsir = Boolean(preferences.showInlineTafsir);

  // Cache for full-surah inline tafsir: key `${surahNumber}:${editionId}` -> { "1": "...", ... }
  const [inlineTafsirCache, setInlineTafsirCache] = useState<
    Record<string, Record<string, string>>
  >({});
  const [inlineTafsirFailed, setInlineTafsirFailed] = useState<Record<string, boolean>>({});

  // Lazily fetch the selected surah tafsir when inline tafsir mode is turned ON
  useEffect(() => {
    if (!showInlineTafsir || viewMode !== "text") return;
    // ar.muyassar is already present on hydrated ayah rows when non-empty
    if (
      activeTafsirId === "ar.muyassar" &&
      ayahs.length > 0 &&
      ayahs.every((a) => Boolean(a.tafsirMuyassar))
    ) {
      return;
    }
    const cacheKey = `${activeSurah.number}:${activeTafsirId}`;
    if (inlineTafsirCache[cacheKey] || inlineTafsirFailed[cacheKey]) return;

    const controller = new AbortController();
    fetch(
      `/api/quran/surahs/${activeSurah.number}/tafsir?edition=${encodeURIComponent(activeTafsirId)}`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (controller.signal.aborted) return;
        if (data?.tafsir && typeof data.tafsir === "object") {
          setInlineTafsirCache((prev) => ({
            ...prev,
            [cacheKey]: data.tafsir,
          }));
        } else {
          setInlineTafsirFailed((prev) => ({ ...prev, [cacheKey]: true }));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setInlineTafsirFailed((prev) => ({ ...prev, [cacheKey]: true }));
        }
      });

    return () => controller.abort();
  }, [showInlineTafsir, viewMode, activeSurah.number, activeTafsirId, ayahs, inlineTafsirCache, inlineTafsirFailed]);

  // Sync preferred reciter from query param if supplied (e.g. from /sheikhs page)
  useEffect(() => {
    const recParam = searchParams.get("reciter");
    if (
      recParam &&
      (QURAN_COM_RECITATIONS.some((r) => r.slug === recParam) ||
        reciters.some((r) => r.id === recParam))
    ) {
      updatePreferences({ preferredReciterId: recParam });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentReciter = useMemo(
    () =>
      reciters.find((r) => r.id === preferences.preferredReciterId) ??
      reciters[0],
    [reciters, preferences.preferredReciterId]
  );

  const handleIndexQueryChange = (val: string) => {
    setIndexQuery(val);
    const norm = normalizeArabic(val.trim());
    if (norm.length < 3 || !Number.isNaN(Number(toWesternDigits(val.trim())))) {
      setAyahSearchMatches([]);
    }
  };

  // Instant ayah search inside the index box
  useEffect(() => {
    const q = indexQuery.trim();
    const norm = normalizeArabic(q);
    if (norm.length < 3 || !Number.isNaN(Number(toWesternDigits(q)))) {
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/quran/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setAyahSearchMatches((data.ayahs ?? []).slice(0, 6));
        }
      } catch {}
    }, 260);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [indexQuery]);

  const filteredSurahs = useMemo(() => {
    const q = indexQuery.trim();
    if (!q) return surahs;
    const norm = normalizeArabic(q);
    const num = Number(toWesternDigits(q));
    return surahs.filter((s) => {
      if (!Number.isNaN(num) && num >= 1 && num <= 114 && s.number === num) return true;
      return (
        normalizeArabic(s.nameSimple).includes(norm) ||
        normalizeArabic(s.nameAr).includes(norm) ||
        s.nameEn.toLowerCase().includes(q.toLowerCase())
      );
    });
  }, [surahs, indexQuery]);

  const loadSurah = useCallback(
    async (surahNum: number, targetAyah?: number, switchToText = true) => {
      const meta = surahs.find((s) => s.number === surahNum);
      if (!meta) return;

      setMobileIndexOpen(false);
      if (switchToText) setViewMode("text");
      setActiveSurah(meta);
      setActivePage(meta.pageStart);
      setSelectedAyah(null);

      const url = targetAyah
        ? `/quran?surah=${surahNum}&ayah=${targetAyah}&mode=${switchToText ? "text" : viewMode}`
        : `/quran?surah=${surahNum}&mode=${switchToText ? "text" : viewMode}`;
      router.replace(url, { scroll: false });

      setLoadingSurah(true);
      try {
        const res = await fetch(`/api/quran/surahs/${surahNum}`);
        if (res.ok) {
          const data = await res.json();
          setAyahs(data.ayahs ?? []);
          setIsPartial(Boolean(data.isPartial));
          const focusAyah = targetAyah ?? 1;
          const ayahObj = (data.ayahs ?? []).find((a: AyahRow) => a.ayahNumber === focusAyah);
          saveProgress({
            surahNumber: meta.number,
            surahNameAr: meta.nameAr,
            ayahNumber: focusAyah,
            pageNumber: ayahObj?.page ?? meta.pageStart,
            viewMode: switchToText ? "text" : viewMode,
            surahAyahCount: meta.ayahCount,
          });

          if (targetAyah) {
            setTimeout(() => {
              document
                .getElementById(`ayah-${targetAyah}`)
                ?.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 120);
          } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }
      } finally {
        setLoadingSurah(false);
      }
    },
    [surahs, router, saveProgress, viewMode]
  );

  // Sync URL query transitions (e.g. clicking a header search result while already on /quran)
  useEffect(() => {
    const qSurah = Number(searchParams.get("surah"));
    const qAyah = Number(searchParams.get("ayah"));
    const qMode = searchParams.get("mode");
    const qPage = Number(searchParams.get("page"));

    const id = setTimeout(() => {
      if (qMode === "mushaf") {
        const requestedSurah = surahs.find((surah) => surah.number === qSurah);
        if (requestedSurah) setActiveSurah(requestedSurah);
        if (viewMode !== "mushaf") setViewMode("mushaf");
        if (qPage >= 1 && qPage <= 604) setActivePage(qPage);
        return;
      }

      if (qMode === "text" && viewMode !== "text") setViewMode("text");

      if (qSurah >= 1 && qSurah <= 114 && qSurah !== activeSurah.number) {
        loadSurah(qSurah, qAyah > 0 ? qAyah : undefined, qMode !== "mushaf");
      } else if (qAyah > 0 && (qMode === "text" || viewMode === "text")) {
        document
          .getElementById(`ayah-${qAyah}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Initial scroll highlight + auto-save reading progress
  useEffect(() => {
    saveProgress({
      surahNumber: initialSurah.number,
      surahNameAr: initialSurah.nameAr,
      ayahNumber: initialAyahHighlight || 1,
      pageNumber: initialPage ?? initialSurah.pageStart,
      viewMode: initialMode,
      surahAyahCount: initialSurah.ayahCount,
    });
    if (initialAyahHighlight) {
      setTimeout(() => {
        document
          .getElementById(`ayah-${initialAyahHighlight}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 180);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll to currently playing ayah when audio advances
  useEffect(() => {
    if (
      isPlaying &&
      viewMode === "text" &&
      currentTrack?.surahNumber === activeSurah.number &&
      currentTrack.ayahNumber
    ) {
      document
        .getElementById(`ayah-${currentTrack.ayahNumber}`)
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      saveProgress({
        surahNumber: activeSurah.number,
        surahNameAr: activeSurah.nameAr,
        ayahNumber: currentTrack.ayahNumber,
        pageNumber: activePage,
        viewMode: "text",
        surahAyahCount: activeSurah.ayahCount,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.id, isPlaying]);

  const activeQcRecitation = useMemo(
    () =>
      QURAN_COM_RECITATIONS.find((q) => q.slug === preferences.preferredReciterId) ??
      QURAN_COM_RECITATIONS[0],
    [preferences.preferredReciterId]
  );

  const buildAyahQueue = useCallback(
    (list: AyahRow[], surahNameAr: string): AudioTrack[] => {
      const qc = activeQcRecitation;
      const edition = currentReciter?.audioEdition || "ar.alafasy";
      const recName = cleanReciterName(qc?.nameAr || currentReciter?.nameAr || "الشيخ مشاري راشد العفاسي");
      return list.map((a) => ({
        id: `ayah-qcdn-${qc.id}-${a.surahNumber}-${a.ayahNumber}`,
        titleAr: `${surahNameAr} — الآية ${toArabicDigits(a.ayahNumber)}`,
        subtitleAr: `${qc.styleAr} • Audio Quran CDN`,
        reciterId: qc.slug,
        reciterNameAr: recName,
        reciterAvatar: undefined,
        surahNumber: a.surahNumber,
        ayahNumber: a.ayahNumber,
        globalAyahNumber: a.globalNumber,
        audioUrl: buildQuranCdnAyahUrl(qc.id, a.surahNumber, a.ayahNumber),
        fallbackUrl: `https://cdn.islamic.network/quran/audio/128/${edition}/${a.globalNumber}.mp3`,
      }));
    },
    [activeQcRecitation, currentReciter]
  );

  const handlePlayAyah = useCallback(
    (ayah: AyahRow, customSurahName?: string) => {
      const sName = customSurahName ?? activeSurah.nameAr;
      if (ayah.surahNumber === activeSurah.number && ayahs.length > 0) {
        const q = buildAyahQueue(ayahs, sName);
        const startIdx = Math.max(0, ayahs.findIndex((x) => x.ayahNumber === ayah.ayahNumber));
        playTrack(q[startIdx], q, startIdx);
      } else {
        const q = buildAyahQueue([ayah], sName);
        playTrack(q[0], q, 0);
      }
      saveProgress({
        surahNumber: ayah.surahNumber,
        surahNameAr: sName,
        ayahNumber: ayah.ayahNumber,
        pageNumber: ayah.page,
        viewMode,
        surahAyahCount: activeSurah.ayahCount,
      });
    },
    [activeSurah, ayahs, buildAyahQueue, playTrack, saveProgress, viewMode]
  );

  const isCurrentSurahPlaying =
    isPlaying && currentTrack?.surahNumber === activeSurah.number;

  const handlePlayWholeSurah = () => {
    if (isCurrentSurahPlaying) {
      togglePlayPause();
      return;
    }
    if (ayahs.length > 0) {
      handlePlayAyah(ayahs[0]);
    } else if (currentReciter) {
      const padded = String(activeSurah.number).padStart(3, "0");
      const base = currentReciter.surahServerUrl.endsWith("/")
        ? currentReciter.surahServerUrl
        : `${currentReciter.surahServerUrl}/`;
      playTrack({
        id: `surah-${currentReciter.id}-${activeSurah.number}`,
        titleAr: activeSurah.nameAr,
        subtitleAr: currentReciter.riwayahAr,
        reciterId: currentReciter.id,
        reciterNameAr: cleanReciterName(currentReciter.nameAr),
        reciterAvatar: undefined,
        surahNumber: activeSurah.number,
        audioUrl: `${base}${padded}.mp3`,
      });
    }
  };

  const handleChangeMode = (nextMode: ViewMode) => {
    setViewMode(nextMode);
    if (nextMode === "mushaf") {
      const p = activePage || activeSurah.pageStart;
      setActivePage(p);
      router.replace(`/quran?surah=${activeSurah.number}&page=${p}&mode=mushaf`, { scroll: false });
      saveProgress({
        surahNumber: activeSurah.number,
        surahNameAr: activeSurah.nameAr,
        ayahNumber: 1,
        pageNumber: p,
        viewMode: "mushaf",
        surahAyahCount: activeSurah.ayahCount,
      });
    } else {
      router.replace(`/quran?surah=${activeSurah.number}&mode=text`, { scroll: false });
    }
  };

  const handlePageChange = (pageNum: number) => {
    const safe = Math.max(1, Math.min(604, pageNum));
    setActivePage(safe);
    setViewMode("mushaf");
    setMobileIndexOpen(false);
    const matchingSurah =
      [...surahs].reverse().find((s) => s.pageStart <= safe) ?? activeSurah;
    setActiveSurah(matchingSurah);
    router.replace(`/quran?surah=${matchingSurah.number}&page=${safe}&mode=mushaf`, {
      scroll: false,
    });
    saveProgress({
      surahNumber: matchingSurah.number,
      surahNameAr: matchingSurah.nameAr,
      ayahNumber: 1,
      pageNumber: safe,
      viewMode: "mushaf",
      surahAyahCount: matchingSurah.ayahCount,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectAyah = (ayah: AyahRow, sName?: string) => {
    const name = sName ?? activeSurah.nameAr;
    setSelectedAyah({ ayah, surahNameAr: name });
    saveProgress({
      surahNumber: ayah.surahNumber,
      surahNameAr: name,
      ayahNumber: ayah.ayahNumber,
      pageNumber: ayah.page,
      viewMode,
      surahAyahCount: activeSurah.ayahCount,
    });
  };

  const adjustFont = (delta: number) => {
    const next = Math.max(75, Math.min(160, preferences.fontScale + delta));
    updatePreferences({ fontScale: next });
  };

  const indexSidebarContent = (
    <div className="flex h-full flex-col">
      {/* Search box */}
      <div className="p-3 border-b border-line space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={indexQuery}
            onChange={(e) => handleIndexQueryChange(e.target.value)}
            placeholder="اسم السورة، رقمها، أو نص آية..."
            aria-label="بحث في فهرس القرآن والآيات"
            className="h-11 w-full rounded-2xl border border-line bg-surface-soft pr-10 pl-3 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:bg-surface focus:outline-none"
          />
        </div>

        {/* 3 Index Tabs: سور / أجزاء / صفحات */}
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-soft p-1">
          {[
            { key: "surahs" as const, label: "سور", icon: ListOrdered },
            { key: "juz" as const, label: "أجزاء", icon: Layers },
            { key: "pages" as const, label: "صفحات", icon: FileText },
          ].map((t) => {
            const active = indexTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setIndexTab(t.key)}
                className={`min-h-[36px] rounded-xl text-xs font-semibold transition-colors ${
                  active
                    ? "bg-surface text-emerald-brand shadow-xs"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Matching Ayahs snippet if typing a phrase */}
      {ayahSearchMatches.length > 0 && (
        <div className="border-b border-line bg-gold-subtle/40 p-2.5 space-y-1.5 max-h-48 overflow-y-auto">
          <p className="px-1 text-[11px] font-bold text-gold-strong">آيات مطابقة:</p>
          {ayahSearchMatches.map((m) => (
            <button
              key={`${m.surahNumber}-${m.ayahNumber}`}
              type="button"
              onClick={() => loadSurah(m.surahNumber, m.ayahNumber, true)}
              className="block w-full rounded-xl bg-surface p-2 text-right text-xs hover:bg-emerald-subtle transition-colors"
            >
              <p className="font-quran text-base line-clamp-1 text-ink">{m.textUthmani}</p>
              <span className="text-[10px] font-semibold text-emerald-brand">
                {m.surahNameAr} — آية {toArabicDigits(m.ayahNumber)}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* List Content */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        {indexTab === "surahs" &&
          filteredSurahs.map((s) => {
            const active = activeSurah.number === s.number && viewMode === "text";
            return (
              <button
                key={s.number}
                type="button"
                onClick={() => loadSurah(s.number, undefined, true)}
                className={`flex min-h-[52px] w-full items-center justify-between rounded-2xl px-3 py-2 text-right transition-colors ${
                  active
                    ? "bg-emerald-brand text-[#faf7f0] shadow-xs"
                    : "hover:bg-surface-soft text-ink"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold tabular-nums ${
                      active
                        ? "bg-white/15 text-[#f0ddb4]"
                        : "bg-emerald-subtle text-emerald-brand"
                    }`}
                  >
                    {toArabicDigits(s.number)}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">{s.nameSimple}</div>
                    <div
                      className={`text-[11px] ${
                        active ? "text-[#e5ece8]" : "text-ink-muted"
                      }`}
                    >
                      {s.revelationType === "meccan" ? "مكية" : "مدنية"} •{" "}
                      {toArabicDigits(s.ayahCount)} آية
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-medium tabular-nums shrink-0 ${
                    active ? "text-[#f0ddb4]" : "text-ink-muted"
                  }`}
                >
                  ص {toArabicDigits(s.pageStart)}
                </span>
              </button>
            );
          })}

        {indexTab === "juz" &&
          JUZ_INDEX.map((j) => (
            <button
              key={j.number}
              type="button"
              onClick={() =>
                viewMode === "mushaf"
                  ? handlePageChange(j.pageStart)
                  : loadSurah(j.startSurah, j.startAyah, true)
              }
              className="flex min-h-[54px] w-full items-center justify-between rounded-2xl border border-transparent px-3 py-2 text-right transition-colors hover:border-line hover:bg-surface-soft"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold-subtle text-xs font-bold tabular-nums text-gold-strong">
                  {toArabicDigits(j.number)}
                </span>
                <div>
                  <div className="text-sm font-bold text-ink">
                    الجزء {toArabicDigits(j.number)} — {j.nameAr}
                  </div>
                  <div className="text-[11px] text-ink-muted">
                    يبدأ من {j.startSurahName} ({toArabicDigits(j.startAyah)})
                  </div>
                </div>
              </div>
              <span className="text-[11px] tabular-nums text-ink-muted">
                ص {toArabicDigits(j.pageStart)}
              </span>
            </button>
          ))}

        {indexTab === "pages" && (
          <div className="space-y-3 p-1">
            <p className="text-xs text-ink-muted">اختر صفحة المصحف (١ – ٦٠٤):</p>
            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: 604 }, (_, i) => i + 1)
                .filter((p) => {
                  const qNum = toWesternDigits(indexQuery.trim());
                  if (!qNum) return true;
                  return String(p).includes(qNum);
                })
                .slice(0, 120)
                .map((p) => {
                  const active = viewMode === "mushaf" && activePage === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      className={`h-10 rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                        active
                          ? "bg-emerald-brand text-[#faf7f0]"
                          : "border border-line bg-surface-soft text-ink hover:border-line-gold hover:bg-emerald-subtle"
                      }`}
                    >
                      {toArabicDigits(p)}
                    </button>
                  );
                })}
            </div>
            {!indexQuery.trim() && (
              <div className="rounded-2xl bg-surface-soft p-2.5 text-center text-[11px] text-ink-muted space-y-2">
                <p>اكتب رقم الصفحة في مربع البحث أعلاه للوصول لأي صفحة حتى ٦٠٤</p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {[200, 293, 440, 531, 562, 582, 596, 604].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      className="rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-emerald-brand hover:border-line-gold"
                    >
                      ص {toArabicDigits(p)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const selectedKey = selectedAyah
    ? `${selectedAyah.ayah.surahNumber}:${selectedAyah.ayah.ayahNumber}`
    : null;
  const playingKey =
    isPlaying && currentTrack?.ayahNumber
      ? `${currentTrack.surahNumber}:${currentTrack.ayahNumber}`
      : null;

  const inlineCacheKey = `${activeSurah.number}:${activeTafsirId}`;
  const activeSurahTafsirMap = inlineTafsirCache[inlineCacheKey];
  const needsRemoteInline = !(
    activeTafsirId === "ar.muyassar" &&
    ayahs.length > 0 &&
    ayahs.every((a) => Boolean(a.tafsirMuyassar))
  );
  const inlineLoading =
    showInlineTafsir &&
    needsRemoteInline &&
    !activeSurahTafsirMap &&
    !inlineTafsirFailed[inlineCacheKey];

  const getInlineTafsirText = (ayah: AyahRow): string | null => {
    const remote = activeSurahTafsirMap?.[String(ayah.ayahNumber)];
    if (remote) return remote;
    if (activeTafsirId === "ar.muyassar") return ayah.tafsirMuyassar || null;
    if (activeTafsirId === "ar.waseet") return ayah.tafsirSaadi || null;
    return null;
  };

  return (
    <div
      className={`mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8 transition-all ${
        selectedAyah ? "lg:pl-[460px]" : ""
      }`}
    >
      <Breadcrumbs
        items={[
          { label: "القرآن الكريم", href: "/quran" },
          {
            label:
              viewMode === "mushaf"
                ? `صفحة ${toArabicDigits(activePage)}`
                : activeSurah.nameAr,
          },
        ]}
      />

      {/* Top Mode & Index Trigger Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileIndexOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-line-gold bg-surface px-4 text-sm font-bold text-ink shadow-xs lg:hidden"
          >
            <ListOrdered className="h-4 w-4 text-emerald-brand" />
            <span>{activeSurah.nameAr}</span>
          </button>

          {/* Clear Dual Mode Toggle: نص | مصحف (صور) */}
          <div
            role="tablist"
            aria-label="وضع عرض القرآن"
            className="inline-flex rounded-2xl border border-line bg-surface p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "text"}
              onClick={() => handleChangeMode("text")}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                viewMode === "text"
                  ? "bg-emerald-brand text-[#faf7f0] shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>نص</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "mushaf"}
              onClick={() => handleChangeMode("mushaf")}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                viewMode === "mushaf"
                  ? "bg-emerald-brand text-[#faf7f0] shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>مصحف (صور)</span>
            </button>
          </div>
        </div>

        {/* Play Surah Primary Action */}
        <button
          type="button"
          onClick={handlePlayWholeSurah}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs sm:text-sm font-bold shadow-sm transition-colors ${
            isCurrentSurahPlaying
              ? "bg-gold text-[#14221d]"
              : "bg-emerald-brand text-[#faf7f0] hover:bg-emerald-hover"
          }`}
        >
          {isCurrentSurahPlaying ? (
            <>
              <Pause className="h-4 w-4" />
              <span>إيقاف التلاوة</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>تشغيل {activeSurah.nameAr}</span>
            </>
          )}
        </button>
      </div>

      {/* Main Two-Column Desktop Layout (Sticky Index Right + Reading Area Left) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Desktop Sticky Surah/Juz/Pages Index */}
        <aside
          aria-label="فهرس القرآن الكريم"
          className="hidden lg:block sticky top-[88px] h-[calc(100vh-116px)] overflow-hidden rounded-3xl border border-line bg-surface shadow-xs"
        >
          {indexSidebarContent}
        </aside>

        {/* Main Reading Pane */}
        <div className="min-w-0 space-y-5 pb-16">
          {/* Floating Reading Settings Toolbar */}
          <div className="sticky top-[68px] md:top-[76px] z-30 rounded-2xl border border-line-gold bg-surface/95 p-2.5 shadow-md backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Font size stepper */}
              <div className="flex items-center gap-1 rounded-xl bg-surface-soft p-1">
                <button
                  type="button"
                  onClick={() => adjustFont(-10)}
                  aria-label="تصغير حجم خط المصحف"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-surface"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[46px] text-center text-xs font-bold tabular-nums text-ink">
                  {toArabicDigits(preferences.fontScale)}٪
                </span>
                <button
                  type="button"
                  onClick={() => adjustFont(10)}
                  aria-label="تكبير حجم خط المصحف"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-surface"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Desktop inline Reciter & Tafsir selectors */}
              <div className="hidden sm:flex flex-1 items-center justify-end gap-2">
                <label className="sr-only" htmlFor="quran-reciter-select">
                  اختر القارئ
                </label>
                <div className="relative flex items-center">
                  <Volume2 className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-emerald-brand" />
                  <select
                    id="quran-reciter-select"
                    value={activeQcRecitation.slug}
                    onChange={(e) =>
                      updatePreferences({ preferredReciterId: e.target.value })
                    }
                    className="h-10 rounded-xl border border-line bg-surface-soft pr-8 pl-3 text-xs font-medium text-ink focus:border-gold focus:outline-none"
                  >
                    {QURAN_COM_RECITATIONS.map((r) => (
                      <option key={r.slug} value={r.slug}>
                        {r.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="sr-only" htmlFor="quran-tafsir-select">
                  اختر التفسير ({availableTafsirs.length} تفاسير متاحة)
                </label>
                <div className="relative flex items-center">
                  <BookOpenText className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-gold-strong" />
                  <select
                    id="quran-tafsir-select"
                    value={activeTafsirId}
                    onChange={(e) =>
                      updatePreferences({ preferredTafsir: e.target.value })
                    }
                    className="h-10 max-w-[210px] rounded-xl border border-line bg-surface-soft pr-8 pl-3 text-xs font-medium text-ink focus:border-gold focus:outline-none"
                  >
                    {availableTafsirs.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                {viewMode === "text" && (
                  <button
                    type="button"
                    aria-pressed={showInlineTafsir}
                    onClick={() =>
                      updatePreferences({ showInlineTafsir: !showInlineTafsir })
                    }
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                      showInlineTafsir
                        ? "border-emerald-brand bg-emerald-brand text-white shadow-2xs"
                        : "border-line-gold bg-gold-subtle/60 text-gold-strong hover:bg-gold-subtle"
                    }`}
                  >
                    <BookOpenText className="h-3.5 w-3.5" />
                    <span>{showInlineTafsir ? "إخفاء التفسير" : "عرض التفسير"}</span>
                  </button>
                )}
              </div>

              {/* Mobile compact toolbar toggle */}
              <div className="flex sm:hidden items-center gap-1.5">
                {viewMode === "text" && (
                  <button
                    type="button"
                    aria-pressed={showInlineTafsir}
                    onClick={() =>
                      updatePreferences({ showInlineTafsir: !showInlineTafsir })
                    }
                    className={`inline-flex h-10 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold ${
                      showInlineTafsir
                        ? "border-emerald-brand bg-emerald-brand text-white"
                        : "border-line-gold bg-gold-subtle/70 text-gold-strong"
                    }`}
                  >
                    <BookOpenText className="h-3.5 w-3.5" />
                    <span>التفسير</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setToolbarExpanded((v) => !v)}
                  aria-expanded={toolbarExpanded}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface-soft px-3 text-xs font-semibold text-ink"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-brand" />
                  <span>القارئ والتفاسير</span>
                </button>
              </div>
            </div>

            {toolbarExpanded && (
              <div className="mt-2.5 grid grid-cols-1 gap-2 border-t border-line pt-2.5 sm:hidden">
                <select
                  aria-label="اختر القارئ"
                  value={activeQcRecitation.slug}
                  onChange={(e) => updatePreferences({ preferredReciterId: e.target.value })}
                  className="h-11 rounded-xl border border-line bg-surface-soft px-3 text-xs font-medium text-ink"
                >
                  {QURAN_COM_RECITATIONS.map((r) => (
                    <option key={r.slug} value={r.slug}>
                      {r.nameAr}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="اختر التفسير"
                  value={activeTafsirId}
                  onChange={(e) =>
                    updatePreferences({ preferredTafsir: e.target.value })
                  }
                  className="h-11 rounded-xl border border-line bg-surface-soft px-3 text-xs font-medium text-ink"
                >
                  {availableTafsirs.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nameAr} ({t.styleAr})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Reading Body */}
          {viewMode === "mushaf" ? (
            <MushafViewer
              pageNumber={activePage}
              fontScale={preferences.fontScale}
              selectedAyahKey={selectedKey}
              playingAyahKey={playingKey}
              onChangePage={handlePageChange}
              onSelectAyah={(a) => handleSelectAyah(a, a.surahNameAr)}
            />
          ) : loadingSurah ? (
            <AyahListSkeleton count={6} />
          ) : (
            <div className="space-y-4">
              <SurahCartouche
                nameAr={activeSurah.nameAr}
                revelationType={activeSurah.revelationType}
                ayahCount={activeSurah.ayahCount}
                juzStart={activeSurah.juzStart}
                pageStart={activeSurah.pageStart}
              />

              <p className="mx-auto max-w-2xl text-center text-xs sm:text-sm text-ink-muted px-2">
                {activeSurah.descriptionAr}
              </p>

              {/* All Available Tafsirs Quick Picker Bar (AlQuran Cloud API) */}
              <div className="portal-card rounded-3xl border-line-gold/80 bg-gradient-to-l from-surface via-surface-elevated to-gold-subtle/35 p-3.5 sm:p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-subtle text-emerald-brand">
                      <BookOpenText className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <span className="font-bold text-ink">
                        التفاسير المتاحة ({toArabicDigits(availableTafsirs.length)})
                      </span>
                      <span className="mr-1.5 hidden sm:inline text-[11px] text-ink-muted">
                        • AlQuran Cloud API — اختر تفسيرك المفضّل
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updatePreferences({ showInlineTafsir: !showInlineTafsir })
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition-colors ${
                      showInlineTafsir
                        ? "bg-emerald-subtle text-emerald-brand border border-emerald-brand/30"
                        : "bg-surface-soft text-ink-secondary border border-line hover:border-line-gold hover:text-ink"
                    }`}
                  >
                    <span>
                      {showInlineTafsir
                        ? "التفسير ظاهر أسفل كل آية ✓"
                        : "إظهار التفسير أسفل الآيات"}
                    </span>
                  </button>
                </div>

                <div
                  role="radiogroup"
                  aria-label="اختر كتاب التفسير المعتمد"
                  className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar sm:flex-wrap"
                >
                  {availableTafsirs.map((t) => {
                    const active = activeTafsirId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() =>
                          updatePreferences({
                            preferredTafsir: t.id,
                            showInlineTafsir: true,
                          })
                        }
                        title={`${t.nameAr} — ${t.authorAr}`}
                        className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-all ${
                          active
                            ? "border-emerald-brand bg-emerald-brand text-white shadow-2xs"
                            : "border-line bg-surface text-ink-secondary hover:border-line-gold hover:bg-gold-subtle/50 hover:text-ink"
                        }`}
                      >
                        <span>{t.shortAr}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                            active
                              ? "bg-white/20 text-gold-light"
                              : "bg-surface-soft text-ink-muted"
                          }`}
                        >
                          {t.styleAr}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-ink-muted">
                  <strong className="text-emerald-brand">{activeTafsirOption.nameAr}</strong>
                  {" — "}
                  {activeTafsirOption.authorAr}: {activeTafsirOption.descAr}
                </p>
              </div>

              {/* Standalone Basmalah except for Al-Fatihah (included as ayah 1) and At-Tawbah */}
              {activeSurah.number !== 1 && activeSurah.number !== 9 && (
                <div className="py-2 text-center">
                  <p className="font-quran text-2xl sm:text-3xl text-emerald-brand">
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                  </p>
                </div>
              )}

              {ayahs.length === 0 ? (
                <div className="portal-card rounded-3xl p-8 text-center space-y-3">
                  <p className="text-sm font-semibold text-ink">
                    تعذّر جلب آيات {activeSurah.nameAr} حالياً؛ تحقق من اتصال الإنترنت أو أعد المحاولة.
                  </p>
                  <button
                    type="button"
                    onClick={() => loadSurah(activeSurah.number)}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-emerald-brand px-6 text-xs font-bold text-white"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : (
                <>
                  {isPartial && (
                    <div className="rounded-2xl border border-line-gold bg-gold-subtle px-4 py-2.5 text-center text-xs text-ink-secondary">
                      تُعرض الآيات المخزّنة محلياً من {activeSurah.nameAr} — سيكتمل جلب بقية السورة تلقائياً عند توفر الاتصال بخدمة AlQuran Cloud.
                    </div>
                  )}

                  <div className="space-y-3.5">
                    {ayahs.map((ayah) => {
                      const k = `${ayah.surahNumber}:${ayah.ayahNumber}`;
                      return (
                        <AyahCard
                          key={k}
                          ayah={ayah}
                          surahNameAr={activeSurah.nameAr}
                          fontScale={preferences.fontScale}
                          isSelected={selectedKey === k}
                          isPlaying={playingKey === k}
                          isBookmarked={isBookmarked(ayah.surahNumber, ayah.ayahNumber)}
                          inlineTafsir={
                            showInlineTafsir
                              ? {
                                  nameAr: activeTafsirOption.nameAr,
                                  styleAr: activeTafsirOption.styleAr,
                                  text: getInlineTafsirText(ayah),
                                  loading: inlineLoading,
                                }
                              : null
                          }
                          onSelect={(a) => handleSelectAyah(a)}
                          onQuickPlay={(a) => handlePlayAyah(a)}
                        />
                      );
                    })}
                  </div>
                </>
              )}

              {/* Previous / Next Surah Navigation */}
              <div className="mt-8 flex items-center justify-between gap-3 pt-4 border-t border-line">
                <button
                  type="button"
                  disabled={activeSurah.number <= 1}
                  onClick={() => loadSurah(activeSurah.number - 1)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-line-gold hover:bg-emerald-subtle disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>السورة السابقة</span>
                </button>

                <button
                  type="button"
                  disabled={activeSurah.number >= 114}
                  onClick={() => loadSurah(activeSurah.number + 1)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-line-gold hover:bg-emerald-subtle disabled:opacity-40"
                >
                  <span>السورة التالية</span>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Surah/Juz/Pages Index Drawer */}
      {mobileIndexOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="فهرس القرآن الكريم"
          className="fixed inset-0 z-[55] flex items-end justify-center bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileIndexOpen(false);
          }}
        >
          <div className="animate-fade-up pb-safe flex h-[84vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[2rem] border-t border-line-gold bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h2 className="text-base font-bold text-ink">فهرس المصحف الشريف</h2>
              <button
                type="button"
                onClick={() => setMobileIndexOpen(false)}
                aria-label="إغلاق الفهرس"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-soft text-ink-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{indexSidebarContent}</div>
          </div>
        </div>
      )}

      {/* Ayah Detail & Tafsir Sheet / Desktop Side Panel */}
      <AyahSheet
        ayah={selectedAyah?.ayah ?? null}
        surahNameAr={selectedAyah?.surahNameAr ?? activeSurah.nameAr}
        tafsirs={availableTafsirs}
        isPlaying={Boolean(
          selectedAyah &&
            isPlaying &&
            currentTrack?.surahNumber === selectedAyah.ayah.surahNumber &&
            currentTrack?.ayahNumber === selectedAyah.ayah.ayahNumber
        )}
        onClose={() => setSelectedAyah(null)}
        onPlayToggle={(a) => handlePlayAyah(a, selectedAyah?.surahNameAr)}
      />
    </div>
  );
}
