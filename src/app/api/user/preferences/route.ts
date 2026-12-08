import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { userPreferences } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

const prefSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  fontScale: z.number().int().min(75).max(160).optional(),
  preferredReciterId: z.string().min(1).max(40).optional(),
  preferredTafsir: z.string().min(1).max(40).optional(),
  prayerCity: z.string().min(1).max(80).optional(),
  prayerCountry: z.string().min(1).max(80).optional(),
  prayerLat: z.number().min(-90).max(90).optional(),
  prayerLng: z.number().min(-180).max(180).optional(),
  prayerMethod: z.string().min(1).max(40).optional(),
  prayerNotifications: z.boolean().optional(),
});

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ ok: true, synced: false });
    }

    const body = await req.json();
    const parsed = prefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "تفضيلات غير صالحة" }, { status: 400 });
    }

    const now = new Date();
    await db
      .insert(userPreferences)
      .values({ userId: user.id, ...parsed.data, updatedAt: now })
      .onConflictDoUpdate({
        target: userPreferences.userId,
        set: { ...parsed.data, updatedAt: now },
      });

    return NextResponse.json({ ok: true, synced: true });
  } catch (err) {
    console.error("PUT /api/user/preferences error:", err);
    return NextResponse.json({ error: "تعذّر حفظ التفضيلات" }, { status: 500 });
  }
}
