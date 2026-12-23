"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, PencilLine, RotateCcw, X } from "lucide-react";
import styles from "./Landing.module.css";

const questions = [
  {
    options: ["I have seen him yesterday.", "I saw him yesterday."],
    correct: 1,
    hint: "“Yesterday” বললে কাজটা কখন হয়েছে বোঝা যায়। কোন tense দিয়ে এমন সময়ের কথা বলি?",
    reason: "“Yesterday” মানে গতকাল। কাজটি অতীতে নির্দিষ্ট সময়ে শেষ হয়েছে বলে এখানে Past Simple ব্যবহার করি। তাই “have seen” না লিখে “saw” লিখি।",
  },
  {
    options: ["She walks to school.", "She walk to school."],
    correct: 0,
    hint: "বাক্যের শুরুতে “She” আছে। Present Simple-এ তখন verb কীভাবে বদলায়?",
    reason: "Present Simple-এ “he”, “she” বা “it” থাকলে এই ক্রিয়ার শেষে “s” যোগ হয়। তাই “She walks” হবে।",
  },
  {
    options: ["I waited for a hour.", "I waited for an hour."],
    correct: 1,
    hint: "“Hour” শব্দটা জোরে পড়ুন। প্রথমে কোন ধ্বনিটা শুনতে পাচ্ছেন?",
    reason: "“Hour” শব্দের শুরুতে “h” উচ্চারিত হয় না। প্রথম ধ্বনিটি স্বরধ্বনি, তাই “an hour” হবে।",
  },
];

export function PracticeDemo() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const question = questions[index];
  const answered = answer !== null;
  const last = index === questions.length - 1;

  useEffect(() => {
    if (answered || hint) sheet.current?.scrollIntoView({ block: "nearest" });
  }, [answered, hint]);

  function nextQuestion() {
    setIndex(last ? 0 : index + 1);
    setAnswer(null);
    setHint(false);
    prompt.current?.focus();
  }

  return (
    <div ref={sheet} className="scroll-mt-20 p-5 sm:p-8 lg:p-7 xl:p-9">
      <div className="flex items-center justify-between gap-3">
        <span className={`${styles.accent} inline-flex items-center gap-2 text-sm font-semibold`}>
          <PencilLine size={18} aria-hidden /> Quick practice
        </span>
        <span className="inline-flex items-center gap-2.5 text-xs font-medium tabular-nums text-ink-soft">
          <span className="flex gap-1" aria-hidden>
            {questions.map((item, i) => (
              <span key={item.options[0]} className={`h-1.5 w-5 rounded-full ${i <= index ? "bg-[var(--accent)]" : "bg-border"}`} />
            ))}
          </span>
          {index + 1} of {questions.length}
        </span>
      </div>
      <h2 ref={prompt} tabIndex={-1} id="practice-question" className="mt-6 scroll-mt-24 text-lg font-bold tracking-tight min-[360px]:text-xl sm:text-2xl">
        <span className="sr-only">Question {index + 1}. </span>Which sentence is correct?
      </h2>
      <div className="mt-5 grid gap-3" role="group" aria-labelledby="practice-question">
        {question.options.map((option, i) => {
          const correct = question.correct === i;
          const marked = answered && (correct || answer === i);
          const result = correct ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300";
          return (
            <button
              type="button"
              key={option}
              onClick={() => setAnswer(i)}
              disabled={answered}
              data-result={marked ? (correct ? "right" : "wrong") : undefined}
              className={`${styles.answer} ${marked ? result : ""}`}
            >
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm font-semibold ${marked ? "bg-surface" : "bg-[var(--tint)] text-[color:var(--accent)]"}`}>
                {marked ? (correct ? <Check size={18} /> : <X size={18} />) : (i === 0 ? "A" : "B")}
              </span>
              {option}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {answered && (
          <p lang="bn" className="mt-5 font-bangla text-base leading-relaxed text-ink-soft">
            <strong className="text-ink">
              {answer === question.correct ? "ঠিক বলেছেন!" : `সঠিক উত্তর “${question.options[question.correct]}”`}
            </strong>{" "}
            {question.reason}
          </p>
        )}
      </div>
      <div className="mt-5 border-t border-border pt-4">
        {answered ? (
          <button onClick={nextQuestion} type="button" className={`${styles.accent} flex items-center gap-2 py-1 text-sm font-semibold hover:underline`}>
            {last ? <>Practice again <RotateCcw size={16} /></> : <>Next question <ArrowRight size={17} /></>}
          </button>
        ) : (
          <>
            <button
              type="button"
              className={`${styles.link} flex items-center gap-2 font-bangla text-base font-medium text-ink-soft`}
              onClick={() => setHint(!hint)}
              aria-expanded={hint}
              aria-controls="practice-hint"
              lang="bn"
            >
              <Lightbulb size={18} className="fill-amber-200 text-amber-700 dark:fill-amber-400/20 dark:text-amber-300" aria-hidden />
              {hint ? "ইঙ্গিত লুকান" : "একটু ইঙ্গিত নিন"}
            </button>
            <p id="practice-hint" hidden={!hint} lang="bn" className="mt-2 font-bangla text-base text-ink-soft">{question.hint}</p>
          </>
        )}
      </div>
    </div>
  );
}
