import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";

const schema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(80),
  email: z.string().trim().email("البريد الإلكتروني غير صحيح"),
  subject: z.string().trim().min(2, "الموضوع مطلوب").max(120),
  message: z.string().trim().min(10, "يرجى كتابة رسالة لا تقل عن 10 أحرف").max(2000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "يرجى استكمال الحقول المطلوبة" },
        { status: 400 }
      );
    }

    await db.insert(contactMessages).values({
      id: crypto.randomUUID(),
      ...parsed.data,
    });

    return NextResponse.json(
      { ok: true, message: "وصلتنا رسالتك بنجاح، جزاك الله خيراً وسنرد عليك قريباً." },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json({ error: "تعذّر إرسال الرسالة" }, { status: 500 });
  }
}
