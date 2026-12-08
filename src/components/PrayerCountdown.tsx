"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Calendar, Clock, MapPin, ChevronLeft, Navigation } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { formatHijriDate, toArabicDigits } from "@/lib/arabic";
import {
  calculatePrayerSchedule,
  findNearestCity,
  type CalculatedPrayers,
  type PrayerMethodKey,
} from "@/lib/prayer";

function formatCountdown(ms: number): string {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${toArabicDigits(String(h).padStart(2, "0"))}:${toArabicDigits(
    String(m).padStart(2, "0")
  )}:${toArabicDigits(String(s).padStart(2, "0"))}`;
}

export function PrayerCountdown({ initialHijri }: { initialHijri: string }) {
  const { preferences, updatePreferences, showToast } = useUser();
  const [schedule, setSchedule] = useState<CalculatedPrayers | null>(null);
  const [remaining, setRemaining] = useState<string>("٠٠:٠٠:٠٠");
  const [hijri, setHijri] = useState<string>(initialHijri);
  const [locating, setLocating] = useState(false);

  const recompute = useCallback(() => {
    const now = new Date();
    const nearest = findNearestCity(preferences.prayerLat, preferences.prayerLng);
    const calc = calculatePrayerSchedule({
      lat: preferences.prayerLat,
      lng: preferences.prayerLng,
      method: (preferences.prayerMethod as PrayerMethodKey) || "UmmAlQura",
      cityAr: preferences.prayerCity || nearest.cityAr,
      countryAr: preferences.prayerCountry || nearest.countryAr,
      timezone: nearest.timezone,
      now,
    });
    setSchedule(calc);
    setHijri(formatHijriDate(now));
    const targetMs = new Date(calc.nextPrayer.timeIso).getTime();
    setRemaining(formatCountdown(targetMs - now.getTime()));
  }, [preferences.prayerLat, preferences.prayerLng, preferences.prayerMethod, preferences.prayerCity, preferences.prayerCountry]);

  useEffect(() => {
    const initTimer = setTimeout(recompute, 0);
    const id = setInterval(() => {
      setSchedule((prev) => {
        if (!prev) return prev;
        const diff = new Date(prev.nextPrayer.timeIso).getTime() - Date.now();
        if (diff <= 0) {
          recompute();
          return prev;
        }
        setRemaining(formatCountdown(diff));
        return prev;
      });
    }, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(id);
    };
  }, [recompute]);

  const handleDetectLocation = () => {
    if (!("geolocation" in navigator)) {
      showToast("المتصفح لا يدعم تحديد الموقع التلقائي", "info");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const nearest = findNearestCity(lat, lng);
        updatePreferences({
          prayerLat: Number(lat.toFixed(4)),
          prayerLng: Number(lng.toFixed(4)),
          prayerCity: `موقعي (${nearest.cityAr})`,
          prayerCountry: nearest.countryAr,
          prayerMethod: nearest.defaultMethod,
        });
        showToast("تم تحديث مواقيت الصلاة حسب موقعك", "success");
        setLocating(false);
      },
      () => {
        showToast("يمكنك اختيار مدينتك من صفحة المواقيت", "info");
        setLocating(false);
      },
      { timeout: 6000 }
    );
  };

  return (
    <section
      aria-label="شريط وقت الصلاة القادم والتاريخ الهجري"
      className="animate-fade-up-delay-1 portal-card rounded-3xl border-line-gold/70 bg-gradient-to-l from-surface via-surface to-gold-subtle/35 px-4 py-4 sm:px-6"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Next Prayer + Live Countdown */}
        <div className="flex flex-wrap items-center justify-between gap-3 md:justify-start">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-subtle text-emerald-brand">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <span>الصلاة القادمة</span>
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1 font-medium text-ink-secondary">
                  <MapPin className="h-3 w-3 text-gold-strong" />
                  {schedule?.cityAr ?? preferences.prayerCity}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-base font-bold text-ink">
                  {schedule ? `صلاة ${schedule.nextPrayer.labelAr}` : "صلاة المغرب"}
                </span>
                <span className="text-xs font-medium text-emerald-brand tabular-nums">
                  {schedule?.nextPrayer.timeFormatted ?? ""}
                </span>
              </div>
            </div>
          </div>

          <div
            dir="ltr"
            aria-label={`الوقت المتبقي ${remaining}`}
            className="animate-gold-halo rounded-2xl border border-gold/50 bg-gradient-to-r from-gold-subtle to-surface px-4 py-2 text-center font-mono text-base font-bold tracking-wider text-emerald-brand tabular-nums shadow-2xs sm:text-lg"
          >
            {remaining}
          </div>
        </div>

        {/* Hijri Date & Quick Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 md:border-t-0 md:pt-0 md:gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-ink-secondary">
            <Calendar className="h-4 w-4 shrink-0 text-gold-strong" />
            <span className="font-medium">{hijri}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={locating}
              aria-label="تحديث الموقع لمواقيت الصلاة"
              title="تحديث حسب موقعي"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-soft text-ink-secondary transition-colors hover:border-line-gold hover:text-emerald-brand disabled:opacity-50"
            >
              <Navigation className={`h-4 w-4 ${locating ? "animate-pulse" : ""}`} />
            </button>

            <Link
              href="/prayer-times"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-line bg-surface-soft px-3.5 text-xs font-semibold text-ink transition-colors hover:border-line-gold hover:bg-emerald-subtle hover:text-emerald-brand"
            >
              <span>المواقيت</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
