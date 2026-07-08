# PRD — English Reading Assistant (Chrome Extension)

## 1. Problem Statement

English learners frequently encounter unknown words while reading online but face **three compounding friction points**:

| Pain Point | Current Workaround | Why It Fails |
|---|---|---|
| Must context-switch to look up a word | Open new tab → Google Translate | Breaks reading flow; word is forgotten in context |
| No passive vocabulary retention | Copy word into Anki / Notion manually | Too much effort; rarely done |
| No awareness of learning progress | None | No motivation loop; learners plateau silently |

**English Reading Assistant** solves all three inside the browser — zero tab-switching, zero manual logging, zero setup per word.

---

## 2. Target Users

- **Primary:** Intermediate English learners (B1–B2) who read English content daily (news, docs, articles)
- **Secondary:** Developers reading technical documentation in English
- **Environment:** Desktop Chrome browser, active internet connection

---

## 3. Core Features — MVP (v1)

### F1 · Instant Word Translation (Popup)
- User highlights any word on any webpage
- A tooltip popup appears within **< 300ms** containing:
  - Translation (target language auto-detected from browser locale)
  - Phonetic pronunciation (IPA)
  - Part of speech + short example sentence
- Popup dismisses on click-away or `Escape`

### F2 · Save to Vocabulary Bank
- Inside the popup: one-click **"Save"** button
- Saves: `{ word, translation, sourceUrl, sourceSentence, timestamp }`
- Stored locally via `chrome.storage.local`
- Visual confirmation (button state change → "Saved ✓")

### F3 · Vocabulary Manager (Extension Popup Panel)
- Accessible via the extension icon in Chrome toolbar
- Displays saved word list (paginated, 20 words/page)
- Each entry shows: word · translation · source site · date saved
- Actions per entry: **Delete**
- Search bar to filter by word

### F4 · Flashcard Review (Side Panel)
- Dedicated review mode opened via toolbar icon → "Review" tab
- Card format: word on front → translation + example on back
- Navigation: Previous / Next / Flip
- Session covers all saved words in random order
- No spaced-repetition algorithm in v1 (sequential random only)

### F5 · Daily Learning Stats (Dashboard)
- Displayed in extension popup → "Stats" tab
- Metrics shown:
  - Words saved today / this week / all time
  - Streak (consecutive days with ≥ 1 word saved)
  - Most visited source domains
- Data aggregated from `chrome.storage.local`

### F6 · AI Passage Summarization (Optional / Gated)
- User selects a paragraph (50–500 words) → right-click → "Summarize with AI"
- Summary injected as an inline panel below the selected text
- Powered by external AI API (configurable API key in extension settings)
- **Feature is disabled by default**; user must enter API key to activate
- Graceful degradation: if no key, option is hidden from context menu

---

## 4. Out of Scope — v1

The following will **NOT** be built in v1. Any PR or AI-generated code touching these areas must be rejected until v2 is scoped.

| Feature | Reason Deferred |
|---|---|
| Spaced-repetition algorithm (SM-2 / FSRS) | Complexity; requires scheduling engine |
| Cloud sync / cross-device vocabulary | Requires backend + auth infrastructure |
| User accounts / login | No backend in v1 |
| Mobile / Firefox / Safari support | Chrome-only architecture in v1 |
| Text-to-speech / audio pronunciation | API cost + scope creep |
| Vocabulary export (CSV / Anki deck) | Post-MVP convenience feature |
| Sentence translation (full sentence) | F1 covers word-level only |
| AI feature without user-provided API key | Privacy + cost concerns |
| Onboarding tutorial / walkthrough | UX polish deferred |
| Social / sharing features | Out of product vision |

---

## 5. Main User Flows

### Flow A — Translate & Save a Word *(primary flow)*

```
User reads article
    → Highlights a word with mouse
        → Tooltip popup appears (< 300ms)
            → Reads translation + example
                → [Option 1] Clicks elsewhere → popup dismisses, no action
                → [Option 2] Clicks "Save" → word added to vocabulary bank
                                           → button shows "Saved ✓"
```

### Flow B — Review Flashcards

```
User clicks extension icon in Chrome toolbar
    → Clicks "Review" tab
        → Flashcard session starts (random order)
            → Sees word on card front
                → Clicks "Flip" → sees translation + example
                    → Clicks "Next" → next card
                        → Session ends when all cards shown
                            → Returns to word list
```

### Flow C — Check Daily Stats

```
User clicks extension icon
    → Clicks "Stats" tab
        → Sees: words saved today, streak count, top source domains
            → No interaction required (read-only dashboard)
```

### Flow D — AI Summarization *(optional, requires API key)*

```
User sets API key in Settings
    → Reads a dense paragraph on any page
        → Selects 50–500 words
            → Right-clicks → "Summarize with AI"
                → Inline summary panel renders below selection
                    → [Dismiss] button removes the panel
```

### Flow E — Manage Vocabulary

```
User clicks extension icon
    → Default tab: word list
        → Searches for a word using search bar
            → Finds entry → clicks "Delete" → word removed
```

---

## 6. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Popup translation latency | < 300ms (from mouseup to tooltip visible) |
| Extension install size | < 2 MB unpacked |
| Storage limit awareness | Warn user when `chrome.storage.local` > 80% of 10 MB quota |
| Browser compatibility | Chrome 120+ (Manifest V3) |
| Offline capability | F1–F5 fully functional offline; F6 requires internet |
| Data privacy | No user data leaves device except F6 API calls |

---

## 7. Success Metrics (v1 Launch)

- User saves ≥ 5 words in first session → **activation**
- User returns on 3 consecutive days → **retention**
- Flashcard review session started ≥ 1× per week → **engagement**
- Zero `chrome.storage` quota overflow errors reported

---

## 8. Constraints & Assumptions

- **Manifest V3** is mandatory (Chrome Web Store requirement as of 2024)
- Translation API provider TBD (LibreTranslate / Google Translate API / DeepL) — abstracted behind a service interface so provider can be swapped
- AI summarization uses user-supplied API key; Anthropic Claude assumed as default provider
- All data is local-first; no server required for v1
- Tech stack is fixed: **React/Vite (TypeScript) + CRXJS**
