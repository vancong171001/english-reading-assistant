// TODO: Define translation API payload and response interfaces

export interface TranslationRequest {
  text: string;
  sourceLang?: string;
  targetLang: string;
}

export interface TranslationResponse {
  translatedText: string;
  detectedSourceLang?: string;
  ipaUK?: string;
  ipaUS?: string;
  partOfSpeech?: string;
  exampleSentence?: string;
}
