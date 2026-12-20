"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  MyVocabularyItem,
  PartOfSpeech,
  VocabularyStats,
  VocabularyStatus,
} from "@/types";
import {
  fetchMyVocabularies,
  fetchMyVocabularyStats,
  updateMyVocabulary,
} from "@/features/vocabulary/vocab-vault";
import {
  FlashcardDeckId,
  FlashcardRating,
  FlashcardSessionStats,
  FlashcardStudyMode,
} from "../types/flashcards";

const INITIAL_STATS: FlashcardSessionStats = {
  reviewed: 0,
  again: 0,
  hard: 0,
  good: 0,
  easy: 0,
};

const RATING_MAPPING: Record<
  FlashcardRating,
  { masteryLevel: number; vocabularyStatus: VocabularyStatus }
> = {
  again: { masteryLevel: 1, vocabularyStatus: "LEARNING" },
  hard: { masteryLevel: 2, vocabularyStatus: "LEARNING" },
  good: { masteryLevel: 4, vocabularyStatus: "LEARNED" },
  easy: { masteryLevel: 5, vocabularyStatus: "MASTERED" },
};

export function useVocabFlashcards() {
  const queryClient = useQueryClient();

  const [sourceCards, setSourceCards] = useState<MyVocabularyItem[]>([]);
  const [deckCards, setDeckCards] = useState<MyVocabularyItem[]>([]);
  const [stats, setStats] = useState<VocabularyStats | null>(null);

  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeckId>("all");
  const [selectedPos, setSelectedPos] = useState<PartOfSpeech | "ALL">("ALL");
  const [selectedLevel, setSelectedLevel] = useState<string>("ALL");
  const [studyMode, setStudyMode] = useState<FlashcardStudyMode>("word-to-meaning");
  const [autoAudio, setAutoAudio] = useState<boolean>(false);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isRating, setIsRating] = useState<boolean>(false);
  const [playingWord, setPlayingWord] = useState<string | null>(null);
  const [isSessionComplete, setIsSessionComplete] = useState<boolean>(false);
  const [sessionStats, setSessionStats] = useState<FlashcardSessionStats>(INITIAL_STATS);
  const [missedCardIds, setMissedCardIds] = useState<string[]>([]);

  const abortRef = useRef<AbortController | null>(null);

  const loadStats = useCallback(async () => {
    try {
      const month = `${new Date().getFullYear()}-${String(
        new Date().getMonth() + 1
      ).padStart(2, "0")}`;
      const data = await fetchMyVocabularyStats(month);
      if (data) setStats(data);
    } catch {
      // ignore stats errors
    }
  }, []);

  const loadDeck = useCallback(
    async (isManualRefresh = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const res = await fetchMyVocabularies(
          {
            page: 1,
            limit: 60,
            partOfSpeech: selectedPos,
            englishLevel: selectedLevel !== "ALL" ? selectedLevel : undefined,
            status:
              selectedDeck === "review"
                ? "LEARNING"
                : selectedDeck === "mastered"
                ? "MASTERED"
                : undefined,
            favoritesOnly: selectedDeck === "favorites",
            todayOnly: selectedDeck === "today",
            sortBy: selectedDeck === "review" ? "mastery" : "recent",
            sortOrder: selectedDeck === "review" ? "asc" : "desc",
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        let items = Array.isArray(res?.data) ? res.data : [];

        // Prioritize weaker cards first in "Needs Review" deck
        if (selectedDeck === "review") {
          items = [...items].sort(
            (a, b) => (a.masteryLevel || 1) - (b.masteryLevel || 1)
          );
        }

        setSourceCards(items);
        setDeckCards(items);
        setCurrentIndex(0);
        setIsFlipped(false);
        setShowHint(false);
        setIsSessionComplete(false);
        setSessionStats(INITIAL_STATS);
        setMissedCardIds([]);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.warn("Failed to load flashcard deck:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [selectedDeck, selectedPos, selectedLevel]
  );

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadDeck(false);
    return () => {
      abortRef.current?.abort();
    };
  }, [loadDeck]);

  const currentCard = deckCards[currentIndex] ?? null;

  const playPronunciation = useCallback((text: string) => {
    if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    setPlayingWord(text);
    utterance.onend = () => setPlayingWord(null);
    utterance.onerror = () => setPlayingWord(null);
    window.speechSynthesis.speak(utterance);
  }, []);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Auto-play audio when card changes in word-to-meaning mode
  useEffect(() => {
    if (
      autoAudio &&
      currentCard?.word?.word &&
      !isSessionComplete &&
      studyMode === "word-to-meaning"
    ) {
      playPronunciation(currentCard.word.word);
    }
  }, [autoAudio, currentCard?.id, currentCard?.word?.word, isSessionComplete, studyMode, playPronunciation]);

  const handleToggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handlePrev = useCallback(() => {
    if (deckCards.length === 0) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : deckCards.length - 1));
  }, [deckCards.length]);

  const handleNext = useCallback(() => {
    if (deckCards.length === 0) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev < deckCards.length - 1 ? prev + 1 : 0));
  }, [deckCards.length]);

  const handleShuffle = useCallback(() => {
    setDeckCards((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setIsSessionComplete(false);
  }, []);

  const handleRestartDeck = useCallback(() => {
    setDeckCards(sourceCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setIsSessionComplete(false);
    setSessionStats(INITIAL_STATS);
    setMissedCardIds([]);
  }, [sourceCards]);

  const handlePracticeMissed = useCallback(() => {
    const missedSet = new Set(missedCardIds);
    const filtered = sourceCards.filter((c) => missedSet.has(c.id));
    if (filtered.length === 0) return;
    setDeckCards(filtered);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setIsSessionComplete(false);
    setSessionStats(INITIAL_STATS);
    setMissedCardIds([]);
  }, [missedCardIds, sourceCards]);

  const handleToggleFavorite = useCallback(
    async (card: MyVocabularyItem) => {
      const nextFav = !card.isFavorite;
      const updateList = (list: MyVocabularyItem[]) =>
        list.map((item) =>
          item.id === card.id ? { ...item, isFavorite: nextFav } : item
        );

      setSourceCards(updateList);
      setDeckCards(updateList);

      try {
        await updateMyVocabulary(card.id, { isFavorite: nextFav });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["vocabularies"] }),
          loadStats(),
        ]);
      } catch (err) {
        console.warn("Could not toggle favorite on flashcard:", err);
        const revertList = (list: MyVocabularyItem[]) =>
          list.map((item) =>
            item.id === card.id ? { ...item, isFavorite: !nextFav } : item
          );
        setSourceCards(revertList);
        setDeckCards(revertList);
      }
    },
    [queryClient, loadStats]
  );

  const handleRateCard = useCallback(
    async (rating: FlashcardRating) => {
      if (!currentCard || isRating) return;

      const { masteryLevel, vocabularyStatus } = RATING_MAPPING[rating];
      const updatedCard: MyVocabularyItem = {
        ...currentCard,
        masteryLevel,
        vocabularyStatus,
      };

      setIsRating(true);

      // Update session statistics
      setSessionStats((prev) => ({
        reviewed: prev.reviewed + 1,
        again: prev.again + (rating === "again" ? 1 : 0),
        hard: prev.hard + (rating === "hard" ? 1 : 0),
        good: prev.good + (rating === "good" ? 1 : 0),
        easy: prev.easy + (rating === "easy" ? 1 : 0),
      }));

      if (rating === "again" || rating === "hard") {
        setMissedCardIds((prev) =>
          prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]
        );
      }

      setSourceCards((prev) =>
        prev.map((item) => (item.id === currentCard.id ? updatedCard : item))
      );

      // If marked "again", re-queue 3 cards later (or at the end) so learner recalls it again
      let nextDeckLength = deckCards.length;
      if (rating === "again" && deckCards.length > 1) {
        setDeckCards((prev) => {
          const updated = prev.map((item) =>
            item.id === currentCard.id ? updatedCard : item
          );
          // Avoid infinite loop if already re-queued past source size * 2
          if (updated.length < sourceCards.length * 2) {
            const insertAt = Math.min(currentIndex + 4, updated.length);
            const copy = [...updated];
            copy.splice(insertAt, 0, updatedCard);
            nextDeckLength = copy.length;
            return copy;
          }
          return updated;
        });
        if (deckCards.length < sourceCards.length * 2) {
          nextDeckLength = deckCards.length + 1;
        }
      } else {
        setDeckCards((prev) =>
          prev.map((item) => (item.id === currentCard.id ? updatedCard : item))
        );
      }

      // Advance card immediately for smooth UX
      setIsFlipped(false);
      setShowHint(false);
      if (currentIndex + 1 >= nextDeckLength) {
        setIsSessionComplete(true);
      } else {
        setCurrentIndex((prev) => prev + 1);
      }

      // Persist mastery & status update to server and invalidate vault queries
      try {
        await updateMyVocabulary(currentCard.id, {
          masteryLevel,
          vocabularyStatus,
        });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["vocabularies"] }),
          loadStats(),
        ]);
      } catch (err) {
        console.warn("Could not persist flashcard rating:", err);
      } finally {
        setIsRating(false);
      }
    },
    [
      currentCard,
      isRating,
      deckCards.length,
      sourceCards.length,
      currentIndex,
      queryClient,
      loadStats,
    ]
  );

  // Desktop keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (isSessionComplete || !currentCard) return;

      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        handleToggleFlip();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "1") {
        handleRateCard("again");
      } else if (e.key === "2") {
        handleRateCard("hard");
      } else if (e.key === "3") {
        handleRateCard("good");
      } else if (e.key === "4") {
        handleRateCard("easy");
      } else if (e.key.toLowerCase() === "a") {
        playPronunciation(currentCard.word.word);
      } else if (e.key.toLowerCase() === "h") {
        setShowHint((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isSessionComplete,
    currentCard,
    handleToggleFlip,
    handlePrev,
    handleNext,
    handleRateCard,
    playPronunciation,
  ]);

  const deckCounts = useMemo(
    () => ({
      all: stats?.totalWords ?? sourceCards.length,
      review:
        stats?.statuses?.LEARNING ??
        undefined,
      favorites: stats?.favoriteCount ?? undefined,
      mastered: stats?.masteredCount ?? stats?.statuses?.MASTERED ?? undefined,
      today: stats?.todaysVocab ?? undefined,
    }),
    [stats, sourceCards.length]
  );

  return {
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
    missedCount: missedCardIds.length,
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
  };
}
