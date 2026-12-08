import { NextRequest, NextResponse } from "next/server";
import {
  calculatePrayerSchedule,
  findNearestCity,
  PRAYER_METHODS,
  type PrayerMethodKey,
} from "@/lib/prayer";
import { formatGregorianDate, formatHijriDate } from "@/lib/arabic";

const VALID_METHODS = new Set<string>(PRAYER_METHODS.map((m) => m.key));

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const rawLat = Number(sp.get("lat"));
    const rawLng = Number(sp.get("lng"));
    const hasCoords =
      sp.has("lat") &&
      sp.has("lng") &&
      !Number.isNaN(rawLat) &&
      !Number.isNaN(rawLng) &&
      rawLat >= -90 &&
      rawLat <= 90 &&
      rawLng >= -180 &&
      rawLng <= 180;

    const lat = hasCoords ? rawLat : 21.4225;
    const lng = hasCoords ? rawLng : 39.8262;
    const nearest = findNearestCity(lat, lng);

    const cityAr = sp.get("city")?.trim() || (hasCoords ? `قرب ${nearest.cityAr}` : nearest.cityAr);
    const countryAr = sp.get("country")?.trim() || nearest.countryAr;
    const rawMethod = sp.get("method")?.trim() || nearest.defaultMethod;
    const method: PrayerMethodKey = VALID_METHODS.has(rawMethod)
      ? (rawMethod as PrayerMethodKey)
      : "UmmAlQura";
    const timezone = sp.get("tz")?.trim() || nearest.timezone;

    const now = new Date();
    const schedule = calculatePrayerSchedule({
      lat,
      lng,
      method,
      cityAr,
      countryAr,
      timezone,
      now,
    });

    return NextResponse.json({
      ...schedule,
      hijriDate: formatHijriDate(now),
      gregorianDate: formatGregorianDate(now),
      serverNowIso: now.toISOString(),
    });
  } catch (err) {
    console.error("GET /api/prayer-times error:", err);
    return NextResponse.json({ error: "تعذّر حساب مواقيت الصلاة" }, { status: 500 });
  }
}
