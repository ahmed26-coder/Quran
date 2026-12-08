import React from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "اتصل بنا والأسئلة الشائعة",
  description:
    "تواصل مع فريق بوابة القرآن لإرسال المقترحات أو الاستفسارات، وتصفح إجابات الأسئلة الشائعة.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumbs items={[{ label: "اتصل بنا" }]} />
      <header className="animate-fade-up luminous-islamic-banner rounded-[2rem] border border-line-gold p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">تواصل معنا</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
          يسعدنا سماع رأيك لتبقى «بوابة القرآن» تجربة هادئة وموثوقة وسريعة لخدمة كتاب الله.
        </p>
      </header>
      <ContactForm />
    </div>
  );
}
