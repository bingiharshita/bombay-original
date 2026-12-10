# Project status — Bombay Original

_Last updated: 2026-12-10_

## Current milestone
**Milestone 1 — seven customer-facing features + premium editorial/cinematic redesign: code complete and browser-tested with a mocked backend.**
Not yet verified against the real Supabase database. Not yet backed up to GitHub. Not deployed.

## Features implemented (all seven)
| # | Feature | Status |
|---|---|---|
| 1 | Quote drawer (contact details, validation, loading/success, references, history, duplicate prevention) | Implemented, browser-tested (mocked backend) |
| 2 | Local draft persistence (resume, edit, remove, invalid data handling, legacy migration) | Implemented, browser-tested |
| 3 | Discovery hub with all 16 photo-led themes | Implemented, browser-tested |
| 4 | Theme pages + multi-theme combine with pairing suggestions | Implemented, browser-tested |
| 5 | Voice builder (Web Speech API) | Implemented; tested with simulated speech only |
| 6 | Smart interpretation + editable confirmation + "Apply My Preferences" | Implemented, unit- and browser-tested |
| 7 | Text fallback (unsupported browser / denied mic) | Implemented, browser-tested |

Also added: My Plans page (`/plans`), toasts, page transitions, skip link, focus traps, reduced-motion support.

## Automated checks (2026-12-10)
| Check | Result |
|---|---|
| `npm run typecheck` | Pass (baseline before the milestone: 7 errors) |
| `npm test` (Vitest, interpretation) | 13 / 13 pass |
| `npm run lint` | 0 errors, 9 warnings (`react-refresh/only-export-components`; 1 pre-existing) |
| `npm run build` | Success; main JS 608 KB (191 KB gzip) → chunk-size warning |

## Browser testing (headless Chrome via DevTools Protocol, Supabase requests intercepted/mocked)
| Suite | Result |
|---|---|
| All 12 routes load, nav links, no console errors | Pass |
| Features 1–4 + persistence, corruption, migration | 58 / 58 |
| Voice (simulated), denied mic, unsupported browser, text fallback, interpretation, apply | 37 / 37 |
| Responsive (390 px mobile, 820 px tablet), mobile menu/tray/drawer, reduced motion, keyboard, alt text, accessible names | 30 / 30 |

## Verified
- Every route renders without errors; all theme and hub images load.
- Triple-clicking "Send" produces exactly one insert; retry after a failure reuses the same row id; reference matches the inserted row id.
- Insert payloads contain the real name/email/phone and only columns that exist in the migration.
- Drafts survive reloads; corrupt localStorage does not crash any page; v1 data migrates.
- Interpretation never invents places, counts or needs in the tested phrases; nothing is applied before confirmation.
- No horizontal overflow at mobile/tablet widths; inputs ≥ 16 px on mobile; reduced motion keeps content visible.

## Not yet verified
- **Real Supabase submission: NOT verified. No real enquiry has been submitted.** All browser tests mocked the network.
- Which Supabase project `.env` points to, and whether it is production (only one env file; no dev/prod split).
- Whether the live database matches the migration file, and whether dashboard-created triggers, webhooks or integrations exist on `experience_enquiries` / `contact_messages`.
- Real microphone speech recognition (headless Chrome has no mic) — needs a manual test in Chrome/Safari.
- Real phones / Safari / Firefox (only Chrome device emulation was used).

## GitHub backup
- Private repository `bombay-original` created by the user on GitHub.
- Local folder is **not yet a Git repository**; no commit, no push. Awaiting user approval.
- `.gitignore` extended (2026-12-10) to exclude `.env.*`, key/cert files, credentials, Supabase local state, test/coverage/screenshot artefacts and local Claude settings.

## Pending — database & deployment (each needs user approval)
- User to confirm in the Supabase dashboard: project name, table columns, policies, triggers, webhooks, external integrations.
- Then decide: one labelled test enquiry against the live project **or** a separate free test project.
- Optional schema change (not applied): `reference` text column on `experience_enquiries` for staff lookup.
- Hosting/deployment not chosen; env vars must be set in the host, never committed.

## Known limitations & issues
- Main bundle > 500 KB minified — consider lazy-loading pages.
- Images are hotlinked from Pexels (no local copies / CDN).
- Contact phone and email on the site are placeholders.
- Voice input unavailable in Firefox (text fallback shown); some browsers send audio to their provider for recognition (disclosed in the privacy notice).
- No staff-side way to view enquiries other than the Supabase dashboard; no confirmation emails.
- Content typo spotted: "Kala Ghoda & thepress" in `src/data/experiences.ts` (~line 157) — not yet fixed.
- User's `~/.npm` cache has root-owned files (`npm install` EACCES); user can run `sudo chown -R 502:20 ~/.npm`.

## Exact next steps
1. User reviews the first-commit file list → approve `git init`, first commit and push to the private `bombay-original` repo.
2. User completes the Supabase dashboard checks above; then approve (or not) a single test enquiry, or set up a test project.
3. Manually test real voice dictation in Chrome and Safari, and the site on a real phone.
4. Replace placeholder contact details; fix the content typo.
5. Optional: code-split pages; decide on hosting; consider the `reference` column.
