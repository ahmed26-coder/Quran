import React from "react";
import type { Metadata } from "next";
import { QuizEngine } from "@/components/QuizEngine";
import type { QuizQuestionRow } from "@/db/schema";
import quizData from "@/public/data/quiz.json";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الاختبارات القرآنية التفاعلية",
  description:
    "اختبر معرفتك بسور القرآن الكريم وآياته وقصص الأنبياء وأحكام التجويد مع شرح فوري وحفظ للنتائج.",
  alternates: { canonical: "/quiz" },
};

// Convert quiz.json format to QuizQuestionRow format
function convertQuizData(): QuizQuestionRow[] {
  const questions: QuizQuestionRow[] = [];
  let idCounter = 1;

  const data = quizData as any;

  data.mainCategories.forEach((category: any) => {
    category.topics.forEach((topic: any) => {
      Object.entries(topic.levelsData).forEach(([level, questionsList]: [string, any]) => {
        questionsList.forEach((q: any) => {
          questions.push({
            id: String(idCounter++),
            category: category.englishName,
            difficulty: level === "level1" ? "easy" : level === "level2" ? "medium" : "hard",
            questionAr: q.q,
            optionsJson: q.answers.map((a: any) => a.answer),
            correctIndex: q.answers.findIndex((a: any) => a.t === 1),
            explanationAr: q.link || "",
            sortOrder: idCounter,
          });
        });
      });
    });
  });

  return questions;
}

export default async function QuizPage() {
  // Convert quiz.json to the format expected by QuizEngine
  const questions = convertQuizData();

  return <QuizEngine questions={questions} />;
}
