export type FlashcardDeckId = "all" | "review" | "favorites" | "mastered" | "today";

export type FlashcardStudyMode = "word-to-meaning" | "meaning-to-word";

export type FlashcardRating = "again" | "hard" | "good" | "easy";

export interface FlashcardSessionStats {
  reviewed: number;
  again: number;
  hard: number;
  good: number;
  easy: number;
}
