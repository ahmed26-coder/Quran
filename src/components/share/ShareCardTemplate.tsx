"use client";

import React from "react";
import { BookOpen, Quote, Sparkles } from "lucide-react";
import { stripLeadingBasmalah, toArabicDigits } from "@/lib/arabic";
import { getExplanationMeta, resolveShareSurahName, type SharePayload } from "./types";

interface ShareCardTemplateProps {
  payload: SharePayload;
  includeExplanation: boolean;
  qrDataUrl: string;
  pageUrl: string;
}

const CARD_PATTERN_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Cg fill='none' stroke='%23cfa049' stroke-width='0.85' opacity='0.18'%3E%3Cpath d='M48 8 L58 38 L88 48 L58 58 L48 88 L38 58 L8 48 L38 38 Z'/%3E%3Crect x='26' y='26' width='44' height='44' transform='rotate(45 48 48)'/%3E%3Ccircle cx='48' cy='48' r='10'/%3E%3C/g%3E%3C/svg%3E")`;

const MAX_IMAGE_EXPLANATION_CHARS = 420;

function formatImageExplanation(text: string): string {
  const clean = text.trim();
  if (clean.length <= MAX_IMAGE_EXPLANATION_CHARS) return clean;
  return `${clean.slice(0, MAX_IMAGE_EXPLANATION_CHARS).trim()}...`;
}

function getDisplayHost(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.host + (parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "");
  } catch {
    return "بوابة القرآن";
  }
}

function OrnamentalDivider() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        margin: "2px 0",
      }}
    >
      <span
        style={{
          height: "1px",
          flex: 1,
          maxWidth: "120px",
          background: "linear-gradient(to left, rgba(207, 160, 73, 0.7), transparent)",
        }}
      />
      <span
        style={{
          width: "5px",
          height: "5px",
          transform: "rotate(45deg)",
          backgroundColor: "rgba(207, 160, 73, 0.65)",
          borderRadius: "1px",
        }}
      />
      <svg viewBox="0 0 28 28" style={{ width: "16px", height: "16px" }} fill="none">
        <path
          d="M14 2L17 11L26 14L17 17L14 26L11 17L2 14L11 11L14 2Z"
          stroke="#cfa049"
          strokeWidth="1.4"
          fill="#cfa049"
          fillOpacity="0.18"
        />
        <circle cx="14" cy="14" r="2.2" fill="#0d7358" />
      </svg>
      <span
        style={{
          width: "5px",
          height: "5px",
          transform: "rotate(45deg)",
          backgroundColor: "rgba(207, 160, 73, 0.65)",
          borderRadius: "1px",
        }}
      />
      <span
        style={{
          height: "1px",
          flex: 1,
          maxWidth: "120px",
          background: "linear-gradient(to right, rgba(207, 160, 73, 0.7), transparent)",
        }}
      />
    </div>
  );
}

export const ShareCardTemplate = React.forwardRef<HTMLDivElement, ShareCardTemplateProps>(
  function ShareCardTemplate({ payload, includeExplanation, qrDataUrl, pageUrl }, ref) {
    const explanationMeta = getExplanationMeta(payload);
    const showExplanation = includeExplanation && explanationMeta.hasExplanation;
    const displayHost = getDisplayHost(pageUrl);

    const fontAmiri = 'var(--font-amiri-quran), var(--font-amiri), "Amiri", Georgia, serif';
    const fontLiterary = 'var(--font-amiri), "Amiri", Georgia, serif';
    const fontTajawal = 'var(--font-tajawal), "Tajawal", var(--font-ibm-arabic), sans-serif';

    const categoryLabel =
      payload.type === "ayah"
        ? "القرآن الكريم"
        : payload.type === "hadith"
        ? "السنة النبوية المطهرة"
        : "الأذكار والأدعية المأثورة";

    return (
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none select-none"
      >
        <div
          ref={ref}
          dir="rtl"
          style={{
            position: "relative",
            width: "680px",
            fontFamily: fontTajawal,
            backgroundColor: "#fcfaf4",
            color: "#102a22",
            boxSizing: "border-box",
          }}
        >
          {/* Outer Luminous Frame */}
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: "28px",
              border: "2px solid #cfa049",
              background:
                "radial-gradient(circle at 86% 10%, rgba(24, 152, 117, 0.16) 0%, transparent 45%), radial-gradient(circle at 12% 88%, rgba(207, 160, 73, 0.22) 0%, transparent 48%), linear-gradient(145deg, #ffffff 0%, #fcfaf4 52%, #e9f6f0 100%)",
              padding: "18px",
              boxSizing: "border-box",
            }}
          >
            {/* Geometric 8-point SVG Pattern Background */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: CARD_PATTERN_BG,
                backgroundSize: "96px 96px",
                opacity: 0.9,
                pointerEvents: "none",
              }}
            />

            {/* Inner Illuminated Parchment Container */}
            <div
              style={{
                position: "relative",
                zIndex: 1,
                borderRadius: "22px",
                border: "1px solid rgba(13, 115, 88, 0.22)",
                backgroundColor: "rgba(255, 254, 250, 0.9)",
                boxShadow: "0 14px 36px -18px rgba(13, 115, 88, 0.18)",
                overflow: "hidden",
              }}
            >
              {/* Top Emerald & Gold Crown Strip */}
              <div
                style={{
                  background: "linear-gradient(135deg, #095440 0%, #0d7358 58%, #158b6b 100%)",
                  padding: "11px 28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottom: "2px solid #cfa049",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#fcf2da",
                    letterSpacing: "0.01em",
                  }}
                >
                  <Sparkles style={{ width: "14px", height: "14px", color: "#f1dfb5" }} />
                  {categoryLabel}
                </span>

                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#e4f5ee",
                  }}
                >
                  بوابة القرآن
                </span>
              </div>

              {/* Inner Content Body with Corner Rosette Brackets */}
              <div style={{ position: "relative", padding: "26px 30px 22px" }}>
                {/* Corner Brackets */}
                <span
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    width: "18px",
                    height: "18px",
                    borderTop: "2px solid rgba(207, 160, 73, 0.8)",
                    borderRight: "2px solid rgba(207, 160, 73, 0.8)",
                    borderTopRightRadius: "8px",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: "12px",
                    left: "12px",
                    width: "18px",
                    height: "18px",
                    borderTop: "2px solid rgba(207, 160, 73, 0.8)",
                    borderLeft: "2px solid rgba(207, 160, 73, 0.8)",
                    borderTopLeftRadius: "8px",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    bottom: "12px",
                    right: "12px",
                    width: "18px",
                    height: "18px",
                    borderBottom: "2px solid rgba(207, 160, 73, 0.8)",
                    borderRight: "2px solid rgba(207, 160, 73, 0.8)",
                    borderBottomRightRadius: "8px",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    bottom: "12px",
                    left: "12px",
                    width: "18px",
                    height: "18px",
                    borderBottom: "2px solid rgba(207, 160, 73, 0.8)",
                    borderLeft: "2px solid rgba(207, 160, 73, 0.8)",
                    borderBottomLeftRadius: "8px",
                  }}
                />

                {/* ===================== 1. AYAH CARD ===================== */}
                {payload.type === "ayah" && (() => {
                  const surahName = resolveShareSurahName(
                    payload.surahNameAr,
                    payload.surahNumber
                  );
                  const ayahText =
                    typeof payload.surahNumber === "number"
                      ? stripLeadingBasmalah(payload.text, payload.surahNumber, payload.ayahNumber)
                      : payload.text.trim();
                  const showBasmalah =
                    typeof payload.surahNumber === "number"
                      ? payload.surahNumber !== 1 && payload.surahNumber !== 9
                      : true;

                  return (
                    <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                      {/* Illuminated SVG Surah Frame */}
                      <div style={{ display: "flex", justifyContent: "center" }}>
                        <div
                          style={{
                            position: "relative",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: "330px",
                            padding: "11px 44px",
                          }}
                        >
                          <svg
                            viewBox="0 0 360 62"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            style={{
                              position: "absolute",
                              inset: 0,
                              width: "100%",
                              height: "100%",
                            }}
                          >
                            <path
                              d="M34 6H326C333 16 342 23 352 31C342 39 333 46 326 56H34C27 46 18 39 8 31C18 23 27 16 34 6Z"
                              fill="#e4f5ee"
                              stroke="#cfa049"
                              strokeWidth="1.8"
                            />
                            <path
                              d="M39 11H321C327 19 335 25 343 31C335 37 327 43 321 51H39C33 43 25 37 17 31C25 25 33 19 39 11Z"
                              stroke="#0d7358"
                              strokeOpacity="0.35"
                              strokeWidth="1"
                            />
                            <path d="M25 31L29 27L33 31L29 35Z" fill="#cfa049" />
                            <path d="M327 31L331 27L335 31L331 35Z" fill="#cfa049" />
                          </svg>
                          <span
                            style={{
                              position: "relative",
                              zIndex: 1,
                              fontFamily: fontLiterary,
                              fontSize: "25px",
                              fontWeight: 700,
                              color: "#095440",
                            }}
                          >
                            {surahName}
                          </span>
                        </div>
                      </div>

                      {/* Basmalah */}
                      {showBasmalah && (
                        <div
                          style={{
                            textAlign: "center",
                            fontFamily: fontAmiri,
                            fontSize: "21px",
                            color: "#38554c",
                          }}
                        >
                          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                        </div>
                      )}

                      <OrnamentalDivider />

                      {/* Ayah Text Showcase Box */}
                      <div
                        style={{
                          borderRadius: "18px",
                          background:
                            "radial-gradient(circle at 50% 0%, rgba(252, 242, 218, 0.45) 0%, rgba(255, 253, 246, 0.95) 65%)",
                          border: "1px solid rgba(207, 160, 73, 0.36)",
                          padding: "20px 22px",
                        }}
                      >
                        <p
                          style={{
                            fontFamily: fontAmiri,
                            fontSize: ayahText.length > 260 ? "23px" : "28px",
                            lineHeight: 2.25,
                            textAlign: "center",
                            color: "#102a22",
                            margin: 0,
                          }}
                        >
                          {ayahText}
                          <span
                            style={{
                              position: "relative",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              width: "36px",
                              height: "36px",
                              marginRight: "9px",
                              verticalAlign: "middle",
                            }}
                          >
                            <svg
                              viewBox="0 0 40 40"
                              fill="none"
                              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
                            >
                              <path
                                d="M20 2.5L24.5 7.5L31.2 6.8L32.5 13.5L37.5 18L34.5 24L36.2 30.5L29.8 32.5L26 37.8L20 35.2L14 37.8L10.2 32.5L3.8 30.5L5.5 24L2.5 18L7.5 13.5L8.8 6.8L15.5 7.5L20 2.5Z"
                                stroke="#cfa049"
                                strokeWidth="1.6"
                                fill="#cfa049"
                                fillOpacity="0.18"
                              />
                              <circle
                                cx="20"
                                cy="20"
                                r="12.5"
                                stroke="#0d7358"
                                strokeOpacity="0.45"
                                strokeWidth="1"
                              />
                            </svg>
                            <span
                              style={{
                                position: "relative",
                                zIndex: 1,
                                fontFamily: fontTajawal,
                                fontSize: "12px",
                                fontWeight: 700,
                                color: "#095440",
                              }}
                            >
                              {toArabicDigits(payload.ayahNumber)}
                            </span>
                          </span>
                        </p>
                      </div>

                      {/* Optional Tafsir */}
                      {showExplanation && (
                        <div
                          style={{
                            borderRadius: "14px",
                            border: "1px solid rgba(207, 160, 73, 0.45)",
                            background: "linear-gradient(135deg, #fcf2da 0%, #fffdf6 100%)",
                            padding: "13px 18px",
                          }}
                        >
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: 700,
                              color: "#986d1f",
                              marginBottom: "4px",
                            }}
                          >
                            {explanationMeta.label}
                          </div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "13.5px",
                              lineHeight: 1.8,
                              color: "#38554c",
                            }}
                          >
                            {formatImageExplanation(explanationMeta.text)}
                          </p>
                        </div>
                      )}

                      {/* Juz, Page & Ayah Metadata Pills */}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          flexWrap: "wrap",
                          gap: "10px",
                        }}
                      >
                        <span
                          style={{
                            borderRadius: "9999px",
                            backgroundColor: "#e4f5ee",
                            border: "1px solid rgba(13, 115, 88, 0.2)",
                            color: "#095440",
                            padding: "5px 15px",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          الآية {toArabicDigits(payload.ayahNumber)}
                        </span>
                        <span
                          style={{
                            borderRadius: "9999px",
                            backgroundColor: "#fcf2da",
                            border: "1px solid rgba(207, 160, 73, 0.36)",
                            color: "#986d1f",
                            padding: "5px 15px",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          الجزء {toArabicDigits(payload.juz)}
                        </span>
                        <span
                          style={{
                            borderRadius: "9999px",
                            backgroundColor: "#f3f0e6",
                            border: "1px solid rgba(13, 115, 88, 0.14)",
                            color: "#38554c",
                            padding: "5px 15px",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          صفحة {toArabicDigits(payload.page)}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* ===================== 2. HADITH CARD ===================== */}
                {payload.type === "hadith" && (() => {
                  const gradeNorm = payload.gradeAr.trim();
                  const isSahih = gradeNorm.includes("صحيح");
                  const isHasan = gradeNorm.includes("حسن");
                  const gradeBg = isSahih ? "#e4f5ee" : isHasan ? "#fcf2da" : "#f3f0e6";
                  const gradeColor = isSahih ? "#095440" : isHasan ? "#986d1f" : "#38554c";

                  return (
                    <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                      {/* Header Row */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            borderRadius: "9999px",
                            backgroundColor: "#e4f5ee",
                            border: "1px solid rgba(13, 115, 88, 0.22)",
                            padding: "6px 14px",
                            fontSize: "13px",
                            fontWeight: 700,
                            color: "#095440",
                          }}
                        >
                          <BookOpen style={{ width: "16px", height: "16px", color: "#0d7358" }} />
                          حديث نبوي شريف
                        </span>

                        <span
                          style={{
                            borderRadius: "9999px",
                            backgroundColor: gradeBg,
                            border: "1px solid rgba(207, 160, 73, 0.34)",
                            padding: "6px 14px",
                            fontSize: "12px",
                            fontWeight: 700,
                            color: gradeColor,
                          }}
                        >
                          {payload.gradeAr}
                        </span>
                      </div>

                      <OrnamentalDivider />

                      {/* Hadith Showcase Box */}
                      <div
                        style={{
                          position: "relative",
                          borderRadius: "18px",
                          background:
                            "radial-gradient(circle at 100% 0%, rgba(228, 245, 238, 0.45) 0%, #fcfaf4 65%)",
                          border: "1px solid rgba(207, 160, 73, 0.36)",
                          padding: "20px 22px",
                        }}
                      >
                        <p
                          style={{
                            fontFamily: fontLiterary,
                            fontSize: payload.text.length > 320 ? "21px" : "25px",
                            lineHeight: 2.05,
                            color: "#102a22",
                            margin: 0,
                            textAlign: "right",
                          }}
                        >
                          «{payload.text.trim()}»
                        </p>
                      </div>

                      {/* Metadata Badges */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                        <span
                          style={{
                            borderRadius: "9999px",
                            backgroundColor: "#0d7358",
                            color: "#ffffff",
                            padding: "5px 15px",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          {payload.bookNameAr}
                        </span>
                        <span
                          style={{
                            borderRadius: "9999px",
                            backgroundColor: "#f3f0e6",
                            border: "1px solid rgba(13, 115, 88, 0.14)",
                            color: "#38554c",
                            padding: "5px 13px",
                            fontSize: "12px",
                            fontWeight: 700,
                          }}
                        >
                          حديث رقم {toArabicDigits(payload.hadithNumber)}
                        </span>
                        {payload.chapterNameAr?.trim() && (
                          <span
                            style={{
                              borderRadius: "9999px",
                              backgroundColor: "#fcf2da",
                              border: "1px solid rgba(207, 160, 73, 0.35)",
                              color: "#986d1f",
                              padding: "5px 13px",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            {payload.chapterNameAr.trim()}
                          </span>
                        )}
                      </div>

                      {/* Optional Explanation */}
                      {showExplanation && (
                        <div
                          style={{
                            borderRadius: "14px",
                            border: "1px solid rgba(13, 115, 88, 0.22)",
                            backgroundColor: "#e4f5ee",
                            padding: "13px 18px",
                          }}
                        >
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: 700,
                              color: "#095440",
                              marginBottom: "4px",
                            }}
                          >
                            {explanationMeta.label}
                          </div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "13.5px",
                              lineHeight: 1.8,
                              color: "#102a22",
                            }}
                          >
                            {formatImageExplanation(explanationMeta.text)}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* ===================== 3. SUPPLICATION CARD ===================== */}
                {payload.type === "supplication" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                    {/* Header Row */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          borderRadius: "9999px",
                          backgroundColor: "#e4f5ee",
                          border: "1px solid rgba(13, 115, 88, 0.22)",
                          padding: "6px 14px",
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "#095440",
                        }}
                      >
                        <Quote style={{ width: "15px", height: "15px", color: "#0d7358" }} />
                        {payload.titleAr?.trim() || "ذكر ودعاء"}
                      </span>

                      {typeof payload.repeatCount === "number" && payload.repeatCount > 1 && (
                        <span
                          style={{
                            borderRadius: "9999px",
                            backgroundColor: "#fcf2da",
                            border: "1px solid rgba(207, 160, 73, 0.35)",
                            padding: "6px 14px",
                            fontSize: "12px",
                            fontWeight: 700,
                            color: "#986d1f",
                          }}
                        >
                          التكرار: {toArabicDigits(payload.repeatCount)}{" "}
                          {payload.repeatCount <= 10 ? "مرات" : "مرة"}
                        </span>
                      )}
                    </div>

                    <OrnamentalDivider />

                    {/* Dhikr Showcase Box */}
                    <div
                      style={{
                        borderRadius: "18px",
                        background:
                          "radial-gradient(circle at 50% 0%, rgba(252, 242, 218, 0.45) 0%, #fcfaf4 68%)",
                        border: "1px solid rgba(207, 160, 73, 0.36)",
                        padding: "22px 24px",
                      }}
                    >
                      <p
                        style={{
                          fontFamily: fontLiterary,
                          fontSize: payload.text.length > 280 ? "22px" : "26px",
                          lineHeight: 2.1,
                          color: "#102a22",
                          margin: 0,
                          textAlign: "center",
                          whiteSpace: "pre-line",
                        }}
                      >
                        {payload.text.trim()}
                      </p>
                    </div>

                    {/* Optional Virtue Box */}
                    {showExplanation && (
                      <div
                        style={{
                          borderRadius: "14px",
                          border: "1px solid rgba(207, 160, 73, 0.45)",
                          background: "linear-gradient(135deg, #fcf2da 0%, #fffdf6 100%)",
                          padding: "13px 18px",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "12px",
                            fontWeight: 700,
                            color: "#986d1f",
                            marginBottom: "4px",
                          }}
                        >
                          فضل الذكر
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontSize: "13.5px",
                            lineHeight: 1.8,
                            color: "#38554c",
                          }}
                        >
                          {formatImageExplanation(explanationMeta.text)}
                        </p>
                      </div>
                    )}

                    {/* Source Pill */}
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <span
                        style={{
                          borderRadius: "9999px",
                          backgroundColor: "#f3f0e6",
                          border: "1px solid rgba(13, 115, 88, 0.14)",
                          color: "#38554c",
                          padding: "5px 16px",
                          fontSize: "12px",
                          fontWeight: 700,
                        }}
                      >
                        {payload.source}
                      </span>
                    </div>
                  </div>
                )}

                {/* ===================== UNIFIED BRANDED FOOTER + QR ===================== */}
                <div
                  style={{
                    marginTop: "20px",
                    paddingTop: "14px",
                    borderTop: "1px solid rgba(207, 160, 73, 0.42)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    {/* Brand Emblem matching PortalLogo */}
                    <svg viewBox="0 0 48 48" fill="none" style={{ width: "42px", height: "42px", flexShrink: 0 }}>
                      <defs>
                        <linearGradient id="shareLogoGrad" x1="2" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#169270" />
                          <stop offset="1" stopColor="#0A5C46" />
                        </linearGradient>
                      </defs>
                      <rect width="48" height="48" rx="14" fill="url(#shareLogoGrad)" />
                      <rect
                        x="1.25"
                        y="1.25"
                        width="45.5"
                        height="45.5"
                        rx="12.75"
                        stroke="#F1DFB5"
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                      />
                      <rect x="12.5" y="12.5" width="23" height="23" rx="3" stroke="#F5E3B8" strokeWidth="1.5" />
                      <rect
                        x="12.5"
                        y="12.5"
                        width="23"
                        height="23"
                        rx="3"
                        transform="rotate(45 24 24)"
                        stroke="#F5E3B8"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M17.2 21.5C19.3 20.4 21.9 20.8 24 22.4C26.1 20.8 28.7 20.4 30.8 21.5V28.5C28.7 27.4 26.1 27.8 24 29.2C21.9 27.8 19.3 27.4 17.2 28.5V21.5Z"
                        fill="#FFFFFF"
                      />
                      <path d="M24 22.4V29.2" stroke="#0D7358" strokeWidth="1.35" />
                    </svg>

                    <div>
                      <div style={{ fontSize: "15px", fontWeight: 700, color: "#095440" }}>
                        بوابة القرآن
                      </div>
                      <div style={{ fontSize: "11px", fontWeight: 500, color: "#986d1f" }}>
                        اقرأ واستمع وتدبّر بسكينة
                      </div>
                      <div
                        dir="ltr"
                        style={{
                          fontSize: "10.5px",
                          fontWeight: 500,
                          color: "#5f7870",
                          maxWidth: "370px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {displayHost}
                      </div>
                    </div>
                  </div>

                  {/* Framed QR Code */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "3px",
                      borderRadius: "14px",
                      border: "1px solid rgba(207, 160, 73, 0.45)",
                      backgroundColor: "#ffffff",
                      padding: "6px",
                      flexShrink: 0,
                    }}
                  >
                    {qrDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={qrDataUrl}
                        alt="QR Code"
                        style={{ width: "56px", height: "56px", display: "block", borderRadius: "6px" }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "56px",
                          height: "56px",
                          borderRadius: "6px",
                          backgroundColor: "#f3f0e6",
                        }}
                      />
                    )}
                    <span style={{ fontSize: "9px", fontWeight: 700, color: "#095440" }}>
                      امسح للقراءة
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
