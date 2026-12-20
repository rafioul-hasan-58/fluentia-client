"use client";

import React from "react";
import { Award, RotateCcw, Sparkles } from "lucide-react";
import { FlashcardSessionStats } from "../types/flashcards";

interface FlashcardSessionSummaryProps {
  sessionStats: FlashcardSessionStats;
  missedCount: number;
  onPracticeMissed: () => void;
  onRestartDeck: () => void;
}

export function FlashcardSessionSummary({
  sessionStats,
  missedCount,
  onPracticeMissed,
  onRestartDeck,
}: FlashcardSessionSummaryProps) {
  const accuracy =
    sessionStats.reviewed > 0
      ? Math.round(
          ((sessionStats.good + sessionStats.easy) / sessionStats.reviewed) * 100
        )
      : 100;

  return (
    <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-[#131024] border border-purple-500/25 shadow-lg text-center space-y-6">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-600 via-primary to-fuchsia-600 text-white flex items-center justify-center shadow-lg shadow-purple-500/30">
        <Award className="w-8 h-8" />
      </div>

      <div className="space-y-1.5 max-w-md mx-auto">
        <h2 className="font-brand text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Deck Session Complete!
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          You reviewed {sessionStats.reviewed}{" "}
          {sessionStats.reviewed === 1 ? "card" : "cards"} with{" "}
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {accuracy}% recall accuracy
          </span>
          .
        </p>
      </div>

      {/* Rating Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-lg mx-auto">
        <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20">
          <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 block">
            Again
          </span>
          <span className="text-lg font-bold text-slate-900 dark:text-white">
            {sessionStats.again}
          </span>
        </div>
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 block">
            Hard
          </span>
          <span className="text-lg font-bold text-slate-900 dark:text-white">
            {sessionStats.hard}
          </span>
        </div>
        <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20">
          <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 block">
            Good
          </span>
          <span className="text-lg font-bold text-slate-900 dark:text-white">
            {sessionStats.good}
          </span>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block">
            Easy
          </span>
          <span className="text-lg font-bold text-slate-900 dark:text-white">
            {sessionStats.easy}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
        {missedCount > 0 && (
          <button
            type="button"
            onClick={onPracticeMissed}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-primary to-fuchsia-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-purple-500/25 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Practice {missedCount} Missed Words</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRestartDeck}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold lg:hover:bg-slate-200 dark:lg:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restart Deck</span>
        </button>
      </div>
    </div>
  );
}
