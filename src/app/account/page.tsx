import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AccountWorkspace } from "@/components/AccountWorkspace";

export const metadata: Metadata = {
  title: "مفضلتي وتقدمي — حفظ محلي بلا حساب",
  description:
    "اعرض الآيات والقراء والأذكار والأحاديث المحفوظة محلياً على جهازك، وتابع ختمتك ونتائج اختباراتك مع تصدير واستيراد نسخة احتياطية.",
  alternates: { canonical: "/account" },
};

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12">
          <div className="skeleton-shimmer h-64 rounded-3xl" />
        </div>
      }
    >
      <AccountWorkspace />
    </Suspense>
  );
}
