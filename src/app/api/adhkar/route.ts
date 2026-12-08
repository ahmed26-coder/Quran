import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adhkar } from "@/db/schema";
import { asc } from "drizzle-orm";
import { fetchLiveAdhkar } from "@/lib/external-apis";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category")?.trim();
    const featured = req.nextUrl.searchParams.get("featured");

    const fallbackRows = await db
      .select()
      .from(adhkar)
      .orderBy(asc(adhkar.category), asc(adhkar.sortOrder));

    const { items, source } = await fetchLiveAdhkar(fallbackRows);
    let rows = items;

    if (category && category !== "all") {
      rows = rows.filter((r) => r.category === category);
    }
    if (featured === "true") {
      rows = rows.filter((r) => r.featuredDaily);
    }

    return NextResponse.json(
      { adhkar: rows, total: items.length, source },
      {
        headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
      }
    );
  } catch (err) {
    console.error("GET /api/adhkar error:", err);
    return NextResponse.json({ error: "تعذّر تحميل الأذكار" }, { status: 500 });
  }
}
