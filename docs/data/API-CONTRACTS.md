# API-CONTRACTS.md

**Project:** English Reading Assistant — Chrome Extension  
**Scope:** (1) Chrome extension inter-context messaging, (2) Translation API, (3) AI Summarization API  
**Convention:** All async message calls return `Promise<Result<T>>` — never raw callbacks.

---

## 1. Internal Messaging Contracts (Chrome Runtime)

The extension runs three isolated JS contexts. All communication is routed through typed messages defined in `core/messaging/types.ts`. No context may call `chrome.runtime.sendMessage` with an untyped payload.

### Message Type Registry

Every message is a discriminated union on the `type` field:

```typescript
// core/messaging/types.ts

type ExtensionMessage =
  | TranslateWordMessage
  | SaveWordMessage
  | DeleteWordMessage
  | GetVocabListMessage
  | GetStatsMessage
  | GetSettingsMessage
  | UpdateSettingsMessage
  | SummarizePassageMessage
  | StartFlashcardSessionMessage
  | UpdateFlashcardProgressMessage;
```

---

### Message Contracts

Each message contract defines `payload` (request shape) and `ResponseData` (success shape). Errors always use the shared `Result<T>` wrapper.

---

#### `TRANSLATE_WORD`

Sent by: Content Script → Background  
Purpose: Translate a highlighted word via the translation integration

```typescript
interface TranslateWordMessage {
  type: "TRANSLATE_WORD";
  payload: {
    word: string;          // Raw highlighted text
    targetLanguage: string; // BCP-47 locale — e.g. "vi"
    sourceUrl: string;     // For context, not sent to API
  };
}

interface TranslateWordResponse {
  translation: string;
  pronunciation: {
    uk: { ipa: string; audioUrl: string | null };
    us: { ipa: string; audioUrl: string | null };
  };
  partOfSpeech: string;
  exampleSentence: string;
  detectedSourceLanguage: string; // e.g. "en"
}
```

**Example call (from content script):**
```typescript
const result = await sendMessage<TranslateWordResponse>({
  type: "TRANSLATE_WORD",
  payload: { word: "ephemeral", targetLanguage: "vi", sourceUrl: location.href }
});
// result: Result<TranslateWordResponse>
```

---

#### `SAVE_WORD`

Sent by: Content Script → Background  
Purpose: Persist a vocabulary entry after user clicks "Save"

```typescript
interface SaveWordMessage {
  type: "SAVE_WORD";
  payload: {
    word: string;
    translation: string;
    pronunciation: {
      uk: { ipa: string; audioUrl: string | null };
      us: { ipa: string; audioUrl: string | null };
    };
    partOfSpeech: string;
    exampleSentence: string;
    sourceUrl: string;
    sourceSentence: string;
  };
}

interface SaveWordResponse {
  entry: VocabularyEntry;  // The created/updated entry
  isDuplicate: boolean;    // true if word already existed (entry was updated)
  quotaPercent: number;    // 0–100; UI shows warning if > 80
}
```

---

#### `DELETE_WORD`

Sent by: Popup → Background

```typescript
interface DeleteWordMessage {
  type: "DELETE_WORD";
  payload: { entryId: string };
}

interface DeleteWordResponse {
  deletedId: string;
}
```

---

#### `GET_VOCAB_LIST`

Sent by: Popup → Background

```typescript
interface GetVocabListMessage {
  type: "GET_VOCAB_LIST";
  payload: {
    page: number;        // 1-based
    pageSize: number;    // Default: 20
    search?: string;     // Filter by normalizedWord prefix
  };
}

interface GetVocabListResponse {
  entries: VocabularyEntry[];
  totalCount: number;
  page: number;
  pageSize: number;
}
```

---

#### `GET_STATS`

Sent by: Popup → Background

```typescript
interface GetStatsMessage {
  type: "GET_STATS";
  payload: { rangeDays: number }; // e.g. 7 for "this week"
}

interface GetStatsResponse {
  todayCount: number;
  weekCount: number;
  allTimeCount: number;
  streak: StreakState;
  topDomains: Array<{ domain: string; count: number }>; // top 5, sorted desc
}
```

---

#### `GET_SETTINGS` / `UPDATE_SETTINGS`

Sent by: Popup → Background

```typescript
interface GetSettingsMessage {
  type: "GET_SETTINGS";
  payload: Record<string, never>; // empty
}

interface GetSettingsResponse {
  settings: UserSettings;
}

interface UpdateSettingsMessage {
  type: "UPDATE_SETTINGS";
  payload: Partial<UserSettings>; // Only changed fields
}

interface UpdateSettingsResponse {
  settings: UserSettings; // Full merged settings after update
}
```

---

#### `SUMMARIZE_PASSAGE`

Sent by: Content Script → Background  
Purpose: Trigger AI summarization for selected text (F6 — gated on API key)

```typescript
interface SummarizePassageMessage {
  type: "SUMMARIZE_PASSAGE";
  payload: {
    text: string;       // Selected passage — 50–500 words; reject outside range
    sourceUrl: string;
  };
}

interface SummarizePassageResponse {
  summary: string;      // 2–4 sentence plain-text summary
  wordCount: number;    // Word count of the original passage
}

// Error codes specific to this message:
// "AI_NOT_CONFIGURED"  — no API key set
// "PASSAGE_TOO_SHORT"  — < 50 words
// "PASSAGE_TOO_LONG"   — > 500 words
// "AI_API_ERROR"       — upstream error from AI provider
```

---

#### `START_FLASHCARD_SESSION`

Sent by: Sidepanel → Background

```typescript
interface StartFlashcardSessionMessage {
  type: "START_FLASHCARD_SESSION";
  payload: Record<string, never>;
}

interface StartFlashcardSessionResponse {
  session: FlashcardSession;
  firstCard: VocabularyEntry;
}

// Error codes:
// "NO_WORDS_SAVED" — vocab list is empty
```

---

#### `UPDATE_FLASHCARD_PROGRESS`

Sent by: Sidepanel → Background  
Purpose: Advance card or end session

```typescript
interface UpdateFlashcardProgressMessage {
  type: "UPDATE_FLASHCARD_PROGRESS";
  payload: {
    sessionId: string;
    action: "NEXT" | "PREV" | "FLIP" | "END_SESSION";
  };
}

interface UpdateFlashcardProgressResponse {
  session: FlashcardSession;
  currentCard: VocabularyEntry | null; // null when session is complete
  isComplete: boolean;
}
```

---

### Messaging Utility (`core/messaging/dispatcher.ts`)

All contexts use the same typed wrapper — never raw `chrome.runtime`:

```typescript
// Sender (any context)
function sendMessage<TResponse>(
  message: ExtensionMessage
): Promise<Result<TResponse>>;

// Receiver (background only)
function onMessage<TMessage extends ExtensionMessage>(
  type: TMessage["type"],
  handler: (payload: TMessage["payload"]) => Promise<Result<unknown>>
): void;
```

**Error handling rule:** Handlers must never throw. Catch all errors and return `{ success: false, error: string }`.

---

## 2. Translation API Contract

**Location:** `integrations/translation/client.ts`  
**Provider:** Abstracted — LibreTranslate / DeepL / Google Translate all implement the same interface. Provider is switched via `UserSettings.translationProvider` (v2 roadmap; v1 defaults to LibreTranslate).

### Interface

```typescript
interface TranslationClient {
  translate(request: TranslationRequest): Promise<Result<TranslationResult>>;
}

interface TranslationRequest {
  word: string;
  targetLanguage: string; // BCP-47
  sourceLanguage?: string; // "auto" if omitted
}

interface TranslationResult {
  translation: string;
  pronunciation: {
    uk: { ipa: string; audioUrl: string | null };
    us: { ipa: string; audioUrl: string | null };
  };
  partOfSpeech: string;
  exampleSentence: string;
  detectedSourceLanguage: string;
  provider: string; // e.g. "libretranslate"
}
```

### LibreTranslate HTTP Mapping

```
POST https://libretranslate.com/translate
Content-Type: application/json

Request body:
{
  "q": "<word>",
  "source": "auto",
  "target": "<targetLanguage>",
  "format": "text"
}

Response (200 OK):
{
  "translatedText": "...",
  "detectedLanguage": { "confidence": 99, "language": "en" }
}
```

### Dictionary API — Pronunciation & Audio Fetch

`phonetic`, `partOfSpeech`, `exampleSentence`, and both pronunciation variants are sourced from a **second parallel request** to `dictionaryapi.dev`. Both calls are fired concurrently with `Promise.all` to stay within the 300ms SLA.

```
GET https://api.dictionaryapi.dev/api/v2/entries/en/<word>

Response (200 OK) — relevant fields:
[
  {
    "phonetics": [
      { "text": "/ɪˈfem.ər.əl/", "audio": "https://.../ephemeral-uk.mp3" },
      { "text": "/ɪˈfem.ɚ.əl/",  "audio": "https://.../ephemeral-us.mp3" }
    ],
    "meanings": [
      {
        "partOfSpeech": "adjective",
        "definitions": [
          { "definition": "...", "example": "Social media posts can feel ephemeral." }
        ]
      }
    ]
  }
]
```

**Mapping logic** (in `integrations/translation/pronunciationMapper.ts`):

- Iterate `phonetics[]` and classify each entry as `uk` or `us` by inspecting the `audio` URL:
  - URL contains `-uk.` or `-gb.` → `uk`
  - URL contains `-us.` or `-us_` → `us`
  - No audio URL on entry → keep `audioUrl: null`
- If only one variant is found, reuse its IPA for both; keep the missing `audioUrl: null`
- If `phonetics` is empty → both variants get `ipa: ""` and `audioUrl: null` (Web Speech API fallback applies)

**Fallback — Web Speech API** (in `shared/hooks/usePronunciation.ts`):

When `audioUrl` is `null`, the speaker icon triggers:
```typescript
const utterance = new SpeechSynthesisUtterance(word);
utterance.lang = variant === "uk" ? "en-GB" : "en-US";
window.speechSynthesis.speak(utterance);
```
This ensures the 🔊 icon is always functional regardless of dictionary coverage.

**Performance target:** Combined translate + dictionary calls must resolve in < 250ms (to stay within the 300ms tooltip SLA with ~50ms rendering budget).

**Error normalization** (`integrations/translation/client.ts`):

| HTTP / Network condition | Normalized error string |
|---|---|
| 429 Too Many Requests | `"RATE_LIMITED"` |
| 5xx | `"SERVICE_UNAVAILABLE"` |
| Network timeout (> 200ms) | `"TIMEOUT"` |
| Word not found in dictionary | `"WORD_NOT_FOUND"` |
| Any other | `"UNKNOWN_ERROR"` |

---

## 3. AI Summarization API Contract

**Location:** `integrations/ai/client.ts`  
**Provider:** Anthropic Claude (v1 default). User supplies their own API key.

### Interface

```typescript
interface AiClient {
  summarize(request: SummarizationRequest): Promise<Result<SummarizationResult>>;
}

interface SummarizationRequest {
  passage: string;      // Raw selected text
  sourceUrl: string;    // Included in prompt for grounding context
  targetLanguage: string; // Summary returned in this language
}

interface SummarizationResult {
  summary: string;      // 2–4 sentences
  model: string;        // Model used — e.g. "claude-sonnet-4-20250514"
  inputTokens: number;
  outputTokens: number;
}
```

### Anthropic HTTP Mapping

```
POST https://api.anthropic.com/v1/messages
Content-Type: application/json
x-api-key: <UserSettings.aiApiKey>
anthropic-version: 2023-06-01

Request body:
{
  "model": "claude-sonnet-4-20250514",
  "max_tokens": 256,
  "system": "You are a reading assistant. Summarize the passage in 2-4 clear sentences in {targetLanguage}. Be concise and preserve the key information.",
  "messages": [
    {
      "role": "user",
      "content": "Summarize this passage from {sourceUrl}:\n\n{passage}"
    }
  ]
}

Response (200 OK):
{
  "content": [{ "type": "text", "text": "..." }],
  "model": "claude-sonnet-4-20250514",
  "usage": { "input_tokens": 120, "output_tokens": 85 }
}
```

**Pre-call validation** (enforced in `features/ai/services/summarizationService.ts` before calling the client):

| Condition | Error returned |
|---|---|
| `aiApiKey` is null | `"AI_NOT_CONFIGURED"` |
| passage < 50 words | `"PASSAGE_TOO_SHORT"` |
| passage > 500 words | `"PASSAGE_TOO_LONG"` |

**Error normalization:**

| Condition | Normalized error string |
|---|---|
| 401 Unauthorized | `"INVALID_API_KEY"` |
| 429 Too Many Requests | `"RATE_LIMITED"` |
| 5xx | `"AI_SERVICE_UNAVAILABLE"` |
| Network timeout (> 10s) | `"TIMEOUT"` |

---

## 4. Storage API Contract

**Location:** `core/browser/storage.ts`  
All feature services call this wrapper. Never `chrome.storage.*` directly.

```typescript
interface StorageClient {
  get<T>(key: string): Promise<Result<T | null>>;
  set<T>(key: string, value: T): Promise<Result<void>>;
  remove(key: string): Promise<Result<void>>;
  getBytesInUse(keys?: string[]): Promise<Result<number>>;
}
```

**Usage example:**
```typescript
// features/vocabulary/services/vocabService.ts
import { storage } from "@/core/browser/storage";

const result = await storage.get<VocabularyEntry[]>("vocab:entries");
if (!result.success) { /* handle error */ }
const entries = result.data ?? [];
```

---

## 5. Contract Validation Rules

- **No `any` types** in message payloads or API responses — use `unknown` + type guards if needed
- **Every message handler** must handle the `Result` error branch explicitly — no silent failures
- **Integration clients** are injected (not imported directly) into feature services — enables mocking in tests
- **All error strings** are `SCREAMING_SNAKE_CASE` constants — never raw human-readable strings in error fields
- **API keys** are read from `UserSettings` inside background handlers — never passed as message payload fields from content scripts
