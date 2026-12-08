import { NextRequest, NextResponse } from "next/server";
import { getHadithChapters } from "@/lib/hadith-api";

export async function GET(req: NextRequest) {
  const book = req.nextUrl.searchParams.get("book") || "";
  if (!/^[a-z0-9-]{1,60}$/.test(book)) {
    return NextResponse.json({ error: "اختر كتاباً صحيحاً لعرض الفصول." }, { status: 400 });
  }
  try {
    const chapters = await getHadithChapters(book);
    return NextResponse.json(
      { book, chapters, source: "hadithapi" },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } }
    );
  } catch {
    return NextResponse.json(
      { book, chapters: [], source: "local", notice: "تعذّر جلب فصول هذا الكتاب مؤقتاً." },
      { status: 200, headers: { "Cache-Control": "public, s-maxage=60" } }
    );
  }
}
