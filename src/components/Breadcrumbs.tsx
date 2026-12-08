"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  backHref = "/",
  backLabel = "رجوع",
}: {
  items: BreadcrumbItem[];
  backHref?: string;
  backLabel?: string;
}) {
  const router = useRouter();

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <nav aria-label="مسار التنقل" className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm">
        <Link
          href="/"
          className="text-ink-muted transition-colors hover:text-emerald-brand"
        >
          الرئيسية
        </Link>
        {items.map((item, idx) => (
          <React.Fragment key={`${item.label}-${idx}`}>
            <ChevronLeft className="h-3.5 w-3.5 text-ink-muted/70 shrink-0" aria-hidden="true" />
            {item.href ? (
              <Link
                href={item.href}
                className="text-ink-muted transition-colors hover:text-emerald-brand"
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-ink" aria-current="page">
                {item.label}
              </span>
            )}
          </React.Fragment>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => {
          if (window.history.length > 1) {
            router.back();
          } else {
            router.push(backHref);
          }
        }}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-gold hover:text-ink"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        <span>{backLabel}</span>
      </button>
    </div>
  );
}
