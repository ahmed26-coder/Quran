"use client";

import React, { useState } from "react";
import { Share2 } from "lucide-react";
import { ShareDialog } from "./ShareDialog";
import type {
  ShareAyahData,
  ShareHadithData,
  SharePayload,
  ShareSupplicationData,
} from "./types";

export { ShareDialog } from "./ShareDialog";
export { ShareCardTemplate } from "./ShareCardTemplate";
export type {
  ShareAyahData,
  ShareHadithData,
  SharePayload,
  ShareSupplicationData,
} from "./types";

interface TriggerStyleProps {
  label?: string;
  iconOnly?: boolean;
  className?: string;
  ariaLabel?: string;
  stopPropagation?: boolean;
}

function ShareTrigger({
  payload,
  label = "مشاركة",
  iconOnly = false,
  className,
  ariaLabel = "مشاركة",
  stopPropagation = false,
}: TriggerStyleProps & { payload: SharePayload }) {
  const [open, setOpen] = useState(false);

  const defaultClass = iconOnly
    ? "inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-soft text-ink-secondary transition-colors hover:border-line-gold hover:text-ink"
    : "inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface-soft px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-gold hover:text-ink";

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          if (stopPropagation) e.stopPropagation();
          setOpen(true);
        }}
        aria-label={ariaLabel}
        className={className ?? defaultClass}
      >
        <Share2 className="h-4 w-4 shrink-0" />
        {!iconOnly && <span>{label}</span>}
      </button>

      {open && (
        <ShareDialog
          open={open}
          onClose={() => setOpen(false)}
          payload={payload}
        />
      )}
    </>
  );
}

export type ShareAyahProps = Omit<ShareAyahData, "type"> & TriggerStyleProps;

export function ShareAyah({
  text,
  ayahNumber,
  surahNumber,
  surahNameAr,
  juz,
  page,
  explanation,
  explanationTitle,
  shareUrl,
  ...triggerProps
}: ShareAyahProps) {
  return (
    <ShareTrigger
      ariaLabel={`مشاركة ${surahNameAr} الآية ${ayahNumber}`}
      {...triggerProps}
      payload={{
        type: "ayah",
        text,
        ayahNumber,
        surahNumber,
        surahNameAr,
        juz,
        page,
        explanation,
        explanationTitle,
        shareUrl,
      }}
    />
  );
}

export type ShareHadithProps = Omit<ShareHadithData, "type"> & TriggerStyleProps;

export function ShareHadith({
  text,
  bookNameAr,
  hadithNumber,
  gradeAr,
  chapterNameAr,
  narratorAr,
  explanation,
  shareUrl,
  ...triggerProps
}: ShareHadithProps) {
  return (
    <ShareTrigger
      ariaLabel="مشاركة الحديث"
      {...triggerProps}
      payload={{
        type: "hadith",
        text,
        bookNameAr,
        hadithNumber,
        gradeAr,
        chapterNameAr,
        narratorAr,
        explanation,
        shareUrl,
      }}
    />
  );
}

export type ShareSupplicationProps = Omit<ShareSupplicationData, "type"> &
  TriggerStyleProps;

export function ShareSupplication({
  titleAr,
  text,
  source,
  virtue,
  repeatCount,
  shareUrl,
  ...triggerProps
}: ShareSupplicationProps) {
  return (
    <ShareTrigger
      ariaLabel="مشاركة الذكر"
      {...triggerProps}
      payload={{
        type: "supplication",
        titleAr,
        text,
        source,
        virtue,
        repeatCount,
        shareUrl,
      }}
    />
  );
}
