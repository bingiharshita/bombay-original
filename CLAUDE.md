# Bombay Original — Claude Code project guide

> Permanent rules and context. Loaded automatically at the start of every Claude Code session in this folder.
> Current progress lives in `PROJECT_STATUS.md`; history in `CHANGELOG.md`.

## Start of every session
1. Read this file, then **read `PROJECT_STATUS.md`** before doing anything else.
2. Confirm the "Next steps" there still match what the user asks; the user's message wins.
3. After significant work: update `PROJECT_STATUS.md`. After meaningful completed changes: add an entry to `CHANGELOG.md`.
4. Edit this file only when permanent requirements, conventions or decisions change.
5. Record important decisions and unresolved tasks in `PROJECT_STATUS.md` — never let them live only in chat.
6. **Never write credentials, keys, tokens, passwords, project URLs/refs or personal data into any documentation file.**

## Project
Bombay Original is a **personal** Mumbai travel experience — not an agency or guide marketplace. Visitors discover 16 photo-led themes, add themes/places/ready-made days to one plan, shape it (form, typing or voice) and send an enquiry or quote request. No accounts, no payments, no admin UI on the public site.

### Brand rules (permanent)
- **One primary guide is the heart of the brand.** Visitors should remember the Guide first: one consistent local, no call centres, no rotating guides, no hand-offs. The **Experience Concierge** is a secondary, behind-the-scenes role (enquiries, logistics, communication) — mention briefly, never with equal prominence. Never add other guides, guide profiles, "our team of experts", "designers", or a crew.
- The guide's real details live only in `src/data/guide.ts` (`name`, `portrait`, `story` — currently `null`). Never invent a name, background, qualifications or story; while `null`, the site shows a labelled portrait placeholder (`GuidePortrait`). Don't present stock photos of people as the Guide or Concierge.
- Audience: mostly international visitors. Welcoming wording ("Visiting Mumbai?", "First time in the city?", "travellers from everywhere") — never "foreigners", never exclusive to one nationality.
- **No prices anywhere** on the public site (no ₹, ranges, "from", per-person rates, pricing badges, or "free" claims). Visitors enquire for a personalised quote.
- No invented quotes, attributions, founding dates, statistics, opening hours or factual claims. Suggested durations/times are labelled as suggestions.
- Voice: a knowledgeable local friend — short, warm, conversational; no corporate jargon or long essays.

Originally generated with Bolt (`.bolt/`), then substantially extended with Claude Code.

## Stack
- Vite 7 · React 18 · TypeScript (strict) · Tailwind CSS 3 · lucide-react 0.446 (no `CloudCheck` icon in this version)
- Motion for React 15 (`motion/react`) for all animation
- @supabase/supabase-js 2 (anon key only) · Vitest 4 for unit tests
- **Custom hash router** (`src/lib/router.tsx`, URLs like `#/discover/street-food?x=y`). Keep it — do not add react-router.

### Commands
```
npm run dev          # Vite dev server
npm run typecheck    # tsc --noEmit -p tsconfig.app.json
npm run lint         # eslint (react-refresh warnings are known/accepted)
npm test             # vitest run
npm run build        # production build → dist/
```
If `npm install` fails with EACCES, the user's `~/.npm` cache has root-owned files. Do not use sudo; pass `--cache <scratch dir>` or ask the user to run `sudo chown -R 502:20 ~/.npm` themselves.

## Architecture map
| Area | Files |
|---|---|
| App shell, routes, page transitions, titles | `src/App.tsx` |
| Routes | `/` `/discover` `/discover/:themeId` `/experiences` `/experiences/:slug` `/plan` `/plans` `/about` `/contact` |
| Themes (16) + pairings | `src/data/themes.ts` (`suggestPairings`, `relatedThemes`; per theme: `bestTime`, `timeNeeded`, `neighbourhoods`, `walkNote` tips, `activities` = places with suggested `duration` and optional verified `image`) |
| Walk catalogue (8) + image library `IMG` | `src/data/experiences.ts` |
| Local persistence (versioned, validated) | `src/lib/storage.ts` (`useLocalData()` hook, `migrateLegacy()`) |
| Supabase client | `src/lib/supabase.ts` (`supabase` may be `null`; check `isSupabaseConfigured`) |
| Inserts, timeouts, duplicate handling, validation | `src/lib/submit.ts` |
| Voice/text interpretation (pure, unit-tested) | `src/lib/interpret.ts` + `interpret.test.ts` |
| Builder steps & validation | `src/lib/enquiry.ts`, `src/pages/Plan.tsx` |
| Quote drawer + enquiry history | `src/components/QuoteDrawer.tsx` (inline `DatePicker.tsx` calendar; time-window radio cards — `TIME_WINDOWS` value/label/timeOfDay are the stored/sent values, keep stable) |
| Guide profile + portrait | `src/data/guide.ts`, `src/components/GuidePortrait.tsx` (+ `PromiseSeal`) |
| Voice capture UI | `src/components/VoiceCapture.tsx`, `PreferenceEditor.tsx` (chip/card selectors — no dropdowns; shared by builder + voice confirmation) |
| "Add to My Plan" actions | `src/lib/planActions.ts` (+ `src/components/planFeedback.ts` for toasts); sticky `src/components/PlanBar.tsx`; theme cards `ThemeCard.tsx` |
| Motion primitives | `src/components/motion.tsx`, `Reveal.tsx` |
| Toasts / focus trap | `Toaster.tsx`, `src/lib/useFocusTrap.ts` |

localStorage keys: `bo_plans_v2`, `bo_active_plan_v2`, `bo_quote_drafts_v2`, `bo_submitted_v2`. Legacy `bo_builder_draft_v1`, `bo_saved_enquiries_v1` and `bo_selected_themes_v1` (old combination tray) are migrated into the above, then removed. Any change to stored shapes needs a validator update and, if breaking, a new versioned key plus migration.

**One plan store:** every "Add to My Plan" (landing cards, hub, theme page, places, ready-made experiences, neighbourhood chips) writes to the single **active plan** — the same draft the builder edits. Themes → `plan.themes`; places → `plan.activities` (`themeId:activityId`); ready-made days → `plan.activities` (`experience:<slug>`); neighbourhoods → `plan.preferences.neighbourhoods`. Count = themes + activities (`planItemCount`). Never create a parallel store.

## The seven customer-facing features
1. **Quote drawer** — real name/email/phone, per-field validation, loading + success states, reference `BO-XXXX-XXXX`, enquiry history (sent vs unsent drafts), duplicate prevention.
2. **Local drafts** — builder plans and quote drafts autosave; resume, edit, remove (My Plans `/plans`); corrupt stored data is ignored safely.
3. **Discovery** — all 16 themes as photo cards on the landing page and `/discover`; each card has "Explore" (opens theme) and "Add to My Plan" (sibling controls).
4. **Two journeys** — (A) theme page: visual intro + Add, best time (day strip), time to keep aside, neighbourhood chips, places worth exploring (photo if verified, suggested duration, Add), good to know, explore more; (B) multi-theme plan with pairing suggestions (hub, My Plans, builder) → builder pre-populated (`/plan?themes=a,b` still supported).
   - **Sticky plan bar** (`PlanBar`) appears once anything is added (hidden on `/plan` and `/plans`), links to **My Plans**, where items can be reviewed, removed, extended or continued.
5. **Voice builder** — button text "Tell Us What You'd Love to Experience"; browser Web Speech API only (no paid AI); permission check, listening animation, recording indicator + timer, stop, live transcript, editable text, retry, clear, privacy notice.
6. **Smart interpretation** — whole-word, negation-aware matching against fixed vocabularies. **Never invent** neighbourhoods, places, dates, times, counts, dietary or accessibility needs. Results go to an editable confirmation; nothing changes until "Apply My Preferences", then a success state.
7. **Text fallback** — unsupported browser or denied mic → friendly message and the same flow by typing.

Out of scope unless the user says otherwise: admin dashboard, staff auth, email sending, payments, booking management.

## The 16 discovery themes (ids are stable — used in URLs, storage and the DB `interests` column)
`street-food` Street Food & Culinary · `heritage` Heritage & Architecture · `markets` Shopping & Local Markets · `temples` Temples & Spirituality · `churches` Churches & Religious Heritage · `mosques` Mosques & Islamic Architecture · `gurudwaras` Gurudwaras & Langar · `jain-buddhist` Jain & Buddhist Sites · `adventure` Adventure & Outdoors · `nature-coastal` Nature & Coastal · `music` Music & Entertainment · `art-photography` Art & Photography · `bollywood` Bollywood & Cinema · `local-life` Culture & Local Life · `hidden-gems` Hidden Gems & Offbeat · `nightlife` Nightlife & Evening

Content must be factually accurate for Mumbai (real places, correct neighbourhoods). Photos must actually show what the caption claims; verify visually before using a new image.

## Visual & motion direction ("premium 2027 editorial / cinematic")
- Editorial typography: large serif display (`display-xl`, `display-2xl`), italic accent words, generous whitespace, `section-index` numbering, hairline rules, small radii (`rounded-lg`/`rounded-xl`, not 2xl/3xl).
- Full-bleed dark photographic heroes with bottom scrims; the nav is transparent over dark heroes. Dark-hero pages must not add top padding (hero runs under the nav).
- Reusable classes live in `src/index.css` (`btn-*`, `chip`, `surface`, `lede`, `link-underline`, `img-zoom`, `scrim-b`, `container-wide`, …). Reuse before inventing.
- **Motion rules:** use `motion/react` (`motion`, `AnimatePresence`, `useScroll`, `useTransform`, `layoutId`). Shared easings `EASE` / `EASE_CINEMA` and primitives `MaskedText`, `FadeUp`, `Stagger`, `ParallaxImage`, `HeroImage` in `src/components/motion.tsx`. App is wrapped in `<MotionConfig reducedMotion="user">`; every new animation must stay usable with reduced motion. Animate transform/opacity only. Don't put Tailwind `translate-*` on elements Motion transforms (use margin instead).
- Preserve existing UI, animations and styling unless the user asks for changes.
- Landing page tells one Mumbai day: dawn hero (single still photo) → `src/components/home/DayStory.tsx`. That's 6 hours, each labelled with a theme's own `bestTime`; light shifts per hour; a sun crosses an arc as you scroll (moon after dark). On desktop a sticky photo stage; on phones stacked blocks; under reduced motion the sun steps between hours. Then "Explore all 16" → "Your local guide" → closing invitation. Captions must describe exactly what each photo shows.
- **Homepage isolation:** homepage-only code lives in `Home.tsx` + `src/components/home/`. Never change shared tokens, `index.css`, `motion.tsx` or shared components for homepage effects. Brand colours, Fraunces/Outfit and the type scale are fixed (owner decision 2026-12-10). No GSAP/Three.js: Motion covers the homepage.
- Preferences use chips/cards (tap again to deselect) with an "Other" custom entry; keep labels in sync with `src/lib/interpret.ts` option lists.
- Contact details already given on this device are pre-filled (`lastKnownContact()`); don't make visitors retype.

## Supabase (existing integration)
- Client uses `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` from `.env` (never read or print `.env`).
- Tables (from `supabase/migrations/…_create_enquiries_and_contact_messages.sql`): `experience_enquiries`, `contact_messages`. RLS: anon/authenticated may **INSERT only**; no SELECT/UPDATE/DELETE.
- Therefore inserts use `return=minimal` (no `.select()`). The client generates the row `id` (UUID); the reference is derived from it; retries reuse the same id and a `23505` duplicate is treated as success.
- Missing env vars → `supabase` is `null`, forms show a friendly "not configured" message, drafts stay saved locally.

## Security requirements (non-negotiable)
- Never open, print, quote or summarise `.env` values; report only variable names, filenames and line numbers when scanning for secrets.
- Never place a Supabase **service-role** key in frontend code or any `VITE_` variable.
- No production database policy changes, schema changes or destructive DB operations without explicit user approval; explain the exact SQL first.
- Do not send data to the live Supabase project (including test enquiries) without explicit approval.
- No `dangerouslySetInnerHTML`, `eval` or `innerHTML` with user data.
- Do not commit, push or deploy without explicit approval. `.env*` (except `.env.example`), keys and build output stay git-ignored.

## Working conventions
- Simple, single-purpose shell commands; ask before anything destructive or outward-facing.
- Do not add dependencies unless necessary; never replace real functionality with mocks.
- Before declaring work done: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Do not claim something works unless it was actually tested — say what was and wasn't verified.
- Keep QA scripts and screenshots out of the repo (use a scratch/temp folder).

## Token efficiency
- Use this file and `PROJECT_STATUS.md` instead of re-exploring the codebase; open only the files the task needs (see the architecture map).
- Prefer `grep -n` / reading line ranges over whole large files (`themes.ts`, `experiences.ts`, `Plan.tsx` are long).
- Don't re-run full browser QA for small changes; run the four checks above and test the affected flow only.
- Keep status updates concise; don't paste large code or logs into documentation.
