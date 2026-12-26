# Plan

All steps ship in one PR.

- [x] **1. Foundation.** Commit CLAUDE.md and PLAN.md. Confirm impeccable loads. Read `apple-design` from github.com/emilkowalski/skills, and if it is safe, commit it with its licence to `.claude/skills/`. No app code. Report missing prerequisites.
- [x] **2. Design.** Run impeccable `init`, then `shape` for both tabs. Write PRODUCT.md and DESIGN.md, plus one static mockup of Log and Records in light and dark. Hussein approves the look in the PR; the mockups are screenshots of the real app in `docs/design/`.
- [x] **3. Shell.** Scaffold the stack, design tokens, two empty tabs, CI. Live on a Vercel preview.
- [x] **4. Log.** Dexie schema, preloaded exercises, picker, save with Undo. Works after a reload. Target: a repeat exercise is logged in under 10 seconds.
- [x] **5. Records and offline.** Records list, history, edit, delete. Manifest, icons, service worker, update prompt. Playwright test: cold start offline, log, reload, still there.
- [x] **6. Sync.** Supabase migration with RLS, sign-in, outbox. Entries made before sign-in upload after it. Test: log offline, reconnect, appears on a second browser; one user can't read another's rows. _Tested on a local Supabase; the hosted project is still to be made._
- [x] **7. Launch.** impeccable `audit` then `polish`, security headers in `vercel.json`, JSON export, custom domain steps, checklist for a real iPhone. _See `docs/launch.md`._
- [x] **8. Accounts.** Anyone can create an account: emailed code, password reset by code. _Codes and reset need an email provider in Supabase; without one, accounts work with **Confirm email** off._
- [x] **9. Profile and Plan.** A profile page with Log out. A Plan tab: named workouts, each a list of exercises that open in Log. Synced like lifts.
- [x] **10. Benchmate.** The final name. Several plans, each holding its own workouts.

## Preloaded exercises
- **Chest:** Bench Press, Incline Bench Press, Dumbbell Bench Press, Incline Dumbbell Press, Dip, Push-Up
- **Back:** Deadlift, Barbell Row, Dumbbell Row, T-Bar Row, Seated Cable Row, Lat Pulldown, Pull-Up, Chin-Up
- **Shoulders:** Overhead Press, Dumbbell Shoulder Press, One-Arm Overhead Press, Lateral Raise, TYI Raise
- **Legs:** Back Squat, Front Squat, Hack Squat, Leg Press, Romanian Deadlift, Split Squat, Bulgarian Split Squat, Hip Thrust, Leg Extension, Leg Curl, Calf Raise
- **Arms:** Barbell Curl, Dumbbell Curl, Hammer Curl, Triceps Pushdown, Skull Crusher
- **Core:** Cable Crunch
- **Whole body:** Farmer Carry
