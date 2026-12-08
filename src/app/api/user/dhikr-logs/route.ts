import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { dhikrLogs } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { formatTodayKey } from "@/lib/arabic";

const logSchema = z.object({
  dhikrId: z.string().min(1).max(40),
  currentCount: z.number().int().min(0).max(1000),
  completed: z.boolean(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ logs: [] });

  const today = formatTodayKey();
  const rows = await db
    .select()
    .from(dhikrLogs)
    .where(and(eq(dhikrLogs.userId, user.id), eq(dhikrLogs.dateKey, today)));

  return NextResponse.json({ logs: rows });
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ ok: true, synced: false });
    }

    const body = await req.json();
    const parsed = logSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات الذكر غير صالحة" }, { status: 400 });
    }

    const today = formatTodayKey();
    const now = new Date();

    await db
      .insert(dhikrLogs)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        dhikrId: parsed.data.dhikrId,
        dateKey: today,
        currentCount: parsed.data.currentCount,
        completed: parsed.data.completed,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [dhikrLogs.userId, dhikrLogs.dhikrId, dhikrLogs.dateKey],
        set: {
          currentCount: parsed.data.currentCount,
          completed: parsed.data.completed,
          updatedAt: now,
        },
      });

    return NextResponse.json({ ok: true, synced: true });
  } catch (err) {
    console.error("PUT /api/user/dhikr-logs error:", err);
    return NextResponse.json({ error: "تعذّر حفظ عداد الذكر" }, { status: 500 });
  }
}
