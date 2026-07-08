import { useState } from "react";
import { FlashcardSession } from "../types";
import { VocabularyEntry } from "../../vocabulary";

export function useFlashcard() {
  const [session, setSession] = useState<FlashcardSession | null>(null);
  const [currentCard, setCurrentCard] = useState<VocabularyEntry | null>(null);

  const startSession = (entries: VocabularyEntry[]) => {
    // TODO: Shuffle cards and setSession state
    void entries;
    void setSession;
    void setCurrentCard;
  };

  const nextCard = () => {
    // TODO: advance session index
  };

  const prevCard = () => {
    // TODO: go back session index
  };

  const flipCard = () => {
    // TODO: toggle isFlipped
  };

  return {
    session,
    currentCard,
    startSession,
    nextCard,
    prevCard,
    flipCard,
  };
}
