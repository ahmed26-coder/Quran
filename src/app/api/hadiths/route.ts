import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getHadithResults, loadLocalHadithRows, type HadithItem } from "@/lib/hadith-api";
import { parseHadithArabic } from "@/lib/arabic";

const schema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  perPage: z.coerce.number().int().min(5).max(50).default(10),
  book: z.string().regex(/^[a-z0-9-]{1,60}$/).optional(),
  chapter: z.coerce.number().int().min(0).max(1000).optional(),
  status: z.enum(["Sahih", "Hasan", "Da`eef"]).optional(),
  hadithArabic: z.string().trim().max(160).optional(),
  topic: z.string().trim().max(80).optional(),
});

const BOOK_AR: Record<string, string> = {
  "sahih-bukhari": "صحيح البخاري",
  "sahih-muslim": "صحيح مسلم",
  "al-tirmidhi": "جامع الترمذي",
  "abu-dawood": "سنن أبي داود",
  "ibn-e-majah": "سنن ابن ماجه",
  "sunan-nasai": "سنن النسائي",
  "al-silsila-sahiha": "السلسلة الصحيحة",
  mishkat: "مشكاة المصابيح",
  "musnad-ahmad": "مسند أحمد",
};

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;

  // Curated mode: return every hadith that has a verified scholarly explanation
  if (params.get("curated") === "true") {
    try {
      const rows = await loadLocalHadithRows(true);

      const items: HadithItem[] = rows.map((r) => {
        const parsed = parseHadithArabic(r.textAr);
        return {
          id: r.id,
          textAr: r.textAr,
          isnadAr: parsed.isnad,
          matnAr: parsed.matn || r.textAr,
          bookSlug: r.bookSlug ?? "",
          bookNameAr: r.collectionAr || BOOK_AR[r.bookSlug ?? ""] || "كتاب الحديث",
          chapterNumber: null,
          chapterNameAr: r.topicAr,
          grade: r.gradeAr === "صحيح" || r.gradeAr === "متفق عليه" ? "Sahih" : r.gradeAr,
          gradeAr: r.gradeAr,
          hadithNumber: r.hadithNumber ?? r.referenceNumber,
          headingAr: r.topicAr,
          narratorAr: r.narratorAr,
          explanationAr: r.explanationAr,
          hasCuratedExplanation: true,
          source: "local",
        };
      });

      return NextResponse.json(
        {
          hadiths: items,
          pagination: {
            page: 1,
            lastPage: 1,
            perPage: items.length,
            total: items.length,
            hasNext: false,
            hasPrevious: false,
          },
          source: "local",
        },
        { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } }
      );
    } catch {
      return NextResponse.json({ error: "تعذّر تحميل الأحاديث المفسّرة" }, { status: 500 });
    }
  }

  const parsed = schema.safeParse({
    page: params.get("page") || undefined,
    perPage: params.get("perPage") || params.get("paginate") || undefined,
    book: params.get("book") || undefined,
    chapter: params.get("chapter") || undefined,
    status: params.get("status") || undefined,
    hadithArabic: params.get("hadithArabic") || params.get("q") || undefined,
    topic: params.get("topic") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "معايير البحث أو التصفح غير صالحة." }, { status: 400 });
  }

  try {
    const results = await getHadithResults(parsed.data);
    return NextResponse.json(results, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "تعذّر تحميل الأحاديث حالياً" }, { status: 503 });
  }
}
