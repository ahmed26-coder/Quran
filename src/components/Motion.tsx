"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Lightweight GPU-accelerated scroll reveal wrapper (respects prefers-reduced-motion)
 */
export function ScrollReveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const id = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={`${visible ? "reveal-visible" : "reveal-hidden"} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Live 4-bar audio equalizer wave shown when a recitation is actively playing
 */
export function AudioWave({
  className = "h-3.5",
  barClassName = "bg-emerald-brand",
}: {
  className?: string;
  barClassName?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[2px] ${className}`}
    >
      {[0, 180, 90, 260].map((delay, i) => (
        <span
          key={i}
          className={`w-[2.5px] h-full rounded-full animate-wave-bar ${barClassName}`}
          style={{
            animationDelay: `${delay}ms`,
            animationDuration: `${740 + i * 110}ms`,
          }}
        />
      ))}
    </span>
  );
}

/**
 * Slow rotating geometric Islamic star medallion for soft light-mode ambiance
 */
export function FloatingStar({ className = "h-44 w-44" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none animate-spin-slow ${className}`}
    >
      <g stroke="currentColor" strokeWidth="1" opacity="0.28">
        <rect x="38" y="38" width="104" height="104" rx="8" />
        <rect
          x="38"
          y="38"
          width="104"
          height="104"
          rx="8"
          transform="rotate(45 90 90)"
        />
        <rect
          x="52"
          y="52"
          width="76"
          height="76"
          rx="6"
          transform="rotate(22.5 90 90)"
        />
        <circle cx="90" cy="90" r="68" strokeDasharray="3 5" />
        <circle cx="90" cy="90" r="24" />
      </g>
    </svg>
  );
}
