import React from "react";

export function AyahListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-4" role="status" aria-label="جارٍ تجهيز الآيات الكريمة">
      {/* Surah Banner Skeleton */}
      <div className="skeleton-shimmer h-36 w-full rounded-3xl border border-line" />
      <div className="mx-auto skeleton-shimmer h-10 w-64 rounded-full" />

      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-3xl border border-line bg-surface p-5 sm:p-7 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="skeleton-shimmer h-6 w-14 rounded-full" />
              <div className="skeleton-shimmer h-4 w-20 rounded-full" />
            </div>
            <div className="skeleton-shimmer h-9 w-9 rounded-full" />
          </div>
          <div className="space-y-3 pt-1">
            <div className="skeleton-shimmer h-8 w-full rounded-xl" />
            <div
              className="skeleton-shimmer h-8 rounded-xl"
              style={{ width: `${idx % 2 === 0 ? 84 : 68}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MushafPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="جارٍ تجهيز صفحة المصحف"
      className="mx-auto max-w-2xl rounded-[2rem] border-2 border-line-gold bg-surface p-6 sm:p-10 space-y-5 shadow-lg"
    >
      <div className="flex items-center justify-between">
        <div className="skeleton-shimmer h-5 w-24 rounded-full" />
        <div className="skeleton-shimmer h-5 w-24 rounded-full" />
      </div>
      <div className="skeleton-shimmer h-16 w-full rounded-2xl" />
      <div className="space-y-3.5 py-2">
        {Array.from({ length: 10 }).map((_, idx) => (
          <div
            key={idx}
            className="skeleton-shimmer h-7 rounded-lg"
            style={{ width: idx === 9 ? "62%" : "100%" }}
          />
        ))}
      </div>
      <div className="mx-auto skeleton-shimmer h-8 w-20 rounded-full" />
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="جارٍ التحميل"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-3xl border border-line bg-surface p-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="skeleton-shimmer h-16 w-16 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton-shimmer h-5 w-3/4 rounded-lg" />
              <div className="skeleton-shimmer h-4 w-1/2 rounded-full" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="skeleton-shimmer h-3.5 w-full rounded-md" />
            <div className="skeleton-shimmer h-3.5 w-5/6 rounded-md" />
          </div>
          <div className="skeleton-shimmer h-11 w-full rounded-2xl" />
        </div>
      ))}
    </div>
  );
}
