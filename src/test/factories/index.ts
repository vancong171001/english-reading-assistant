import { VocabularyEntry } from "../../features/vocabulary";

// TODO: Create builders/factories for generating domain mock entities (VocabularyEntry, user settings, DailyRecords)

export const createMockVocabularyEntry = (
  overrides?: Partial<VocabularyEntry>
): VocabularyEntry => {
  return {
    id: "v_test123",
    word: "ephemeral",
    normalizedWord: "ephemeral",
    translation: "tạm thời",
    pronunciation: {
      uk: { ipa: "/ɪˈfem.ər.əl/", audioUrl: null },
      us: { ipa: "/ɪˈfem.ɚ.əl/", audioUrl: null },
    },
    partOfSpeech: "adjective",
    exampleSentence: "Life is ephemeral.",
    sourceUrl: "https://example.com",
    sourceDomain: "example.com",
    sourceSentence: "The ephemeral joys of summer.",
    savedAt: new Date().toISOString(),
    reviewCount: 0,
    lastReviewedAt: null,
    ...overrides,
  };
};
