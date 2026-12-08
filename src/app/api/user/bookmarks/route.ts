import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { db } from "@/db";
import { bookmarks, surahs } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

const createBookmarkSchema = z.object({
  surahNumber: z.number().int().min(1).max(114),
  ayahNumber: z.number().int().min(1).max(286),
  note: z.string().trim().max(300).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ bookmarks: [] });

  const rows = await db
    .select({
      id: bookmarks.id,
      surahNumber: bookmarks.surahNumber,
      ayahNumber: bookmarks.ayahNumber,
      note: bookmarks.note,
      createdAt: bookmarks.createdAt,
      surahNameAr: surahs.nameAr,
    })
    .from(bookmarks)
    .innerJoin(surahs, eq(bookmarks.surahNumber, surahs.number))
    .where(eq(bookmarks.userId, user.id))
    .orderBy(desc(bookmarks.createdAt));

  return NextResponse.json({ bookmarks: rows });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول لمزامنة العلامات" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createBookmarkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات العلامة المرجعية غير صالحة" }, { status: 400 });
    }

    const { surahNumber, ayahNumber, note } = parsed.data;
    const id = crypto.randomUUID();

    await db
      .insert(bookmarks)
      .values({
        id,
        userId: user.id,
        surahNumber,
        ayahNumber,
        note: note || null,
      })
      .onConflictDoUpdate({
        target: [bookmarks.userId, bookmarks.surahNumber, bookmarks.ayahNumber],
        set: { note: note ?? null },
      });

    const [saved] = await db
      .select({
        id: bookmarks.id,
        surahNumber: bookmarks.surahNumber,
        ayahNumber: bookmarks.ayahNumber,
        note: bookmarks.note,
        createdAt: bookmarks.createdAt,
        surahNameAr: surahs.nameAr,
      })
      .from(bookmarks)
      .innerJoin(surahs, eq(bookmarks.surahNumber, surahs.number))
      .where(
        and(
          eq(bookmarks.userId, user.id),
          eq(bookmarks.surahNumber, surahNumber),
          eq(bookmarks.ayahNumber, ayahNumber)
        )
      )
      .limit(1);

    return NextResponse.json({ ok: true, bookmark: saved }, { status: 201 });
  } catch (err) {
    console.error("POST /api/user/bookmarks error:", err);
    return NextResponse.json({ error: "تعذّر حفظ العلامة المرجعية" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const sp = req.nextUrl.searchParams;
    const id = sp.get("id");
    const surahNumber = Number(sp.get("surahNumber"));
    const ayahNumber = Number(sp.get("ayahNumber"));

    if (id) {
      await db
        .delete(bookmarks)
        .where(and(eq(bookmarks.userId, user.id), eq(bookmarks.id, id)));
    } else if (Number.isInteger(surahNumber) && Number.isInteger(ayahNumber)) {
      await db
        .delete(bookmarks)
        .where(
          and(
            eq(bookmarks.userId, user.id),
            eq(bookmarks.surahNumber, surahNumber),
            eq(bookmarks.ayahNumber, ayahNumber)
          )
        );
    } else {
      return NextResponse.json({ error: "معرّف العلامة مطلوب" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/user/bookmarks error:", err);
    return NextResponse.json({ error: "تعذّر حذف العلامة المرجعية" }, { status: 500 });
  }
}
