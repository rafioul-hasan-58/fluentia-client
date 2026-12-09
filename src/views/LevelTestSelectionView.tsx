"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface TestCardInfo {
  id: string;
  badge: string;
  badgeColor: string;
  title: string;
  meta: string;
  borderColor: string;
  buttonClass: string;
  buttonText: string;
  href: string;
}

const TEST_OPTIONS: TestCardInfo[] = [
  {
    id: "general",
    badge: "CEFR A1–C2",
    badgeColor:
      "bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/25",
    title: "General English Level Test",
    meta: "15–20 mins · 20 questions · Grammar, Vocabulary & Reading",
    borderColor:
      "border-purple-500/25 lg:hover:border-purple-500/50",
    buttonClass:
      "bg-gradient-to-r from-purple-600 via-primary to-fuchsia-600 lg:hover:from-purple-500 lg:hover:via-primary-dark lg:hover:to-fuchsia-500",
    buttonText: "Start General English Test",
    href: "/level-test/general",
  },
  {
    id: "ielts",
    badge: "Band 4.0–9.0",
    badgeColor:
      "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-500/25",
    title: "IELTS Benchmark Test",
    meta: "20–25 mins · 30 questions · Reading, Grammar & Lexical Resource",
    borderColor:
      "border-fuchsia-500/25 lg:hover:border-fuchsia-500/50",
    buttonClass:
      "bg-gradient-to-r from-fuchsia-600 via-primary to-purple-600 lg:hover:from-fuchsia-500 lg:hover:via-primary-dark lg:hover:to-purple-500",
    buttonText: "Start IELTS Benchmark Test",
    href: "/dashboard/user/chat?mode=level-test-ielts",
  },
];

export function LevelTestSelectionView() {
  return (
    <div className="py-4 sm:py-8">
      <div className="max-w-4xl mx-auto px-2 sm:px-6 space-y-5 sm:space-y-6">
        {/* Compact Header */}
        <div className="text-center space-y-1.5">
          <h1 className="font-brand text-2xl sm:text-3xl font-bold tracking-tight text-ink dark:text-white">
            Choose Your Level Test
          </h1>
          <p className="text-xs sm:text-sm text-ink-soft">
            Select a test to evaluate your current English proficiency.
          </p>
        </div>

        {/* Compact Test Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch">
          {TEST_OPTIONS.map((test) => (
            <div
              key={test.id}
              className={`rounded-2xl p-4 sm:p-6 bg-paper-card border ${test.borderColor} shadow-sm transition-colors flex flex-col justify-between gap-4`}
            >
              <div className="space-y-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${test.badgeColor}`}
                >
                  {test.badge}
                </span>

                <h2 className="font-brand text-lg sm:text-xl font-bold text-ink dark:text-white">
                  {test.title}
                </h2>

                <p className="text-xs text-ink-soft leading-relaxed">
                  {test.meta}
                </p>
              </div>

              <Link
                href={test.href}
                className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl ${test.buttonClass} text-white font-semibold text-xs sm:text-sm transition-all active:scale-[0.98]`}
              >
                <span>{test.buttonText}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LevelTestSelectionView;
