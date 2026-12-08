import React from "react";
import Link from "next/link";
import { BookOpen, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="portal-card rounded-[2rem] border-line-gold p-8 sm:p-12 space-y-5 w-full">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-subtle text-2xl font-bold text-gold-strong">
          ٤٠٤
        </span>
        <h1 className="text-2xl font-bold text-ink">هذه الصفحة غير موجودة</h1>
        <p className="text-sm leading-relaxed text-ink-secondary">
          ربما تم نقل الرابط أو تعديله؛ يمكنك العودة مباشرة إلى الصفحة الرئيسية أو متابعة قراءة
          المصحف الشريف.
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center pt-2">
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-emerald-brand px-6 text-sm font-bold text-[#faf7f0] hover:bg-emerald-hover"
          >
            <Home className="h-4 w-4" />
            <span>الصفحة الرئيسية</span>
          </Link>
          <Link
            href="/quran"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-line-strong bg-surface-soft px-6 text-sm font-semibold text-ink hover:border-line-gold"
          >
            <BookOpen className="h-4 w-4" />
            <span>القرآن الكريم</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
