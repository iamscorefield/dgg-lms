"use client";

// Shown straight after a quiz is submitted: score, pass/fail and a
// question-by-question review. The server only sends the right answers and
// explanations after a pass; after a fail the review just marks each answer
// right or wrong.

import { ArrowRight, CheckCircle2, MessageSquareText, RotateCcw, Trophy, XCircle } from "lucide-react";
import { optionOrder } from "@/lib/option-order";

export type ReviewQuestion = {
  id: number;
  question_text: string;
  question_type: "objective" | "theory";
  options_array: string[] | null;
  correct_option_index: number | null;
  explanation: string | null;
  /** From the server grader; null for written answers. */
  is_correct?: boolean | null;
};

export type QuizResult = {
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  finishedModule: boolean;
  passMark: number;
  questions: ReviewQuestion[];
  answers: Record<number, number | string>;
};

export default function QuizResults({
  result,
  title,
  onRetry,
  onContinue,
}: {
  result: QuizResult;
  title: string;
  onRetry: () => void;
  onContinue: () => void;
}) {
  const { score, correct, total, passed, passMark } = result;
  const theoryCount = result.questions.filter((q) => q.question_type === "theory").length;
  const ring = 2 * Math.PI * 52;

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* score card */}
      <section
        className={`relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl sm:p-8 ${
          passed ? "bg-gradient-to-br from-[#5b3290] via-[#43246a] to-[#24113d]" : "bg-gradient-to-br from-slate-700 to-slate-900"
        }`}
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#f2b42c]/20 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative h-32 w-32 shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={passed ? "#f2b42c" : "#f87171"}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ring}
                strokeDashoffset={ring * (1 - score / 100)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold tabular-nums">{score}%</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">score</span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#f2b42c]">{title}</p>
            <h2 className="mt-1 flex items-center justify-center gap-2 text-2xl font-extrabold sm:justify-start sm:text-3xl">
              {passed ? <Trophy className="h-7 w-7 text-[#f2b42c]" /> : null}
              {passed ? "Well done — you passed!" : "Not yet — you can do this"}
            </h2>
            <p className="mt-2 text-sm text-white/80">
              You got <strong>{correct}</strong> of <strong>{total}</strong> multiple-choice questions right. The pass mark is{" "}
              {passMark}%.
              {theoryCount > 0 && " Your written answers have been saved for your tutor to read."}
            </p>
            {!passed && (
              <p className="mt-2 text-sm text-white/80">
                See which answers you got wrong below, revisit the lesson book, then try again. The right answers and explanations show once you pass.
              </p>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
              {passed ? (
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#f2b42c] px-5 py-3 text-sm font-bold text-[#2a1545] shadow-lg hover:bg-[#ffc443]"
                >
                  {result.finishedModule ? "Back to course" : "Continue to next lesson"} <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#f2b42c] px-5 py-3 text-sm font-bold text-[#2a1545] shadow-lg hover:bg-[#ffc443]"
                >
                  <RotateCcw className="h-4 w-4" /> Try again
                </button>
              )}
              {!passed && (
                <button
                  type="button"
                  onClick={onContinue}
                  className="rounded-2xl bg-white/10 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/20 hover:bg-white/15"
                >
                  Back to the lesson
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* review */}
      <h3 className="mt-8 mb-3 text-sm font-black uppercase tracking-[0.16em] text-[#512d7c]">Review your answers</h3>
      <ol className="space-y-4">
        {result.questions.map((q, i) => {
          const answer = result.answers[q.id];
          if (q.question_type === "theory") {
            return (
              <li key={q.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-sky-700">
                  <MessageSquareText className="h-4 w-4" /> Question {i + 1} · Written answer
                </p>
                <p className="mt-2 font-semibold text-slate-900">{q.question_text}</p>
                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 ring-1 ring-slate-200">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Your answer</p>
                  <p className="mt-1 whitespace-pre-wrap">{typeof answer === "string" && answer.trim() ? answer : "— no answer —"}</p>
                </div>
                {q.explanation && (
                  <div className="mt-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-950 ring-1 ring-sky-200">
                    <p className="text-[10px] font-black uppercase tracking-wider text-sky-700">What a strong answer includes</p>
                    <p className="mt-1 leading-relaxed">{q.explanation}</p>
                  </div>
                )}
              </li>
            );
          }

          const right = q.is_correct ?? answer === q.correct_option_index;
          const options = q.options_array ?? [];
          return (
            <li key={q.id} className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ${right ? "ring-emerald-200" : "ring-rose-200"}`}>
              <p className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-wider ${right ? "text-emerald-700" : "text-rose-700"}`}>
                {right ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                Question {i + 1} · {right ? "Correct" : answer === undefined ? "Not answered" : "Incorrect"}
              </p>
              <p className="mt-2 font-semibold text-slate-900">{q.question_text}</p>
              <ul className="mt-3 space-y-1.5">
                {optionOrder(q.id, options.length).map((oi) => {
                  const opt = options[oi];
                  const isCorrect = oi === q.correct_option_index;
                  const isChosen = oi === answer;
                  const chosenRight = isChosen && right;
                  return (
                    <li
                      key={oi}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm ${
                        isCorrect || chosenRight
                          ? "bg-emerald-50 font-semibold text-emerald-900 ring-1 ring-emerald-200"
                          : isChosen
                          ? "bg-rose-50 text-rose-900 ring-1 ring-rose-200"
                          : "text-slate-600"
                      }`}
                    >
                      <span>{opt}</span>
                      <span className="shrink-0 text-[10px] font-black uppercase tracking-wider">
                        {isCorrect ? "Right answer" : isChosen ? "Your answer" : ""}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {q.explanation && (
                <p className="mt-3 rounded-xl bg-purple-50/70 px-3 py-2.5 text-sm leading-relaxed text-slate-700 ring-1 ring-purple-100">
                  <span className="font-black text-[#512d7c]">Why: </span>
                  {q.explanation}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
