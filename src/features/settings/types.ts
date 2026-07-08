export interface UserSettings {
  targetLanguage: string;       // BCP-47 locale — e.g. "vi", "ja", "fr"
  aiApiKey: string | null;      // User-provided key; null = F6 disabled
  aiApiProvider: "anthropic";   // Fixed in v1; extendable in v2
  aiModel: string;              // e.g. "claude-sonnet-4-20250514"
  showPhonetic: boolean;        // Toggle IPA display in tooltip (default: true)
  autoDetectLanguage: boolean;  // Re-detect locale on each open (default: true)
}
