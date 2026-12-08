"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Clock,
  MapPin,
  Navigation,
  Bell,
  BellOff,
  Calendar,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  MoonStar,
  SlidersHorizontal,
  Check,
} from "lucide-react";
import {
  CITY_PRESETS,
  PRAYER_METHODS,
  calculatePrayerSchedule,
  findNearestCity,
  type CalculatedPrayers,
  type PrayerMethodKey,
  type PrayerNameKey,
} from "@/lib/prayer";
import { formatGregorianDate, formatHijriDate, toArabicDigits } from "@/lib/arabic";
import { useUser } from "@/context/UserContext";
import { Breadcrumbs } from "@/components/Breadcrumbs";

function formatCountdown(ms: number): { h: string; m: string; s: string } {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return {
    h: toArabicDigits(String(h).padStart(2, "0")),
    m: toArabicDigits(String(m).padStart(2, "0")),
    s: toArabicDigits(String(s).padStart(2, "0")),
  };
}

const PRAYER_ICONS: Record<PrayerNameKey, React.ComponentType<{ className?: string }>> = {
  fajr: MoonStar,
  sunrise: Sunrise,
  dhuhr: Sun,
  asr: Sun,
  maghrib: Sunset,
  isha: Moon,
};

export function PrayerTimesView() {
  const { preferences, updatePreferences, showToast } = useUser();
  const [schedule, setSchedule] = useState<CalculatedPrayers | null>(null);
  const [countdown, setCountdown] = useState({ h: "٠٠", m: "٠٠", s: "٠٠" });
  const [hijri, setHijri] = useState("");
  const [gregorian, setGregorian] = useState("");
  const [nowMs, setNowMs] = useState<number>(0);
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
    setGregorian(formatGregorianDate(now));
    setNowMs(now.getTime());
    setCountdown(formatCountdown(new Date(calc.nextPrayer.timeIso).getTime() - now.getTime()));
  }, [
    preferences.prayerLat,
    preferences.prayerLng,
    preferences.prayerMethod,
    preferences.prayerCity,
    preferences.prayerCountry,
  ]);

  useEffect(() => {
    const initTimer = setTimeout(recompute, 0);
    const id = setInterval(() => {
      const t = Date.now();
      setNowMs(t);
      setSchedule((prev) => {
        if (!prev) return prev;
        const diff = new Date(prev.nextPrayer.timeIso).getTime() - t;
        if (diff <= 0) {
          recompute();
          return prev;
        }
        setCountdown(formatCountdown(diff));
        return prev;
      });
    }, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(id);
    };
  }, [recompute]);

  const handleSelectCity = (cityId: string) => {
    const city = CITY_PRESETS.find((c) => c.id === cityId);
    if (!city) return;
    updatePreferences({
      prayerCity: city.cityAr,
      prayerCountry: city.countryAr,
      prayerLat: city.lat,
      prayerLng: city.lng,
      prayerMethod: city.defaultMethod,
    });
    showToast(`تم تحديث المواقيت لمدينة ${city.cityAr}`, "success");
  };

  const handleGPS = () => {
    if (!("geolocation" in navigator)) {
      showToast("المتصفح لا يدعم تحديد الموقع التلقائي", "info");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const nearest = findNearestCity(lat, lng);
        updatePreferences({
          prayerLat: lat,
          prayerLng: lng,
          prayerCity: `موقعي (${nearest.cityAr})`,
          prayerCountry: nearest.countryAr,
          prayerMethod: nearest.defaultMethod,
        });
        showToast("تم ضبط المواقيت حسب إحداثيات موقعك الحالي", "success");
        setLocating(false);
      },
      () => {
        showToast("تعذّر الحصول على إذن الموقع؛ اختر المدينة يدوياً", "info");
        setLocating(false);
      },
      { timeout: 6500 }
    );
  };

  const handleToggleNotifications = async () => {
    if (preferences.prayerNotifications) {
      updatePreferences({ prayerNotifications: false });
      showToast("تم إيقاف تنبيهات مواقيت الصلاة", "info");
      return;
    }
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        updatePreferences({ prayerNotifications: true });
        showToast("تم تفعيل تنبيهات مواقيت الصلاة", "success");
      } else if (Notification.permission === "denied") {
        showToast("الإشعارات محظورة في إعدادات المتصفح؛ فعّلها أولاً", "error");
      } else {
        const perm = await Notification.requestPermission();
        if (perm === "granted") {
          updatePreferences({ prayerNotifications: true });
          showToast("تم تفعيل التنبيهات بنجاح", "success");
        } else {
          showToast("لم يتم منح إذن الإشعارات", "info");
        }
      }
    } else {
      updatePreferences({ prayerNotifications: true });
      showToast("تم حفظ تفضيل التنبيه داخل المنصة", "info");
    }
  };

  const matchedPreset = CITY_PRESETS.find((c) => c.cityAr === preferences.prayerCity);

  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumbs items={[{ label: "مواقيت الصلاة" }]} />

      {/* Radiant Sunlit Next Prayer Hero Card */}
      <section className="animate-fade-up luminous-islamic-banner relative overflow-hidden rounded-[2.25rem] border border-line-gold p-6 sm:p-10 shadow-md">
        <div className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-80" />
        <div className="animate-float-slow pointer-events-none absolute -top-12 -left-10 h-44 w-44 rounded-full bg-gold/20 blur-3xl" />
        <div className="animate-float-reverse pointer-events-none absolute -bottom-14 -right-10 h-44 w-44 rounded-full bg-emerald-soft/15 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface/90 px-3.5 py-1 text-emerald-brand shadow-2xs">
                <MapPin className="h-3.5 w-3.5 text-gold-strong" />
                {schedule?.cityAr ?? preferences.prayerCity}، {schedule?.countryAr ?? preferences.prayerCountry}
              </span>
              {hijri && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/80 px-3.5 py-1 text-ink-secondary">
                  <Calendar className="h-3.5 w-3.5 text-gold-strong" />
                  {hijri}
                </span>
              )}
            </div>

            <div>
              <p className="text-xs font-bold text-gold-strong">
                الصلاة القادمة {schedule?.nextPrayer.isTomorrow ? "(غداً)" : "(اليوم)"}
              </p>
              <h1 className="mt-1 text-3xl font-bold sm:text-5xl text-ink">
                صلاة{" "}
                <span className="text-emerald-brand">
                  {schedule?.nextPrayer.labelAr ?? "المغرب"}
                </span>
              </h1>
              <p className="mt-2 text-sm text-ink-secondary font-semibold tabular-nums">
                الأذان الساعة:{" "}
                <span className="text-emerald-brand font-bold">
                  {schedule?.nextPrayer.timeFormatted ?? "..."}
                </span>
              </p>
              {gregorian && (
                <p className="mt-1 text-xs text-ink-muted">{gregorian}</p>
              )}
            </div>
          </div>

          {/* Big Luminous Ticking Countdown Blocks */}
          <div className="flex flex-col items-start md:items-center gap-2">
            <span className="text-xs font-bold text-gold-strong">الوقت المتبقي للأذان</span>
            <div dir="ltr" className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {[
                { val: countdown.h, unit: "ساعة" },
                { val: countdown.m, unit: "دقيقة" },
                { val: countdown.s, unit: "ثانية" },
              ].map((b) => (
                <div
                  key={b.unit}
                  className="glass-ayah-box flex min-w-[76px] sm:min-w-[92px] flex-col items-center rounded-2xl px-3 py-3.5"
                >
                  <span className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-emerald-brand">
                    {b.val}
                  </span>
                  <span className="mt-1 text-[11px] font-semibold text-gold-strong">{b.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: 5 Prayers List + Settings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        {/* Five Daily Prayers + Sunrise */}
        <section aria-labelledby="daily-prayers-heading" className="portal-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="daily-prayers-heading" className="text-lg font-bold text-ink flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-brand" />
              مواقيت اليوم
            </h2>
            <span className="text-xs text-ink-muted">الصلوات الخمس والشروق</span>
          </div>

          <div className="space-y-2.5">
            {(schedule?.prayers ?? []).map((p) => {
              const Icon = PRAYER_ICONS[p.key];
              const isNext =
                schedule?.nextPrayer.key === p.key && !schedule.nextPrayer.isTomorrow;
              const isPassed = new Date(p.timeIso).getTime() < nowMs;
              return (
                <div
                  key={p.key}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 transition-all ${
                    isNext
                      ? "border-gold bg-emerald-brand text-[#faf7f0] shadow-md"
                      : !p.isMandatory
                      ? "border-dashed border-line bg-surface-soft/50 text-ink-secondary"
                      : isPassed
                      ? "border-line bg-surface-soft/60 text-ink-muted"
                      : "border-line bg-surface text-ink"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        isNext
                          ? "bg-white/15 text-[#eed9ad]"
                          : "bg-emerald-subtle text-emerald-brand"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold">{p.labelAr}</span>
                        {isNext && (
                          <span className="rounded-full bg-[#e6cb91] px-2 py-0.5 text-[10px] font-bold text-[#0c271f]">
                            القادمة
                          </span>
                        )}
                        {!p.isMandatory && (
                          <span className="text-[11px] text-ink-muted">(ليس فرضاً)</span>
                        )}
                      </div>
                      {isPassed && p.isMandatory && !isNext && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-brand">
                          <Check className="h-3 w-3" />
                          مضى وقت الأذان
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-base sm:text-lg font-bold tabular-nums ${
                      isNext ? "text-[#fffdf8]" : "text-ink"
                    }`}
                  >
                    {p.timeFormatted}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Sunnah Night Times */}
          {schedule && (
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4">
              <div className="rounded-2xl bg-surface-soft p-3.5 text-center">
                <p className="text-xs text-ink-muted">منتصف الليل الشرعي</p>
                <p className="mt-1 text-base font-bold text-ink tabular-nums">
                  {schedule.middleOfTheNight}
                </p>
              </div>
              <div className="rounded-2xl bg-gold-subtle p-3.5 text-center border border-line-gold">
                <p className="text-xs text-gold-strong font-medium">الثلث الأخير (قيام الليل)</p>
                <p className="mt-1 text-base font-bold text-ink tabular-nums">
                  {schedule.lastThirdOfTheNight}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Location, Calculation Method & Optional Alerts */}
        <aside className="space-y-4">
          <div className="portal-card rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-emerald-brand" />
              إعدادات الموقع والحساب
            </h2>

            <div>
              <label
                htmlFor="prayer-city-select"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                اختر المدينة
              </label>
              <select
                id="prayer-city-select"
                value={matchedPreset?.id ?? ""}
                onChange={(e) => handleSelectCity(e.target.value)}
                className="h-12 w-full rounded-2xl border border-line bg-surface-soft px-3.5 text-sm font-medium text-ink focus:border-gold focus:outline-none"
              >
                {!matchedPreset && (
                  <option value="">{preferences.prayerCity} (موقع مخصص)</option>
                )}
                {CITY_PRESETS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.cityAr} — {c.countryAr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleGPS}
              disabled={locating}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-line-gold bg-emerald-subtle px-4 text-sm font-semibold text-emerald-brand transition-colors hover:bg-emerald-brand hover:text-[#faf7f0] disabled:opacity-60"
            >
              <Navigation className={`h-4 w-4 ${locating ? "animate-pulse" : ""}`} />
              <span>{locating ? "جارٍ تحديد موقعك..." : "استخدام موقعي الحالي (GPS)"}</span>
            </button>

            <div className="pt-2 border-t border-line">
              <label
                htmlFor="prayer-method-select"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                طريقة الحساب الفلكي
              </label>
              <select
                id="prayer-method-select"
                value={preferences.prayerMethod}
                onChange={(e) => {
                  updatePreferences({ prayerMethod: e.target.value });
                  showToast("تم تغيير طريقة الحساب وتحديث المواقيت", "success");
                }}
                className="h-12 w-full rounded-2xl border border-line bg-surface-soft px-3.5 text-xs sm:text-sm font-medium text-ink focus:border-gold focus:outline-none"
              >
                {PRAYER_METHODS.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.labelAr}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-ink-muted">
                تُحسب المواقيت محلياً بدقة فلكية عالية وتُحفظ تفضيلاتك تلقائياً.
              </p>
            </div>
          </div>

          {/* Optional Prayer Notifications Card */}
          <div className="portal-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  {preferences.prayerNotifications ? (
                    <Bell className="h-4 w-4 text-emerald-brand" />
                  ) : (
                    <BellOff className="h-4 w-4 text-ink-muted" />
                  )}
                  تنبيهات الأذان (اختياري)
                </h3>
                <p className="text-xs leading-relaxed text-ink-muted">
                  تذكير هادئ في المتصفح عند دخول وقت كل صلاة.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.prayerNotifications}
                aria-label="تفعيل تنبيهات مواقيت الصلاة"
                onClick={handleToggleNotifications}
                className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors ${
                  preferences.prayerNotifications ? "bg-emerald-brand" : "bg-surface-soft border border-line-strong"
                }`}
              >
                <span
                  className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
                    preferences.prayerNotifications ? "-translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
