# Project status — Bombay Original

_Last updated: 2026-12-10_

## Current milestone
**Milestone 2.1: guide-first landing, About and quote-form refinement. Implemented and browser-tested with a mocked backend.**
- Builds on Milestone 2 (the personal-brand UX upgrade) and Milestone 1 (seven customer-facing features).
- Not yet verified against a real Supabase database. Not deployed.
- **Milestones 2 and 2.1 are not yet committed** to Git.

## What Milestone 2.1 changed
- **Landing hero:**
  - Same headline, new supporting copy ("Mumbai doesn’t open up to strangers — it opens up to friends…") and the eyebrow "Visiting Mumbai? · Your personal guide to the city".
  - A cinematic **"A day in Mumbai"** sequence of 5 verified photos, dawn → night, with true captions.
  - A day rail to jump between times of day, plus a pause/play control.
  - With reduced motion it starts paused and has no drift.
- **Homepage discovery:** 5 curated themes in an editorial grid, each showing its best time, with Explore and Add to My Plan. Followed by an "Explore all 16 discoveries" panel linking to `/discover`. It uses the same theme data and plan state.
- **"Your local guide" section** replaces the two-people section and its numbered steps:
  - a guide portrait placeholder and the promise seal
  - "One city. One local. Your own Mumbai story."
  - the three "No…" lines struck through as you scroll
  - a "Meet your guide" link
  - a one-line Concierge mention, kept secondary
- **The quote section ("isn’t on a list…") was removed** and not replaced; the hero already does that job.
- **About:**
  - Cut to one screen-and-a-bit: a brief intro, the guide (portrait plus their role, with the story slot shown only once real text exists), and a small Concierge card.
  - Process, promises and "how it works" removed.
- **Quote form:**
  - a new inline calendar (`DatePicker.tsx`, no dependency) with past dates disabled and full keyboard support
  - time-window radio cards instead of a dropdown, with the same stored and sent values
  - numbered sections, steppers with hints on their own line, and a submit bar that stays in view
  - tabs that fit on a 320 px phone
- **Guide data in one place:** `src/data/guide.ts` (name, portrait, story are all `null` until supplied).
- **International wording:** hero eyebrow, closing ("from wherever you are in the world"), footer ("for travellers from everywhere").
- **Image fix:** a Kolkata taxi photo was removed from the markets gallery data. It wasn't shown anywhere, but it was wrong.

## What Milestone 2 changed
- **Brand:** two people only — the Guide and the Experience Concierge. Removed the invented three-person crew, "eleven designers", "since 2016", the fake stats and the attributed founder quote.
- **Landing page:** rebuilt as hero → 16 doors (add straight from the card) → the personal approach → editorial statement → closing invitation. The "Collection" section is gone.
- **Discovery:** simpler theme pages: visual intro + Add, best-time day strip, time to keep aside, neighbourhood chips, places with suggested durations, good to know, explore more.
- **One plan:**
  - Every "Add to My Plan" feeds the single active plan.
  - A **sticky plan bar** links to **My Plans**, which now has an editable current plan: remove items, pairing ideas, add more, continue.
  - The old separate combination tray is retired, and its saved picks are migrated into the plan.
- **Preferences:** chips and cards replace all dropdowns (activities, duration, pace, travelling as, neighbourhoods, food needs, access needs), each with a custom entry. The same editor is used in the voice confirmation.
- **Pricing removed everywhere:**
  - from the data, cards, the experience sidebar, the quote drawer and copy
  - the `price` field is deleted from the data and types
- **Less friction:** contact details already given on this device are pre-filled in the planner and the quote drawer.
- **Interpreter fix:** "one of us is vegan" no longer becomes 1 traveller. Duration and party labels were updated.

## Automated checks (2026-12-10, after Milestone 2.1)
| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` (Vitest) | 15 / 15 pass |
| `npm run lint` | 0 errors, 9 warnings (react-refresh only, all known) |
| `npm run build` | Success; main JS 629 KB (197 KB gzip) → chunk-size warning |

## Browser testing — Milestone 2.1 suite: 96 / 96 pass (plus the Milestone 2 suite re-run: 129 / 129)
Supabase requests intercepted and mocked.
- **Pages** (`/`, `/about`, `/discover`, the experience page, `/contact`): no console errors, all images load, no prices.
- **Hero:**
  - headline kept, new copy present
  - day rail visible at 1440×900
  - choosing a time shows the right photo, caption and alt text
  - pause holds, play advances, and "Discover Mumbai" scrolls
- **Curated discovery:**
  - 5 cards with Explore and best time
  - add from the homepage updates the plan and the bar
  - toggling never creates duplicates, including after re-adding on the hub
  - the "Explore all 16" CTA leads to the hub with all 16 themes
- **Guide section:**
  - all of the core message is present
  - the old steps and quote are removed
  - the portrait is a labelled placeholder
  - no invented name or bio
  - the Concierge copy is smaller than the guide copy
  - "Meet your guide" goes to About
- **About:** placeholder, guide and Concierge present; process and promises removed; short; "Say hello" goes to Contact.
- **Quote form:**
  - no dropdowns
  - required date and time window, with focus moving to the date
  - past days and past months disabled
  - keyboard date picking; Escape closes only the calendar
  - time windows by arrow keys and click
  - invalid-phone error, cleared once fixed
  - **server error → friendly message → retry succeeds with the same id**
  - reference shown
  - payload fields unchanged (`preferred_date`, `time_of_day`, `travellers`, notes with the time-window label)
- **Quote form at 320, 390, 768 and 1280 px:** no overflow, nothing outside the drawer, touch targets of at least 36 px.
- **Mobile landing and About:** no overflow, the CTA is visible in the first screen, and the curated row swipes.
- **Reduced motion:** the slideshow starts paused and doesn't advance, it can still be stepped through manually, and the guide section stays readable.

## Browser testing — Milestone 2 suite: 129 / 129 pass
Headless Chrome via the DevTools Protocol. **Supabase requests were intercepted and mocked.**
- **All 11 routes:**
  - no console errors
  - **no visible prices**
  - no broken images
- **Landing:**
  - personal hero
  - 16 cards, each with Explore + Add to My Plan
  - add → card state, toast and plan bar (count), toggle off
  - persists across reload
  - the bar never covers the footer
- **Hub and theme pages:**
  - the hub shares the same plan state; pairing suggestions add to the plan
  - theme page sections are all present; the old essay and invented quote are removed
  - the best-time strip works, and the tide-dependent theme explains tides
  - adding places updates the count; neighbourhood chips save to preferences
  - the quote drawer opens and shows no price
- **Experience page:** add to plan.
- **My Plans:**
  - the plan bar links here and hides on this page
  - lists every item; remove a place or theme; pairing add; continue to the builder
- **Builder:**
  - themes pre-selected
  - **no dropdowns**
  - duration, pace, party, neighbourhood, dietary (incl. custom) and access chips save and persist
  - tapping a chip again deselects it
  - review shows them
  - one mocked insert; interests include the themes of picked places
  - confirmation mentions the Concierge and no price
- **No retyping:** the quote drawer and the builder are pre-filled from the previous enquiry.
- **Legacy migration:** old combination picks become plan themes.
- **Voice (simulated speech):** confirmation chips are pre-selected, there are no dropdowns, the traveller stepper works, and applying updates the plan.
- **Mobile (390 px):**
  - no horizontal overflow on 7 routes
  - the swipeable discovery row works
  - the plan bar fits the screen
  - tap targets are at least 32 px
- **Reduced motion and keyboard:**
  - content stays visible with reduced motion
  - Space adds a theme, and the focus ring is visible
  - every control has an accessible name

Milestone 1 suites (58 + 37 + 30) covered the quote drawer's validation, its failure-and-retry with the same id, and the 23505 handling. Those code paths are unchanged, apart from the contact pre-fill. Parts of those old scripts target UI that has been replaced (the combination tray, dropdowns), so they were superseded by the suite above rather than re-run in full.

## Not yet verified
- **Real Supabase submission: NOT verified. No real enquiry has been submitted.** All tests mocked the network.
- **Dev project setup:**
  - The user created a Supabase dev project (`bombay-original-dev`) and put its credentials in `.env`. Claude never read the values.
  - Whether `.env` points at the dev project and uses the public anon or publishable key has **not** been confirmed (the check script was blocked; the user can run it).
  - Migrations have **not** been run on the dev project.
- Real microphone speech recognition (manual test needed in Chrome and Safari).
- Real phones, Safari and Firefox (only Chrome emulation was used).

## GitHub backup
- Private repo `bingiharshita/bombay-original` is connected as `origin`. The first commit `3022046` was pushed by the user.
- **Uncommitted:**
  - all Milestone 2 changes
  - the new `supabase/migrations/20261210120000_harden_visitor_inserts.sql`

## Pending — database & deployment (each needs user approval)
1. In the dev project's SQL Editor: run migration 1, then migration 2, then the verification queries.
2. Then a single labelled test enquiry against **dev only**.
3. Production: back up the production URL and key outside `.env` (the dev values replaced them locally). Apply migration 2 to production only with approval.
4. Hosting/deployment not chosen. Set env vars in the host, never commit them.

## Known limitations & decisions for the user
- **Guide: Arya Bhhure** (born and raised in Mumbai). His name and the owner-approved provisional story are in `src/data/guide.ts` and shown on Home and About.
  - **Still needed:** his real portrait and its alt text. The "Portrait coming soon" placeholder stays until then.
  - Never invent further personal details.
  - His name is set upright, not italic: in Fraunces italic the "hh" collides.
- **Contact details and footer are placeholders:** phone `+91 22 4000 1234`, address "Kala Ghoda, Fort", `hello@bombayoriginal.in`, and "© 2026 Bombay Original Experiences LLP". Confirm or replace.
- **Suggested durations and "keep aside" times are recommendations.** They are labelled as such on the site; the guide should review them.
- **Some places have no exact-match photo.** They show a tinted, decorative theme photo instead. Better photos can be added via `activities[].image`.
- **The ready-made experience pages still list "Up to N guests"** group sizes (not prices). Keep or remove.
- Bundle size is over 500 KB minified; consider lazy-loading pages.
- Images are hotlinked from Pexels.
- Voice input is unavailable in Firefox (the text fallback is shown).

## Exact next steps
0. **Homepage day-story redesign approved** (2026-12-10). It's committed with Arya's guide details on the local branch `homepage-redesign`. `main` stays at `66f48bd`. Not pushed, merged or deployed.
   - The owner rejected the palette and font changes: brand colours, Fraunces and Outfit stay. Redesign work is limited to the homepage.
   - **Tests:** homepage suite 59/59; earlier suites 129/129 and 72/72; other pages pixel-identical to the before screenshots.

## Pending improvements (owner decisions, 2026-12-10)
1. **Tablet navigation wrapping:** at 768 px the shared nav wraps "Bombay Original", "My Plans" and "Plan an experience" onto two lines on every page.
   - Deferred: it's a shared component, so it'll be fixed separately.
2. **Nature & Coastal photo:** mostly sky, which makes a weak first hour in the homepage day story. The owner will supply a better image.
3. **320 px phones:** the hero CTA sits about 150 px below the first screen. **Accepted as is:** the owner chose to keep the full hero copy.
4. **Arya's portrait and its alt text:** still to come (see `src/data/guide.ts`).
1. Review the redesign locally (`npm run dev`), then approve a commit and push of Milestones 2 and 2.1.
2. Supply the Guide's and Concierge's names, photos and short bios, and the real contact details.
3. Set up the dev database (steps above), then approve one test enquiry to **dev**.
4. Manually test voice dictation in Chrome and Safari and on a real phone.
5. Optional: code-split pages; decide on hosting.
