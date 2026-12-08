import React from "react";
import type { Metadata } from "next";
import { loadLocalHadithRows } from "@/lib/hadith-api";
import { HadithDirectory } from "@/components/HadithDirectory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "المكتبة الحديثية — الكتب والفصول والأحاديث النبوية",
  description:
    "تصفح كتب الحديث وفصولها، وابحث في النص العربي وفلتر الأحاديث حسب الكتاب والفصل والدرجة (صحيح وحسن وضعيف) مع التصفح والمفضلة المحلية.",
  alternates: { canonical: "/hadith" },
};

export default async function HadithPage() {
  const rows = await loadLocalHadithRows(false);
  return <HadithDirectory items={rows} />;
}
