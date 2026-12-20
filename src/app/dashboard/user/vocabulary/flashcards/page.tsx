import { Metadata } from "next";
import { VocabFlashcardsPage } from "@/features/vocabulary/vocab-flashcards";

export const metadata: Metadata = {
  title: "Vocabulary Flashcards | Fluentia",
  description:
    "Study and master your saved vocabulary with interactive 3D flashcards, reverse recall mode, and spaced repetition.",
};

export default function VocabFlashcardsRoute() {
  return (
    <main className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 py-4 sm:py-8 w-full">
      <VocabFlashcardsPage />
    </main>
  );
}
