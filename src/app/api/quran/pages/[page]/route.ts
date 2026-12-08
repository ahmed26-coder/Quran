import { NextRequest, NextResponse } from "next/server";
import { getMushafPage } from "@/lib/quran-service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ page: string }> }
) {
  try {
    const { page } = await context.params;
    const pageNum = Number(page);
    if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 604) {
      return NextResponse.json({ error: "رقم الصفحة يجب أن يكون بين 1 و 604" }, { status: 400 });
    }

    const data = await getMushafPage(pageNum);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("GET /api/quran/pages/[page] error:", err);
    return NextResponse.json({ error: "تعذّر تحميل صفحة المصحف" }, { status: 500 });
  }
}
