import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { readingProgress, userPreferences, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSession, hashPassword } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().trim().min(2, "الاسم يجب أن لا يقل عن حرفين").max(80),
  email: z.string().trim().email("البريد الإلكتروني غير صحيح").toLowerCase(),
  password: z.string().min(6, "كلمة المرور يجب أن لا تقل عن 6 أحرف").max(128),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "بيانات التسجيل غير صالحة";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const { name, email, password } = parsed.data;
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "هذا البريد الإلكتروني مسجل مسبقاً" }, { status: 409 });
    }

    const id = crypto.randomUUID();
    const passwordHash = await hashPassword(password);

    await db.insert(users).values({ id, name, email, passwordHash });
    await db.insert(userPreferences).values({ userId: id });
    await db.insert(readingProgress).values({ userId: id, surahNumber: 1, ayahNumber: 1, pageNumber: 1 });
    await createSession(id);

    return NextResponse.json({ user: { id, name, email } }, { status: 201 });
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json({ error: "تعذّر إنشاء الحساب" }, { status: 500 });
  }
}
