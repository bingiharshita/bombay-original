# Changelog

All notable changes to Bombay Original. Newest first. Dates are YYYY-MM-DD.

## [Unreleased]

### 2026-12-10 — Repository preparation & documentation
- Added `CLAUDE.md` (permanent project guide), `PROJECT_STATUS.md` and this changelog.
- Extended `.gitignore`: `.env.*` (keeping `.env.example` allowed), key/cert/credential files, Supabase local state, coverage/test/screenshot artefacts, `*.tsbuildinfo`, local Claude settings. Existing entries unchanged.

### 2026-12-10 — Browser QA pass
- Ran headless-Chrome tests with Supabase mocked: 58/58 feature, 37/37 voice/text, 30/30 responsive & accessibility checks; all 12 routes error-free.
- Fixed: React "setState while rendering" warning on `/plan` (storage change events are now dispatched after the current task).
- Fixed: white strip above the dark hero on theme and walk pages (hero now runs under the transparent nav); taller theme hero.
- Fixed: "Retry recording" label switching to "Use voice instead" after Clear.
- Fixed: misleading autosave label on an empty builder.
- Changed: home hero photo to the Gateway of India at sunset.

### 2026-12-10 — Milestone 1: seven features + premium redesign
**Features**
- Quote drawer rebuilt: real contact fields, per-field validation, autosaved per-walk drafts, loading/success states, `BO-XXXX-XXXX` references derived from the inserted row id, enquiry history (sent vs unsent), duplicate prevention (client UUID, in-flight guard, `23505` = already received).
- Versioned local persistence (`src/lib/storage.ts`) with validators, legacy v1 migration and a `useLocalData()` hook.
- My Plans page (`/plans`): resume/remove drafts, theme combination, sent references (copy/remove/clear).
- Discovery hub with all 16 themes, persisted multi-select, pairing suggestions and "Combine my interests" → pre-populated builder.
- Dedicated theme pages: cinematic hero, intro, gallery, three stops, activities with "Add to my plan", related themes, walks or quote CTA, prev/next.
- Five-step builder rewritten: themes, planned activities, preferences, details, review with edit links.
- Voice builder ("Tell Us What You'd Love to Experience") using the browser Web Speech API: permission handling, recording indicator/timer, live and editable transcript, stop/retry/clear, privacy notice, friendly errors, text fallback.
- Interpretation rewritten: whole-word, negation-aware, never invents details; editable confirmation; applied only on "Apply My Preferences".

**Visual & motion**
- Premium editorial/cinematic direction: new display type scale, hairlines, section indices, smaller radii, dark photographic heroes, transparent nav over heroes, animated mobile menu, animated marquee.
- Motion for React primitives (`MaskedText`, `FadeUp`, `Stagger`, `ParallaxImage`, `HeroImage`), page transitions, `layoutId` nav underline, reduced-motion support throughout.

**Bug fixes (pre-existing)**
- Quote drawer crashed on open/close (state named `window` shadowed the global).
- Experience page called an undefined `setQuoteTarget`.
- `'Art'` category missing from the type; `IMG.harbourBoats` typo (undefined image).
- Discovery hub link type error; gallery dots had no width; hub said "Fifteen" themes.
- Quote drawer stored a fake email; references used `Math.random` and were not linked to the database.
- Interpreter matched substrings ("comfortable" → Fort, "non-veg" → Vegetarian).
- Supabase client crashed when env vars were missing.
- Content corrections: theme facts (Elephanta, Kanheri, Vipassana Pagoda, etc.); mismatched mosque and adventure photos replaced.

**Accessibility**
- Skip link, focus traps with focus restore, visible focus rings, accessible names on all controls, alt text on all images, ≥ 16 px mobile inputs.

**Dependencies**
- Added `motion` 15.0.2 (runtime) and `vitest` 4.1.12 (dev). Added `npm test` script.

**Testing**
- 13 Vitest unit tests for interpretation. Type-check passes (from 7 errors), lint 0 errors, production build succeeds.

**Database**
- No changes. Optional `reference` column proposed, not applied.

### Before 2026-12-10
- Initial site generated with Bolt (Vite + React + Tailwind + Supabase; enquiry and contact tables migration).
