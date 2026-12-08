import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { readingProgress, surahs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

const progressSchema = z.object({
  surahNumber: z.number().int().min(1).max(114),
  ayahNumber: z.number().int().min(1).max(286),
  pageNumber: z.number().int().min(1).max(604).optional(),
  viewMode: z.enum(["text", "mushaf"]).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ progress: null });

  const [row] = await db
    .select({
      surahNumber: readingProgress.surahNumber,
      ayahNumber: readingProgress.ayahNumber,
      pageNumber: readingProgress.pageNumber,
      viewMode: readingProgress.viewMode,
      updatedAt: readingProgress.updatedAt,
      surahNameAr: surahs.nameAr,
      surahAyahCount: surahs.ayahCount,
    })
    .from(readingProgress)
    .innerJoin(surahs, eq(readingProgress.surahNumber, surahs.number))
    .where(eq(readingProgress.userId, user.id))
    .limit(1);

  return NextResponse.json({ progress: row ?? null });
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ ok: true, synced: false });
    }

    const body = await req.json();
    const parsed = progressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات التقدم غير صالحة" }, { status: 400 });
    }

    const { surahNumber, ayahNumber, pageNumber = 1, viewMode = "text" } = parsed.data;
    const now = new Date();

    await db
      .insert(readingProgress)
      .values({
        userId: user.id,
        surahNumber,
        ayahNumber,
        pageNumber,
        viewMode,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: readingProgress.userId,
        set: { surahNumber, ayahNumber, pageNumber, viewMode, updatedAt: now },
      });

    return NextResponse.json({ ok: true, synced: true });
  } catch (err) {
    console.error("PUT /api/user/progress error:", err);
    return NextResponse.json({ error: "تعذّر حفظ موضع القراءة" }, { status: 500 });
  }
}
