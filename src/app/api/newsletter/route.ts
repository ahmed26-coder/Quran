import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";

const schema = z.object({
  email: z.string().trim().email("يرجى إدخال بريد إلكتروني صحيح").toLowerCase(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "البريد الإلكتروني غير صحيح" },
        { status: 400 }
      );
    }

    await db
      .insert(newsletterSubscribers)
      .values({ id: crypto.randomUUID(), email: parsed.data.email })
      .onConflictDoNothing();

    return NextResponse.json({
      ok: true,
      message: "تم اشتراكك بنجاح؛ ستصلك التحديثات والمحتوى الجديد بكل هدوء.",
    });
  } catch (err) {
    console.error("POST /api/newsletter error:", err);
    return NextResponse.json({ error: "تعذّر إتمام الاشتراك" }, { status: 500 });
  }
}
