"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toPng } from "html-to-image";
import QRCode from "qrcode";
import {
  X,
  Share2,
  Image as ImageIcon,
  FileText,
  Loader2,
  Download,
  Copy,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { ShareCardTemplate } from "./ShareCardTemplate";
import {
  buildShareFileName,
  buildShareText,
  buildShareTitle,
  getExplanationMeta,
  type SharePayload,
} from "./types";

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  payload: SharePayload;
}

export function ShareDialog({ open, onClose, payload }: ShareDialogProps) {
  const { showToast } = useUser();
  const cardRef = useRef<HTMLDivElement>(null);

  const [includeExplanation, setIncludeExplanation] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [imageState, setImageState] = useState<{
    key: string;
    url: string;
    error: boolean;
  }>({ key: "", url: "", error: false });
  const [sharingImage, setSharingImage] = useState(false);
  const [sharingText, setSharingText] = useState(false);
  const [regenNonce, setRegenNonce] = useState(0);

  const explanationMeta = useMemo(() => getExplanationMeta(payload), [payload]);

  const pageUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return payload.shareUrl || "https://quran-gules-nine.vercel.app";
    }
    if (payload.shareUrl) {
      try {
        return new URL(payload.shareUrl, window.location.origin).toString();
      } catch {
        return window.location.href;
      }
    }
    return window.location.href;
  }, [payload.shareUrl]);

  const payloadKey =
    payload.type === "ayah"
      ? `a:${payload.surahNumber ?? ""}:${payload.ayahNumber}:${payload.explanation?.length ?? 0}`
      : payload.type === "hadith"
      ? `h:${payload.bookNameAr}:${payload.hadithNumber}:${payload.explanation?.length ?? 0}`
      : `s:${payload.titleAr ?? ""}:${payload.text.slice(0, 24)}:${payload.virtue?.length ?? 0}`;

  const renderKey = `${payloadKey}|${pageUrl}|${includeExplanation}|${qrDataUrl}|${regenNonce}`;
  const generating = open && imageState.key !== renderKey;
  const previewDataUrl = imageState.key === renderKey ? imageState.url : "";
  const genError = imageState.key === renderKey && imageState.error;

  const formattedText = useMemo(
    () => buildShareText(payload, includeExplanation, pageUrl),
    [payload, includeExplanation, pageUrl]
  );

  // Close on Escape while open
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  // Generate QR code for current page URL
  useEffect(() => {
    if (!open) return;
    let active = true;
    QRCode.toDataURL(pageUrl, {
      width: 140,
      margin: 1,
      color: {
        dark: "#095440",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [open, pageUrl]);

  // Generate PNG preview via html-to-image
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const run = async () => {
      try {
        if (typeof document !== "undefined" && "fonts" in document) {
          await document.fonts.ready;
        }
        // Let DOM + QR <img> paint cleanly before capturing
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });
        if (cancelled || !cardRef.current) return;

        const dataUrl = await toPng(cardRef.current, {
          quality: 0.95,
          cacheBust: true,
          skipFonts: false,
          pixelRatio: 2,
          backgroundColor: "#fcfaf4",
          style: {
            position: "relative",
            left: "0",
            top: "0",
            margin: "0",
          },
        });
        if (!cancelled) {
          setImageState({ key: renderKey, url: dataUrl, error: false });
        }
      } catch {
        if (!cancelled) {
          setImageState({ key: renderKey, url: "", error: true });
        }
      }
    };

    const timer = setTimeout(run, 60);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, renderKey]);

  const triggerImageDownload = useCallback(
    (dataUrl: string, fileName: string) => {
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("تم تنزيل بطاقة المشاركة بنجاح", "success");
    },
    [showToast]
  );

  const handleShareImage = async () => {
    if (!previewDataUrl || generating) return;
    setSharingImage(true);
    const fileName = buildShareFileName(payload);
    const title = buildShareTitle(payload);

    try {
      const response = await fetch(previewDataUrl);
      const blob = await response.blob();
      const file = new File([blob], fileName, { type: "image/png" });

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            title,
            files: [file],
          });
          return;
        } catch (err) {
          if ((err as Error)?.name === "AbortError") {
            return;
          }
          // Fall back to automatic download if native share failed
        }
      }

      triggerImageDownload(previewDataUrl, fileName);
    } catch {
      triggerImageDownload(previewDataUrl, fileName);
    } finally {
      setSharingImage(false);
    }
  };

  const handleShareText = async () => {
    setSharingText(true);
    const title = buildShareTitle(payload);

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({
            title,
            text: formattedText,
          });
          return;
        } catch (err) {
          if ((err as Error)?.name === "AbortError") {
            return;
          }
          // Fall through to clipboard copy
        }
      }

      await navigator.clipboard.writeText(formattedText);
      showToast("تم نسخ النص للمشاركة", "success");
    } catch {
      showToast("تعذّر نسخ النص التلقائي", "error");
    } finally {
      setSharingText(false);
    }
  };

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* Off-screen template for PNG generation */}
      <ShareCardTemplate
        ref={cardRef}
        payload={payload}
        includeExplanation={includeExplanation}
        qrDataUrl={qrDataUrl}
        pageUrl={pageUrl}
      />

      {/* Accessible RTL Share Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-dialog-title"
        dir="rtl"
        className="fixed inset-0 z-[65] flex items-center justify-center bg-black/45 p-3 sm:p-5 backdrop-blur-xs"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="animate-fade-up flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-line-gold bg-surface shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-line bg-gradient-to-l from-emerald-subtle/60 via-surface to-gold-subtle/45 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-brand text-white shadow-xs">
                <Share2 className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 id="share-dialog-title" className="text-base font-bold text-ink sm:text-lg">
                  مشاركة المحتوى
                </h2>
                <p className="text-xs text-ink-muted line-clamp-1">{buildShareTitle(payload)}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة المشاركة"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary transition-colors hover:border-line-gold hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Dialog Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Optional Explanation / Virtue Toggle */}
            {explanationMeta.hasExplanation && (
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line-gold bg-gold-subtle/40 px-4 py-3 transition-colors hover:bg-gold-subtle/65">
                <span className="flex items-center gap-2 text-xs sm:text-sm font-bold text-ink">
                  <Sparkles className="h-4 w-4 shrink-0 text-gold-strong" />
                  <span>{explanationMeta.toggleLabel}</span>
                </span>
                <input
                  type="checkbox"
                  checked={includeExplanation}
                  onChange={(e) => setIncludeExplanation(e.target.checked)}
                  className="h-4.5 w-4.5 rounded border-line-gold accent-[#0d7358] cursor-pointer"
                />
              </label>
            )}

            {/* Two Columns: Designed Image | Text Only */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Column 1: Designed Image */}
              <section className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-surface-soft/55 p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-brand">
                      <ImageIcon className="h-4 w-4" />
                      <span>صورة مصممة</span>
                    </h3>
                    <span className="rounded-full bg-emerald-subtle px-2.5 py-0.5 text-[11px] font-semibold text-emerald-brand">
                      PNG عالية الدقة
                    </span>
                  </div>

                  {/* Live Preview Frame */}
                  <div className="relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-2xl border border-line-gold bg-canvas p-2.5">
                    {generating ? (
                      <div className="flex flex-col items-center gap-2.5 py-10 text-center">
                        <Loader2 className="h-7 w-7 animate-spin text-emerald-brand" />
                        <span className="text-xs font-semibold text-ink-muted">
                          جاري تصميم البطاقة...
                        </span>
                      </div>
                    ) : genError || !previewDataUrl ? (
                      <div className="flex flex-col items-center gap-2.5 py-10 text-center">
                        <p className="text-xs font-medium text-ink-muted">
                          تعذّر توليد معاينة الصورة
                        </p>
                        <button
                          type="button"
                          onClick={() => setRegenNonce((n) => n + 1)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-gold bg-surface px-3.5 text-xs font-semibold text-emerald-brand hover:bg-emerald-subtle"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>إعادة المحاولة</span>
                        </button>
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewDataUrl}
                        alt={`معاينة بطاقة ${buildShareTitle(payload)}`}
                        className="max-h-[340px] w-full rounded-xl object-contain shadow-sm"
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={generating || !previewDataUrl || sharingImage}
                    onClick={handleShareImage}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-brand px-4 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-hover disabled:opacity-50"
                  >
                    {sharingImage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                    <span>مشاركة الصورة</span>
                  </button>

                  {previewDataUrl && !generating && (
                    <button
                      type="button"
                      onClick={() =>
                        triggerImageDownload(previewDataUrl, buildShareFileName(payload))
                      }
                      aria-label="تنزيل الصورة"
                      title="تنزيل الصورة"
                      className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-2xl border border-line-gold bg-surface text-emerald-brand transition-colors hover:bg-emerald-subtle"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </section>

              {/* Column 2: Text Only */}
              <section className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-surface-soft/55 p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-gold-strong">
                      <FileText className="h-4 w-4" />
                      <span>نص فقط</span>
                    </h3>
                    <span className="rounded-full bg-gold-subtle px-2.5 py-0.5 text-[11px] font-semibold text-gold-strong">
                      مع المصدر والرابط
                    </span>
                  </div>

                  <div className="max-h-[340px] min-h-[240px] overflow-y-auto rounded-2xl border border-line bg-surface p-4 text-right">
                    <p className="whitespace-pre-line text-xs sm:text-sm leading-[1.9] text-ink">
                      {formattedText}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={sharingText}
                  onClick={handleShareText}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-line-gold bg-gold-subtle px-4 text-xs sm:text-sm font-bold text-gold-strong transition-colors hover:bg-gold hover:text-[#14221d] disabled:opacity-50"
                >
                  {sharingText ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>مشاركة النص</span>
                </button>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
