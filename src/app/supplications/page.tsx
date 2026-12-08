import React, { Suspense } from "react";
import type { Metadata } from "next";
import { db, isDbAvailable } from "@/db";
import { adhkar } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getSmartAdhkarPeriod } from "@/lib/arabic";
import { fetchLiveAdhkar } from "@/lib/external-apis";
import { SupplicationsDirectory } from "@/components/SupplicationsDirectory";
import { CardGridSkeleton } from "@/components/Skeletons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الأدعية والأذكار اليومية الصحيحة",
  description:
    "أذكار الصباح والمساء وبعد الصلاة والتسابيح والنوم والاستيقاظ وأدعية قرآنية وأدعية الأنبياء عبر Azkar API مع عداد تفاعلي ومفضلة محلية.",
  alternates: { canonical: "/supplications" },
};

export default async function SupplicationsPage() {
  let fallbackRows: typeof adhkar.$inferSelect[] = [];
  if (isDbAvailable) {
    try {
      fallbackRows = await db
        .select()
        .from(adhkar)
        .orderBy(asc(adhkar.category), asc(adhkar.sortOrder));
    } catch {
      // Database query failed
    }
  }

  const { items } = await fetchLiveAdhkar(fallbackRows);
  const smartPeriod = getSmartAdhkarPeriod(new Date());

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-8">
          <CardGridSkeleton count={4} />
        </div>
      }
    >
      <SupplicationsDirectory items={items} defaultCategory={smartPeriod} />
    </Suspense>
  );
}
