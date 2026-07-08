# Architecture Documentation

**Project:** English Reading Assistant — Chrome Extension  
**Stack:** React 19 / Vite / TypeScript / CRXJS / Tailwind CSS  
**Extension Type:** Manifest V3 (Popup + Content Script + Side Panel + Background Service Worker)

---

## 1. Architecture Goals

| Goal | Decision |
|---|---|
| **Scalability** | Feature-based modules grow independently; adding a feature never touches unrelated code |
| **Maintainability** | Strict layer boundaries enforced by folder convention and import rules |
| **Teamwork** | Each feature is an isolated vertical slice — 5 developers can work in parallel with minimal merge conflicts |
| **Testability** | Business logic lives in pure services/hooks, completely decoupled from Chrome APIs and React rendering |
| **Chrome API Isolation** | All `chrome.*` calls are wrapped behind an abstraction layer — the app never calls Chrome APIs directly |

**Core trade-off accepted:** Slightly more boilerplate per feature in exchange for long-term predictability and safe parallelism.

---

## 2. Architecture Style

### Feature-Based Architecture (Feature-First)

Each product capability — translation, vocabulary, flashcards, stats — is a self-contained vertical slice with its own UI, hooks, services, and types. Features do **not** import from each other.

### Combined with Layered Architecture

Vertical slices are organized within a horizontal layer system that enforces one-way dependency flow:

```
[popup|content|sidepanel|background]  →  features  →  core  →  shared
                                                    ↘  integrations
```

- Upper layers depend on lower layers. Never the reverse.
- `features` never import from entry point contexts (`popup`, `content`, etc.).
- `core` and `shared` never import from `features` or `integrations`.
- `integrations` depends on `core` and `shared`, never on `features`.

---

## 3. Folder Structure

```
src/
├── popup/                        # Extension entry point — thin shell only
│   ├── index.html
│   ├── main.tsx                  # ReactDOM.render — no logic here
│   └── App.tsx                   # Root layout only
│
├── content/                      # Content script entry point
│   ├── main.tsx                  # Content script mount
│   └── App.tsx                   # Injects UI overlay into page DOM
│
├── sidepanel/                    # Side panel entry point
│   ├── index.html
│   ├── main.tsx
│   └── App.tsx
│
├── background/                   # Service worker entry point
│   └── index.ts                  # Event routing only — no business logic
│
├── features/                     # Product capabilities (vertical slices)
│   ├── <feature-name>/
│   │   ├── components/           # UI components for this feature only
│   │   ├── hooks/                # React hooks (state + side effects)
│   │   ├── services/             # Pure business logic (no React, no chrome.*)
│   │   ├── types.ts              # Feature-scoped TypeScript contracts
│   │   └── index.ts              # Public API — only export what other layers need
│   └── ...
│
├── core/                         # Browser abstraction & infrastructure
│   ├── browser/
│   │   ├── storage.ts            # Wraps chrome.storage (get/set/remove)
│   │   ├── messaging.ts          # Wraps chrome.runtime.sendMessage / onMessage
│   │   ├── alarms.ts             # Wraps chrome.alarms
│   │   └── tabs.ts               # Wraps chrome.tabs
│   └── messaging/
│       ├── types.ts              # Typed message contracts (discriminated unions)
│       └── dispatcher.ts         # Central message routing
│
├── shared/                       # Reusable, domain-agnostic code
│   ├── components/               # Generic UI: Button, Card, Badge, Modal...
│   ├── hooks/                    # Generic hooks: useDebounce, useLocalStorage...
│   ├── utils/                    # Pure functions: formatDate, truncate...
│   └── types/                    # Global shared types: Result<T>, AsyncState<T>...
│
├── integrations/                 # Third-party service adapters
│   ├── translation/
│   │   ├── client.ts             # HTTP client for translation API
│   │   └── types.ts
│   └── ai/
│       ├── client.ts             # AI summarization API client
│       └── types.ts
│
└── test/                         # Global test infrastructure
    ├── setup.ts                  # Vitest globals, custom matchers
    ├── mocks/
    │   ├── chrome.ts             # Full chrome API mock
    │   └── handlers.ts           # MSW request handlers
    └── factories/                # Test data builders per domain entity
```

---

## 4. Layer Responsibilities

### `popup/` `content/` `sidepanel/` `background/` — Entry Points
- Mount React trees into the correct DOM targets (popup iframe, content overlay, side panel)
- Register background service worker listeners
- **Must not contain business logic.** If logic appears here, it belongs in a feature service.

### `features/` — Product Capabilities
- Own all user-facing behavior for a single domain concern
- Each feature exposes a clean public API through `index.ts`; internal structure is private
- Services inside a feature are plain TypeScript classes/functions — no React, no Chrome API calls
- Hooks compose services with React state — the only layer allowed to hold UI-coupled side effects

### `core/` — Browser Abstraction
- Single point of contact for all Chrome Extension APIs
- Every `chrome.*` call in the codebase lives here and nowhere else
- Enables swapping or mocking Chrome APIs without touching feature code
- `messaging/types.ts` defines the typed message bus used by all contexts

### `shared/` — Reusable Primitives
- Zero domain knowledge — a component or util here must work in any project
- If something references vocabulary, flashcards, or translation concepts, it belongs in a feature
- Stable layer: changes here have the widest blast radius; keep it conservative

### `integrations/` — External Services
- HTTP adapters for translation APIs, AI summarization, etc.
- Handles request/response mapping, error normalization, and retry logic
- Features depend on integration interfaces (types), not concrete clients — enables mocking

---

## 5. Communication Architecture

Chrome extensions run in three isolated JavaScript contexts with no shared memory:

```
┌─────────────────┐     messages      ┌──────────────────────┐
│  Popup / Side   │ ◄───────────────► │  Background Service  │
│  Panel          │                   │  Worker              │
└─────────────────┘                   └──────────┬───────────┘
                                                 │ messages
                                       ┌─────────▼───────────┐
                                       │  Content Script     │
                                       │  (app/content)      │
                                       └─────────────────────┘
```

### Messaging Abstraction (`core/messaging/`)

All inter-context communication is routed through a typed messaging layer. No context sends raw `chrome.runtime.sendMessage` calls with untyped objects.

**Typed contracts** use discriminated unions to enforce exhaustive handling:

```
// core/messaging/types.ts (example shape — no code in this doc)
// Each message has a `type` literal + a typed `payload`
// Responses are typed per message type
// Unknown message types are a compile error
```

**Rules:**
- Background acts as the message broker — it never initiates messages to popup unprompted
- Content script communicates exclusively through background (never directly to popup)
- Popup and side panel share the same message bus but are separate React roots
- All async message calls return `Promise<TypedResponse>` — no callback-style APIs

---

## 6. Testability Design

### Testing Layers

| Layer | Scope | Tools | What to test |
|---|---|---|---|
| **Unit** | Single service / util function | Vitest | Business logic, data transformations, edge cases |
| **Hook** | Single custom hook | Vitest + `renderHook` | State transitions, async behavior, error states |
| **Component** | Single UI component | Vitest + Testing Library | Render output, user interactions, accessibility |
| **Integration** | Feature slice end-to-end | Vitest + MSW + chrome mock | Full data flow from user action → storage/API → UI update |
| **E2E** | Critical user flows only | Playwright + Extension loader | Translation flow, flashcard review — not full regression coverage |
