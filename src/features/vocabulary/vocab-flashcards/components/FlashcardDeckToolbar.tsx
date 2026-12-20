"use client";

import React from "react";
import {
  ArrowLeftRight,
  RefreshCw,
  Shuffle,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PartOfSpeech } from "@/types";
import {
  ALL_POS_OPTIONS,
  POS_COLORS,
} from "@/features/vocabulary/vocab-vault/constants/vocabularyConstants";
import { FlashcardDeckId, FlashcardStudyMode } from "../types/flashcards";

interface FlashcardDeckToolbarProps {
  selectedDeck: FlashcardDeckId;
  setSelectedDeck: (deck: FlashcardDeckId) => void;
  selectedPos: PartOfSpeech | "ALL";
  setSelectedPos: (pos: PartOfSpeech | "ALL") => void;
  selectedLevel: string;
  setSelectedLevel: (level: string) => void;
  studyMode: FlashcardStudyMode;
  setStudyMode: (mode: FlashcardStudyMode) => void;
  autoAudio: boolean;
  setAutoAudio: (val: boolean) => void;
  deckCounts: Record<FlashcardDeckId, number | undefined>;
  isRefreshing: boolean;
  hasCards: boolean;
  onShuffle: () => void;
  onRefresh: () => void;
}

const DECK_OPTIONS: { id: FlashcardDeckId; label: string }[] = [
  { id: "all", label: "All Words" },
  { id: "review", label: "Needs Review" },
  { id: "favorites", label: "Favorites" },
  { id: "mastered", label: "Mastered" },
  { id: "today", label: "Today" },
];

const CEFR_LEVELS = ["ALL", "A1", "A2", "B1", "B2", "C1", "C2"];

export function FlashcardDeckToolbar({
  selectedDeck,
  setSelectedDeck,
  selectedPos,
  setSelectedPos,
  selectedLevel,
  setSelectedLevel,
  studyMode,
  setStudyMode,
  autoAudio,
  setAutoAudio,
  deckCounts,
  isRefreshing,
  hasCards,
  onShuffle,
  onRefresh,
}: FlashcardDeckToolbarProps) {
  return (
    <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#141226] border border-slate-200 dark:border-white/10 shadow-xs space-y-3">
      {/* Row 1: Smart Study Deck Pills (wrapped cleanly on mobile, no horizontal scrollbar) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {DECK_OPTIONS.map((deck) => {
          const isActive = selectedDeck === deck.id;
          const count = deckCounts[deck.id];
          return (
            <button
              key={deck.id}
              type="button"
              onClick={() => setSelectedDeck(deck.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                isActive
                  ? "bg-primary text-white border-primary shadow-xs"
                  : "bg-slate-50 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/10 lg:hover:bg-slate-100 dark:lg:hover:bg-white/[0.08]"
              }`}
            >
              <span>{deck.label}</span>
              {typeof count === "number" && (
                <span
                  className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Row 2: Filters & Study Mode Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-white/[0.06]">
        {/* Left: POS + Level + Recall Mode */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <select
            aria-label="Filter by part of speech"
            value={selectedPos}
            onChange={(e) => setSelectedPos(e.target.value as PartOfSpeech | "ALL")}
            className="w-full sm:w-auto h-9 px-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30 cursor-pointer"
          >
            <option value="ALL">All Types</option>
            {ALL_POS_OPTIONS.map((pos) => (
              <option key={pos} value={pos}>
                {POS_COLORS[pos]?.label || pos}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by CEFR level"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="w-full sm:w-auto h-9 px-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/30 cursor-pointer"
          >
            {CEFR_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl === "ALL" ? "All Levels" : `CEFR ${lvl}`}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              setStudyMode(
                studyMode === "word-to-meaning"
                  ? "meaning-to-word"
                  : "word-to-meaning"
              )
            }
            className="col-span-2 sm:col-span-1 w-full sm:w-auto h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-purple-500/10 border border-purple-500/25 text-purple-700 dark:text-purple-300 text-xs font-semibold lg:hover:bg-purple-500/15 transition-colors cursor-pointer"
            title="Switch recall direction"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
            <span>
              {studyMode === "word-to-meaning"
                ? "Word → Meaning"
                : "Meaning → Word"}
            </span>
          </button>
        </div>

        {/* Right: Auto Audio, Shuffle, Refresh (Equal 3-column grid on mobile, inline on sm+) */}
        <div className="grid grid-cols-3 sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoAudio(!autoAudio)}
            className={`h-9 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              autoAudio
                ? "bg-indigo-500/15 border-indigo-500/30 text-indigo-700 dark:text-indigo-300"
                : "bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 lg:hover:text-slate-900 dark:lg:hover:text-white"
            }`}
            title="Automatically pronounce each new card"
          >
            {autoAudio ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">Auto Audio</span>
          </button>

          <button
            type="button"
            onClick={onShuffle}
            disabled={!hasCards}
            className="h-9 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 lg:hover:bg-slate-100 dark:lg:hover:bg-white/[0.08] transition-colors disabled:opacity-40 cursor-pointer"
            title="Shuffle deck"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span>Shuffle</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            className="h-9 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 lg:hover:text-indigo-600 dark:lg:hover:text-indigo-400 transition-colors cursor-pointer"
            title="Refresh deck"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 shrink-0 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>
    </div>
  );
}
