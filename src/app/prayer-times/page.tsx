import React from "react";
import type { Metadata } from "next";
import { PrayerTimesView } from "@/components/PrayerTimesView";

export const metadata: Metadata = {
  title: "مواقيت الصلاة — العد التنازلي وطرق الحساب",
  description:
    "اعرف وقت الصلاة القادمة مع عد تنازلي مباشر، وجدول الصلوات الخمس والثلث الأخير من الليل، مع اختيار المدينة وطريقة الحساب وتنبيهات اختيارية.",
  alternates: { canonical: "/prayer-times" },
};

export default function PrayerTimesPage() {
  return <PrayerTimesView />;
}
