"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";

const AI_LOADING_STEPS = [
  "Understanding your vocabulary...",
  "Generating English definition...",
  "Preparing Bengali meaning...",
  "Finding useful IELTS collocations...",
  "Creating practical example sentences...",
  "Almost ready...",
] as const;

const STEP_ROTATION_MS = 1650;
const EXIT_ANIMATION_MS = 180;

export interface AddVocabularyModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  handleExecuteAddSingleWord: (e: React.FormEvent) => void;
  inputWordText: string;
  setInputWordText: (text: string) => void;
  userNote: string;
  setUserNote: (note: string) => void;
  isGenerating: boolean;
  feedbackMessage: { text: string; type: "success" | "error" | "exists" } | null;
}

export default function AddVocabularyModal({
  isModalOpen,
  setIsModalOpen,
  handleExecuteAddSingleWord,
  inputWordText,
  setInputWordText,
  userNote,
  setUserNote,
  isGenerating,
  feedbackMessage,
}: AddVocabularyModalProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [shouldRender, setShouldRender] = useState(isModalOpen);
  const [isClosing, setIsClosing] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);

  const wordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Coordinate smooth entrance & exit animations
  useEffect(() => {
    if (isModalOpen) {
      setShouldRender(true);
      setIsClosing(false);
      return;
    }

    if (!shouldRender) return;

    setIsClosing(true);
    const timer = window.setTimeout(() => {
      setShouldRender(false);
      setIsClosing(false);
    }, EXIT_ANIMATION_MS);

    return () => window.clearTimeout(timer);
  }, [isModalOpen, shouldRender]);

  // Focus input on open and lock background scroll while rendered
  useEffect(() => {
    if (!shouldRender) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let focusTimer: number | undefined;
    if (isModalOpen && !isGenerating) {
      focusTimer = window.setTimeout(() => {
        wordInputRef.current?.focus();
      }, 60);
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      if (focusTimer !== undefined) {
        window.clearTimeout(focusTimer);
      }
    };
  }, [shouldRender, isModalOpen, isGenerating]);

  // Escape key closes modal unless generation is in progress
  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isGenerating) {
        setIsModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, isGenerating, setIsModalOpen]);

  // Rotate AI status messages during the real API request lifecycle
  useEffect(() => {
    if (!isGenerating) {
      setStatusIndex(0);
      return;
    }

    setStatusIndex(0);
    const interval = window.setInterval(() => {
      setStatusIndex((prev) =>
        prev < AI_LOADING_STEPS.length - 1 ? prev + 1 : prev
      );
    }, STEP_ROTATION_MS);

    return () => window.clearInterval(interval);
  }, [isGenerating]);

  const handleClose = () => {
    if (isGenerating) return;
    setIsModalOpen(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating || !inputWordText.trim()) return;
    handleExecuteAddSingleWord(e);
  };

  if (!isMounted || !shouldRender) return null;

  const progressPercent = Math.min(
    94,
    Math.round(((statusIndex + 1) / AI_LOADING_STEPS.length) * 92)
  );
  const trimmedWord = inputWordText.trim();

  return createPortal(
    <div
      className={`fixed inset-0 z-[100000] flex items-center justify-center p-3.5 sm:p-5 bg-slate-950/75 backdrop-blur-md ${
        isClosing ? "animate-modal-backdrop-out" : "animate-modal-backdrop-in"
      }`}
      onClick={handleClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-vocab-modal-title"
        aria-busy={isGenerating}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-lg max-h-[calc(100dvh-1.75rem)] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0e0b1b] border border-slate-200/90 dark:border-purple-500/20 shadow-2xl dark:shadow-[0_24px_80px_-12px_rgba(124,58,237,0.35)] ${
          isClosing ? "animate-modal-panel-out" : "animate-modal-panel-in"
        }`}
      >
        {/* Subtle top purple hairline highlight */}
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-purple-500/70 to-transparent"
        />

        {/* Ambient subtle top glow in dark mode */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-36 rounded-full bg-purple-600/15 dark:bg-purple-500/20 blur-3xl"
        />

        {/* Modal Header */}
        <div className="relative px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0 w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-600 via-primary to-fuchsia-600 text-white flex items-center justify-center shadow-lg shadow-purple-500/30 ring-1 ring-white/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="add-vocab-modal-title"
                className="font-brand text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate"
              >
                Add Vocabulary with AI
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                Generate definitions, Bengali meanings, collocations &amp; examples
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isGenerating}
            aria-label="Close modal"
            className="shrink-0 p-2 rounded-xl text-slate-400 lg:hover:text-slate-700 dark:lg:hover:text-white lg:hover:bg-slate-100 dark:lg:hover:bg-white/[0.07] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleFormSubmit} className="relative p-5 sm:p-6 space-y-5">
          {/* Vocabulary Word Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="vocab-word-input"
                className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                Vocabulary Word <span className="text-purple-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                e.g. significant
              </span>
            </div>

            <div className="relative group">
              <input
                ref={wordInputRef}
                id="vocab-word-input"
                type="text"
                value={inputWordText}
                onChange={(e) => setInputWordText(e.target.value)}
                disabled={isGenerating}
                autoComplete="off"
                placeholder="Type an English word or phrase..."
                className="w-full px-4 py-3 pr-10 rounded-xl sm:rounded-2xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm sm:text-base font-medium transition-all duration-200 focus:outline-none focus:bg-white dark:focus:bg-white/[0.06] focus:border-purple-500/80 dark:focus:border-purple-400/70 focus:ring-4 focus:ring-purple-500/15 disabled:opacity-60 disabled:cursor-not-allowed"
              />
              {inputWordText && !isGenerating && (
                <button
                  type="button"
                  onClick={() => {
                    setInputWordText("");
                    wordInputRef.current?.focus();
                  }}
                  aria-label="Clear vocabulary word"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 lg:hover:text-slate-700 dark:lg:hover:text-slate-200 lg:hover:bg-slate-200/70 dark:lg:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Optional Study Note */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="vocab-note-input"
                className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                Study Note / Context
              </label>
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Optional
              </span>
            </div>
            <input
              id="vocab-note-input"
              type="text"
              value={userNote}
              onChange={(e) => setUserNote(e.target.value)}
              disabled={isGenerating}
              placeholder="e.g. IELTS Writing Task 2, academic reading, or personal cue..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all duration-200 focus:outline-none focus:bg-white dark:focus:bg-white/[0.06] focus:border-purple-500/80 dark:focus:border-purple-400/70 focus:ring-4 focus:ring-purple-500/15 disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          {/* AI Generation Loading Experience */}
          {isGenerating && (
            <div
              role="status"
              aria-live="polite"
              className="relative overflow-hidden p-4 rounded-2xl bg-purple-500/[0.07] dark:bg-purple-500/[0.09] border border-purple-500/25 dark:border-purple-400/25 space-y-3.5"
            >
              <div className="flex items-center gap-3.5">
                {/* Orbiting Sparkle Core */}
                <div className="relative shrink-0 w-12 h-12 flex items-center justify-center">
                  {/* Soft pulsing purple aura */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-purple-500/35 blur-md animate-ai-glow"
                  />
                  {/* Outer orbiting ring + particle */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-purple-400/40 dark:border-purple-300/35 animate-ai-orbit"
                  >
                    <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.9)]" />
                  </div>
                  {/* Inner counter-orbiting ring */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-1.5 rounded-full border border-dashed border-purple-400/30 animate-ai-orbit-reverse"
                  />
                  {/* Center Sparkles Icon */}
                  <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 via-primary to-fuchsia-600 text-white flex items-center justify-center shadow-md shadow-purple-500/30">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>

                {/* Rotating Status Message */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300 truncate">
                      {trimmedWord ? `Analyzing “${trimmedWord}”` : "AI Processing"}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {statusIndex + 1}/{AI_LOADING_STEPS.length}
                    </span>
                  </div>

                  <p
                    key={statusIndex}
                    className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white animate-ai-step-in truncate"
                  >
                    {AI_LOADING_STEPS[statusIndex]}
                  </p>
                </div>
              </div>

              {/* Animated Progress Track */}
              <div className="relative h-1.5 w-full rounded-full bg-purple-500/15 dark:bg-white/10 overflow-hidden">
                <div
                  className="relative h-full rounded-full bg-gradient-to-r from-purple-600 via-primary to-fuchsia-500 transition-[width] duration-500 ease-out overflow-hidden"
                  style={{ width: `${progressPercent}%` }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-ai-shimmer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Feedback Banner (Success / Exists / Error) */}
          {feedbackMessage && (
            <div
              role="alert"
              className={`p-3.5 sm:p-4 rounded-2xl flex items-start gap-3 text-xs sm:text-sm font-medium border animate-ai-step-in ${
                feedbackMessage.type === "exists"
                  ? "bg-purple-500/10 text-purple-700 dark:text-purple-200 border-purple-500/25"
                  : feedbackMessage.type === "success"
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                  : "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25"
              }`}
            >
              {feedbackMessage.type === "exists" ? (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500 dark:text-purple-300 shrink-0 mt-0.5" />
              ) : feedbackMessage.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 shrink-0 mt-0.5" />
              )}
              <span className="leading-snug">{feedbackMessage.text}</span>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isGenerating}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 lg:hover:bg-slate-100 dark:lg:hover:bg-white/[0.06] transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isGenerating || !trimmedWord}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-primary to-fuchsia-600 lg:hover:from-purple-500 lg:hover:via-primary-dark lg:hover:to-fuchsia-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-purple-500/25 lg:hover:shadow-purple-500/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0e0b1b]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Generate with AI</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
