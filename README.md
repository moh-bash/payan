# BAYĀN (بيان)

**BAYĀN** is a calm, local-first web platform for learning **Arabic** as a non-native speaker. All progress, vocabulary reviews, lesson sessions, and analytics stay on the learner's device in IndexedDB with full offline backup/restore support.

> **Target Language:** Arabic (`ar`) only  
> **Interface & Explanation Languages:** English (`en`), French (`fr`), Spanish (`es`), and Arabic (`ar` RTL compatibility)

---

## Key Features

- **Structured 6-Stage Lesson Engine**
  - Dynamically organizes each lesson's real sections and exercises into **Warm-up → Learn → Explore → Practice → Use It → Review**.
  - Supports Arabic alphabet exploration (isolated/initial/medial/final forms), vocabulary cards, grammar patterns, clickable reading excerpts, listening audio, and interactive practice.
- **Persistent Lesson Sessions & Zero Duplicate XP**
  - Saves lesson progress incrementally to IndexedDB (`lessonSessions`), preserving exact step index, completed sections, saved exercise answers, active study time, and *tashkīl* preference across refreshes and navigation.
  - Tracks **active study time** only (pauses automatically when the tab is hidden, the window loses focus, or the learner is idle for more than 60 seconds).
  - Prevents duplicate XP awards on refresh, reopen, or double submission via attempt-scoped idempotency (`rewardedAttemptIds`).
  - Intentional lesson restarts reset the active attempt while preserving historical best scores and attempt records.
- **Arabic-Aware Exercise Feedback & Mistake Tracking**
  - Evaluates answers with smart Arabic normalization (*tashkīl*, hamza, *alif maqṣūra*, *tāʾ marbūṭa*), optional strict *tashkīl* verification, near-miss spelling detection, and wrong-option explanations.
  - Logs structured attempts (`exerciseAttempts`) by skill and mistake pattern without requiring AI.
  - Uses conservative thresholds (minimum 3 attempts at ≥ 80%) before labeling any skill as strong.
- **Unified Progress & Learning Path**
  - Single source of truth connecting the **Dashboard**, **Learning Path**, and **Progress** views.
  - Distinguishes **Not started**, **In progress**, **Completed**, **Needs review**, and **Locked by prerequisites** (with clear reasons, prerequisite links, and a non-blocking study-anyway override).
  - Generates deterministic, explainable next-step recommendations after each lesson and on the dashboard.
- **Spaced Repetition & Practice Hubs**
  - SM-2 flashcard scheduler for saved Arabic vocabulary.
  - Dedicated Reading, Listening (with slow playback), and guided/free Conversation hubs.
  - Clickable word annotations with offline dictionary fallback.
- **Local-First Privacy & Schema v3 Backups**
  - Powered by **Dexie / IndexedDB (schema v3, 12 tables)** with lossless `v1 → v2 → v3` migrations.
  - Full JSON export/import with schema validation, duplicate detection, preview, and atomic merge/replace modes.
  - Optional server-side Gemini proxy (`server.ts`) for AI-assisted practice when desired — core learning, scoring, analytics, and recommendations work completely without AI.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Insiyab UI (`@insiyab/react`), Framer Motion, Lucide React, Recharts
- **State & Storage:** Zustand, Dexie.js (IndexedDB v3), Zod validation
- **PWA / Offline:** `vite-plugin-pwa`
- **Optional AI Proxy:** Express (`server.ts`) using `@google/genai` with `process.env.GEMINI_API_KEY`
- **Testing:** Vitest + `fake-indexeddb`

---

## Data Schema (Dexie v3 — 12 Tables)

| Table | Purpose |
| --- | --- |
| `profile` | Learner preferences, interface language, theme, level, streak, XP |
| `lessonProgress` | Historical completion, best/last scores, review flag, rewarded attempt IDs |
| `lessonSessions` | Incremental active session state (step, saved answers, active time, status) |
| `exerciseAttempts` | Structured exercise attempt history (skill, type, mistake category, timing) |
| `vocabulary` | Saved Arabic words and SM-2 scheduling metadata |
| `activityLogs` | Daily study activity records |
| `bookmarks` | Saved lessons, readings, listening tracks, and conversations |
| `readingHistory` | Completed reading passages and scores |
| `listeningHistory` | Completed listening tracks and scores |
| `conversationHistory` | Practiced dialogue scenarios |
| `aiContent` | Optional saved AI-generated study items |
| `legacyArchive` | Read-only archive of retired pre-v2 English-track records |

Backup exports use `schemaVersion: 3` and safely import/migrate `v1`, `v2`, and `v3` backup files without silent data loss.

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Development

```bash
npm install
npm run dev
```

The development server runs on **port 3000** (`tsx server.ts`). Optional environment variables are documented in `.env.example` (`GEMINI_API_KEY`, `APP_URL`).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server (Express + Vite middleware) |
| `npm run build` | Build production client bundle |
| `npm start` | Run production server (`node server.ts`) |
| `npm run lint` | Type-check the project (`tsc --noEmit`) |
| `npm test` | Run Vitest unit and IndexedDB integration tests |

---

## Project Structure

```text
src/
├── __tests__/          # Vitest tests (backup, migration, scoring, lesson engine)
├── components/
│   ├── audio/          # Arabic TTS playback controls
│   ├── exercises/      # ExerciseCard with answer restoration & rich feedback
│   ├── illustrations/  # Editorial scene illustrations
│   ├── lessons/        # LessonCompletionView summary screen
│   └── vocabulary/     # Interactive clickable Arabic text
├── config/             # i18n copy (en, fr, es, ar)
├── data/               # Arabic curriculum units, lessons, readings, vocab
├── lib/
│   ├── ai/             # Optional AI adapters (server-proxied Gemini / custom)
│   ├── database/       # Dexie v3 schema, migrations, backup v3
│   ├── exercises/      # Backward-compatible scoring exports
│   ├── lessons/        # 6-stage flow, Arabic scoring, analytics, recommendations, timer
│   ├── spaced-repetition/ # SM-2 scheduler
│   ├── speech/         # Browser speech recognition helper
│   ├── utilities/      # Arabic diacritics & tokenization helpers
│   └── validation/     # Zod schemas (incl. ExportPayload v1/v2/v3)
├── pages/              # Dashboard, LearningPath, LessonViewer, Progress, Settings, etc.
├── stores/             # Zustand app store with serialized session persistence
└── types/              # Shared TypeScript interfaces
```

---

## Current Limitations & Next Phase

- **Curriculum metadata depth:** Existing lesson definitions keep optional fields (`wrongOptionReasons`, `conceptKey`, `relatedVocabIds`, `preserveTashkeel`, `exampleSentence`) optional; authoring richer per-question diagnostics across all Book 1 lessons is a strong next step.
- **Explanation localization:** Navigation, controls, and lesson UI support `en`/`fr`/`es`/`ar`, while some long-form curriculum glosses currently fall back to English.
- **Speech practice:** Browser speech recognition is intended for self-practice only and varies by browser/OS support.
- **Local storage:** Progress lives inside the browser's IndexedDB unless exported manually as JSON.
