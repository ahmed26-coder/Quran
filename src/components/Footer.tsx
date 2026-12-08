"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Send, ShieldCheck, BookOpenCheck, Sparkles } from "lucide-react";
import { PortalLogo, IslamicDivider } from "@/components/Ornaments";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "تعذّر إتمام الاشتراك");
      } else {
        setStatus("done");
        setFeedback(data.message ?? "تم اشتراكك بنجاح.");
        setEmail("");
      }
    } catch {
      setStatus("error");
      setFeedback("حدث خطأ في الاتصال، حاول مجدداً.");
    }
  };

  return (
    <footer className="mt-16 border-t border-line bg-surface-soft/75 pb-28 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {/* Merged concise "عن المنصة" card replacing redundant features/services/values sections */}
        <div className="mb-10 rounded-3xl border border-line-gold bg-surface p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2.5">
                <PortalLogo className="h-9 w-9 shrink-0" />
                <h2 className="text-base font-bold text-ink">عن منصة بوابة القرآن</h2>
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                مساحة إسلامية عصرية ومشرقة، مجانية بالكامل وبلا إعلانات أو قيود تسجيل؛ تحفظ مفضلتك
                وتقدمك محلياً على جهازك وتستقي محتواها مباشرة من{" "}
                <span className="font-semibold text-ink">AlQuran Cloud API</span> (السور والآيات
                والصفحات وجميع التفاسير) و{" "}
                <span className="font-semibold text-ink">MP3 Quran</span> و{" "}
                <span className="font-semibold text-ink">Azkar API</span> و{" "}
                <span className="font-semibold text-ink">Hadith API</span> و{" "}
                <span className="font-semibold text-ink">Audio Quran CDN</span>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-medium text-ink-secondary">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-emerald-subtle px-3.5 py-2 text-emerald-brand">
                <BookOpenCheck className="h-3.5 w-3.5" />
                مصادر قرآنية موثّقة
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-gold-subtle px-3.5 py-2 text-gold-strong">
                <Sparkles className="h-3.5 w-3.5" />
                حفظ محلي بلا حساب
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-soft px-3.5 py-2">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-brand" />
                خصوصية كاملة
              </span>
            </div>
          </div>
        </div>

        {/* Clean 4-column Footer Links + Quiet Newsletter */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <h3 className="mb-3 text-sm font-bold text-ink">استكشف</h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link href="/quran" className="hover:text-emerald-brand transition-colors">
                  القرآن الكريم
                </Link>
              </li>
              <li>
                <Link href="/sheikhs" className="hover:text-emerald-brand transition-colors">
                  الشيوخ والتلاوات
                </Link>
              </li>
              <li>
                <Link href="/supplications" className="hover:text-emerald-brand transition-colors">
                  الأدعية والأذكار
                </Link>
              </li>
              <li>
                <Link href="/hadith" className="hover:text-emerald-brand transition-colors">
                  الأحاديث النبوية
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-ink">الموارد</h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link href="/prayer-times" className="hover:text-emerald-brand transition-colors">
                  مواقيت الصلاة
                </Link>
              </li>
              <li>
                <Link href="/quiz" className="hover:text-emerald-brand transition-colors">
                  الاختبارات القرآنية
                </Link>
              </li>
              <li>
                <Link href="/contact#faq" className="hover:text-emerald-brand transition-colors">
                  الأسئلة الشائعة
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-emerald-brand transition-colors">
                  اتصل بنا
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-ink">السياسات</h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link href="/privacy" className="hover:text-emerald-brand transition-colors">
                  سياسة الخصوصية
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-emerald-brand transition-colors">
                  شروط الخدمة
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-emerald-brand transition-colors">
                  العلامات المرجعية
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h3 className="mb-2 text-sm font-bold text-ink">اشترك في التحديثات</h3>
            <p className="mb-3 text-xs leading-relaxed text-ink-muted">
              إشعارات هادئة بالميزات والمحتوى القرآني الجديد.
            </p>
            {status === "done" ? (
              <div className="flex items-start gap-2 rounded-2xl border border-line-gold bg-emerald-subtle p-3 text-xs font-medium text-emerald-brand">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{feedback}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex gap-1.5">
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    البريد الإلكتروني
                  </label>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    required
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="h-11 w-full min-w-0 rounded-2xl border border-line bg-surface px-3 text-left text-xs text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
                    suppressHydrationWarning
                  />
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    aria-label="اشتراك في النشرة"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-brand text-[#faf7f0] transition-colors hover:bg-emerald-hover disabled:opacity-60"
                    suppressHydrationWarning
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                {status === "error" && (
                  <p className="text-[11px] text-red-600 dark:text-red-400">{feedback}</p>
                )}
              </form>
            )}
          </div>
        </div>

        <IslamicDivider className="my-7" />

        <div className="flex flex-col items-center justify-between gap-2 text-center text-xs text-ink-muted sm:flex-row">
          <p>© {new Date().getFullYear()} بوابة القرآن. جميع الحقوق محفوظة.</p>
          <p>صُنع بمحبة وإتقان لخدمة كتاب الله والأمة الإسلامية</p>
        </div>
      </div>
    </footer>
  );
}
