import React from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "شروط الخدمة",
  description: "شروط وضوابط استخدام منصة بوابة القرآن.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-5 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "شروط الخدمة" }]} />
      <article className="portal-card rounded-[2rem] p-6 sm:p-10 space-y-6">
        <header className="border-b border-line pb-4">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">شروط الخدمة</h1>
          <p className="mt-1 text-xs text-ink-muted">آخر تحديث: ٢٠٢٦</p>
        </header>

        <section className="space-y-2 text-sm leading-[1.95] text-ink-secondary">
          <h2 className="text-base font-bold text-ink">١. الاستخدام المسموح</h2>
          <p>
            «بوابة القرآن» منصة خدمية تعليمية غير ربحية متاحة لجميع المسلمين والباحثين لقراءة القرآن
            الكريم والاستماع للتلاوات والانتفاع بالأذكار والأحاديث الصحيحة ومواقيت الصلاة.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-[1.95] text-ink-secondary">
          <h2 className="text-base font-bold text-ink">٢. دقة النصوص والمواقيت</h2>
          <p>
            نحرص على استقاء النصوص القرآنية والأحاديث والأذكار من مصادر معتمدة وموثّقة، كما تُحسب
            مواقيت الصلاة وفق المعادلات الفلكية المعتمدة. وفي حال ملاحظتك أي خطأ مطبعي أو تقني يرجى
            مراسلتنا عبر صفحة «اتصل بنا» لتصحيحه فوراً.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-[1.95] text-ink-secondary">
          <h2 className="text-base font-bold text-ink">٣. حقوق الصوتيات</h2>
          <p>
            تُبث التلاوات الصوتية عبر خوادم قرآنية عامة ومفتوحة لأغراض الاستماع الشخصي والتدبر فقط.
          </p>
        </section>
      </article>
    </div>
  );
}
