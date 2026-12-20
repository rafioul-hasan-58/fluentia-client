import { Metadata } from "next";
import { VocabFlashcardsPage } from "@/features/vocabulary/vocab-flashcards";

export const metadata: Metadata = {
  title: "Vocabulary Flashcards | Fluentia",
  description:
    "Study and master your saved vocabulary with interactive 3D flashcards, reverse recall mode, and spaced repetition.",
};

export default function VocabFlashcardsRoute() {
  return (
    <main className="w-full py-1 sm:py-2">
      <VocabFlashcardsPage />
    </main>
  );
}
