"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCw,
} from "lucide-react";
import { useVocabFlashcards } from "../hooks/useVocabFlashcards";
import { FlashcardDeckToolbar } from "../components/FlashcardDeckToolbar";
import { Flashcard3DCard } from "../components/Flashcard3DCard";
import { FlashcardSessionSummary } from "../components/FlashcardSessionSummary";
import { FlashcardRating } from "../types/flashcards";

const RATING_BUTTONS: {
  rating: FlashcardRating;
  label: string;
  hint: string;
  shortcut: string;
  className: string;
}[] = [
  {
    rating: "again",
    label: "Again",
    hint: "Re-queue",
    shortcut: "1",
    className:
      "bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300 lg:hover:bg-rose-500/20",
  },
  {
    rating: "hard",
    label: "Hard",
    hint: "Level 2",
    shortcut: "2",
    className:
      "bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-300 lg:hover:bg-amber-500/20",
  },
  {
    rating: "good",
    label: "Good",
    hint: "Learned",
    shortcut: "3",
    className:
      "bg-sky-500/10 border-sky-500/25 text-sky-700 dark:text-sky-300 lg:hover:bg-sky-500/20",
  },
  {
    rating: "easy",
    label: "Easy",
    hint: "Mastered",
    shortcut: "4",
    className:
      "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300 lg:hover:bg-emerald-500/20",
  },
];

export function VocabFlashcardsPage() {
  const {
    deckCards,
    currentCard,
    currentIndex,
    isFlipped,
    showHint,
    setShowHint,
    isLoading,
    isRefreshing,
    isRating,
    playingWord,
    isSessionComplete,
    sessionStats,
    missedCount,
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
    loadDeck,
    playPronunciation,
    handleToggleFlip,
    handlePrev,
    handleNext,
    handleShuffle,
    handleRestartDeck,
    handlePracticeMissed,
    handleToggleFavorite,
    handleRateCard,
  } = useVocabFlashcards();

  const progressPercent =
    deckCards.length > 0
      ? Math.round(((currentIndex + 1) / deckCards.length) * 100)
      : 0;

  return (
    <div className="space-y-5 sm:space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-purple-600 via-primary to-fuchsia-600 text-white flex items-center justify-center shadow-md shadow-purple-500/25 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-brand text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Vocabulary Flashcards
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Active recall decks synced with your personal vocabulary vault
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/user/vocabulary"
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#141226] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 lg:hover:border-purple-500/40 transition-colors shadow-2xs"
        >
          <BookOpen className="w-3.5 h-3.5 text-purple-500" />
          <span>Vocabulary Vault</span>
        </Link>
      </div>

      {/* Deck & Filter Toolbar */}
      <FlashcardDeckToolbar
        selectedDeck={selectedDeck}
        setSelectedDeck={setSelectedDeck}
        selectedPos={selectedPos}
        setSelectedPos={setSelectedPos}
        selectedLevel={selectedLevel}
        setSelectedLevel={setSelectedLevel}
        studyMode={studyMode}
        setStudyMode={setStudyMode}
        autoAudio={autoAudio}
        setAutoAudio={setAutoAudio}
        deckCounts={deckCounts}
        isRefreshing={isRefreshing}
        hasCards={deckCards.length > 0}
        onShuffle={handleShuffle}
        onRefresh={() => loadDeck(true)}
      />

      {/* Main Content */}
      {isLoading ? (
        <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 w-full" />
          <div className="h-[360px] rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10" />
          <div className="grid grid-cols-4 gap-2.5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10"
              />
            ))}
          </div>
        </div>
      ) : deckCards.length === 0 ? (
        <div className="max-w-xl mx-auto p-8 sm:p-10 rounded-3xl bg-white dark:bg-[#141226] border border-slate-200 dark:border-white/10 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-300 flex items-center justify-center">
            <Layers className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="font-brand text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              No Flashcards in This Deck
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {selectedDeck !== "all" || selectedPos !== "ALL" || selectedLevel !== "ALL"
                ? "Try switching to All Words or clearing your filters."
                : "Add vocabulary words to your vault first to start studying with flashcards."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {(selectedDeck !== "all" ||
              selectedPos !== "ALL" ||
              selectedLevel !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDeck("all");
                  setSelectedPos("ALL");
                  setSelectedLevel("ALL");
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Show All Words
              </button>
            )}
            <Link
              href="/dashboard/user/vocabulary"
              className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold"
            >
              Go to Vocabulary Vault
            </Link>
          </div>
        </div>
      ) : isSessionComplete ? (
        <div className="max-w-2xl mx-auto">
          <FlashcardSessionSummary
            sessionStats={sessionStats}
            missedCount={missedCount}
            onPracticeMissed={handlePracticeMissed}
            onRestartDeck={handleRestartDeck}
          />
        </div>
      ) : currentCard ? (
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>
                Card{" "}
                <strong className="text-slate-900 dark:text-white">
                  {currentIndex + 1}
                </strong>{" "}
                of {deckCards.length}
              </span>
              <span>
                Reviewed:{" "}
                <strong className="text-purple-600 dark:text-purple-300">
                  {sessionStats.reviewed}
                </strong>
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 via-primary to-fuchsia-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* 3D Flashcard */}
          <Flashcard3DCard
            card={currentCard}
            currentIndex={currentIndex}
            totalCards={deckCards.length}
            isFlipped={isFlipped}
            showHint={showHint}
            studyMode={studyMode}
            playingWord={playingWord}
            onToggleFlip={handleToggleFlip}
            onToggleHint={() => setShowHint((prev) => !prev)}
            onToggleFavorite={handleToggleFavorite}
            onPlayPronunciation={playPronunciation}
            onPrev={handlePrev}
            onNext={handleNext}
          />

          {/* Mobile & Tablet Prev / Flip / Next Row */}
          <div className="grid grid-cols-3 gap-2 lg:hidden">
            <button
              type="button"
              onClick={handlePrev}
              className="py-2.5 px-3 rounded-xl bg-white dark:bg-[#141226] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1 cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={handleToggleFlip}
              className="py-2.5 px-3 rounded-xl bg-purple-500/10 border border-purple-500/25 text-xs font-bold text-purple-700 dark:text-purple-300 inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{isFlipped ? "Front" : "Flip"}</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="py-2.5 px-3 rounded-xl bg-white dark:bg-[#141226] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1 cursor-pointer active:scale-95"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Spaced-Recall Self-Rating Bar */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
              <span className="font-semibold">How well did you recall this word?</span>
              <span className="hidden sm:inline">
                Shortcuts: Space to flip · 1–4 to rate · A for audio
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
              {RATING_BUTTONS.map((btn) => (
                <button
                  key={btn.rating}
                  type="button"
                  disabled={isRating}
                  onClick={() => handleRateCard(btn.rating)}
                  className={`p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50 flex items-center justify-between sm:flex-col sm:items-center sm:justify-center gap-1 ${btn.className}`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold">
                      {btn.label}
                    </span>
                    <span className="hidden sm:inline-flex items-center justify-center w-4 h-4 rounded text-[10px] font-mono bg-black/5 dark:bg-white/10">
                      {btn.shortcut}
                    </span>
                  </div>
                  <span className="text-[10px] opacity-80 font-medium">
                    {btn.hint}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default VocabFlashcardsPage;
