import { ISODateString } from "../../shared/types";

export interface FlashcardSession {
  sessionId: string;
  startedAt: ISODateString;
  cardOrder: string[]; // VocabularyEntry IDs in review order
  currentIndex: number;
  isFlipped: boolean;
  totalCards: number;
  cardsReviewed: number;
}
