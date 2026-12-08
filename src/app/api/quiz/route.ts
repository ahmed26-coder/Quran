import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { quizAttempts, quizQuestions } from "@/db/schema";
import { asc, desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category")?.trim();
    const rows =
      category && category !== "all"
        ? await db
            .select()
            .from(quizQuestions)
            .where(eq(quizQuestions.category, category))
            .orderBy(asc(quizQuestions.sortOrder))
        : await db.select().from(quizQuestions).orderBy(asc(quizQuestions.sortOrder));

    const user = await getCurrentUser();
    const attempts = user
      ? await db
          .select()
          .from(quizAttempts)
          .where(eq(quizAttempts.userId, user.id))
          .orderBy(desc(quizAttempts.createdAt))
          .limit(10)
      : [];

    return NextResponse.json({ questions: rows, attempts });
  } catch (err) {
    console.error("GET /api/quiz error:", err);
    return NextResponse.json({ error: "تعذّر تحميل الأسئلة" }, { status: 500 });
  }
}

const attemptSchema = z.object({
  category: z.string().min(1).max(40),
  score: z.number().int().min(0).max(100),
  total: z.number().int().min(1).max(100),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = attemptSchema.safeParse(body);
    if (!parsed.success || parsed.data.score > parsed.data.total) {
      return NextResponse.json({ error: "بيانات الاختبار غير صالحة" }, { status: 400 });
    }

    const user = await getCurrentUser();
    const attempt = {
      id: crypto.randomUUID(),
      userId: user?.id ?? null,
      category: parsed.data.category,
      score: parsed.data.score,
      total: parsed.data.total,
    };

    await db.insert(quizAttempts).values(attempt);
    return NextResponse.json({ ok: true, attempt }, { status: 201 });
  } catch (err) {
    console.error("POST /api/quiz error:", err);
    return NextResponse.json({ error: "تعذّر حفظ نتيجة الاختبار" }, { status: 500 });
  }
}
