# DATA-SCHEMA.md

**Project:** English Reading Assistant — Chrome Extension  
**Storage Engine:** `chrome.storage.local` (local-first, no backend in v1)  
**Quota:** 10 MB max; warn user at 80% (8 MB)

---

## 1. Storage Key Map

All data lives under flat keys in `chrome.storage.local`. Namespaced by domain to avoid collisions.

| Key | Type | Description |
|---|---|---|
| `vocab:entries` | `VocabularyEntry[]` | All saved words |
| `stats:daily` | `Record<DateString, DailyRecord>` | Per-day activity log |
| `stats:streak` | `StreakState` | Current streak tracking state |
| `settings` | `UserSettings` | User preferences + API keys |
| `flashcard:session` | `FlashcardSession \| null` | Active review session state |

> **Rule:** Never store computed/derived values — always compute from source data (e.g., "words this week" is computed from `stats:daily`, not stored separately).

---

## 2. Core Entities

### `VocabularyEntry`

Saved when user clicks "Save" in the translation tooltip.

```typescript
interface PronunciationVariant {
  ipa: string;         // IPA notation — e.g. "/ɪˈfem.ər.əl/"
  audioUrl: string | null; // Direct MP3/OGG URL for playback; null if unavailable
}

interface VocabularyEntry {
  id: string;              // nanoid — e.g. "v_a1b2c3d4"
  word: string;            // Original word as highlighted — e.g. "ephemeral"
  normalizedWord: string;  // Lowercase, trimmed — used for dedup + search
  translation: string;     // Translated text in user's locale language
  pronunciation: {
    uk: PronunciationVariant; // British English
    us: PronunciationVariant; // American English
  };
  partOfSpeech: string;    // e.g. "adjective"
  exampleSentence: string; // Example from translation API response
  sourceUrl: string;       // Full URL of the page where word was saved
  sourceDomain: string;    // Derived at save time — e.g. "developer.mozilla.org"
  sourceSentence: string;  // Surrounding sentence for context (best-effort extraction)
  savedAt: ISODateString;  // e.g. "2024-11-15T08:32:00.000Z"
  reviewCount: number;     // Number of times seen in flashcard sessions (default: 0)
  lastReviewedAt: ISODateString | null;
}
```

> **Fallback rule:** If `audioUrl` is `null` for a variant, the speaker icon is still shown but triggers the browser's **Web Speech API** (`speechSynthesis.speak()`) with the matching `lang` tag (`en-GB` or `en-US`) instead of fetching a remote audio file. This ensures the icon is always functional.

**Constraints:**
- `word` max length: 100 characters (single word, not phrase)
- `sourceSentence` max length: 500 characters (truncated if longer)
- Deduplication: if `normalizedWord` already exists, update `savedAt` and `sourceUrl` rather than creating a duplicate

**Example:**
```json
{
  "id": "v_k9m2p1qr",
  "word": "Ephemeral",
  "normalizedWord": "ephemeral",
  "translation": "tạm thời, ngắn ngủi",
  "pronunciation": {
    "uk": {
      "ipa": "/ɪˈfem.ər.əl/",
      "audioUrl": "https://api.dictionaryapi.dev/media/pronunciations/en/ephemeral-uk.mp3"
    },
    "us": {
      "ipa": "/ɪˈfem.ɚ.əl/",
      "audioUrl": "https://api.dictionaryapi.dev/media/pronunciations/en/ephemeral-us.mp3"
    }
  },
  "partOfSpeech": "adjective",
  "exampleSentence": "Social media posts can feel ephemeral.",
  "sourceUrl": "https://www.bbc.com/news/technology-12345",
  "sourceDomain": "bbc.com",
  "sourceSentence": "The ephemeral nature of digital content worries archivists.",
  "savedAt": "2024-11-15T08:32:00.000Z",
  "reviewCount": 2,
  "lastReviewedAt": "2024-11-18T10:00:00.000Z"
}
```

---

### `DailyRecord`

One record per calendar day. Keyed by `YYYY-MM-DD` date string inside `stats:daily`.

```typescript
type DateString = string; // "YYYY-MM-DD" — e.g. "2024-11-15"

interface DailyRecord {
  date: DateString;
  wordsSaved: number;              // Count of VocabularyEntry saves that day
  wordsReviewed: number;           // Flashcard flips that day
  sourceDomains: Record<string, number>; // domain → save count
}
```

**Example entry in `stats:daily`:**
```json
{
  "2024-11-15": {
    "date": "2024-11-15",
    "wordsSaved": 7,
    "wordsReviewed": 12,
    "sourceDomains": {
      "bbc.com": 4,
      "developer.mozilla.org": 3
    }
  }
}
```

---

### `StreakState`

Persisted separately from `DailyRecord` to avoid recomputing from entire history on each load.

```typescript
interface StreakState {
  currentStreak: number;     // Consecutive days with wordsSaved >= 1
  longestStreak: number;     // All-time best
  lastActivityDate: DateString | null; // Last day a word was saved
}
```

**Update rule (enforced in `features/stats/services/streakService.ts`):**
1. On each word save, compare today's date with `lastActivityDate`
2. If same day → no change
3. If yesterday → `currentStreak += 1`
4. If earlier → reset `currentStreak = 1`
5. Always update `lastActivityDate = today`

---

### `UserSettings`

```typescript
interface UserSettings {
  targetLanguage: string;       // BCP-47 locale — e.g. "vi", "ja", "fr"
                                // Default: inferred from navigator.language
  aiApiKey: string | null;      // User-provided key; null = F6 disabled
  aiApiProvider: "anthropic";   // Fixed in v1; extendable in v2
  aiModel: string;              // e.g. "claude-sonnet-4-20250514"
  showPhonetic: boolean;        // Toggle IPA display in tooltip (default: true)
  autoDetectLanguage: boolean;  // Re-detect locale on each open (default: true)
}
```

> **Security note:** `aiApiKey` is stored in `chrome.storage.local`, not `chrome.storage.sync` — it never leaves the device.

**Default value** (applied on first install via `background/index.ts`):
```json
{
  "targetLanguage": "vi",
  "aiApiKey": null,
  "aiApiProvider": "anthropic",
  "aiModel": "claude-sonnet-4-20250514",
  "showPhonetic": true,
  "autoDetectLanguage": true
}
```

---

### `FlashcardSession`

Ephemeral session state. Written when a session starts; cleared (`null`) when it ends.

```typescript
interface FlashcardSession {
  sessionId: string;          // nanoid
  startedAt: ISODateString;
  cardOrder: string[];        // Shuffled array of VocabularyEntry ids
  currentIndex: number;       // Index into cardOrder (0-based)
  isFlipped: boolean;         // Whether front or back is showing
  totalCards: number;         // cardOrder.length — snapshot at session start
  cardsReviewed: number;      // How many cards have advanced past (for progress display)
}
```

> Sessions are intentionally not persisted across browser restarts — if `flashcard:session` is stale (startedAt > 24h ago), treat as `null`.

---

## 3. Shared Primitive Types

Defined in `shared/types/`:

```typescript
type ISODateString = string;  // Full ISO-8601 — "2024-11-15T08:32:00.000Z"
type DateString = string;     // Date only — "YYYY-MM-DD"

type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E };

type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };
```

---

## 4. Storage Access Patterns

All reads/writes go through `core/browser/storage.ts`. Features **never** call `chrome.storage` directly.

| Operation | Service Location | Notes |
|---|---|---|
| Save word | `features/vocabulary/services/vocabService.ts` | Dedup check before write |
| Delete word | `features/vocabulary/services/vocabService.ts` | Remove from array; update `stats:daily` |
| Fetch word list (paginated) | `features/vocabulary/services/vocabService.ts` | Slice in-memory; no cursor needed at this scale |
| Read daily stats | `features/stats/services/statsService.ts` | Aggregates last 7 days from `stats:daily` |
| Update streak | `features/stats/services/streakService.ts` | Called as side-effect after every word save |
| Save/load session | `features/flashcards/services/sessionService.ts` | Null-check for stale sessions |
| Read/write settings | `features/settings/services/settingsService.ts` | Merge with defaults on read |

---

## 5. Storage Quota Management

- Quota limit: `chrome.storage.local` = **10 MB**
- Warn threshold: **8 MB** (80%)
- Quota check runs on every `vocab save` event
- If > 8 MB → display persistent banner in popup UI
- Quota check implementation: `core/browser/storage.ts → getBytesInUse()`

**Estimated sizes:**
| Entity | Est. size per record | Records before 8 MB warning |
|---|---|---|
| `VocabularyEntry` | ~900 bytes (includes 2× IPA + 2× audio URL) | ~8,800 words |
| `DailyRecord` | ~200 bytes | ~40,000 days |

> In practice, the vocabulary list is the only meaningful storage consumer.

---

## 6. Data Lifecycle

```
Install
  └── background sets UserSettings defaults

Word highlight
  └── content script extracts word + sourceSentence
        └── translation API called (integrations/translation)
              └── tooltip rendered (no storage yet)

User clicks "Save"
  └── VocabularyEntry created → appended to vocab:entries
        └── DailyRecord updated (wordsSaved++)
              └── StreakState updated
                    └── Quota checked

Flashcard session start
  └── All VocabularyEntry ids shuffled → FlashcardSession written

Flashcard session end
  └── FlashcardSession set to null
        └── DailyRecord updated (wordsReviewed += cardsReviewed)

Word deleted
  └── Removed from vocab:entries
        └── Any active FlashcardSession invalidated (sessionId mismatch check)

Extension uninstall
  └── All chrome.storage.local data deleted automatically by Chrome
```
