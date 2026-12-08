"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, HelpCircle, ChevronDown, ChevronUp, Loader2 } from "lucide-react";

const FAQS = [
  {
    q: "هل أحتاج إلى إنشاء حساب لقراءة القرآن أو حفظ المفضلة؟",
    a: "إطلاقاً! لا توجد أي ميزة مقيّدة بحساب. جميع مفضلاتك (الآيات، القراء، الأذكار، الأحاديث)، وآخر موضع قراءة، وتقدم الختمة، وعدّاد الأذكار، ونتائج الاختبارات تُحفظ فوراً في متصفحك (LocalStorage)، ويمكنك تصدير واستيراد نسخة احتياطية JSON في أي وقت من صفحة «مفضلتي».",
  },
  {
    q: "ما مصدر نص القرآن الكريم والتفسير والتلاوات والأذكار والأحاديث؟",
    a: "تعتمد المنصة على AlQuran Cloud API v1 كمصدر رئيسي للسور والآيات وصفحات المصحف وجميع التفاسير العربية المتاحة (الميسّر، الوسيط، البغوي، القرطبي، وتنوير المقباس من تفسير ابن عباس)، وAudio Quran CDN / MP3 Quran API للتلاوات، وSupplications API / Azkar API للأدعية والأذكار، وHadith API للمكتبة الحديثية.",
  },
  {
    q: "كيف أضبط مواقيت الصلاة حسب مدينتي وطريقة الحساب؟",
    a: "من صفحة «مواقيت الصلاة» أو عبر أيقونة تحديد الموقع في الشريط السريع بالصفحة الرئيسية يمكنك اختيار مدينتك من القائمة أو استخدام GPS، كما يمكنك تبديل طريقة الحساب (أم القرى، الهيئة المصرية، رابطة العالم الإسلامي وغيرها).",
  },
  {
    q: "هل يستمر الصوت عند الانتقال بين صفحات الموقع؟",
    a: "نعم، يعمل المشغّل الصوتي المصغّر (Mini Player) بشكل مستمر أسفل الشاشة أثناء تنقلك بين القرآن والأذكار والشيوخ والمواقيت، ويتابع تظليل الآية الحالية داخل صفحة القرآن تلقائياً.",
  },
  {
    q: "كيف أختار التفسير الذي أريد قراءته أو أقارن بين التفاسير؟",
    a: "في صفحة القرآن الكريم ستجد شريط التفاسير يضم جميع التفاسير العربية المتاحة من AlQuran Cloud (الميسّر، الوسيط، البغوي، القرطبي، وتنوير المقباس من تفسير ابن عباس). يمكنك عرض التفسير مباشرة أسفل كل آية، أو الضغط على أي آية لفتح لوحة التفسير والتبديل بينها أو اختيار «قارن الكل»، ويُحفظ اختيارك محلياً على جهازك.",
  },
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "تعذّر إرسال الرسالة");
      } else {
        setStatus("done");
        setFeedback(data.message ?? "تم استلام رسالتك بنجاح.");
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setStatus("error");
      setFeedback("حدث خطأ في الاتصال، حاول مرة أخرى.");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Contact Form */}
      <section className="portal-card rounded-[2rem] p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink">أرسل لنا رسالة</h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted">
            نرحب بمقترحاتك وملاحظاتك أو الإبلاغ عن أي خلل تقني لتحسين المنصة.
          </p>
        </div>

        {status === "done" ? (
          <div className="rounded-3xl border border-line-gold bg-emerald-subtle p-6 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-brand" />
            <p className="text-sm font-bold text-emerald-brand">{feedback}</p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="inline-flex min-h-[42px] items-center rounded-full bg-surface px-5 text-xs font-semibold text-ink border border-line"
            >
              إرسال رسالة أخرى
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                  الاسم
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-line bg-surface-soft px-4 text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                  البريد الإلكتروني
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-line bg-surface-soft px-4 text-left text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="c-subject" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                الموضوع
              </label>
              <input
                id="c-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="اقتراح ميزة، ملاحظة على التلاوة..."
                className="h-12 w-full rounded-2xl border border-line bg-surface-soft px-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="c-msg" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                الرسالة
              </label>
              <textarea
                id="c-msg"
                required
                rows={4}
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="اكتب رسالتك هنا..."
                className="w-full rounded-2xl border border-line bg-surface-soft p-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:bg-surface focus:outline-none"
              />
            </div>

            {status === "error" && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{feedback}</p>
            )}

            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-emerald-brand px-6 text-sm font-bold text-[#faf7f0] hover:bg-emerald-hover disabled:opacity-60"
            >
              {status === "loading" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>إرسال الرسالة</span>
            </button>
          </form>
        )}
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="portal-card rounded-[2rem] p-6 sm:p-8 space-y-4 scroll-mt-24">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-gold-strong" />
          <h2 className="text-xl font-bold text-ink">الأسئلة الشائعة</h2>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-line bg-surface-soft/60"
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-right text-sm font-bold text-ink hover:bg-surface-soft"
                >
                  <span>{item.q}</span>
                  {open ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-emerald-brand" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
                  )}
                </button>
                {open && (
                  <div className="border-t border-line bg-surface px-4 py-3.5 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
