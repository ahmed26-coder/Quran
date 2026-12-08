import React from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: "سياسة الخصوصية وحماية البيانات في منصة بوابة القرآن.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-5 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "سياسة الخصوصية" }]} />
      <article className="portal-card rounded-[2rem] p-6 sm:p-10 space-y-6">
        <header className="border-b border-line pb-4">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">سياسة الخصوصية</h1>
          <p className="mt-1 text-xs text-ink-muted">آخر تحديث: ٢٠٢٦</p>
        </header>

        <section className="space-y-2 text-sm leading-[1.95] text-ink-secondary">
          <h2 className="text-base font-bold text-ink">١. التزامنا بالخصوصية</h2>
          <p>
            تحترم منصة «بوابة القرآن» خصوصيتك بالكامل. المنصة مجانية وخالية من الإعلانات التتبعية
            ولا تبيع أو تشارك بيانات المستخدمين مع أي طرف ثالث.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-[1.95] text-ink-secondary">
          <h2 className="text-base font-bold text-ink">٢. البيانات المخزّنة محلياً وفي الحساب</h2>
          <p>
            تُحفظ تفضيلات السمة (فاتح/داكن)، وحجم خط المصحف، وآخر موضع قراءة، وعدّاد الأذكار محلياً
            على جهازك (LocalStorage). وعند اختيارك إنشاء حساب، تُزامَن علاماتك المرجعية وتقدمك فقط
            بشكل آمن عبر كلمات مرور مشفّرة وجلسات محمية.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-[1.95] text-ink-secondary">
          <h2 className="text-base font-bold text-ink">٣. الموقع الجغرافي لمواقيت الصلاة</h2>
          <p>
            طلب إذن الموقع (GPS) اختياري تماماً، ويُستخدم حصراً لحساب مواقيت الصلاة بدقة لمدينتك،
            كما يمكنك اختيار المدينة يدوياً في أي وقت دون مشاركة إحداثياتك.
          </p>
        </section>
      </article>
    </div>
  );
}
