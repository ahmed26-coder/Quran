"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpen,
  Headphones,
  Heart,
  LayoutGrid,
  X,
  Clock,
  ScrollText,
  Trophy,
  User,
  HelpCircle,
  ChevronLeft,
} from "lucide-react";
import { useUser } from "@/context/UserContext";

const MORE_ITEMS = [
  { href: "/prayer-times", label: "مواقيت الصلاة", desc: "العد التنازلي وطريقة الحساب والتنبيهات", icon: Clock },
  { href: "/hadith", label: "الأحاديث النبوية", desc: "مختارات صحيحة مع الشرح الميسر", icon: ScrollText },
  { href: "/quiz", label: "الاختبارات القرآنية", desc: "اختبر معرفتك بالسور والآيات والتجويد", icon: Trophy },
  { href: "/account", label: "مفضلتي وتقدمي", desc: "الآيات والقراء والأذكار المحفوظة محلياً", icon: User },
  { href: "/contact", label: "تواصل والأسئلة الشائعة", desc: "أرسل اقتراحك أو تصفح الإجابات", icon: HelpCircle },
];

export function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    if (!moreOpen) return;

    const scrollY = window.scrollY;
    const body = document.body;
    const previousStyles = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
    };

    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";

    return () => {
      body.style.overflow = previousStyles.overflow;
      body.style.position = previousStyles.position;
      body.style.top = previousStyles.top;
      body.style.width = previousStyles.width;
      const root = document.documentElement;
      const previousScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      root.style.scrollBehavior = previousScrollBehavior;
    };
  }, [moreOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isMoreActive = MORE_ITEMS.some((m) => isActive(m.href));

  return (
    <>
      <nav
        aria-label="التنقل السفلي للجوال"
        className="glass-header pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line border-b-0 md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
          {[
            { href: "/", label: "الرئيسية", icon: Home },
            { href: "/quran", label: "القرآن", icon: BookOpen },
            { href: "/sheikhs", label: "الاستماع", icon: Headphones },
            { href: "/supplications", label: "الأذكار", icon: Heart },
          ].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMoreOpen(false)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors ${
                  active ? "text-emerald-brand" : "text-ink-muted hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-emerald-subtle" : ""
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.2 : 1.8} />
                </span>
                <span className={`text-[11px] leading-tight ${active ? "font-bold" : "font-medium"}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            aria-label="فتح قائمة المزيد"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors ${
              isMoreActive || moreOpen ? "text-emerald-brand" : "text-ink-muted hover:text-ink"
            }`}
          >
            <span
              className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                isMoreActive || moreOpen ? "bg-emerald-subtle" : ""
              }`}
            >
              <LayoutGrid className="h-[19px] w-[19px]" strokeWidth={isMoreActive ? 2.2 : 1.8} />
            </span>
            <span className={`text-[11px] leading-tight ${isMoreActive ? "font-bold" : "font-medium"}`}>
              المزيد
            </span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet Drawer for "المزيد" */}
      {moreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="قائمة المزيد"
          className="fixed inset-0 z-[55] flex items-end justify-center bg-black/50 backdrop-blur-xs md:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMoreOpen(false);
          }}
        >
          <div className="animate-fade-up pb-safe max-h-[85dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-[2rem] border-t border-line-gold bg-surface px-5 pb-6 pt-3 shadow-2xl">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line-strong" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-ink">استكشف المزيد</h2>
                <p className="text-xs text-ink-muted">
                  {user ? `مرحباً، ${user.name}` : "كل الميزات متاحة مجاناً وتُحفظ على جهازك"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="إغلاق القائمة"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-soft text-ink-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              {MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex min-h-[56px] items-center justify-between rounded-2xl border px-4 py-3 transition-colors ${
                      active
                        ? "border-line-gold bg-emerald-subtle"
                        : "border-line bg-surface-soft/60 hover:bg-surface-soft"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-brand/10 text-emerald-brand">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-ink">{item.label}</div>
                        <div className="text-xs text-ink-muted">{item.desc}</div>
                      </div>
                    </div>
                    <ChevronLeft className="h-4 w-4 text-ink-muted shrink-0" />
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-ink-muted">
              <Link href="/privacy" onClick={() => setMoreOpen(false)} className="hover:text-ink">
                سياسة الخصوصية
              </Link>
              <span>•</span>
              <Link href="/terms" onClick={() => setMoreOpen(false)} className="hover:text-ink">
                شروط الخدمة
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
