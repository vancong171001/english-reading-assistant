import { ISODateString } from "../../shared/types";

export interface PronunciationVariant {
  ipa: string;
  audioUrl: string | null;
}

export interface VocabularyEntry {
  id: string;
  word: string;
  normalizedWord: string;
  translation: string;
  pronunciation: {
    uk: PronunciationVariant;
    us: PronunciationVariant;
  };
  partOfSpeech: string;
  exampleSentence: string;
  sourceUrl: string;
  sourceDomain: string;
  sourceSentence: string;
  savedAt: ISODateString;
  reviewCount: number;
  lastReviewedAt: ISODateString | null;
}
