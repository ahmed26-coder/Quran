import React from "react";
import { toArabicDigits } from "@/lib/arabic";

/**
 * Custom luminous Islamic 8-point Rub el Hizb brand emblem for بوابة القرآن
 */
export function PortalLogo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="15" fill="url(#qpLogoGrad)" />
      <rect
        x="1.25"
        y="1.25"
        width="45.5"
        height="45.5"
        rx="13.75"
        stroke="#F1DFB5"
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
      {/* Rotated geometric 8-point star (Rub el Hizb) */}
      <rect
        x="12.5"
        y="12.5"
        width="23"
        height="23"
        rx="3"
        stroke="#F5E3B8"
        strokeWidth="1.5"
        opacity="0.95"
      />
      <rect
        x="12.5"
        y="12.5"
        width="23"
        height="23"
        rx="3"
        transform="rotate(45 24 24)"
        stroke="#F5E3B8"
        strokeWidth="1.5"
        opacity="0.95"
      />
      {/* Open Mushaf subtle emblem in center */}
      <path
        d="M17.2 21.5C19.3 20.4 21.9 20.8 24 22.4C26.1 20.8 28.7 20.4 30.8 21.5V28.5C28.7 27.4 26.1 27.8 24 29.2C21.9 27.8 19.3 27.4 17.2 28.5V21.5Z"
        fill="#FFFFFF"
        fillOpacity="0.97"
      />
      <path d="M24 22.4V29.2" stroke="#0D7358" strokeWidth="1.35" />
      <circle cx="24" cy="17.2" r="1.5" fill="#F5E3B8" />
      <defs>
        <linearGradient id="qpLogoGrad" x1="2" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#169270" />
          <stop offset="1" stopColor="#0A5C46" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Low-opacity geometric divider between calm spiritual sections
 */
export function IslamicDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 py-2 select-none ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-[160px] bg-gradient-to-l from-gold/55 to-transparent" />
      <span className="h-1.5 w-1.5 rotate-45 rounded-[2px] bg-gold/60" />
      <svg viewBox="0 0 28 28" className="h-5 w-5 text-gold" fill="none">
        <path
          d="M14 2L17 11L26 14L17 17L14 26L11 17L2 14L11 11L14 2Z"
          stroke="currentColor"
          strokeWidth="1.3"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <circle cx="14" cy="14" r="2.2" fill="currentColor" />
      </svg>
      <span className="h-1.5 w-1.5 rotate-45 rounded-[2px] bg-gold/60" />
      <span className="h-px flex-1 max-w-[160px] bg-gradient-to-r from-gold/55 to-transparent" />
    </div>
  );
}

/**
 * Ornate gold end-of-ayah rosette with Eastern Arabic numeral
 */
export function AyahRosette({
  number,
  active = false,
  size = "md",
}: {
  number: number;
  active?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const dim =
    size === "sm"
      ? "h-7 w-7 text-[11px]"
      : size === "lg"
      ? "h-10 w-10 text-sm"
      : "h-8 w-8 text-xs";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center align-middle select-none mx-1.5 transition-transform duration-200 ${
        active ? "scale-110" : ""
      } ${dim}`}
      aria-label={`آية رقم ${number}`}
    >
      <svg
        viewBox="0 0 40 40"
        className={`absolute inset-0 h-full w-full transition-colors ${
          active ? "text-emerald-brand" : "text-gold"
        }`}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M20 2.5L24.5 7.5L31.2 6.8L32.5 13.5L37.5 18L34.5 24L36.2 30.5L29.8 32.5L26 37.8L20 35.2L14 37.8L10.2 32.5L3.8 30.5L5.5 24L2.5 18L7.5 13.5L8.8 6.8L15.5 7.5L20 2.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity={active ? "0.22" : "0.14"}
        />
        <circle cx="20" cy="20" r="12.5" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      </svg>
      <span
        className={`relative z-10 font-sans font-bold leading-none tabular-nums ${
          active ? "text-emerald-brand" : "text-ink"
        }`}
      >
        {toArabicDigits(number)}
      </span>
    </span>
  );
}

/**
 * Luminous light-mode illuminated ornamental Surah header banner
 */
export function SurahCartouche({
  nameAr,
  revelationType,
  ayahCount,
  juzStart,
  pageStart,
}: {
  nameAr: string;
  revelationType: string;
  ayahCount: number;
  juzStart: number;
  pageStart: number;
}) {
  return (
    <div className="luminous-islamic-banner relative overflow-hidden rounded-[2rem] border border-line-gold px-6 py-7 text-center shadow-sm">
      <div className="islamic-pattern-bg pointer-events-none absolute inset-0 opacity-75" />
      {/* Corner Islamic brackets */}
      <span className="pointer-events-none absolute top-3 right-3 h-5 w-5 rounded-tr-xl border-t-2 border-r-2 border-gold/70" />
      <span className="pointer-events-none absolute top-3 left-3 h-5 w-5 rounded-tl-xl border-t-2 border-l-2 border-gold/70" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 rounded-br-xl border-b-2 border-r-2 border-gold/70" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 rounded-bl-xl border-b-2 border-l-2 border-gold/70" />

      <div className="pointer-events-none absolute inset-x-10 top-3 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
      <div className="pointer-events-none absolute inset-x-10 bottom-3 h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />

      <div className="relative z-10 flex flex-col items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface/85 px-3.5 py-1 text-xs font-semibold text-gold-strong shadow-2xs">
          {revelationType === "meccan" ? "مكية" : "مدنية"} • {toArabicDigits(ayahCount)} آية
        </span>
        <h2 className="font-quran text-3xl sm:text-4xl lg:text-[2.6rem] font-normal tracking-normal text-emerald-brand py-1">
          {nameAr}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-ink-secondary">
          <span className="rounded-full bg-emerald-subtle px-2.5 py-0.5 text-emerald-brand">
            الجزء {toArabicDigits(juzStart)}
          </span>
          <span aria-hidden="true" className="text-gold">◆</span>
          <span className="rounded-full bg-gold-subtle px-2.5 py-0.5 text-gold-strong">
            صفحة {toArabicDigits(pageStart)}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Refined Islamic monogram avatar for live MP3 Quran reciters without portraits
 */
const AVATAR_TONES = [
  "from-[#e2f5ed] via-[#d2efe3] to-[#f9eed1] text-[#0b664d]",
  "from-[#fcf2d8] via-[#f7e7be] to-[#e4f4ec] text-[#8d6319]",
  "from-[#e3f3f6] via-[#d4ebf0] to-[#f4efe1] text-[#0e5e6f]",
  "from-[#e8f5e9] via-[#d8eedb] to-[#f8ecd2] text-[#17643b]",
];

export function ReciterMonogram({
  nameAr,
  seedKey,
  sizeClass = "h-20 w-20 text-xl",
}: {
  nameAr: string;
  seedKey: string;
  sizeClass?: string;
}) {
  const cleaned = nameAr.replace(/^(الشيخ|القارئ)\s+/u, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`
      : cleaned.slice(0, 2) || "ق";

  let hash = 0;
  for (let i = 0; i < seedKey.length; i++) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) % AVATAR_TONES.length;
  }
  const tone = AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${tone} ${sizeClass} select-none`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 80 80"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        fill="none"
      >
        <rect x="18" y="18" width="44" height="44" rx="4" stroke="currentColor" strokeWidth="1.2" />
        <rect
          x="18"
          y="18"
          width="44"
          height="44"
          rx="4"
          transform="rotate(45 40 40)"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <span className="relative z-10 font-display font-bold tracking-tight">
        {initials}
      </span>
    </div>
  );
}
