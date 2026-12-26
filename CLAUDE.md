# Benchmate

Web app for logging gym PRs, on an iPhone, between sets, one hand. Anyone can create an account; the app also works fully without one.

## Rules of work
- v1 ships as **one PR with the finished product** (Hussein's call, replacing one PR per step).
- Never merge, never push to `main`. Hussein merges.
- Greenfield: don't read, copy or reference `liftline` or any earlier PR app (code, design, copy or data).
- Not in PLAN.md means not in the app. Suggest it in the report instead.
- Report: what changed, how to try it on a phone, what's untested, what Hussein must do next.
- Tick finished steps in PLAN.md in the same PR.

## Product
Three tabs, nothing else in the tab bar:
1. **Log** (opens first): exercise, weight, reps, Save. Date is today unless changed. After Save: short confirmation with Undo, form ready for the next one.
2. **Plan**: plans (Plan A, Plan B), each holding workouts (Day 1, Day 2), each a list of exercises. One plan shows at a time. Tap an exercise to open it in Log. No sets, schedule or targets (Hussein's call: keep it simple).
3. **Records**: one row per exercise with its best lift and date. Tap for that exercise's history, edit and delete.

- Best = heaviest weight; ties go to more reps. Bodyweight lifts allow 0 weight.
- A title bar stays at the top of every screen: logo and name on the left, account on the right.
- **Profile** is a page behind the title bar's account button, not a tab: account, backup status, export, Log out.
- Never block or judge an entry. If it beats the best, say so quietly.
- Unit is lb. Exercises are preloaded, searchable, recent first; custom ones can be added.
- Not in v1: charts, ready-made programs, timers, streaks, social, 1RM estimates.

## Stack
Vite, React, TypeScript (strict), Tailwind, Dexie (IndexedDB), vite-plugin-pwa, Supabase, Vitest, Playwright, Vercel. Ask before adding any other runtime dependency.

## Offline and data
- The UI reads and writes only IndexedDB. Supabase is background sync; no screen waits for the network.
- Client-made UUIDs, soft deletes (`deleted_at`), an outbox that retries on open, on reconnect and after each save. Same row changed twice: last synced wins.
- Must work in airplane mode from a cold start once installed.
- Auth: email and password, open sign-up (Hussein's call). Emails carry typed codes, never links: on iOS links open Safari, not the installed app. The app may be closed while someone reads the email, so a pending code survives a restart. Email wording lives in `supabase/templates/`.
- Row level security on every table, `(select auth.uid()) = user_id`. SQL lives in `supabase/migrations/`.
- Only the publishable key reaches the client. Never commit or print secrets.

## Design
- Use the **impeccable** skill for all UI work (mode: Operate) and **apple-design** for motion and touch. If they disagree, DESIGN.md wins.
- Follow Apple's Human Interface Guidelines: system font stack, 44px minimum targets (a button may look smaller than its target), safe areas, bottom tab bar, sheets, light and dark. No Apple logos, images or bundled SF fonts.
- Minimal: one accent colour, one primary action per screen, regular iPhone sizes (Hussein's call: nothing oversized), tabular digits, numeric keypad for weight and reps, inputs 16px or larger so iOS doesn't zoom.
- WCAG 2.2 AA, reduced motion respected. Every screen has empty, offline and error states.

## Commands
`npm run dev`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, then `npm run test:e2e` (tests the build) and `npm run test:sync` (real local Supabase, no cloud project). CI also runs `npm run slop`, `npm run unused` and `npm run duplicates`; fix what they find rather than loosening a rule.

## Done means
Typecheck, lint, unit and Playwright tests pass; checked at 390px in light and dark; Vercel preview builds.

## Prerequisites (Hussein)
- [ ] New GitHub repo with only a README, connected to Claude
- [ ] impeccable on in claude.ai skills (cloud sessions don't load marketplaces from repo settings)
- [ ] Before step 3: Vercel project linked to the repo
- [ ] Before step 6: Supabase project (Free allows 2 active and pauses after a week idle); `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel
- [ ] Optional, for emailed codes and password reset: an email provider connected to Supabase (custom SMTP). Until then **Confirm email** is off and new accounts sign in at once
- [ ] Before step 7: subdomain, suggested `benchmate.hparpia.com`
