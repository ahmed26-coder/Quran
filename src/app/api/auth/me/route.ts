import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  bookmarks,
  dhikrLogs,
  quizAttempts,
  readingProgress,
  surahs,
  userPreferences,
} from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { formatTodayKey } from "@/lib/arabic";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({
        user: null,
        preferences: null,
        progress: null,
        bookmarks: [],
        dhikrLogs: [],
        quizAttempts: [],
      });
    }

    const todayKey = formatTodayKey();

    const [prefsRows, progressRows, bookmarkRows, logRows, attemptRows] = await Promise.all([
      db.select().from(userPreferences).where(eq(userPreferences.userId, user.id)).limit(1),
      db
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
        .limit(1),
      db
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
        .orderBy(desc(bookmarks.createdAt)),
      db
        .select()
        .from(dhikrLogs)
        .where(and(eq(dhikrLogs.userId, user.id), eq(dhikrLogs.dateKey, todayKey))),
      db
        .select()
        .from(quizAttempts)
        .where(eq(quizAttempts.userId, user.id))
        .orderBy(desc(quizAttempts.createdAt))
        .limit(10),
    ]);

    return NextResponse.json({
      user,
      preferences: prefsRows[0] ?? null,
      progress: progressRows[0] ?? null,
      bookmarks: bookmarkRows,
      dhikrLogs: logRows,
      quizAttempts: attemptRows,
    });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json({ error: "تعذّر تحميل بيانات الحساب" }, { status: 500 });
  }
}
