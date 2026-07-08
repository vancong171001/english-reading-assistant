# PROJECT-RULES.md

**Project:** English Reading Assistant — Chrome Extension  
**Audience:** All contributors — human developers and AI coding assistants  
**Status:** Enforced from day 1. Rules without exceptions are marked [STRICT].

---

## 1. Golden Rules (Read First)

These apply to every PR, every file, every AI-generated code suggestion:

- [STRICT] **No feature imports another feature.** `features/vocabulary` must never import from `features/flashcards`. Use messaging or shared services.
- [STRICT] **No `chrome.*` calls outside `core/browser/`.** Every Chrome API access is wrapped. No exceptions.
- [STRICT] **No business logic in entry points.** `popup/App.tsx`, `content/main.tsx`, `background/index.ts` are shells only.
- [STRICT] **No untyped messages.** All `chrome.runtime.sendMessage` calls go through `core/messaging/dispatcher.ts` with a typed payload.

---

## 2. Folder & File Conventions

### Where new code goes

| What you're building | Where it lives |
|---|---|
| A UI element used by one feature | `features/<name>/components/` |
| A reusable UI element (no domain knowledge) | `shared/components/` |
| Business logic for a feature | `features/<name>/services/` |
| A React hook for a feature | `features/<name>/hooks/` |
| A generic hook (e.g. `useDebounce`) | `shared/hooks/` |
| A Chrome API wrapper | `core/browser/` |
| An HTTP client for a third-party service | `integrations/<service>/client.ts` |
| A new message type | `core/messaging/types.ts` + handler in `background/index.ts` |

### File naming

- Components: `PascalCase.tsx` — e.g. `TranslationTooltip.tsx`
- Hooks: `camelCase.ts`, prefixed with `use` — e.g. `useVocabList.ts`
- Services / utils: `camelCase.ts` — e.g. `vocabService.ts`
- Types-only files: `types.ts` (scoped) or `shared/types/<name>.ts` (global)
- Test files: co-located, same name + `.test.ts(x)` — e.g. `vocabService.test.ts`

### Feature `index.ts` rule

Every feature must have an `index.ts` that explicitly lists its public API:

```typescript
// features/vocabulary/index.ts — export ONLY what other layers need
export { VocabularyList } from "./components/VocabularyList";
export { useVocabList } from "./hooks/useVocabList";
export type { VocabularyEntry } from "./types";
// Internal services, helpers, sub-components — NOT exported
```

Anything not exported from `index.ts` is private to the feature.

---

## 3. TypeScript Rules

- **Strict mode is on.** `tsconfig.json` has `"strict": true`. Never disable it per-file.
- [STRICT] **No `any`.** Use `unknown` + type guards, or properly type the value.
- **Discriminated unions for messages.** Every message type uses a `type` literal — see `core/messaging/types.ts`.
- **`Result<T>` for fallible operations.** Functions that can fail return `Result<T>`, never `T | null` or throwing functions:
  ```typescript
  // correct
  async function getEntries(): Promise<Result<VocabularyEntry[]>>

  // wrong
  async function getEntries(): Promise<VocabularyEntry[] | null>
  ```
- **`AsyncState<T>` for UI async state.** Use the shared type for loading/error/success in hooks — never ad-hoc `isLoading: boolean` + `error: string | null` pairs.
- All shared primitive types (`Result<T>`, `AsyncState<T>`, `ISODateString`, `DateString`) live in `shared/types/` — never redeclared locally.

---

## 4. Component Rules

- **One component per file.** No multi-export component files.
- **No direct `chrome.*` calls in components.** Components call hooks; hooks call services; services call `core/browser/`.
- **No inline styles.** Use Tailwind utility classes only.
- **Tooltip popup latency SLA: 300ms.** Any component that renders on word highlight must be benchmarked. If it is slow, the work belongs in the background service worker, not the render path.
- Props interfaces are named `<ComponentName>Props` and defined in the same file:
  ```typescript
  interface TranslationTooltipProps {
    word: string;
    pronunciation: PronunciationVariant;
    onSave: () => void;
    onDismiss: () => void;
  }
  ```

---

## 5. Messaging Rules

- [STRICT] **Content script never sends messages directly to popup.** All content -> background -> popup.
- Every new message type requires:
  1. Type + payload interface added to `core/messaging/types.ts`
  2. Handler registered in `background/index.ts`
  3. Response interface documented in `@docs/data/API-CONTRACTS.md`
- Message handlers must never throw — always `try/catch` and return `Result`:
  ```typescript
  // correct
  onMessage("SAVE_WORD", async (payload) => {
    try {
      const entry = await vocabService.save(payload);
      return { success: true, data: entry };
    } catch (e) {
      return { success: false, error: "SAVE_FAILED" };
    }
  });
  ```
- Error strings are `SCREAMING_SNAKE_CASE` constants — never raw sentences.

---

## 6. Storage Rules

- [STRICT] **No direct `chrome.storage` calls in features.** Use `core/browser/storage.ts` only.
- All storage keys are declared as constants in `core/browser/storage.ts` — no magic strings scattered across files:
  ```typescript
  export const STORAGE_KEYS = {
    VOCAB_ENTRIES: "vocab:entries",
    STATS_DAILY:   "stats:daily",
    STATS_STREAK:  "stats:streak",
    SETTINGS:      "settings",
    FLASHCARD_SESSION: "flashcard:session",
  } as const;
  ```
- Never store computed/derived values — compute from source data at read time.
- After every `vocab:entries` write, run a quota check. If > 80% (8 MB), surface a warning in the popup UI.

---

## 7. Integration / API Rules

- Feature services depend on **interfaces**, not concrete clients:
  ```typescript
  // correct — injectable, mockable
  class VocabService {
    constructor(private translation: TranslationClient) {}
  }

  // wrong — hardcoded dependency
  import { libreTranslateClient } from "@/integrations/translation/client";
  ```
- All HTTP errors from integrations are normalized to `SCREAMING_SNAKE_CASE` error strings before reaching the feature layer (see `@docs/data/API-CONTRACTS.md §2`).
- [STRICT] **API keys are never passed as message payload fields from content scripts.** Background handlers read `UserSettings.aiApiKey` directly from storage.
- Translation + dictionary fetches run concurrently with `Promise.all` — never sequentially.

---

## 8. Testing Rules

| Layer | Minimum coverage expectation |
|---|---|
| `services/` | All happy paths + all documented error codes |
| `hooks/` | State transitions: idle -> loading -> success / error |
| `components/` | Renders without crashing + primary user interaction |
| `core/browser/` | Full mock suite — no real Chrome API in tests |
| Integration tests | One per feature's primary flow (e.g. highlight -> save -> storage) |

- Chrome API is mocked globally via `test/mocks/chrome.ts` — never polyfilled.
- External HTTP is intercepted with MSW handlers in `test/mocks/handlers.ts` — never real network in tests.
- Test data is built with factories in `test/factories/` — never inline hardcoded objects.
- [STRICT] **No `it.skip` or `test.todo` committed to `main`.** Open a GitHub issue instead.

---

## 9. Git & PR Rules

### Branch naming
```
feat/<feature-name>       — new functionality
fix/<short-description>   — bug fix
chore/<task>              — tooling, deps, config
docs/<doc-name>           — documentation only
refactor/<scope>          — no behavior change
```

### Commit messages (Conventional Commits)
```
feat(vocabulary): add dedup check on save
fix(tooltip): clamp popup position to viewport edge
chore(deps): upgrade crxjs to 2.0.2
docs(api-contracts): add PLAY_AUDIO message type
```

### PR checklist (must pass before merge)
- [ ] No `any` types introduced
- [ ] No cross-feature imports
- [ ] No `chrome.*` calls outside `core/browser/`
- [ ] New message types documented in `@docs/data/API-CONTRACTS.md`
- [ ] New storage fields documented in `@docs/data/DATA-SCHEMA.md`
- [ ] Tests added for new services/hooks
- [ ] No v2 features snuck in (check PRD §4 out-of-scope list)

### PR size guideline
- Target: fewer than 400 lines changed per PR
- Large features: break into `feat/<name>-schema`, `feat/<name>-service`, `feat/<name>-ui` PRs

---

## 10. Theme Rules

- [STRICT] **No hardcoded one-sided color classes.** Every color must have a light/dark pair.
  ```tsx
  // wrong
  <div className="bg-white text-gray-900">

  // correct
  <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  ```
- Dark mode uses **class strategy** (Tailwind v4: `@variant dark (&:where(.dark, .dark *))`).
- Class `'dark'` is applied to `document.documentElement` by `useTheme()` only — never toggled manually in a component.
- Theme preference is stored via `core/browser/storage.ts` (key: `STORAGE_KEYS.SETTINGS`) — never `localStorage`.
- Default theme: follows `window.matchMedia('(prefers-color-scheme: dark)')` on first install.

---

## 11. i18n Rules

- [STRICT] **No hardcoded UI text strings in components.** Every visible string must come from `t('key')`.
  ```tsx
  // wrong
  <button>Save word</button>

  // correct
  const { t } = useI18n()
  <button>{t('saveWord')}</button>
  ```
- Hook: `useI18n()` from `shared/hooks/useI18n.ts` — returns `{ t, language, toggleLanguage }`.
- Translation source: `public/_locales/en/messages.json` and `public/_locales/vi/messages.json` — **single source of truth**.
- When adding a new key: update **both** `en/messages.json` and `vi/messages.json` simultaneously. A key missing from either file is a bug.
- Key naming: `camelCase` — e.g. `saveWord`, `flipCard`, `streakDays`.
- Language preference stored via `core/browser/storage.ts` — never `localStorage`.
- Init value: read from storage first, fallback to `chrome.i18n.getUILanguage()`.

---

## 12. What AI Coding Assistants Must Not Do

This section exists because AI tools (Copilot, Claude, Cursor, etc.) are used on this project and tend to make specific classes of mistakes:

| AI anti-pattern | Correct approach |
|---|---|
| Import directly from another feature | Use `core/messaging/` to communicate |
| Call `chrome.storage.local.get()` in a feature service | Call `storage.get()` from `core/browser/storage.ts` |
| Add `spaced-repetition`, `cloud sync`, or `auth` logic | These are v2 — reject and ask for clarification |
| Create a new `phonetic: string` field | Use `pronunciation: { uk, us }` — see `@docs/data/DATA-SCHEMA.md` |
| Return `T | null` from a fallible async function | Return `Result<T>` |
| Hardcode a translation provider import | Accept `TranslationClient` via constructor injection |
| Write a message handler that `throw`s on error | Wrap in `try/catch`, return `{ success: false, error: "..." }` |
| Add a `useEffect` that calls `chrome.runtime.sendMessage` directly | Call the typed `sendMessage()` wrapper from `core/messaging/dispatcher.ts` |

---