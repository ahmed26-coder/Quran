import { db, isDbAvailable } from "@/db";
import { hadiths, type HadithRow } from "@/db/schema";
import { HADITHS_SEED } from "@/db/data/seed-content";
import { asc } from "drizzle-orm";
import { config as loadEnvFile } from "dotenv";
import {
  cleanArabicDisplay,
  normalizeArabic,
  parseHadithArabic,
} from "@/lib/arabic";

// The managed production runtime injects DATABASE_URL but does not always forward
// additional .env keys. Load the local server-side env file without overriding
// deployment-provided secrets. No key is ever sent to client code.
loadEnvFile({ quiet: true });

const API_BASE = "https://www.hadithapi.com/public/api";
const CDN_HADITH_API_BASE = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1";

interface CdnBookSpec {
  id: number;
  slug: string;
  cdnKey: string;
  edition: string;
  nameAr: string;
  defaultGrade?: "Sahih" | "Hasan";
  approxHadiths: number;
  approxChapters: number;
}

const CDN_BOOKS: CdnBookSpec[] = [
  {
    id: 1,
    slug: "sahih-bukhari",
    cdnKey: "bukhari",
    edition: "ara-bukhari",
    nameAr: "صحيح البخاري",
    defaultGrade: "Sahih",
    approxHadiths: 7563,
    approxChapters: 97,
  },
  {
    id: 2,
    slug: "sahih-muslim",
    cdnKey: "muslim",
    edition: "ara-muslim",
    nameAr: "صحيح مسلم",
    defaultGrade: "Sahih",
    approxHadiths: 3033,
    approxChapters: 56,
  },
  {
    id: 4,
    slug: "al-tirmidhi",
    cdnKey: "tirmidhi",
    edition: "ara-tirmidhi",
    nameAr: "جامع الترمذي",
    approxHadiths: 3956,
    approxChapters: 49,
  },
  {
    id: 5,
    slug: "abu-dawood",
    cdnKey: "abudawud",
    edition: "ara-abudawud",
    nameAr: "سنن أبي داود",
    approxHadiths: 5274,
    approxChapters: 43,
  },
  {
    id: 6,
    slug: "ibn-e-majah",
    cdnKey: "ibnmajah",
    edition: "ara-ibnmajah",
    nameAr: "سنن ابن ماجه",
    approxHadiths: 4341,
    approxChapters: 37,
  },
  {
    id: 7,
    slug: "sunan-nasai",
    cdnKey: "nasai",
    edition: "ara-nasai",
    nameAr: "سنن النسائي",
    approxHadiths: 5758,
    approxChapters: 51,
  },
];

const CDN_BOOK_BY_SLUG = new Map(CDN_BOOKS.map((b) => [b.slug, b]));

const BOOK_NAMES: Record<string, string> = {
  "sahih-bukhari": "صحيح البخاري",
  "sahih-muslim": "صحيح مسلم",
  "al-tirmidhi": "جامع الترمذي",
  "abu-dawood": "سنن أبي داود",
  "ibn-e-majah": "سنن ابن ماجه",
  "sunan-nasai": "سنن النسائي",
  mishkat: "مشكاة المصابيح",
  "musnad-ahmad": "مسند أحمد",
  "al-silsila-sahiha": "السلسلة الصحيحة",
};

const STATUS_AR: Record<string, string> = {
  Sahih: "صحيح",
  Hasan: "حسن",
  "Da`eef": "ضعيف",
  Daeef: "ضعيف",
  Daif: "ضعيف",
};

interface RawBook {
  id: number;
  bookName: string;
  bookSlug: string;
  hadiths_count: number;
  chapters_count: number;
}

interface RawChapter {
  id: number;
  chapterNumber: number;
  chapterArabic: string;
  chapterEnglish: string;
  bookSlug: string;
}

interface RawHadith {
  id: number;
  hadithNumber: string;
  hadithArabic: string;
  headingArabic?: string | null;
  status: string;
  bookSlug: string;
  book?: { bookName?: string; bookSlug?: string };
  chapter?: { chapterNumber?: number; chapterArabic?: string };
}

interface PaginationResponse<T> {
  current_page: number;
  data: T[];
  last_page: number;
  per_page: number;
  total: number;
  next_page_url: string | null;
  prev_page_url: string | null;
}

interface ApiEnvelope<T> {
  status: number;
  message?: string;
  books?: RawBook[];
  chapters?: RawChapter[] | PaginationResponse<RawChapter>;
  hadiths?: PaginationResponse<RawHadith>;
  data?: T;
}

class HadithApiError extends Error {
  constructor(public readonly status: number) {
    super(`Hadith API status ${status}`);
  }
}

export interface HadithBook {
  id: number;
  slug: string;
  nameAr: string;
  hadithCount: number;
  chapterCount: number;
}

export interface HadithChapter {
  id: number;
  number: number;
  nameAr: string;
  bookSlug: string;
}

export interface HadithItem {
  id: string;
  textAr: string;
  /** The isnad (chain of narration) parsed from the Arabic text */
  isnadAr: string;
  /** The matn (body of the hadith) parsed from the Arabic text */
  matnAr: string;
  bookSlug: string;
  bookNameAr: string;
  chapterNumber: number | null;
  chapterNameAr: string;
  grade: string;
  gradeAr: string;
  hadithNumber: string;
  headingAr: string;
  narratorAr: string | null;
  /** Curated scholarly explanation (matched from our database when available) */
  explanationAr: string | null;
  /** True when a curated explanation exists for this exact book + hadith number */
  hasCuratedExplanation: boolean;
  source: "hadithapi" | "local";
}

export interface HadithResult {
  hadiths: HadithItem[];
  pagination: {
    page: number;
    lastPage: number;
    perPage: number;
    total: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  source: "hadithapi" | "local";
  notice?: string;
}

export interface HadithFilters {
  page: number;
  perPage: number;
  book?: string;
  chapter?: number;
  status?: "Sahih" | "Hasan" | "Da`eef";
  hadithArabic?: string;
  topic?: string;
}

function apiKey(): string | null {
  // Prefer deployment-injected secret. Some managed runtimes restore process.env
  // between module initialization and a request, so read dotenv's parsed result
  // as a server-only fallback. The key never appears in any API response.
  const fromEnvironment = process.env.HADITH_API_KEY?.trim();
  const fromFile = fromEnvironment ? null : loadEnvFile({ path: ".env", quiet: true }).parsed?.HADITH_API_KEY;
  const key = (fromEnvironment || fromFile)?.trim().replace(/\\\$/g, "$");
  return key || null;
}

async function requestApi<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  cacheSeconds = 600
): Promise<ApiEnvelope<T>> {
  const key = apiKey();
  if (!key) throw new Error("HADITH_API_KEY not configured");

  const url = new URL(`${API_BASE}/${path}`);
  url.searchParams.set("apiKey", key);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(name, String(value));
  }

  // Do not log URL/errors from the upstream: the URL contains a private API key.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      next: { revalidate: cacheSeconds },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new HadithApiError(res.status);
    const body = (await res.json()) as ApiEnvelope<T>;
    if (body.status !== 200) throw new HadithApiError(body.status || 502);
    return body;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Curated explanations indexed by `bookSlug:hadithNumber` so an API hadith can be
 * matched to our own scholarly explanation. Loaded once and cached in memory.
 */
let curatedIndex: Map<string, HadithRow> | null = null;
let curatedIndexLoadedAt = 0;
const CURATED_INDEX_TTL_MS = 1000 * 60 * 30;

export async function loadLocalHadithRows(curatedOnly = false): Promise<HadithRow[]> {
  let rows: HadithRow[] = [];
  if (isDbAvailable) {
    try {
      rows = await db.select().from(hadiths).orderBy(asc(hadiths.sortOrder));
    } catch {
      // Database unavailable or unmigrated - fall back to static seed
    }
  }
  if (rows.length === 0) {
    rows = [...HADITHS_SEED].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return curatedOnly ? rows.filter((r) => Boolean(r.bookSlug)) : rows;
}

async function getCuratedIndex(): Promise<Map<string, HadithRow>> {
  if (curatedIndex && Date.now() - curatedIndexLoadedAt < CURATED_INDEX_TTL_MS) {
    return curatedIndex;
  }
  try {
    const rows = await loadLocalHadithRows(false);
    const map = new Map<string, HadithRow>();
    for (const row of rows) {
      if (row.bookSlug && row.hadithNumber) {
        const key = `${row.bookSlug}:${row.hadithNumber}`;
        // Keep the first curated entry for a key (deterministic ordering by sortOrder)
        if (!map.has(key)) map.set(key, row);
      }
    }
    curatedIndex = map;
    curatedIndexLoadedAt = Date.now();
    return map;
  } catch {
    return curatedIndex ?? new Map<string, HadithRow>();
  }
}

function mapHadith(raw: RawHadith, curated: HadithRow | undefined): HadithItem {
  const slug = raw.bookSlug || raw.book?.bookSlug || "";
  const heading = raw.headingArabic?.trim() || "";
  const arabic = cleanArabicDisplay(raw.hadithArabic || "");
  const parsed = parseHadithArabic(arabic);

  const hadithNumber = String(raw.hadithNumber ?? raw.id);

  return {
    id: `hadithapi-${raw.id}`,
    textAr: arabic,
    isnadAr: parsed.isnad,
    matnAr: parsed.matn || arabic,
    bookSlug: slug,
    bookNameAr: BOOK_NAMES[slug] ?? raw.book?.bookName ?? "كتاب الحديث",
    chapterNumber: raw.chapter?.chapterNumber ?? null,
    chapterNameAr: raw.chapter?.chapterArabic?.trim() || "",
    grade: raw.status || "",
    gradeAr: STATUS_AR[raw.status] || raw.status || "غير محدد",
    hadithNumber,
    headingAr: heading,
    // Prefer the curated (verified) narrator; fall back to the one parsed from the isnad
    narratorAr: curated?.narratorAr ?? parsed.narratorAr ?? null,
    explanationAr: curated?.explanationAr ?? null,
    hasCuratedExplanation: Boolean(curated?.explanationAr),
    source: "hadithapi",
  };
}

function mapLocalHadith(row: HadithRow): HadithItem {
  const slug =
    row.bookSlug ||
    Object.entries(BOOK_NAMES).find(([, name]) => name === row.collectionAr)?.[0] ||
    "local";
  const parsed = parseHadithArabic(row.textAr);
  return {
    id: row.id,
    textAr: row.textAr,
    isnadAr: parsed.isnad,
    matnAr: parsed.matn || row.textAr,
    bookSlug: slug,
    bookNameAr: row.collectionAr,
    chapterNumber: null,
    chapterNameAr: row.topicAr,
    grade: row.gradeAr === "صحيح" || row.gradeAr === "متفق عليه" ? "Sahih" : row.gradeAr,
    gradeAr: row.gradeAr,
    hadithNumber: row.hadithNumber ?? row.referenceNumber,
    headingAr: row.topicAr,
    narratorAr: row.narratorAr,
    explanationAr: row.explanationAr,
    hasCuratedExplanation: true,
    source: "local",
  };
}

interface CdnRawHadith {
  hadithnumber: number;
  arabicnumber?: number;
  text: string;
  grades?: Array<{ name?: string; grade?: string }>;
  reference?: { book?: number; hadith?: number };
}

interface CdnEditionResponse {
  metadata?: {
    name?: string;
    sections?: Record<string, string>;
  };
  hadiths?: CdnRawHadith[];
}

interface CachedCdnEdition {
  fetchedAt: number;
  sections: Record<string, string>;
  hadiths: Array<CdnRawHadith & { normText: string }>;
}

const CDN_CACHE_TTL_MS = 1000 * 60 * 60 * 6;
const cdnEditionCache = new Map<string, CachedCdnEdition>();
let cdnInfoCache: { fetchedAt: number; data: Record<string, { metadata?: { sections?: Record<string, string>; last_hadithnumber?: number } }> } | null = null;

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 12000): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new HadithApiError(res.status);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchCdnInfo() {
  if (cdnInfoCache && Date.now() - cdnInfoCache.fetchedAt < CDN_CACHE_TTL_MS) {
    return cdnInfoCache.data;
  }
  const data = await fetchJsonWithTimeout<
    Record<string, { metadata?: { sections?: Record<string, string>; last_hadithnumber?: number } }>
  >(`${CDN_HADITH_API_BASE}/info.min.json`, 10000);
  cdnInfoCache = { fetchedAt: Date.now(), data };
  return data;
}

async function fetchCdnEdition(spec: CdnBookSpec): Promise<CachedCdnEdition> {
  const existing = cdnEditionCache.get(spec.edition);
  if (existing && Date.now() - existing.fetchedAt < CDN_CACHE_TTL_MS) {
    return existing;
  }
  const payload = await fetchJsonWithTimeout<CdnEditionResponse>(
    `${CDN_HADITH_API_BASE}/editions/${spec.edition}.min.json`,
    15000
  );
  const rawList = Array.isArray(payload.hadiths) ? payload.hadiths : [];
  const indexed = rawList
    .filter((h) => typeof h.text === "string" && h.text.trim().length > 0)
    .map((h) => ({
      ...h,
      normText: normalizeArabic(h.text),
    }));
  const cached: CachedCdnEdition = {
    fetchedAt: Date.now(),
    sections: payload.metadata?.sections ?? {},
    hadiths: indexed,
  };
  cdnEditionCache.set(spec.edition, cached);
  return cached;
}

function resolveCdnGrade(
  raw: CdnRawHadith,
  spec: CdnBookSpec
): { grade: string; gradeAr: string } {
  if (spec.defaultGrade === "Sahih") {
    return { grade: "Sahih", gradeAr: "صحيح" };
  }
  const firstGrade = raw.grades?.find((g) => g.grade?.trim())?.grade?.trim() ?? "";
  const lower = firstGrade.toLowerCase();
  if (lower.includes("sahih")) return { grade: "Sahih", gradeAr: "صحيح" };
  if (lower.includes("hasan")) return { grade: "Hasan", gradeAr: "حسن" };
  if (lower.includes("daif") || lower.includes("da`eef") || lower.includes("weak")) {
    return { grade: "Da`eef", gradeAr: "ضعيف" };
  }
  return { grade: firstGrade || "Sahih", gradeAr: firstGrade ? firstGrade : "صحيح" };
}

function mapCdnHadith(
  raw: CdnRawHadith,
  spec: CdnBookSpec,
  sections: Record<string, string>,
  curated: HadithRow | undefined
): HadithItem {
  const arabic = cleanArabicDisplay(raw.text || "");
  const parsed = parseHadithArabic(arabic);
  const num = String(raw.arabicnumber ?? raw.hadithnumber);
  const secNo = raw.reference?.book ?? null;
  const secName = secNo !== null ? sections[String(secNo)]?.trim() || "" : "";
  const { grade, gradeAr } = resolveCdnGrade(raw, spec);

  return {
    id: `cdn-${spec.slug}-${raw.hadithnumber}`,
    textAr: arabic,
    isnadAr: parsed.isnad,
    matnAr: parsed.matn || arabic,
    bookSlug: spec.slug,
    bookNameAr: spec.nameAr,
    chapterNumber: secNo,
    chapterNameAr: secName,
    grade,
    gradeAr,
    hadithNumber: num,
    headingAr: secName,
    narratorAr: curated?.narratorAr ?? parsed.narratorAr ?? null,
    explanationAr: curated?.explanationAr ?? null,
    hasCuratedExplanation: Boolean(curated?.explanationAr),
    source: "hadithapi",
  };
}

export async function getHadithBooks(): Promise<HadithBook[]> {
  if (apiKey()) {
    try {
      const data = await requestApi<RawBook[]>("books", {}, 86400);
      if (Array.isArray(data.books) && data.books.length > 0) {
        return data.books.map((book) => ({
          id: book.id,
          slug: book.bookSlug,
          nameAr: BOOK_NAMES[book.bookSlug] ?? book.bookName,
          hadithCount: book.hadiths_count,
          chapterCount: book.chapters_count,
        }));
      }
    } catch {
      // Fall through to public Hadith CDN API
    }
  }

  try {
    const info = await fetchCdnInfo();
    return CDN_BOOKS.map((spec) => {
      const meta = info[spec.cdnKey]?.metadata;
      const secCount = meta?.sections
        ? Object.keys(meta.sections).filter((k) => k !== "0" && Boolean(meta.sections?.[k])).length
        : spec.approxChapters;
      return {
        id: spec.id,
        slug: spec.slug,
        nameAr: spec.nameAr,
        hadithCount: meta?.last_hadithnumber ?? spec.approxHadiths,
        chapterCount: secCount || spec.approxChapters,
      };
    });
  } catch {
    return CDN_BOOKS.map((spec) => ({
      id: spec.id,
      slug: spec.slug,
      nameAr: spec.nameAr,
      hadithCount: spec.approxHadiths,
      chapterCount: spec.approxChapters,
    }));
  }
}

export async function getHadithChapters(bookSlug: string): Promise<HadithChapter[]> {
  if (!/^[a-z0-9-]{1,60}$/.test(bookSlug)) return [];
  if (apiKey()) {
    try {
      const data = await requestApi<RawChapter[]>(`${encodeURIComponent(bookSlug)}/chapters`, {}, 86400);
      const chapters = Array.isArray(data.chapters)
        ? data.chapters
        : data.chapters?.data ?? [];
      if (chapters.length > 0) {
        return chapters.map((chapter) => ({
          id: chapter.id,
          number: chapter.chapterNumber,
          nameAr:
            chapter.chapterArabic?.trim() ||
            chapter.chapterEnglish ||
            `الفصل ${chapter.chapterNumber}`,
          bookSlug: chapter.bookSlug,
        }));
      }
    } catch {
      // Fall through to public Hadith CDN API
    }
  }

  const spec = CDN_BOOK_BY_SLUG.get(bookSlug);
  if (!spec) return [];

  let sections: Record<string, string> = {};
  const cached = cdnEditionCache.get(spec.edition);
  if (cached) {
    sections = cached.sections;
  } else {
    try {
      const info = await fetchCdnInfo();
      sections = info[spec.cdnKey]?.metadata?.sections ?? {};
    } catch {
      const ed = await fetchCdnEdition(spec);
      sections = ed.sections;
    }
  }

  return Object.entries(sections)
    .filter(([numStr, title]) => Number(numStr) > 0 && Boolean(title?.trim()))
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([numStr, title]) => {
      const num = Number(numStr);
      return {
        id: num,
        number: num,
        nameAr: title.trim(),
        bookSlug: spec.slug,
      };
    });
}

async function getCdnHadithResults(filters: HadithFilters): Promise<HadithResult> {
  const spec = CDN_BOOK_BY_SLUG.get(filters.book || "sahih-bukhari") ?? CDN_BOOKS[0];
  const curated = await getCuratedIndex();

  let rawHadiths: Array<CdnRawHadith & { normText?: string }> = [];
  let sections: Record<string, string> = {};
  let fetchedSingleSection = false;

  if (filters.chapter !== undefined && filters.chapter > 0 && !filters.hadithArabic && !filters.status) {
    const secPayload = await fetchJsonWithTimeout<CdnEditionResponse>(
      `${CDN_HADITH_API_BASE}/editions/${spec.edition}/sections/${filters.chapter}.min.json`,
      12000
    );
    rawHadiths = (secPayload.hadiths ?? []).filter(
      (h) => typeof h.text === "string" && h.text.trim().length > 0
    );
    sections = secPayload.metadata?.sections ?? {};
    fetchedSingleSection = true;
  } else {
    const edition = await fetchCdnEdition(spec);
    rawHadiths = edition.hadiths;
    sections = edition.sections;
  }

  const searchNorm = normalizeArabic(filters.hadithArabic ?? "");
  const searchNoAl =
    searchNorm.startsWith("ال") && searchNorm.length > 3 ? searchNorm.slice(2) : "";

  const filtered = rawHadiths.filter((raw) => {
    if (!fetchedSingleSection && filters.chapter !== undefined && Number(raw.reference?.book) !== filters.chapter) {
      return false;
    }
    if (filters.status) {
      const { grade } = resolveCdnGrade(raw, spec);
      if (grade !== filters.status) return false;
    }
    if (searchNorm) {
      const hay = raw.normText ?? normalizeArabic(raw.text);
      if (!hay.includes(searchNorm) && (!searchNoAl || !hay.includes(searchNoAl))) {
        return false;
      }
    }
    return true;
  });

  const total = filtered.length;
  const lastPage = Math.max(1, Math.ceil(total / filters.perPage));
  const safePage = Math.min(Math.max(1, filters.page), lastPage);
  const start = (safePage - 1) * filters.perPage;
  const slice = filtered.slice(start, start + filters.perPage);

  const items = slice.map((raw) => {
    const num = String(raw.arabicnumber ?? raw.hadithnumber);
    return mapCdnHadith(raw, spec, sections, curated.get(`${spec.slug}:${num}`));
  });

  return {
    hadiths: items,
    pagination: {
      page: safePage,
      lastPage,
      perPage: filters.perPage,
      total,
      hasNext: safePage < lastPage,
      hasPrevious: safePage > 1,
    },
    source: "hadithapi",
  };
}

export async function getHadithResults(filters: HadithFilters): Promise<HadithResult> {
  if (apiKey()) {
    try {
      const upstreamParams = {
        page: filters.page,
        paginate: filters.perPage,
        book: filters.book,
        chapter: filters.chapter,
        status: filters.status,
        hadithArabic: filters.hadithArabic,
      };
      let data: ApiEnvelope<RawHadith[]>;
      try {
        data = await requestApi<RawHadith[]>("hadiths", upstreamParams, 300);
      } catch (error) {
        if (error instanceof HadithApiError && error.status === 404 && filters.hadithArabic?.startsWith("ال")) {
          data = await requestApi<RawHadith[]>("hadiths", {
            ...upstreamParams,
            hadithArabic: filters.hadithArabic.slice(2),
          }, 300);
        } else {
          throw error;
        }
      }
      const payload = data.hadiths;
      if (!payload || !Array.isArray(payload.data)) throw new Error("No hadith data");

      const curated = await getCuratedIndex();
      const list = payload.data
        .map((raw) => {
          const slug = raw.bookSlug || raw.book?.bookSlug || "";
          const num = String(raw.hadithNumber ?? raw.id);
          return mapHadith(raw, curated.get(`${slug}:${num}`));
        })
        .filter((h) => h.textAr.length > 0);
      return {
        hadiths: list,
        pagination: {
          page: payload.current_page,
          lastPage: payload.last_page,
          perPage: payload.per_page,
          total: payload.total,
          hasNext: Boolean(payload.next_page_url),
          hasPrevious: Boolean(payload.prev_page_url),
        },
        source: "hadithapi",
      };
    } catch (error) {
      if (error instanceof HadithApiError && error.status === 404) {
        return {
          hadiths: [],
          pagination: {
            page: filters.page,
            lastPage: 1,
            perPage: filters.perPage,
            total: 0,
            hasNext: false,
            hasPrevious: filters.page > 1,
          },
          source: "hadithapi",
        };
      }
      // Fall through to public Hadith CDN URL API
    }
  }

  try {
    return await getCdnHadithResults(filters);
  } catch {
    // Preserve the existing Hadith feature if both external APIs are unavailable.
    const all = await loadLocalHadithRows(false);
    const search = normalizeArabic(filters.hadithArabic ?? "");
    const matches = all.map(mapLocalHadith).filter((item) => {
      if (filters.book && item.bookSlug !== filters.book) return false;
      if (filters.status && item.grade !== filters.status) return false;
      if (filters.chapter !== undefined) return false;
      if (filters.topic && item.headingAr !== filters.topic) return false;
      if (search && !normalizeArabic(`${item.textAr} ${item.narratorAr ?? ""} ${item.headingAr}`).includes(search)) return false;
      return true;
    });
    const start = (filters.page - 1) * filters.perPage;
    return {
      hadiths: matches.slice(start, start + filters.perPage),
      pagination: {
        page: filters.page,
        lastPage: Math.max(1, Math.ceil(matches.length / filters.perPage)),
        perPage: filters.perPage,
        total: matches.length,
        hasNext: start + filters.perPage < matches.length,
        hasPrevious: filters.page > 1,
      },
      source: "local",
      notice: "خدمة الأحاديث غير متاحة مؤقتاً؛ تُعرض المختارات المحفوظة محلياً حتى عودة الاتصال.",
    };
  }
}
