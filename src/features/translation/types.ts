// TODO: Define types for the translation feature slice

export interface TranslationData {
  word: string;
  translation: string;
  ipa?: string;
  partOfSpeech?: string;
  exampleSentence?: string;
}
