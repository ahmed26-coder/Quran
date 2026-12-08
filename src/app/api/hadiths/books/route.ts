import { NextResponse } from "next/server";
import { getHadithBooks } from "@/lib/hadith-api";

export async function GET() {
  try {
    const books = await getHadithBooks();
    return NextResponse.json(
      { books, source: "hadithapi" },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } }
    );
  } catch (error) {
    console.error("Hadith API books unavailable:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json(
      { books: [], source: "local", notice: "تعذّر جلب قائمة الكتب مؤقتاً." },
      { status: 200, headers: { "Cache-Control": "public, s-maxage=60" } }
    );
  }
}
