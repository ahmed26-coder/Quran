"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { formatTodayKey } from "@/lib/arabic";
import { normalizeTafsirId } from "@/lib/external-apis";

export interface ClientUser {
  id: string;
  name: string;
  email: string;
}

export interface ReadingProgressState {
  surahNumber: number;
  surahNameAr: string;
  ayahNumber: number;
  pageNumber: number;
  viewMode: "text" | "mushaf";
  surahAyahCount?: number;
  updatedAt: string;
}

export interface BookmarkItem {
  id: string;
  surahNumber: number;
  surahNameAr: string;
  ayahNumber: number;
  ayahText?: string;
  note?: string | null;
  createdAt: string;
}

export interface FavoriteReciterItem {
  id: string;
  nameAr: string;
  countryAr: string;
  riwayahAr: string;
  styleAr: string;
  avatarUrl: string | null;
  surahServerUrl: string;
  audioEdition: string;
  addedAt: string;
}

export interface FavoriteDhikrItem {
  id: string;
  category: string;
  titleAr: string;
  textAr: string;
  referenceAr: string;
  repeatCount: number;
  addedAt: string;
}

export interface FavoriteHadithItem {
  id: string;
  collectionAr: string;
  topicAr: string;
  narratorAr: string;
  textAr: string;
  gradeAr: string;
  referenceNumber: string;
  addedAt: string;
}

export interface LocalQuizAttempt {
  id: string;
  category: string;
  score: number;
  total: number;
  createdAt: string;
}

export interface PreferencesState {
  fontScale: number;
  preferredReciterId: string;
  preferredRecitationId: number;
  preferredTafsir: string;
  showInlineTafsir: boolean;
  prayerCity: string;
  prayerCountry: string;
  prayerLat: number;
  prayerLng: number;
  prayerMethod: string;
  prayerNotifications: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: "success" | "info" | "error";
}

const DEFAULT_PREFS: PreferencesState = {
  fontScale: 100,
  preferredReciterId: "alafasy",
  preferredRecitationId: 7,
  preferredTafsir: "ar.muyassar",
  showInlineTafsir: false,
  prayerCity: "مكة المكرمة",
  prayerCountry: "السعودية",
  prayerLat: 21.4225,
  prayerLng: 39.8262,
  prayerMethod: "UmmAlQura",
  prayerNotifications: false,
};

interface UserContextValue {
  user: ClientUser | null;
  loadingAuth: boolean;
  progress: ReadingProgressState | null;
  readSurahs: number[];
  bookmarks: BookmarkItem[];
  favoriteReciters: FavoriteReciterItem[];
  favoriteAdhkar: FavoriteDhikrItem[];
  favoriteHadiths: FavoriteHadithItem[];
  quizHistory: LocalQuizAttempt[];
  totalFavoritesCount: number;
  totalTasbeehToday: number;
  preferences: PreferencesState;
  dhikrCounts: Record<string, number>;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
  refreshUser: () => Promise<void>;
  saveProgress: (next: Omit<ReadingProgressState, "updatedAt">) => void;
  toggleSurahCompleted: (surahNumber: number) => void;
  toggleBookmark: (item: {
    surahNumber: number;
    surahNameAr: string;
    ayahNumber: number;
    ayahText?: string;
    note?: string;
  }) => Promise<boolean>;
  isBookmarked: (surahNumber: number, ayahNumber: number) => boolean;
  toggleFavoriteReciter: (item: Omit<FavoriteReciterItem, "addedAt">) => boolean;
  isFavoriteReciter: (id: string) => boolean;
  toggleFavoriteDhikr: (item: Omit<FavoriteDhikrItem, "addedAt">) => boolean;
  isFavoriteDhikr: (id: string) => boolean;
  toggleFavoriteHadith: (item: Omit<FavoriteHadithItem, "addedAt">) => boolean;
  isFavoriteHadith: (id: string) => boolean;
  recordQuizAttempt: (attempt: Omit<LocalQuizAttempt, "id" | "createdAt">) => void;
  updatePreferences: (patch: Partial<PreferencesState>) => void;
  setDhikrCount: (dhikrId: string, count: number, target: number) => void;
  exportLocalBackup: () => string;
  importLocalBackup: (rawJson: string) => boolean;
  clearLocalData: () => void;
  logout: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | null>(null);

const KEYS = {
  PROGRESS: "qp_progress",
  READ_SURAHS: "qp_read_surahs",
  BOOKMARKS: "qp_bookmarks",
  FAV_RECITERS: "qp_fav_reciters",
  FAV_ADHKAR: "qp_fav_adhkar",
  FAV_HADITHS: "qp_fav_hadiths",
  QUIZ_HISTORY: "qp_quiz_history",
  PREFS: "qp_prefs",
} as const;

const getDhikrKey = () => `qp_dhikr_${formatTodayKey()}`;

function safeWrite(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota/private-mode errors
  }
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [progress, setProgress] = useState<ReadingProgressState | null>(null);
  const [readSurahs, setReadSurahs] = useState<number[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [favoriteReciters, setFavoriteReciters] = useState<FavoriteReciterItem[]>([]);
  const [favoriteAdhkar, setFavoriteAdhkar] = useState<FavoriteDhikrItem[]>([]);
  const [favoriteHadiths, setFavoriteHadiths] = useState<FavoriteHadithItem[]>([]);
  const [quizHistory, setQuizHistory] = useState<LocalQuizAttempt[]>([]);
  const [preferences, setPreferences] = useState<PreferencesState>(DEFAULT_PREFS);
  const [dhikrCounts, setDhikrCounts] = useState<Record<string, number>>({});
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, tone: ToastMessage["tone"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  // Hydrate ALL user favorites, progress, quiz history & counters immediately from localStorage
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const rawProg = localStorage.getItem(KEYS.PROGRESS);
        if (rawProg) setProgress(JSON.parse(rawProg));

        const rawRead = localStorage.getItem(KEYS.READ_SURAHS);
        if (rawRead) {
          const arr = JSON.parse(rawRead);
          if (Array.isArray(arr)) setReadSurahs(arr);
        }

        const rawBm = localStorage.getItem(KEYS.BOOKMARKS);
        if (rawBm) {
          const arr = JSON.parse(rawBm);
          if (Array.isArray(arr)) setBookmarks(arr);
        }

        const rawRec = localStorage.getItem(KEYS.FAV_RECITERS);
        if (rawRec) {
          const arr = JSON.parse(rawRec);
          if (Array.isArray(arr)) setFavoriteReciters(arr);
        }

        const rawAdh = localStorage.getItem(KEYS.FAV_ADHKAR);
        if (rawAdh) {
          const arr = JSON.parse(rawAdh);
          if (Array.isArray(arr)) setFavoriteAdhkar(arr);
        }

        const rawHad = localStorage.getItem(KEYS.FAV_HADITHS);
        if (rawHad) {
          const arr = JSON.parse(rawHad);
          if (Array.isArray(arr)) setFavoriteHadiths(arr);
        }

        const rawQuiz = localStorage.getItem(KEYS.QUIZ_HISTORY);
        if (rawQuiz) {
          const arr = JSON.parse(rawQuiz);
          if (Array.isArray(arr)) setQuizHistory(arr);
        }

        const rawPrefs = localStorage.getItem(KEYS.PREFS);
        if (rawPrefs) {
          const parsed = JSON.parse(rawPrefs);
          setPreferences({
            ...DEFAULT_PREFS,
            ...parsed,
            preferredTafsir: normalizeTafsirId(parsed.preferredTafsir),
          });
        }

        const rawDhikr = localStorage.getItem(getDhikrKey());
        if (rawDhikr) setDhikrCounts(JSON.parse(rawDhikr));
      } catch {
        // ignore parse errors gracefully
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  // Optional background check ONLY if user has previously opened an optional cloud session
  const refreshUser = useCallback(async () => {
    setLoadingAuth(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        // Merge server bookmarks without overwriting any local ones
        if (Array.isArray(data.bookmarks) && data.bookmarks.length > 0) {
          setBookmarks((prev) => {
            const keys = new Set(prev.map((b) => `${b.surahNumber}:${b.ayahNumber}`));
            const merged = [...prev];
            for (const sb of data.bookmarks) {
              const k = `${sb.surahNumber}:${sb.ayahNumber}`;
              if (!keys.has(k)) {
                merged.push(sb);
                keys.add(k);
              }
            }
            safeWrite(KEYS.BOOKMARKS, merged);
            return merged;
          });
        }
      } else {
        setUser(null);
      }
    } catch {
      // stay seamlessly local
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  const saveProgress = useCallback(
    (next: Omit<ReadingProgressState, "updatedAt">) => {
      const full: ReadingProgressState = { ...next, updatedAt: new Date().toISOString() };
      setProgress(full);
      safeWrite(KEYS.PROGRESS, full);

      setReadSurahs((prev) => {
        if (prev.includes(next.surahNumber)) return prev;
        const updated = [...prev, next.surahNumber].sort((a, b) => a - b);
        safeWrite(KEYS.READ_SURAHS, updated);
        return updated;
      });

      if (user) {
        fetch("/api/user/progress", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            surahNumber: next.surahNumber,
            ayahNumber: next.ayahNumber,
            pageNumber: next.pageNumber,
            viewMode: next.viewMode,
          }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const toggleSurahCompleted = useCallback(
    (surahNumber: number) => {
      setReadSurahs((prev) => {
        const exists = prev.includes(surahNumber);
        const updated = exists
          ? prev.filter((n) => n !== surahNumber)
          : [...prev, surahNumber].sort((a, b) => a - b);
        safeWrite(KEYS.READ_SURAHS, updated);
        showToast(
          exists ? "تمت إزالة السورة من سجل الختمة" : "أُضيفت السورة إلى سجل ختمتك",
          exists ? "info" : "success"
        );
        return updated;
      });
    },
    [showToast]
  );

  const isBookmarked = useCallback(
    (surahNumber: number, ayahNumber: number) =>
      bookmarks.some((b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber),
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    async (item: {
      surahNumber: number;
      surahNameAr: string;
      ayahNumber: number;
      ayahText?: string;
      note?: string;
    }) => {
      const exists = bookmarks.find(
        (b) => b.surahNumber === item.surahNumber && b.ayahNumber === item.ayahNumber
      );

      if (exists) {
        const updated = bookmarks.filter((b) => b.id !== exists.id);
        setBookmarks(updated);
        safeWrite(KEYS.BOOKMARKS, updated);
        if (user) {
          fetch(
            `/api/user/bookmarks?surahNumber=${item.surahNumber}&ayahNumber=${item.ayahNumber}`,
            { method: "DELETE" }
          ).catch(() => {});
        }
        showToast("تمت إزالة الآية من المفضلة", "info");
        return false;
      }

      const nextBm: BookmarkItem = {
        id: `bm-${item.surahNumber}-${item.ayahNumber}-${Date.now()}`,
        surahNumber: item.surahNumber,
        surahNameAr: item.surahNameAr,
        ayahNumber: item.ayahNumber,
        ayahText: item.ayahText,
        note: item.note ?? null,
        createdAt: new Date().toISOString(),
      };
      const updated = [nextBm, ...bookmarks];
      setBookmarks(updated);
      safeWrite(KEYS.BOOKMARKS, updated);

      if (user) {
        fetch("/api/user/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            surahNumber: item.surahNumber,
            ayahNumber: item.ayahNumber,
            note: item.note,
          }),
        }).catch(() => {});
      }

      showToast("تم حفظ الآية في مفضلتك على جهازك", "success");
      return true;
    },
    [bookmarks, user, showToast]
  );

  const isFavoriteReciter = useCallback(
    (id: string) => favoriteReciters.some((r) => r.id === id),
    [favoriteReciters]
  );

  const toggleFavoriteReciter = useCallback(
    (item: Omit<FavoriteReciterItem, "addedAt">) => {
      const exists = favoriteReciters.some((r) => r.id === item.id);
      if (exists) {
        const updated = favoriteReciters.filter((r) => r.id !== item.id);
        setFavoriteReciters(updated);
        safeWrite(KEYS.FAV_RECITERS, updated);
        showToast("أُزيل القارئ من المفضلة", "info");
        return false;
      }
      const next: FavoriteReciterItem = { ...item, addedAt: new Date().toISOString() };
      const updated = [next, ...favoriteReciters];
      setFavoriteReciters(updated);
      safeWrite(KEYS.FAV_RECITERS, updated);
      showToast(`أُضيف ${item.nameAr} إلى مفضلتك`, "success");
      return true;
    },
    [favoriteReciters, showToast]
  );

  const isFavoriteDhikr = useCallback(
    (id: string) => favoriteAdhkar.some((d) => d.id === id),
    [favoriteAdhkar]
  );

  const toggleFavoriteDhikr = useCallback(
    (item: Omit<FavoriteDhikrItem, "addedAt">) => {
      const exists = favoriteAdhkar.some((d) => d.id === item.id);
      if (exists) {
        const updated = favoriteAdhkar.filter((d) => d.id !== item.id);
        setFavoriteAdhkar(updated);
        safeWrite(KEYS.FAV_ADHKAR, updated);
        showToast("أُزيل الذكر من المفضلة", "info");
        return false;
      }
      const next: FavoriteDhikrItem = { ...item, addedAt: new Date().toISOString() };
      const updated = [next, ...favoriteAdhkar];
      setFavoriteAdhkar(updated);
      safeWrite(KEYS.FAV_ADHKAR, updated);
      showToast("تم حفظ الذكر في مفضلتك", "success");
      return true;
    },
    [favoriteAdhkar, showToast]
  );

  const isFavoriteHadith = useCallback(
    (id: string) => favoriteHadiths.some((h) => h.id === id),
    [favoriteHadiths]
  );

  const toggleFavoriteHadith = useCallback(
    (item: Omit<FavoriteHadithItem, "addedAt">) => {
      const exists = favoriteHadiths.some((h) => h.id === item.id);
      if (exists) {
        const updated = favoriteHadiths.filter((h) => h.id !== item.id);
        setFavoriteHadiths(updated);
        safeWrite(KEYS.FAV_HADITHS, updated);
        showToast("أُزيل الحديث من المفضلة", "info");
        return false;
      }
      const next: FavoriteHadithItem = { ...item, addedAt: new Date().toISOString() };
      const updated = [next, ...favoriteHadiths];
      setFavoriteHadiths(updated);
      safeWrite(KEYS.FAV_HADITHS, updated);
      showToast("تم حفظ الحديث في مفضلتك", "success");
      return true;
    },
    [favoriteHadiths, showToast]
  );

  const recordQuizAttempt = useCallback(
    (attempt: Omit<LocalQuizAttempt, "id" | "createdAt">) => {
      const entry: LocalQuizAttempt = {
        id: `qz-${Date.now()}`,
        ...attempt,
        createdAt: new Date().toISOString(),
      };
      setQuizHistory((prev) => {
        const updated = [entry, ...prev].slice(0, 30);
        safeWrite(KEYS.QUIZ_HISTORY, updated);
        return updated;
      });
    },
    []
  );

  const updatePreferences = useCallback(
    (patch: Partial<PreferencesState>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        safeWrite(KEYS.PREFS, next);
        return next;
      });
      if (user) {
        fetch("/api/user/preferences", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }).catch(() => {});
      }
    },
    [user]
  );

  const setDhikrCount = useCallback(
    (dhikrId: string, count: number, target: number) => {
      const clamped = Math.max(0, Math.min(target, count));
      setDhikrCounts((prev) => {
        const next = { ...prev, [dhikrId]: clamped };
        safeWrite(getDhikrKey(), next);
        return next;
      });
      if (user) {
        fetch("/api/user/dhikr-logs", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            dhikrId,
            currentCount: clamped,
            completed: clamped >= target,
          }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const exportLocalBackup = useCallback(() => {
    return JSON.stringify(
      {
        app: "بوابة القرآن",
        version: 2,
        exportedAt: new Date().toISOString(),
        progress,
        readSurahs,
        bookmarks,
        favoriteReciters,
        favoriteAdhkar,
        favoriteHadiths,
        quizHistory,
        preferences,
        dhikrCounts,
      },
      null,
      2
    );
  }, [
    progress,
    readSurahs,
    bookmarks,
    favoriteReciters,
    favoriteAdhkar,
    favoriteHadiths,
    quizHistory,
    preferences,
    dhikrCounts,
  ]);

  const importLocalBackup = useCallback(
    (rawJson: string) => {
      try {
        const parsed = JSON.parse(rawJson);
        if (!parsed || typeof parsed !== "object") return false;
        if (parsed.progress) {
          setProgress(parsed.progress);
          safeWrite(KEYS.PROGRESS, parsed.progress);
        }
        if (Array.isArray(parsed.readSurahs)) {
          setReadSurahs(parsed.readSurahs);
          safeWrite(KEYS.READ_SURAHS, parsed.readSurahs);
        }
        if (Array.isArray(parsed.bookmarks)) {
          setBookmarks(parsed.bookmarks);
          safeWrite(KEYS.BOOKMARKS, parsed.bookmarks);
        }
        if (Array.isArray(parsed.favoriteReciters)) {
          setFavoriteReciters(parsed.favoriteReciters);
          safeWrite(KEYS.FAV_RECITERS, parsed.favoriteReciters);
        }
        if (Array.isArray(parsed.favoriteAdhkar)) {
          setFavoriteAdhkar(parsed.favoriteAdhkar);
          safeWrite(KEYS.FAV_ADHKAR, parsed.favoriteAdhkar);
        }
        if (Array.isArray(parsed.favoriteHadiths)) {
          setFavoriteHadiths(parsed.favoriteHadiths);
          safeWrite(KEYS.FAV_HADITHS, parsed.favoriteHadiths);
        }
        if (Array.isArray(parsed.quizHistory)) {
          setQuizHistory(parsed.quizHistory);
          safeWrite(KEYS.QUIZ_HISTORY, parsed.quizHistory);
        }
        if (parsed.preferences) {
          const merged = { ...DEFAULT_PREFS, ...parsed.preferences };
          setPreferences(merged);
          safeWrite(KEYS.PREFS, merged);
        }
        showToast("تم استيراد نسختك الاحتياطية بنجاح", "success");
        return true;
      } catch {
        showToast("ملف النسخة الاحتياطية غير صالح", "error");
        return false;
      }
    },
    [showToast]
  );

  const clearLocalData = useCallback(() => {
    setProgress(null);
    setReadSurahs([]);
    setBookmarks([]);
    setFavoriteReciters([]);
    setFavoriteAdhkar([]);
    setFavoriteHadiths([]);
    setQuizHistory([]);
    setDhikrCounts({});
    try {
      Object.values(KEYS).forEach((k) => {
        if (k !== KEYS.PREFS) localStorage.removeItem(k);
      });
      localStorage.removeItem(getDhikrKey());
    } catch {}
    showToast("تم مسح البيانات المحلية بنجاح", "info");
  }, [showToast]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    showToast("تم فصل المزامنة السحابية — بياناتك المحلية محفوظة", "info");
  }, [showToast]);

  const totalFavoritesCount = useMemo(
    () =>
      bookmarks.length +
      favoriteReciters.length +
      favoriteAdhkar.length +
      favoriteHadiths.length,
    [bookmarks.length, favoriteReciters.length, favoriteAdhkar.length, favoriteHadiths.length]
  );

  const totalTasbeehToday = useMemo(
    () => Object.values(dhikrCounts).reduce((sum, v) => sum + (Number(v) || 0), 0),
    [dhikrCounts]
  );

  return (
    <UserContext.Provider
      value={{
        user,
        loadingAuth,
        progress,
        readSurahs,
        bookmarks,
        favoriteReciters,
        favoriteAdhkar,
        favoriteHadiths,
        quizHistory,
        totalFavoritesCount,
        totalTasbeehToday,
        preferences,
        dhikrCounts,
        toasts,
        showToast,
        refreshUser,
        saveProgress,
        toggleSurahCompleted,
        toggleBookmark,
        isBookmarked,
        toggleFavoriteReciter,
        isFavoriteReciter,
        toggleFavoriteDhikr,
        isFavoriteDhikr,
        toggleFavoriteHadith,
        isFavoriteHadith,
        recordQuizAttempt,
        updatePreferences,
        setDhikrCount,
        exportLocalBackup,
        importLocalBackup,
        clearLocalData,
        logout,
      }}
    >
      {children}
      {/* Accessible Global Toast Stack */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-20 left-1/2 z-[70] flex -translate-x-1/2 flex-col items-center gap-2 px-4 w-full max-w-sm"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="animate-fade-up pointer-events-auto rounded-full border border-line-gold bg-surface-elevated px-5 py-2.5 text-xs sm:text-sm font-semibold text-ink shadow-xl flex items-center gap-2.5"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                t.tone === "error"
                  ? "bg-red-500"
                  : t.tone === "info"
                  ? "bg-gold"
                  : "bg-emerald-brand"
              }`}
            />
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
