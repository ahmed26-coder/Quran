/**
 * Unified External API Integrations for بوابة القرآن
 *
 * 1. Quran.com API v4      -> https://api.quran.com/api/v4 (Surahs, Ayahs, Pages, Recitations)
 * 2. AlQuran Cloud API v1  -> https://api.alquran.cloud/v1 (Primary Tafseer, Pages, Ayahs, Surahs, Search)
 * 3. Supplications API     -> https://dua-dhikr.com/api (Supplications & Adhkar primary attempt)
 * 4. MP3 Quran API v3      -> https://mp3quran.net/api/v3/reciters (Full live Reciters directory)
 * 5. Azkar API (GitHub)    -> https://raw.githubusercontent.com/nawafalqari/azkar-api/master/src/data/adkar.json
 * 6. Audio Quran CDN       -> https://audio.qurancdn.com/ (Primary Quranic audio files CDN)
 */

import { cleanReciterName, normalizeArabic, toArabicDigits, toWesternDigits } from "@/lib/arabic";
import type { DhikrRow } from "@/db/schema";

export const API_ENDPOINTS = {
  QURAN_COM: "https://api.quran.com/api/v4",
  ALQURAN_CLOUD: "https://api.alquran.cloud/v1",
  SUPPLICATIONS: "https://dua-dhikr.com/api",
  MP3_QURAN_RECITERS: "https://mp3quran.net/api/v3/reciters",
  AZKAR_GITHUB:
    "https://raw.githubusercontent.com/nawafalqari/azkar-api/master/src/data/adkar.json",
  AUDIO_QURAN_CDN: "https://audio.qurancdn.com/",
} as const;

export interface QuranComRecitationOption {
  id: number;
  slug: string;
  nameAr: string;
  styleAr: string;
  cdnFolder: string;
  customBaseUrl?: string;
  avatarUrl?: string;
}

/**
 * Verified Quran.com v4 Recitations hosted via https://audio.qurancdn.com/
 */
export const QURAN_COM_RECITATIONS: QuranComRecitationOption[] = [
  {
    id: 7,
    slug: "alafasy",
    nameAr: "الشيخ مشاري راشد العفاسي",
    styleAr: "مرتل",
    cdnFolder: "Alafasy/mp3",
  },
  {
    id: 6,
    slug: "husary",
    nameAr: "الشيخ محمود خليل الحصري",
    styleAr: "مرتل",
    cdnFolder: "Husary_128kbps",
    customBaseUrl: "https://mirrors.quranicaudio.com/everyayah/Husary_128kbps/",
  },
  {
    id: 12,
    slug: "husary-muallim",
    nameAr: "الشيخ محمود خليل الحصري (المعلم)",
    styleAr: "معلم",
    cdnFolder: "Husary_Muallim_128kbps",
    customBaseUrl: "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/",
  },
  {
    id: 3,
    slug: "sudais",
    nameAr: "الشيخ عبد الرحمن السديس",
    styleAr: "مرتل",
    cdnFolder: "Sudais/mp3",
  },
  {
    id: 9,
    slug: "minshawi",
    nameAr: "الشيخ محمد صديق المنشاوي",
    styleAr: "مرتل",
    cdnFolder: "Minshawi/Murattal/mp3",
  },
  {
    id: 8,
    slug: "minshawi-mujawwad",
    nameAr: "الشيخ محمد صديق المنشاوي (مجود)",
    styleAr: "مجود",
    cdnFolder: "Minshawi/Mujawwad/mp3",
  },
  {
    id: 2,
    slug: "abdulbasit",
    nameAr: "الشيخ عبد الباسط عبد الصمد",
    styleAr: "مرتل",
    cdnFolder: "AbdulBaset/Murattal/mp3",
  },
  {
    id: 1,
    slug: "abdulbasit-mujawwad",
    nameAr: "الشيخ عبد الباسط عبد الصمد (مجود)",
    styleAr: "مجود",
    cdnFolder: "AbdulBaset/Mujawwad/mp3",
  },
  {
    id: 10,
    slug: "shuraym",
    nameAr: "الشيخ سعود الشريم",
    styleAr: "مرتل",
    cdnFolder: "Shuraym/mp3",
  },
  {
    id: 4,
    slug: "shatri",
    nameAr: "الشيخ أبو بكر الشاطري",
    styleAr: "مرتل",
    cdnFolder: "Shatri/mp3",
  },
  {
    id: 5,
    slug: "rifai",
    nameAr: "الشيخ هاني الرفاعي",
    styleAr: "مرتل",
    cdnFolder: "Rifai/mp3",
  },
];

/**
 * Resolves relative paths returned by Quran.com v4 against https://audio.qurancdn.com/
 */
export function resolveQuranCdnAudioUrl(rawPath?: string | null): string | null {
  if (!rawPath) return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  const clean = trimmed.startsWith("/") ? trimmed.slice(1) : trimmed;
  return `${API_ENDPOINTS.AUDIO_QURAN_CDN}${clean}`;
}

/**
 * Builds deterministic ayah MP3 URL on https://audio.qurancdn.com/
 * e.g. Alafasy/mp3/001001.mp3
 */
export function buildQuranCdnAyahUrl(
  reciterSlugOrId: string | number,
  surahNumber: number,
  ayahNumber: number
): string {
  const rec =
    typeof reciterSlugOrId === "number"
      ? QURAN_COM_RECITATIONS.find((r) => r.id === reciterSlugOrId)
      : QURAN_COM_RECITATIONS.find((r) => r.slug === reciterSlugOrId);
  const sss = String(surahNumber).padStart(3, "0");
  const aaa = String(ayahNumber).padStart(3, "0");
  if (rec?.customBaseUrl) {
    return `${rec.customBaseUrl}${sss}${aaa}.mp3`;
  }
  const folder = rec?.cdnFolder ?? "Alafasy/mp3";
  return `${API_ENDPOINTS.AUDIO_QURAN_CDN}${folder}/${sss}${aaa}.mp3`;
}

async function fetchJsonWithTimeout<T>(
  url: string,
  options: { timeoutMs?: number; revalidate?: number; headers?: Record<string, string> } = {}
): Promise<T | null> {
  const { timeoutMs = 6000, revalidate = 86400, headers } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        Accept: "application/json",
        ...headers,
      },
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/* ==========================================================================
   1. Quran.com API v4 — Chapters, Verses, Pages & Recitations
   ========================================================================== */

export interface QuranComVerse {
  id: number;
  verse_number: number;
  verse_key: string;
  hizb_number: number;
  rub_el_hizb_number: number;
  text_uthmani: string;
  page_number: number;
  juz_number: number;
  audio?: { url?: string | null };
}

export async function fetchQuranComChapterVerses(
  chapterNumber: number,
  recitationId = 7
): Promise<QuranComVerse[] | null> {
  const url = `${API_ENDPOINTS.QURAN_COM}/verses/by_chapter/${chapterNumber}?language=ar&fields=text_uthmani,page_number,juz_number,hizb_number&audio=${recitationId}&per_page=300`;
  const data = await fetchJsonWithTimeout<{ verses?: QuranComVerse[] }>(url, {
    timeoutMs: 7000,
    revalidate: 86400,
  });
  return Array.isArray(data?.verses) && data.verses.length > 0 ? data.verses : null;
}

export async function fetchQuranComPageVerses(
  pageNumber: number,
  recitationId = 7
): Promise<QuranComVerse[] | null> {
  const url = `${API_ENDPOINTS.QURAN_COM}/verses/by_page/${pageNumber}?language=ar&fields=text_uthmani,page_number,juz_number,hizb_number&audio=${recitationId}&per_page=100`;
  const data = await fetchJsonWithTimeout<{ verses?: QuranComVerse[] }>(url, {
    timeoutMs: 7000,
    revalidate: 86400,
  });
  return Array.isArray(data?.verses) && data.verses.length > 0 ? data.verses : null;
}

export async function fetchQuranComRecitationByChapter(
  recitationId: number,
  chapterNumber: number
): Promise<Record<string, string>> {
  const url = `${API_ENDPOINTS.QURAN_COM}/recitations/${recitationId}/by_chapter/${chapterNumber}?per_page=300`;
  const data = await fetchJsonWithTimeout<{
    audio_files?: Array<{ verse_key: string; url: string }>;
  }>(url, { timeoutMs: 5500, revalidate: 86400 });

  const map: Record<string, string> = {};
  for (const file of data?.audio_files ?? []) {
    const resolved = resolveQuranCdnAudioUrl(file.url);
    if (resolved) map[file.verse_key] = resolved;
  }
  return map;
}

/* ==========================================================================
   2. AlQuran Cloud API v1 — Primary Source for:
      - Tafseer (all editions dynamically via /v1/edition?type=tafsir)
      - Surahs (/v1/surah)
      - Ayahs (/v1/surah/{id}/editions/quran-uthmani,... & /v1/ayah/{ref}/{ed})
      - Pages (/v1/page/{page}/quran-uthmani)
   ========================================================================== */

export interface TafsirOption {
  id: string;
  nameAr: string;
  shortAr: string;
  authorAr: string;
  styleAr: string;
  descAr: string;
  language: string;
}

/**
 * Curated metadata for the 5 official Arabic Tafsir editions offered by the app
 * (sourced from https://api.alquran.cloud/v1/edition?type=tafsir).
 * Note: "تفسير الجلالين" is intentionally excluded from the available options.
 * (Cleans tatweel / Farsi yaa quirks in upstream labels while preserving exact IDs.)
 */
export const TAFSIRS: TafsirOption[] = [
  {
    id: "ar.muyassar",
    nameAr: "التفسير الميسّر",
    shortAr: "الميسّر",
    authorAr: "مجمع الملك فهد لطباعة المصحف",
    styleAr: "موجز",
    descAr: "تفسير موجز وواضح بأسلوب عصري سهل يناسب القراءة اليومية.",
    language: "ar",
  },
  {
    id: "ar.waseet",
    nameAr: "التفسير الوسيط",
    shortAr: "الوسيط",
    authorAr: "الشيخ د. محمد سيد طنطاوي",
    styleAr: "موسّع",
    descAr: "تفسير حديث متوسّط يربط بين السياق القرآني والهدايات العملية.",
    language: "ar",
  },
  {
    id: "ar.baghawi",
    nameAr: "تفسير البغوي (معالم التنزيل)",
    shortAr: "البغوي",
    authorAr: "الإمام الحسين بن مسعود البغوي",
    styleAr: "بالمأثور",
    descAr: "من أصح كتب التفسير بالمأثور وأقربها عبارة، خالٍ من الإطالة.",
    language: "ar",
  },
  {
    id: "ar.qurtubi",
    nameAr: "تفسير القرطبي (الجامع لأحكام القرآن)",
    shortAr: "القرطبي",
    authorAr: "الإمام محمد بن أحمد القرطبي",
    styleAr: "فقهي موسّع",
    descAr: "مرجع جامع يُعنى باستنباط الأحكام الفقهية واللغة والقراءات.",
    language: "ar",
  },
  {
    id: "ar.miqbas",
    nameAr: "تنوير المقباس من تفسير ابن عباس",
    shortAr: "ابن عباس",
    authorAr: "مروي عن ابن عباس — الفيروزآبادي",
    styleAr: "موسّع",
    descAr: "تفسير مأثور واسع البيان يُعرض كما يرد من AlQuran Cloud.",
    language: "ar",
  },
];

const KNOWN_TAFSIR_MAP = new Map<string, TafsirOption>(TAFSIRS.map((t) => [t.id, t]));

export const DEFAULT_TAFSIR_ID = "ar.muyassar";

const LEGACY_TAFSIR_MAP: Record<string, string> = {
  muyassar: "ar.muyassar",
  saadi: "ar.waseet",
  jalalayn: "ar.muyassar",
  waseet: "ar.waseet",
  qurtubi: "ar.qurtubi",
  baghawi: "ar.baghawi",
  miqbas: "ar.miqbas",
};

/** Edition IDs intentionally hidden from the available options. */
const HIDDEN_TAFSIR_IDS = new Set(["ar.jalalayn"]);

const EDITION_ID_RE = /^[a-z]{2}\.[a-z0-9-]+$/i;

export function normalizeTafsirId(raw?: string | null, allowedList?: TafsirOption[]): string {
  if (!raw) return DEFAULT_TAFSIR_ID;
  const trimmed = raw.trim().toLowerCase();
  const mapped = LEGACY_TAFSIR_MAP[trimmed] ?? trimmed;
  if (HIDDEN_TAFSIR_IDS.has(mapped)) return DEFAULT_TAFSIR_ID;
  if (allowedList && allowedList.length > 0) {
    return allowedList.some((t) => t.id === mapped) ? mapped : DEFAULT_TAFSIR_ID;
  }
  if (KNOWN_TAFSIR_MAP.has(mapped)) return mapped;
  return EDITION_ID_RE.test(mapped) ? mapped : DEFAULT_TAFSIR_ID;
}

interface RawAlQuranCloudEdition {
  identifier: string;
  language: string;
  name: string;
  englishName: string;
  format: string;
  type: string;
  direction?: string;
}

let cachedTafsirEditions: { ts: number; items: TafsirOption[]; live: boolean } | null = null;
const TAFSIR_LIST_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function cleanUpstreamTafsirName(name: string): string {
  return name
    .replace(/\u0640/g, "") // strip tatweel e.g. الـتـفـسـيـر
    .replace(/ی/g, "ي")     // normalize Farsi yaa
    .replace(/ک/g, "ك")     // normalize Farsi kaf
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Dynamically retrieves ALL Tafsir editions published on AlQuran Cloud API
 * (`GET https://api.alquran.cloud/v1/edition?type=tafsir`), enriches them with
 * curated Arabic metadata, and automatically exposes any newly added edition.
 */
export async function fetchAlQuranCloudTafsirEditions(): Promise<{
  tafsirs: TafsirOption[];
  live: boolean;
}> {
  if (cachedTafsirEditions && Date.now() - cachedTafsirEditions.ts < TAFSIR_LIST_TTL_MS) {
    return { tafsirs: cachedTafsirEditions.items, live: cachedTafsirEditions.live };
  }

  const res = await fetchJsonWithTimeout<{ code?: number; data?: RawAlQuranCloudEdition[] }>(
    `${API_ENDPOINTS.ALQURAN_CLOUD}/edition?type=tafsir`,
    { timeoutMs: 8000, revalidate: 86400 }
  );

  if (!Array.isArray(res?.data) || res.data.length === 0) {
    return { tafsirs: TAFSIRS, live: false };
  }

  const discovered: TafsirOption[] = [];
  const seen = new Set<string>();

  for (const ed of res.data) {
    if (!ed?.identifier || ed.format !== "text") continue;
    const id = ed.identifier.trim().toLowerCase();
    if (seen.has(id)) continue;
    if (HIDDEN_TAFSIR_IDS.has(id)) continue;
    seen.add(id);

    const curated = KNOWN_TAFSIR_MAP.get(id);
    if (curated) {
      discovered.push(curated);
    } else {
      const cleanedName = cleanUpstreamTafsirName(ed.name || ed.englishName || id);
      discovered.push({
        id,
        nameAr: cleanedName,
        shortAr: cleanedName.replace(/^تفسير\s+/u, "").split(" ").slice(0, 2).join(" "),
        authorAr: ed.englishName || "AlQuran Cloud",
        styleAr: ed.language === "ar" ? "تفسير عربي" : ed.language.toUpperCase(),
        descAr: `${cleanedName} — متاح مباشرة عبر AlQuran Cloud API.`,
        language: ed.language || "ar",
      });
    }
  }

  // Keep logical reading order (concise -> medium -> detailed -> any newly discovered)
  const preferredOrder = new Map(TAFSIRS.map((t, idx) => [t.id, idx]));
  discovered.sort((a, b) => {
    const ai = preferredOrder.get(a.id) ?? 99;
    const bi = preferredOrder.get(b.id) ?? 99;
    return ai - bi;
  });

  const finalItems = discovered.length > 0 ? discovered : TAFSIRS;
  cachedTafsirEditions = { ts: Date.now(), items: finalItems, live: discovered.length > 0 };
  return { tafsirs: finalItems, live: discovered.length > 0 };
}

// Small bounded in-memory caches so heavy tafsirs like Al-Qurtubi respond instantaneously on repeat reads
const surahTafsirMemCache = new Map<string, { ts: number; map: Record<string, string> }>();
const ayahTafsirMemCache = new Map<string, { ts: number; text: string }>();
const MEM_CACHE_TTL_MS = 1000 * 60 * 60 * 12;

function pruneMap<K, V>(m: Map<K, V>, max: number) {
  if (m.size <= max) return;
  const firstKey = m.keys().next().value;
  if (firstKey !== undefined) m.delete(firstKey);
}

/**
 * Fetches a single tafsir edition for a single ayah (very fast: ~0.25s even for Al-Qurtubi on 2:255).
 * Endpoint: GET https://api.alquran.cloud/v1/ayah/{surah}:{ayah}/{edition}
 */
export async function fetchAlQuranCloudAyahTafsir(
  surahNumber: number,
  ayahNumber: number,
  editionId: string
): Promise<string | null> {
  const key = `${surahNumber}:${ayahNumber}:${editionId}`;
  const cached = ayahTafsirMemCache.get(key);
  if (cached && Date.now() - cached.ts < MEM_CACHE_TTL_MS) {
    return cached.text;
  }

  const url = `${API_ENDPOINTS.ALQURAN_CLOUD}/ayah/${surahNumber}:${ayahNumber}/${encodeURIComponent(
    editionId
  )}`;
  const data = await fetchJsonWithTimeout<{ code?: number; data?: { text?: string } }>(url, {
    timeoutMs: 10000,
    revalidate: 86400,
  });

  const text = data?.data?.text?.trim();
  if (!text) return null;

  pruneMap(ayahTafsirMemCache, 400);
  ayahTafsirMemCache.set(key, { ts: Date.now(), text });
  return text;
}

/**
 * Fetches ALL available tafsir editions for a single ayah in one request.
 * Endpoint: GET https://api.alquran.cloud/v1/ayah/{surah}:{ayah}/editions/{csv}
 */
export async function fetchAlQuranCloudAyahAllTafsirs(
  surahNumber: number,
  ayahNumber: number,
  editions: TafsirOption[]
): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const missing: TafsirOption[] = [];

  for (const ed of editions) {
    const hit = ayahTafsirMemCache.get(`${surahNumber}:${ayahNumber}:${ed.id}`);
    if (hit && Date.now() - hit.ts < MEM_CACHE_TTL_MS) {
      result[ed.id] = hit.text;
    } else {
      missing.push(ed);
    }
  }

  if (missing.length === 0) return result;

  const csv = missing.map((e) => e.id).join(",");
  const url = `${API_ENDPOINTS.ALQURAN_CLOUD}/ayah/${surahNumber}:${ayahNumber}/editions/${csv}`;
  const data = await fetchJsonWithTimeout<{
    code?: number;
    data?: Array<{ text?: string; edition?: { identifier?: string } }>;
  }>(url, { timeoutMs: 12000, revalidate: 86400 });

  for (const item of data?.data ?? []) {
    const id = item.edition?.identifier?.toLowerCase();
    const text = item.text?.trim();
    if (id && text) {
      result[id] = text;
      pruneMap(ayahTafsirMemCache, 400);
      ayahTafsirMemCache.set(`${surahNumber}:${ayahNumber}:${id}`, { ts: Date.now(), text });
    }
  }

  return result;
}

/**
 * Fetches a single tafsir edition for an entire surah from AlQuran Cloud API v1.
 * Uses a generous timeout (15s) to accommodate large classic tafsirs (e.g. Al-Qurtubi on Al-Baqarah).
 */
export async function fetchAlQuranCloudSurahTafsirEdition(
  surahNumber: number,
  editionId: string
): Promise<Record<string, string> | null> {
  const cacheKey = `${surahNumber}:${editionId}`;
  const hit = surahTafsirMemCache.get(cacheKey);
  if (hit && Date.now() - hit.ts < MEM_CACHE_TTL_MS) {
    return hit.map;
  }

  const url = `${API_ENDPOINTS.ALQURAN_CLOUD}/surah/${surahNumber}/${encodeURIComponent(
    editionId
  )}`;
  const data = await fetchJsonWithTimeout<{
    data?: { ayahs?: Array<{ numberInSurah: number; text: string }> };
  }>(url, { timeoutMs: 15000, revalidate: 86400 });

  const map: Record<string, string> = {};
  let count = 0;
  for (const a of data?.data?.ayahs ?? []) {
    if (typeof a.numberInSurah === "number" && typeof a.text === "string") {
      const cleaned = a.text.trim();
      map[String(a.numberInSurah)] = cleaned;
      pruneMap(ayahTafsirMemCache, 400);
      ayahTafsirMemCache.set(`${surahNumber}:${a.numberInSurah}:${editionId}`, {
        ts: Date.now(),
        text: cleaned,
      });
      count++;
    }
  }
  if (count === 0) return null;

  pruneMap(surahTafsirMemCache, 45);
  surahTafsirMemCache.set(cacheKey, { ts: Date.now(), map });
  return map;
}

export interface AlQuranCloudSurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

/**
 * Fetches the 114-surah catalog directly from AlQuran Cloud API (`GET /v1/surah`).
 */
export async function fetchAlQuranCloudSurahList(): Promise<AlQuranCloudSurahMeta[] | null> {
  const data = await fetchJsonWithTimeout<{ code?: number; data?: AlQuranCloudSurahMeta[] }>(
    `${API_ENDPOINTS.ALQURAN_CLOUD}/surah`,
    { timeoutMs: 8000, revalidate: 86400 }
  );
  return Array.isArray(data?.data) && data.data.length === 114 ? data.data : null;
}

export interface AlQuranCloudEditionAyah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
  hizbQuarter?: number;
  surah?: { number: number; name?: string };
}

interface AlQuranCloudEditionResponse {
  data?: Array<{
    identifier?: string;
    edition?: { identifier?: string };
    ayahs: AlQuranCloudEditionAyah[];
  }>;
}

/**
 * Primary loader for a Surah's Uthmani ayahs + compact baseline tafsir (Al-Muyassar)
 * from AlQuran Cloud API (`GET /v1/surah/{id}/editions/quran-uthmani,ar.muyassar`).
 */
export async function fetchAlQuranCloudSurahPrimary(surahNumber: number) {
  const url = `${API_ENDPOINTS.ALQURAN_CLOUD}/surah/${surahNumber}/editions/quran-uthmani,ar.muyassar`;
  const data = await fetchJsonWithTimeout<AlQuranCloudEditionResponse>(url, {
    timeoutMs: 10000,
    revalidate: 86400,
  });
  return Array.isArray(data?.data) && data.data.length >= 2 ? data.data : null;
}

/**
 * Primary loader for a Madinah Mushaf page (1..604) from AlQuran Cloud API:
 * `GET /v1/page/{page}/quran-uthmani` + `ar.muyassar`.
 */
export async function fetchAlQuranCloudPagePrimary(pageNumber: number): Promise<{
  uthmani: AlQuranCloudEditionAyah[];
  muyassar: Map<string, string>;
  jalalayn: Map<string, string>;
} | null> {
  const [uData, mData] = await Promise.all([
    fetchJsonWithTimeout<{ data?: { ayahs?: AlQuranCloudEditionAyah[] } }>(
      `${API_ENDPOINTS.ALQURAN_CLOUD}/page/${pageNumber}/quran-uthmani`,
      { timeoutMs: 8000, revalidate: 86400 }
    ),
    fetchJsonWithTimeout<{ data?: { ayahs?: AlQuranCloudEditionAyah[] } }>(
      `${API_ENDPOINTS.ALQURAN_CLOUD}/page/${pageNumber}/ar.muyassar`,
      { timeoutMs: 8000, revalidate: 86400 }
    ),
  ]);

  const uthmani = uData?.data?.ayahs ?? [];
  if (uthmani.length === 0) return null;

  const muyassar = new Map<string, string>();
  const jalalayn = new Map<string, string>();

  for (const a of mData?.data?.ayahs ?? []) {
    if (a.surah?.number) muyassar.set(`${a.surah.number}:${a.numberInSurah}`, a.text.trim());
  }

  return { uthmani, muyassar, jalalayn };
}

/* ==========================================================================
   3. MP3 Quran API v3 — Full Live Arabic Reciters Directory (240+ reciters)
   ========================================================================== */

export interface LiveReciter {
  id: string;
  mp3QuranId?: number;
  nameAr: string;
  letter?: string;
  countryAr: string;
  countryCode: string;
  riwayahAr: string;
  styleAr: string;
  bioAr: string;
  avatarUrl: string | null;
  audioEdition: string;
  quranComRecitationId?: number;
  surahServerUrl: string;
  surahTotal: number;
  surahList?: number[];
  sampleSurah: number;
  sampleAyah: number;
  featured: boolean;
  sortOrder: number;
  source: "featured" | "mp3quran";
  moshafs?: Array<{
    id: number;
    name: string;
    server: string;
    surahTotal: number;
  }>;
}

interface Mp3QuranApiReciter {
  id: number;
  name: string;
  letter?: string;
  moshaf?: Array<{
    id: number;
    name: string;
    rewaya_id: number;
    server: string;
    surah_total: number;
    surah_list?: string;
  }>;
}

function parseRiwayahAndStyle(moshafName: string): { riwayahAr: string; styleAr: string } {
  const parts = moshafName.split("-").map((s) => s.trim());
  const rawRiwayah = parts[0] || "حفص عن عاصم";
  const rawStyle = parts[1] || "مرتل";
  const styleAr = rawStyle.includes("مجود")
    ? "مجود"
    : rawStyle.includes("معلم")
    ? "معلم"
    : "مرتل";
  return { riwayahAr: rawRiwayah, styleAr };
}

function inferCountryFromReciter(name: string, riwayah: string): { countryAr: string; code: string } {
  const n = normalizeArabic(name);
  if (riwayah.includes("ورش") || n.includes("كوشي") || n.includes("قزابري") || n.includes("مغربي") || n.includes("جزائري") || n.includes("دكالي")) {
    return n.includes("دكالي")
      ? { countryAr: "ليبيا", code: "LY" }
      : { countryAr: "المغرب العربي", code: "MA" };
  }
  if (riwayah.includes("قالون") || n.includes("تونسي") || n.includes("الليبي") || n.includes("الطرابلسي")) {
    return { countryAr: "تونس وليبيا", code: "TN" };
  }
  if (riwayah.includes("الدوري") || n.includes("سودان") || n.includes("الزين") || n.includes("نورين")) {
    return { countryAr: "السودان", code: "SD" };
  }
  if (
    n.includes("حصري") ||
    n.includes("منشاوي") ||
    n.includes("عبد الباسط") ||
    n.includes("عبدالباسط") ||
    n.includes("طبلاوي") ||
    n.includes("البنا") ||
    n.includes("مصطفي اسماعيل") ||
    n.includes("جبريل") ||
    n.includes("رفعت") ||
    n.includes("شعشاعي") ||
    n.includes("شحات") ||
    n.includes("مطرود") ||
    n.includes("نعينع") ||
    n.includes("برهام") ||
    n.includes("غلوش") ||
    n.includes("بسيوني") ||
    n.includes("الليثي")
  ) {
    return { countryAr: "مصر", code: "EG" };
  }
  if (
    n.includes("عفاسي") ||
    n.includes("الكندري") ||
    n.includes("الطرابلسي") ||
    n.includes("العجمي") ||
    n.includes("الرفاعي") ||
    n.includes("الجراحي")
  ) {
    return { countryAr: "الكويت", code: "KW" };
  }
  if (
    n.includes("يمني") ||
    n.includes("براك") ||
    n.includes("الحزمي") ||
    n.includes("أبكر") ||
    n.includes("ابكر")
  ) {
    return { countryAr: "اليمن", code: "YE" };
  }
  if (n.includes("شامي") || n.includes("سوري") || n.includes("حلبي") || n.includes("كردي") || n.includes("البعث")) {
    return { countryAr: "الشام والعراق", code: "SY" };
  }
  if (n.includes("الامارات") || n.includes("الهاشمي") || n.includes("البلوشي") || n.includes("الزهراني") || n.includes("الدوسري") || n.includes("السديس") || n.includes("الشريم") || n.includes("المعيقلي") || n.includes("الغامدي") || n.includes("القطامي") || n.includes("اللحيدان") || n.includes("الجهني") || n.includes("الجليل") || n.includes("الحذيفي") || n.includes("الأخضر") || n.includes("الاخضر") || n.includes("الثبيتي") || n.includes("الشاطري") || n.includes("العسيري") || n.includes("المحيسني") || n.includes("القحطاني") || n.includes("السالم") || n.includes("السويد") || n.includes("بصفر")) {
    return { countryAr: "السعودية", code: "SA" };
  }
  return { countryAr: "العالم الإسلامي", code: "IS" };
}

function buildUniqueReciterBio(
  name: string,
  riwayah: string,
  style: string,
  surahTotal: number,
  moshafCount: number
): string {
  const completeText =
    surahTotal >= 114
      ? "مصحف كامل يضم ١١٤ سورة"
      : `مجموعة مختارة تضم ${toArabicDigits(surahTotal)} سورة`;
  const multiText =
    moshafCount > 1
      ? ` ويتوفر له ${toArabicDigits(moshafCount)} مصاحف مسجلة.`
      : ".";
  if (style === "مجود") {
    return `تلاوة ${name} بأسلوب التلاوة المجودة برواية ${riwayah}، ${completeText} عبر بث MP3 Quran${multiText}`;
  }
  if (style === "معلم") {
    return `المصحف المعلم بصوت ${name} برواية ${riwayah} لإتقان الحفظ ومخارج الحروف، ${completeText}${multiText}`;
  }
  return `تلاوة خاشعة وواضحة بصوت ${name} برواية ${riwayah} (${style})، ${completeText} بجودة عالية${multiText}`;
}

let cachedMp3Reciters: { ts: number; items: LiveReciter[] } | null = null;
const RECITER_CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

export async function fetchMp3QuranReciters(featuredBase: LiveReciter[]): Promise<LiveReciter[]> {
  if (cachedMp3Reciters && Date.now() - cachedMp3Reciters.ts < RECITER_CACHE_TTL_MS) {
    return cachedMp3Reciters.items;
  }

  const data = await fetchJsonWithTimeout<{ reciters?: Mp3QuranApiReciter[] }>(
    `${API_ENDPOINTS.MP3_QURAN_RECITERS}?language=ar`,
    { timeoutMs: 8000, revalidate: 21600 }
  );

  if (!Array.isArray(data?.reciters) || data.reciters.length === 0) {
    return featuredBase;
  }

  // Enrich featured base with fresh cdn.mp3quran.net server URLs when matched by name
  const featuredNormKeys = new Map<string, number>();
  const enrichedFeatured = featuredBase.map((f, idx) => {
    const cleanF = cleanReciterName(f.nameAr).replace(/^الشيخ\s+/u, "");
    featuredNormKeys.set(normalizeArabic(cleanF), idx);
    return { ...f, nameAr: cleanReciterName(f.nameAr) };
  });

  const extraReciters: LiveReciter[] = [];
  let sortCursor = enrichedFeatured.length + 1;

  for (const r of data.reciters) {
    if (!r.name || !Array.isArray(r.moshaf) || r.moshaf.length === 0) continue;
    const cleanBase = cleanReciterName(r.name);
    const normName = normalizeArabic(cleanBase.replace(/^الشيخ\s+/u, ""));

    // Pick best moshaf (prefer full 114 surahs, else highest surah_total)
    const sortedMoshaf = [...r.moshaf].sort((a, b) => (b.surah_total || 0) - (a.surah_total || 0));
    const primary = sortedMoshaf[0];
    if (!primary?.server) continue;

    // Match against our 8 curated featured reciters to avoid duplicate cards & refresh server URL
    let matchedFeaturedIdx: number | undefined;
    for (const [fKey, fIdx] of featuredNormKeys.entries()) {
      const fTokens = fKey.split(" ");
      const lastToken = fTokens[fTokens.length - 1];
      const firstToken = fTokens[0];
      if (
        normName === fKey ||
        (lastToken.length >= 4 && normName.includes(lastToken) && normName.includes(firstToken))
      ) {
        matchedFeaturedIdx = fIdx;
        break;
      }
    }

    if (matchedFeaturedIdx !== undefined) {
      const target = enrichedFeatured[matchedFeaturedIdx];
      target.mp3QuranId = r.id;
      if (primary.surah_total >= 114) {
        target.surahServerUrl = primary.server;
      }
      target.moshafs = sortedMoshaf.map((m) => ({
        id: m.id,
        name: m.name,
        server: m.server,
        surahTotal: m.surah_total,
      }));
      continue;
    }

    const { riwayahAr, styleAr } = parseRiwayahAndStyle(primary.name || "");
    const { countryAr, code } = inferCountryFromReciter(cleanBase, riwayahAr);
    const displayName = cleanBase.startsWith("الشيخ") ? cleanBase : `الشيخ ${cleanBase}`;
    const surahList = primary.surah_list
      ? primary.surah_list
          .split(",")
          .map((x) => Number(x.trim()))
          .filter((x) => x >= 1 && x <= 114)
      : undefined;

    extraReciters.push({
      id: `mp3q-${r.id}`,
      mp3QuranId: r.id,
      nameAr: displayName,
      letter: r.letter,
      countryAr,
      countryCode: code,
      riwayahAr,
      styleAr,
      bioAr: buildUniqueReciterBio(
        displayName,
        riwayahAr,
        styleAr,
        primary.surah_total || 114,
        sortedMoshaf.length
      ),
      avatarUrl: null,
      audioEdition: "ar.alafasy",
      surahServerUrl: primary.server,
      surahTotal: primary.surah_total || 114,
      surahList,
      sampleSurah: surahList?.[0] ?? 1,
      sampleAyah: 1,
      featured: false,
      sortOrder: sortCursor++,
      source: "mp3quran",
      moshafs: sortedMoshaf.map((m) => ({
        id: m.id,
        name: m.name,
        server: m.server,
        surahTotal: m.surah_total,
      })),
    });
  }

  const combined = [...enrichedFeatured, ...extraReciters];
  cachedMp3Reciters = { ts: Date.now(), items: combined };
  return combined;
}

/* ==========================================================================
   4. Supplications API (dua-dhikr.com) + Azkar API (GitHub adkar.json)
   ========================================================================== */

const AZKAR_CATEGORY_MAP: Record<string, { key: string; shortLabel: string }> = {
  "أذكار الصباح": { key: "morning", shortLabel: "ذكر الصباح" },
  "أذكار المساء": { key: "evening", shortLabel: "ذكر المساء" },
  "أذكار بعد السلام من الصلاة المفروضة": { key: "after_prayer", shortLabel: "بعد الصلاة" },
  "تسابيح": { key: "tasbeeh", shortLabel: "تسبيح وذكر" },
  "أذكار النوم": { key: "sleep", shortLabel: "ذكر النوم" },
  "أذكار الاستيقاظ": { key: "waking", shortLabel: "ذكر الاستيقاظ" },
  "أدعية قرآنية": { key: "quranic", shortLabel: "دعاء قرآني" },
  "أدعية الأنبياء": { key: "prophetic", shortLabel: "دعاء الأنبياء" },
};

function deriveDhikrTitle(content: string, fallbackPrefix: string, idx: number): string {
  const cleaned = content
    .replace(/["'«»﴿﴾()\[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length === 0) return `${fallbackPrefix} ${toArabicDigits(idx + 1)}`;
  const snippet = words.slice(0, 5).join(" ");
  return words.length > 5 ? `${snippet}...` : snippet;
}

function cleanAzkarText(raw: string): string {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/^\s*['"]|['"]\s*$/g, "")
    .replace(/\s+\./g, ".")
    .trim();
}

let cachedAdhkar: { ts: number; source: string; items: DhikrRow[] } | null = null;
const ADHKAR_CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface RawGitHubDhikr {
  category?: string;
  count?: string | number;
  description?: string;
  reference?: string;
  content?: string;
}

/* --------------------------------------------------------------------------
   Supplications API (dua-dhikr) — primary source for supplications & adhkar
   Public servers: https://dua-dhikr.vercel.app & https://dua-dhikr.onrender.com
   Endpoints: GET /categories, GET /categories/:slug, GET /categories/:slug/:id
   Item fields: { id, title, category, categoryName, arabic, latin, translation, notes, fawaid, source }
   -------------------------------------------------------------------------- */

const DUA_DHIKR_BASES = [
  "https://dua-dhikr.vercel.app",
  "https://dua-dhikr.onrender.com",
] as const;

const DUA_DHIKR_SLUG_MAP: Record<string, { key: string; shortLabel: string }> = {
  "morning-dhikr": { key: "morning", shortLabel: "ذكر الصباح" },
  "evening-dhikr": { key: "evening", shortLabel: "ذكر المساء" },
  "dhikr-after-salah": { key: "after_prayer", shortLabel: "بعد الصلاة" },
  "daily-dua": { key: "daily", shortLabel: "دعاء يومي" },
  "selected-dua": { key: "prophetic", shortLabel: "دعاء نبوي" },
};

interface DuaDhikrDetail {
  id?: number;
  title?: string;
  category?: string;
  categoryName?: string;
  arabic?: string;
  notes?: string;
  fawaid?: string;
  source?: string;
}

function parseReciteCount(notes?: string): number {
  if (!notes) return 1;
  const m = String(notes).match(/(\d+)\s*x/i);
  if (m) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n > 0) return Math.min(1000, n);
  }
  return 1;
}

/**
 * The free-tier dua-dhikr server returns HTTP 429 for parallel requests,
 * so details are fetched sequentially with exponential-backoff retries.
 */
async function fetchDuaDhikrDetailWithRetry(
  base: string,
  slug: string,
  id: number
): Promise<DuaDhikrDetail | null> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetchJsonWithTimeout<{ data?: DuaDhikrDetail }>(
      `${base}/categories/${slug}/${id}`,
      {
        timeoutMs: 10000,
        revalidate: 43200,
        headers: { "Accept-Language": "en" },
      }
    );
    if (res?.data?.arabic) return res.data;
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 350 * 2 ** attempt));
    }
  }
  return null;
}

function mapDuaDhikrItems(
  rawItems: DuaDhikrDetail[],
  mapped: { key: string; shortLabel: string }
): DhikrRow[] {
  const rows: DhikrRow[] = [];
  let order = 1;
  for (const d of rawItems) {
    if (!d?.arabic) continue;
    const textAr = cleanAzkarText(String(d.arabic));
    if (textAr.length < 4) continue;

    const repeatCount = parseReciteCount(d.notes);
    const benefitRaw = cleanAzkarText(String(d.fawaid ?? ""));
    const sourceRaw = cleanAzkarText(String(d.source ?? ""));

    rows.push({
      id: `dua-${mapped.key}-${order - 1}`,
      category: mapped.key,
      titleAr: deriveDhikrTitle(textAr, mapped.shortLabel, order - 1),
      textAr,
      referenceAr: sourceRaw || String(d.categoryName ?? mapped.shortLabel),
      benefitAr:
        benefitRaw ||
        (repeatCount > 1
          ? `يُستحب تكراره ${toArabicDigits(repeatCount)} ${repeatCount <= 10 ? "مرات" : "مرة"} بخشوع وطمأنينة.`
          : "دعاء مأثور يُقرأ بتدبر وحضور قلب."),
      repeatCount,
      featuredDaily: order <= 2,
      sortOrder: order,
    });
    order++;
  }
  return rows;
}

/**
 * Primary: the Supplications API's own data files (fitrahive/dua-dhikr repo) served
 * via the fast GitHub CDN — identical dataset to https://dua-dhikr.com/api, without
 * the free-tier throttling (HTTP 429) of the live servers.
 */
async function fetchDuaDhikrFromRepoFiles(): Promise<DhikrRow[]> {
  const slugs = Object.keys(DUA_DHIKR_SLUG_MAP);
  const perCategory = await Promise.all(
    slugs.map(async (slug) => {
      const mapped = DUA_DHIKR_SLUG_MAP[slug];
      const data = await fetchJsonWithTimeout<DuaDhikrDetail[]>(
        `https://raw.githubusercontent.com/fitrahive/dua-dhikr/main/data/dua-dhikr/${slug}/en.json`,
        { timeoutMs: 8000, revalidate: 43200 }
      );
      return mapDuaDhikrItems(Array.isArray(data) ? data : [], mapped);
    })
  );
  return perCategory.flat();
}

/**
 * Fallback: live Supplications API servers (https://dua-dhikr.vercel.app & onrender).
 * Details are fetched sequentially because the free tier throttles parallel calls.
 */
async function fetchDuaDhikrFromLiveApi(): Promise<DhikrRow[]> {
  for (const base of DUA_DHIKR_BASES) {
    try {
      const catsRes = await fetchJsonWithTimeout<{
        data?: Array<{ slug?: string; name?: string; total?: number }>;
      }>(`${base}/categories`, {
        timeoutMs: 8000,
        revalidate: 43200,
        headers: { "Accept-Language": "en" },
      });
      const cats = Array.isArray(catsRes?.data) ? catsRes.data : [];
      if (cats.length === 0) continue;

      const collected: DhikrRow[] = [];

      for (const cat of cats) {
        const slug = cat.slug;
        if (!slug) continue;
        const mapped = DUA_DHIKR_SLUG_MAP[slug];
        if (!mapped) continue;

        const listRes = await fetchJsonWithTimeout<{
          data?: Array<{ id?: number; title?: string }>;
        }>(`${base}/categories/${slug}`, {
          timeoutMs: 8000,
          revalidate: 43200,
          headers: { "Accept-Language": "en" },
        });
        let list = Array.isArray(listRes?.data) ? listRes.data : [];

        // Some categories return an empty list even though details exist by ID — iterate 1..total
        if (list.length === 0 && typeof cat.total === "number" && cat.total > 0) {
          list = Array.from({ length: cat.total }, (_, i) => ({ id: i + 1 }));
        }
        if (list.length === 0) continue;

        const details: Array<DuaDhikrDetail | null> = [];
        for (const item of list) {
          details.push(await fetchDuaDhikrDetailWithRetry(base, slug, item.id ?? 0));
        }
        collected.push(...mapDuaDhikrItems(details.filter(Boolean) as DuaDhikrDetail[], mapped));
      }

      if (collected.length >= 20) {
        return collected;
      }
    } catch {
      // try next base
    }
  }
  return [];
}

async function fetchDuaDhikrAdhkar(): Promise<DhikrRow[]> {
  const fromFiles = await fetchDuaDhikrFromRepoFiles();
  if (fromFiles.length >= 20) return fromFiles;
  return fetchDuaDhikrFromLiveApi();
}

async function fetchGitHubAdhkar(): Promise<DhikrRow[]> {
  const ghJson = await fetchJsonWithTimeout<Record<string, RawGitHubDhikr[]>>(
    API_ENDPOINTS.AZKAR_GITHUB,
    { timeoutMs: 6500, revalidate: 43200 }
  );
  if (!ghJson || typeof ghJson !== "object") return [];

  const parsed: DhikrRow[] = [];
  const featuredIndices = new Set(["morning-0", "morning-1", "evening-0", "tasbeeh-0", "quranic-0", "prophetic-0"]);

  for (const [arKey, list] of Object.entries(ghJson)) {
    const mapped = AZKAR_CATEGORY_MAP[arKey.trim()];
    if (!mapped || !Array.isArray(list)) continue;

    let order = 1;
    for (const raw of list) {
      if (!raw || typeof raw !== "object" || raw.category === "stop" || !raw.content) continue;
      const textAr = cleanAzkarText(String(raw.content));
      if (textAr.length < 4) continue;

      const parsedCount = Number(toWesternDigits(String(raw.count ?? "1")).replace(/[^\d]/g, ""));
      const repeatCount = Number.isFinite(parsedCount) && parsedCount > 0 ? Math.min(1000, parsedCount) : 1;

      const id = `${mapped.key}-${order - 1}`;
      const refRaw = cleanAzkarText(String(raw.reference ?? "")).replace(/^\.\s*|\s*\.$/g, "");
      const descRaw = cleanAzkarText(String(raw.description ?? ""));

      parsed.push({
        id,
        category: mapped.key,
        titleAr: deriveDhikrTitle(textAr, mapped.shortLabel, order - 1),
        textAr,
        referenceAr: refRaw || arKey.trim(),
        benefitAr:
          descRaw ||
          (repeatCount > 1
            ? `يُستحب تكراره ${toArabicDigits(repeatCount)} ${repeatCount <= 10 ? "مرات" : "مرة"} بخشوع وطمأنينة.`
            : "ذكر مأثور يُقرأ بتدبر وحضور قلب."),
        repeatCount,
        featuredDaily: featuredIndices.has(id),
        sortOrder: order,
      });
      order++;
    }
  }
  return parsed;
}

export async function fetchLiveAdhkar(
  fallbackRows: DhikrRow[],
  options?: { fast?: boolean }
): Promise<{
  items: DhikrRow[];
  source: string;
}> {
  if (cachedAdhkar && Date.now() - cachedAdhkar.ts < ADHKAR_CACHE_TTL_MS) {
    return { items: cachedAdhkar.items, source: cachedAdhkar.source };
  }

  // Primary: Supplications API (dua-dhikr data files) — authentic Sunnah duas & dhikr
  // Secondary: Azkar API (GitHub adkar.json) — fills tasbeeh/sleep/waking/quranic gaps
  const [duaItems, ghItems] = await Promise.all([
    options?.fast ? Promise.resolve<DhikrRow[]>([]) : fetchDuaDhikrAdhkar(),
    fetchGitHubAdhkar(),
  ]);

  // Merge with dedupe by normalized Arabic text (Supplications API wins)
  const seen = new Set<string>();
  const merged: DhikrRow[] = [];
  for (const item of [...duaItems, ...ghItems]) {
    const key = normalizeArabic(item.textAr).slice(0, 80);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  if (merged.length < 20) {
    return { items: fallbackRows, source: "local-db" };
  }

  const sourceLabel =
    duaItems.length > 0 && ghItems.length > 0
      ? "dua-dhikr+azkar-github"
      : duaItems.length > 0
      ? "dua-dhikr"
      : "azkar-github";

  cachedAdhkar = { ts: Date.now(), source: sourceLabel, items: merged };
  return { items: merged, source: sourceLabel };
}
