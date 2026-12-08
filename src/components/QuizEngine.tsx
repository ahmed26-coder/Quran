"use client";

import React, { useMemo, useState } from "react";
import {
  Trophy,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  BookOpen,
} from "lucide-react";
import type { QuizQuestionRow } from "@/db/schema";
import { toArabicDigits } from "@/lib/arabic";
import { useUser } from "@/context/UserContext";
import { Breadcrumbs } from "@/components/Breadcrumbs";

// Dynamic categories based on quiz.json structure
const QUIZ_CATEGORIES = [
  { key: "all", label: "اختبار شامل", desc: "مزيج من جميع الموضوعات" },
  { key: "tafseer", label: "التفسير", desc: "فهم القرآن الكريم ومعرفة مقصده" },
  { key: "akida", label: "العقيدة", desc: "الاعتقاد الصحيح وأصول الإيمان" },
  { key: "hadith", label: "الحديث", desc: "أحاديث النبي صلى الله عليه وسلم" },
  { key: "figh", label: "الفقه", desc: "أحكام العبادات والمعاملات" },
  { key: "history", label: "التاريخ", desc: "تاريخ أمتنا وعبره وعظاته" },
  { key: "arabia", label: "اللغة العربية", desc: "قواعد اللغة العربية وفهمها" },
];

const DIFFICULTY_LEVELS = [
  { key: "all", label: "جميع المستويات" },
  { key: "easy", label: "مستوى ميسّر" },
  { key: "medium", label: "مستوى متوسط" },
  { key: "hard", label: "مستوى متقدم" },
];

export function QuizEngine({ questions }: { questions: QuizQuestionRow[] }) {
  const { showToast, recordQuizAttempt, quizHistory } = useUser();
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [savedResult, setSavedResult] = useState(false);

  const activeQuestions = useMemo(() => {
    let filtered = questions;

    // Filter by category
    if (category !== "all") {
      filtered = filtered.filter((q) => q.category === category);
    }

    // Filter by difficulty
    if (difficulty !== "all") {
      filtered = filtered.filter((q) => q.difficulty === difficulty);
    }

    // Limit to 10 questions for "all" category
    if (category === "all" && difficulty === "all") {
      return filtered.slice(0, 10);
    }

    return filtered.slice(0, 10);
  }, [questions, category, difficulty]);

  const currentQ = activeQuestions[currentIdx];

  const startCategory = (catKey: string) => {
    setCategory(catKey);
    setDifficulty("all");
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
    setSavedResult(false);
  };

  const startDifficulty = (diffKey: string) => {
    setDifficulty(diffKey);
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
    setSavedResult(false);
  };

  const handleChoose = (optIdx: number) => {
    if (selectedOption !== null || !currentQ) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = async () => {
    if (currentIdx + 1 < activeQuestions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      // Save immediately to localStorage — zero account required
      recordQuizAttempt({
        category,
        score,
        total: activeQuestions.length,
      });
      setSavedResult(true);
      showToast("تم حفظ نتيجتك على جهازك تلقائياً", "success");
      // Also log silently to DB statistics
      fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          score,
          total: activeQuestions.length,
        }),
      }).catch(() => {});
    }
  };

  const progressPct =
    activeQuestions.length > 0
      ? Math.round(((currentIdx + (selectedOption !== null ? 1 : 0)) / activeQuestions.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 pt-5 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "الاختبارات القرآنية" }]} />

      <header className="animate-fade-up luminous-islamic-banner mb-6 rounded-[2rem] border border-line-gold p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface/90 px-3.5 py-1 text-xs font-bold text-gold-strong">
              <Trophy className="h-3.5 w-3.5 text-emerald-brand" />
              تعلّم ممتع وتفاعلي • حفظ فوري بلا حساب
            </span>
            <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">الاختبارات القرآنية</h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              اختر مجال الاختبار وراجع معرفتك بكتاب الله مع شرح موجز وحفظ تلقائي لنتائجك.
            </p>
          </div>
          {quizHistory.length > 0 && (
            <div className="rounded-2xl border border-line-gold bg-surface/90 px-4 py-2.5 text-xs font-semibold text-ink">
              محاولاتك المحفوظة:{" "}
              <strong className="text-emerald-brand tabular-nums">
                {toArabicDigits(quizHistory.length)}
              </strong>{" "}
              • آخر نتيجة:{" "}
              <strong className="text-gold-strong tabular-nums">
                {toArabicDigits(quizHistory[0].score)}/{toArabicDigits(quizHistory[0].total)}
              </strong>
            </div>
          )}
        </div>
      </header>

      {/* Category Pills */}
      <div className="mb-4 -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
        {QUIZ_CATEGORIES.map((c) => {
          const active = category === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => startCategory(c.key)}
              className={`min-h-[44px] shrink-0 rounded-full border px-4 text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? "border-emerald-brand bg-emerald-brand text-[#faf7f0] shadow-xs"
                  : "border-line bg-surface text-ink-secondary hover:border-line-gold hover:text-ink"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Difficulty Pills */}
      <div className="mb-6 -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
        {DIFFICULTY_LEVELS.map((d) => {
          const active = difficulty === d.key;
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => startDifficulty(d.key)}
              className={`min-h-[40px] shrink-0 rounded-full border px-3.5 text-xs font-semibold transition-all ${
                active
                  ? "border-gold-strong bg-gold-subtle text-gold-strong shadow-xs"
                  : "border-line bg-surface text-ink-secondary hover:border-line-gold hover:text-ink"
              }`}
            >
              {d.label}
            </button>
          );
        })}
      </div>

      {/* Quiz Card */}
      {finished ? (
        <div className="animate-fade-up portal-card rounded-[2rem] border-line-gold p-7 sm:p-10 text-center space-y-5">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold-subtle text-gold-strong">
            <Trophy className="h-10 w-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-ink">
              {score / activeQuestions.length >= 0.8
                ? "أحسنت! بارك الله في علمك"
                : score / activeQuestions.length >= 0.5
                ? "أداء جميل! واصل التعلّم والتدبر"
                : "بداية طيبة! جرّب المحاولة مجدداً"}
            </h2>
            <p className="text-base text-ink-secondary">
              حصلت على{" "}
              <strong className="text-emerald-brand text-xl tabular-nums">
                {toArabicDigits(score)}
              </strong>{" "}
              من{" "}
              <strong className="text-ink text-xl tabular-nums">
                {toArabicDigits(activeQuestions.length)}
              </strong>{" "}
              ({toArabicDigits(Math.round((score / Math.max(1, activeQuestions.length)) * 100))}٪)
            </p>
            {savedResult && (
              <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-brand">
                <Sparkles className="h-3.5 w-3.5" />
                تم تسجيل النتيجة بنجاح
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startCategory(category)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-emerald-brand px-6 text-sm font-bold text-[#faf7f0] hover:bg-emerald-hover"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة الاختبار</span>
            </button>
            <button
              type="button"
              onClick={() => startCategory(category === "all" ? "surahs" : "all")}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line bg-surface-soft px-6 text-sm font-semibold text-ink hover:border-line-gold"
            >
              <BookOpen className="h-4 w-4" />
              <span>تجربة مجال آخر</span>
            </button>
          </div>
        </div>
      ) : currentQ ? (
        <div className="portal-card rounded-[2rem] p-5 sm:p-8 space-y-6">
          {/* Progress header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-ink-muted">
                السؤال {toArabicDigits(currentIdx + 1)} من{" "}
                {toArabicDigits(activeQuestions.length)}
              </span>
              <span className="rounded-full bg-emerald-subtle px-3 py-1 text-emerald-brand tabular-nums">
                النقاط: {toArabicDigits(score)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-soft">
              <div
                className="h-full rounded-full bg-gradient-to-l from-emerald-brand to-gold transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <div>
            <span className="mb-2 inline-block rounded-full bg-surface-soft px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
              {currentQ.difficulty === "easy"
                ? "مستوى ميسّر"
                : currentQ.difficulty === "hard"
                ? "مستوى متقدم"
                : "مستوى متوسط"}
            </span>
            <h2 className="text-lg sm:text-2xl font-bold leading-relaxed text-ink">
              {currentQ.questionAr}
            </h2>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {currentQ.optionsJson.map((opt, idx) => {
              const isChosen = selectedOption === idx;
              const isCorrect = idx === currentQ.correctIndex;
              const revealed = selectedOption !== null;

              let styleClass =
                "border-line bg-surface-soft/70 text-ink hover:border-line-gold hover:bg-emerald-subtle/50";
              if (revealed) {
                if (isCorrect) {
                  styleClass =
                    "border-emerald-brand bg-emerald-subtle text-emerald-brand ring-1 ring-emerald-brand/30";
                } else if (isChosen && !isCorrect) {
                  styleClass =
                    "border-red-500/60 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300";
                } else {
                  styleClass = "border-line bg-surface-soft/40 text-ink-muted opacity-70";
                }
              }

              return (
                <button
                  key={`${currentQ.id}-${idx}`}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleChoose(idx)}
                  className={`flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-right text-sm sm:text-base font-semibold transition-all ${styleClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface text-xs font-bold text-ink-secondary">
                      {["أ", "ب", "ج", "د"][idx]}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {revealed && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-brand" />
                  )}
                  {revealed && isChosen && !isCorrect && (
                    <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation & Next Button */}
          {selectedOption !== null && (
            <div className="animate-fade-up space-y-4 border-t border-line pt-4">
              <div className="rounded-2xl border border-line-gold bg-gold-subtle/45 p-4 text-sm leading-relaxed text-ink-secondary">
                <strong className="font-bold text-ink">
                  {selectedOption === currentQ.correctIndex
                    ? "إجابة صحيحة! "
                    : "إجابة غير دقيقة — التوضيح: "}
                </strong>
                {currentQ.explanationAr && currentQ.explanationAr.startsWith("http") ? (
                  <a
                    href={currentQ.explanationAr}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-brand hover:underline"
                  >
                    اقرأ المزيد من المصدر
                    <ArrowLeft className="h-3 w-3 rotate-180" />
                  </a>
                ) : (
                  currentQ.explanationAr
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-emerald-brand px-7 text-sm font-bold text-[#faf7f0] hover:bg-emerald-hover"
                >
                  <span>
                    {currentIdx + 1 < activeQuestions.length ? "السؤال التالي" : "عرض النتيجة"}
                  </span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
