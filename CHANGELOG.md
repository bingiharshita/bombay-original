# Changelog

All notable changes to Bombay Original. Newest first. Dates are YYYY-MM-DD.

## [Unreleased]

### 2026-12-10 — Homepage: one Mumbai day
- The hero is now a single dawn photo ("The seafront at first light", responsive sizes) with a "Follow the day" cue. This replaces the five-photo slideshow and its day rail, and saves about 2 MB on first load.
- New `src/components/home/DayStory.tsx` replaces the curated grid. It shows six hours, sunrise to after dark, each with the theme at its best then (label = the theme's own `bestTime`), with Add to My Plan and Explore.
  - Desktop: sticky photo stage with a scroll-scrubbed sun arc (moon after dark), and the section light shifts by hour using existing palette colours.
  - Phones: stacked blocks.
  - Reduced motion: no scrubbing; the sun steps between hours.
  - Photos load as the day reaches them.
- "Explore all 16 discoveries" now ends the day story. Night flows straight into the dark guide section, where the rotating badge is removed on the homepage only.
- No shared styles, tokens, components or other pages changed. Other pages were verified pixel-identical against before screenshots. No new dependencies.

### 2026-12-10 — Milestone 2.1: guide-first refinement
**Landing page**
- The hero keeps its headline and gains new supporting copy and an international welcome ("Visiting Mumbai? · Your personal guide to the city").
- New "A day in Mumbai" hero: 5 verified photos from dawn to night cross-fade with a slow drift.
  - The day rail jumps between times of day; there's a pause/play control.
  - It pauses when off-screen or the tab is hidden, and with reduced motion it starts paused and holds still.
- The homepage now shows 5 curated themes (street food, heritage, mosques, local life, nature & coast) in an editorial grid. The lead card is larger and each card shows its best time.
  - New "Explore all 16 discoveries" panel links to `/discover`.
  - Same data and plan state; no duplicates.
- New "Your local guide" section replaces "Two people. One very good day." and its numbered steps:
  - guide portrait (placeholder until supplied) with a rotating promise seal
  - "One city. One local. Your own Mumbai story."
  - the "No call centres / no rotating guides / no hand-offs" lines struck through on scroll
  - "Meet your guide" link, and a secondary one-line Concierge mention
- Removed the editorial quote section. The closing invitation is updated for travellers from anywhere.

**About**
- Rebuilt as a short, guide-first page: intro, guide portrait and role, a small Concierge card and CTAs. Removed the two-person profiles, the four-step process and the promises.

**Request a quote**
- New dependency-free inline `DatePicker`:
  - selected date in full, past dates disabled, month navigation
  - arrow, Home/End and PageUp/PageDown keys
  - Escape closes only the calendar
- Time-window dropdown replaced by accessible radio cards (arrow keys; selected state with tick). Stored values, labels and the payload are unchanged.
- Clearer structure: numbered sections, better labels and helper text, stepper hints on their own line, and a submit bar that stays in view.
- Drawer tabs fit on a 320 px phone.

**Other**
- New `src/data/guide.ts` as the single source of the guide's real details; new `GuidePortrait` / `PromiseSeal`.
- Footer: "Meet your guide"; blurb welcomes travellers from everywhere.
- Removed a mislabelled (Kolkata) taxi photo from the markets gallery data.

**Testing**
- New 96-check browser suite (mocked Supabase) passes. The 129-check Milestone 2 suite passes again after updating its homepage card count from 16 to 5.
- Type check, 15/15 unit tests and build pass; lint shows 0 errors.

### 2026-12-10 — Milestone 2: personal-brand UX, design & experience upgrade
**Brand & copy**
- Repositioned around two people: the Guide and the Experience Concierge. New About page explains each role and how they work together.
- Removed invented content: the three named crew members, "eleven designers", "since 2016", hero statistics, the "founding idea" quote and its attribution, and the guide quotes on theme pages. Softened unverifiable claims in the experience copy.
- Rewrote copy site-wide in a shorter, friendlier voice. "Designer" became "the Concierge", and "Custom Builder" became "Plan an experience".

**Landing page**
- New personal hero ("Meet Mumbai with someone who calls it home") with Plan / Discover CTAs and a voice shortcut.
- All 16 themes with Explore and Add to My Plan; a swipeable row on phones.
- Replaced the Collection, marquee, values and "three ways" sections with: the personal approach, an editorial statement and a closing invitation.

**Discovery**
- New `ThemeCard`: the photo opens the theme, with a separate animated "Add to My Plan" button and an in-plan frame.
- Theme pages simplified to: hero + Add, best-time day strip (or a tide note), time to keep aside, clickable neighbourhood chips, places worth exploring, good to know, ready-made days, explore more.
- Theme data gained a `timeNeeded` per theme, a suggested `duration` per place and verified `image`s for 16 places. Removed copy implying extra guides.

**One plan + sticky bar**
- All add actions write to the single active plan (`planActions.ts`, `planFeedback.ts`). Places and ready-made experiences are stored as plan items.
- New `PlanBar`: appears after the first add, shows the count with thumbnails and an "Added" pulse, links to My Plans, sits above the footer and toasts, and is hidden on `/plan` and `/plans`.
- My Plans now opens with an editable **current plan**: theme chips and place rows with remove, pairing suggestions, Add more, Continue planning, Clear plan.
- The old combination tray is retired; `bo_selected_themes_v1` is migrated into the plan. The nav badge shows the plan count.

**Preferences**
- `PreferenceEditor` rebuilt with chips and cards (no dropdowns): activity ideas, duration, pace cards with descriptions, travelling as (with icons), traveller stepper, neighbourhoods, food needs, access needs. Each has "+N more" and "Other" custom entry.
- New labels: "A couple of hours / Half a day / A full day / Multiple days / Not sure yet"; "Solo / Couple / Friends / Family / With kids / Group / Other". Stored legacy labels are re-labelled automatically.

**Pricing**
- Removed every price: experience data and type, cards, the experience sidebar, the quote drawer, the theme aside, and the Home, Experiences and planner copy.

**Friction**
- Contact details already given on this device pre-fill the planner and quote drawer (`lastKnownContact`).
- Enquiry `interests` include the themes of picked places.

**Fixes**
- Interpreter: "one of us is vegan" / "two of us are vegetarian" no longer set the group size; "the two of us" / "all four of us" still do.
- Typo "Kala Ghoda & thepress" fixed.

**Testing**
- New 129-check browser suite (mocked Supabase), all passing. 15/15 unit tests, type check and build pass; lint 0 errors.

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
