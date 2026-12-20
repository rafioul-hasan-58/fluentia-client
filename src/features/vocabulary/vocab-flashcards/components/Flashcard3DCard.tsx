"use client";

import React, { useRef } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Lightbulb,
  RotateCw,
  Star,
  Volume2,
} from "lucide-react";
import {
  MyVocabularyItem,
  getCollocationBangla,
  getCollocationText,
  getWordRelationText,
} from "@/types";
import {
  POS_COLORS,
  highlightPhrase,
} from "@/features/vocabulary/vocab-vault/constants/vocabularyConstants";
import { FlashcardStudyMode } from "../types/flashcards";

interface Flashcard3DCardProps {
  card: MyVocabularyItem;
  currentIndex: number;
  totalCards: number;
  isFlipped: boolean;
  showHint: boolean;
  studyMode: FlashcardStudyMode;
  playingWord: string | null;
  onToggleFlip: () => void;
  onToggleHint: () => void;
  onToggleFavorite: (card: MyVocabularyItem) => void;
  onPlayPronunciation: (text: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

function maskTargetWord(sentence: string, targetWord: string): string {
  if (!sentence || !targetWord) return sentence;
  const escaped = targetWord.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!escaped) return sentence;
  const regex = new RegExp(`\\b${escaped}[a-z]*\\b`, "gi");
  return sentence.replace(regex, "______");
}

function buildLetterClue(word: string): string {
  const clean = word.trim();
  if (clean.length <= 2) return clean;
  return `${clean.charAt(0).toUpperCase()} ${"_ ".repeat(Math.min(clean.length - 1, 10)).trim()} (${clean.length} letters)`;
}

export function Flashcard3DCard({
  card,
  currentIndex,
  totalCards,
  isFlipped,
  showHint,
  studyMode,
  playingWord,
  onToggleFlip,
  onToggleHint,
  onToggleFavorite,
  onPlayPronunciation,
  onPrev,
  onNext,
}: Flashcard3DCardProps) {
  const { word: wordData } = card;
  const posConfig = POS_COLORS[wordData.partOfSpeech] || POS_COLORS.NOUN;
  const level = wordData.englishLevel || wordData.cefrLevel;

  const firstCollocation = wordData.collocations?.[0];
  const colText = firstCollocation ? getCollocationText(firstCollocation) : "";
  const colBangla = firstCollocation
    ? getCollocationBangla(firstCollocation, wordData)
    : "";

  const rawExample =
    (Array.isArray(wordData.exampleSentences) && wordData.exampleSentences[0]) ||
    (Array.isArray(card.mySentences) && card.mySentences[0]) ||
    "";

  const maskedExample = rawExample
    ? maskTargetWord(rawExample, wordData.word)
    : "";

  const synonymsList = Array.isArray(wordData.synonyms)
    ? wordData.synonyms
        .slice(0, 4)
        .map((s: any) => {
          const t = getWordRelationText(s);
          return t ? t.charAt(0).toUpperCase() + t.slice(1) : "";
        })
        .filter(Boolean)
    : [];

  // Mobile swipe gesture tracking
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const isSwiping = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isSwiping.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    if (Math.abs(e.touches[0].clientX - touchStartX.current) > 15) {
      isSwiping.current = true;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = Math.abs(touchStartY.current - e.changedTouches[0].clientY);

    if (Math.abs(diffX) > 45 && Math.abs(diffX) > diffY) {
      if (diffX > 0) onNext();
      else onPrev();
    }

    touchStartX.current = null;
    touchStartY.current = null;
    window.setTimeout(() => {
      isSwiping.current = false;
    }, 50);
  };

  const handleCardClick = () => {
    if (isSwiping.current) return;
    onToggleFlip();
  };

  const isAudioPlaying = playingWord === wordData.word;

  return (
    <div className="relative">
      {/* Desktop Prev Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        className="hidden lg:flex absolute -left-14 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white dark:bg-[#141226] border border-slate-200 dark:border-white/10 shadow-md lg:hover:border-purple-500/50 lg:hover:text-purple-600 dark:lg:hover:text-purple-300 items-center justify-center transition-all cursor-pointer"
        aria-label="Previous card"
        title="Previous (←)"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Desktop Next Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        className="hidden lg:flex absolute -right-14 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white dark:bg-[#141226] border border-slate-200 dark:border-white/10 shadow-md lg:hover:border-purple-500/50 lg:hover:text-purple-600 dark:lg:hover:text-purple-300 items-center justify-center transition-all cursor-pointer"
        aria-label="Next card"
        title="Next (→)"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* 3D Flip Scene */}
      <div
        className="flashcard-scene select-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          onClick={handleCardClick}
          role="button"
          tabIndex={0}
          aria-label={isFlipped ? "Flip flashcard to front" : "Flip flashcard to back"}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              handleCardClick();
            }
          }}
          className={`flashcard-inner cursor-pointer min-h-[300px] sm:min-h-[380px] ${
            isFlipped ? "is-flipped" : ""
          }`}
        >
          {/* ================= FRONT FACE ================= */}
          <div className="flashcard-face relative min-h-[300px] sm:min-h-[380px] p-4 sm:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#131024] border border-slate-200/90 dark:border-purple-500/20 shadow-lg dark:shadow-[0_18px_50px_-15px_rgba(124,58,237,0.28)] flex flex-col justify-between overflow-hidden">
            {/* Subtle top accent line */}
            <div
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-600 via-primary to-fuchsia-500"
            />

            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border ${posConfig.bg} ${posConfig.text} ${posConfig.border}`}
                >
                  {posConfig.label}
                </span>
                {level && (
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300">
                    CEFR {level}
                  </span>
                )}
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 px-1">
                  {currentIndex + 1}/{totalCards}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(card);
                  }}
                  aria-label={card.isFavorite ? "Remove favorite" : "Add favorite"}
                  className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                    card.isFavorite
                      ? "bg-amber-500/10 border-amber-500/30 text-amber-500"
                      : "bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-400 lg:hover:text-amber-500"
                  }`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      card.isFavorite ? "fill-amber-400 text-amber-400" : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Front Center Body */}
            {studyMode === "word-to-meaning" ? (
              <div className="my-auto py-4 text-center space-y-3">
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight capitalize break-words">
                  {wordData.word}
                </h2>

                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {wordData.ipa && (
                    <span className="text-xs sm:text-sm font-mono text-slate-400 dark:text-slate-400">
                      {wordData.ipa}
                    </span>
                  )}
                  {wordData.banglaPronunciation && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-semibold bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 font-bangla">
                      <span className="opacity-70 font-normal">উচ্চারণ:</span>
                      <span>{wordData.banglaPronunciation}</span>
                    </span>
                  )}
                </div>

                {/* Audio + Hint Controls */}
                <div className="pt-1 flex items-center justify-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayPronunciation(wordData.word);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      isAudioPlaying
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/70 lg:hover:bg-indigo-100 dark:lg:hover:bg-indigo-900/60"
                    }`}
                  >
                    <Volume2
                      className={`w-4 h-4 ${isAudioPlaying ? "animate-pulse" : ""}`}
                    />
                    <span>{isAudioPlaying ? "Playing..." : "Pronounce"}</span>
                  </button>

                  {(colText || rawExample) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleHint();
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        showHint
                          ? "bg-amber-500/15 border-amber-500/35 text-amber-700 dark:text-amber-300"
                          : "bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 lg:hover:bg-slate-100 dark:lg:hover:bg-white/[0.08]"
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>{showHint ? "Hide Hint" : "Hint"}</span>
                    </button>
                  )}
                </div>

                {showHint && (colText || rawExample) && (
                  <div className="max-w-md mx-auto p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200 space-y-1">
                    {colText && (
                      <p className="font-semibold">Collocation: {colText}</p>
                    )}
                    {!colText && rawExample && (
                      <p className="italic">&ldquo;{rawExample}&rdquo;</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Meaning -> Word Front (Reverse Active Recall) */
              <div className="my-auto py-4 text-center space-y-3.5 max-w-lg mx-auto w-full">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
                    Recall the English Word
                  </span>
                  <p className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white font-bangla">
                    {wordData.banglaMeaning}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {wordData.meaning}
                </p>

                {maskedExample && (
                  <p className="text-xs italic text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/[0.03] px-3.5 py-2.5 rounded-xl border border-slate-200/70 dark:border-white/[0.07]">
                    &ldquo;{maskedExample}&rdquo;
                  </p>
                )}

                <div className="pt-1 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleHint();
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      showHint
                        ? "bg-amber-500/15 border-amber-500/35 text-amber-700 dark:text-amber-300"
                        : "bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>{showHint ? "Hide Clue" : "Show Letter Clue"}</span>
                  </button>

                  {showHint && (
                    <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-300 tracking-wider">
                      {buildLetterClue(wordData.word)}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Front Footer Hint */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              <span>
                Mastery: {card.masteryLevel || 1}/5
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-purple-600 dark:text-purple-300">
                <RotateCw className="w-3 h-3" />
                <span>Tap card to flip</span>
              </span>
            </div>
          </div>

          {/* ================= BACK FACE ================= */}
          <div className="flashcard-face flashcard-face-back absolute inset-0 min-h-[300px] sm:min-h-[380px] p-4 sm:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#131024] border border-purple-500/30 dark:border-purple-400/30 shadow-lg dark:shadow-[0_18px_50px_-15px_rgba(124,58,237,0.35)] flex flex-col justify-between overflow-y-auto">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-white/[0.07]">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white capitalize truncate">
                  {wordData.word}
                </h3>
                {wordData.banglaPronunciation && (
                  <span className="text-xs font-semibold text-purple-600 dark:text-purple-300 font-bangla truncate">
                    ({wordData.banglaPronunciation})
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayPronunciation(wordData.word);
                  }}
                  aria-label={`Pronounce ${wordData.word}`}
                  className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-300 inline-flex items-center gap-1 shrink-0">
                <RotateCw className="w-3 h-3" />
                <span>Front</span>
              </span>
            </div>

            {/* Back Content */}
            <div className="my-auto py-3 space-y-3">
              {/* Bangla Meaning + English Definition */}
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                <p className="text-base sm:text-lg font-bold text-emerald-800 dark:text-emerald-300 font-bangla">
                  {wordData.banglaMeaning}
                </p>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {wordData.meaning}
                </p>
              </div>

              {/* Top Collocation & Example */}
              {(colText || rawExample) && (
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-1.5">
                  {colText && (
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 capitalize">
                        {colText}
                      </span>
                      {colBangla && (
                        <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-bangla">
                          {colBangla}
                        </span>
                      )}
                    </div>
                  )}
                  {rawExample && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">
                      &ldquo;{highlightPhrase(rawExample, wordData.word)}&rdquo;
                    </p>
                  )}
                </div>
              )}

              {/* Synonyms Chips */}
              {synonymsList.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Synonyms:
                  </span>
                  {synonymsList.map((syn, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60"
                    >
                      {syn}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Back Footer */}
            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-white/[0.07]">
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Rate recall below to update mastery
              </span>
              <Link
                href={`/dashboard/user/vocabulary/${encodeURIComponent(
                  wordData.word.toLowerCase()
                )}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 lg:hover:underline"
              >
                <span>Full Details</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
