# Plan

One step per PR. Stop after each.

- [x] **1. Foundation.** Commit CLAUDE.md and PLAN.md. Confirm impeccable loads. Read `apple-design` from github.com/emilkowalski/skills, and if it is safe, commit it with its licence to `.claude/skills/`. No app code. Report missing prerequisites.
- [ ] **2. Design.** Run impeccable `init`, then `shape` for both tabs. Write PRODUCT.md and DESIGN.md, plus one static mockup of Log and Records in light and dark. Hussein approves the look before any app code.
- [ ] **3. Shell.** Scaffold the stack, design tokens, two empty tabs, CI. Live on a Vercel preview.
- [ ] **4. Log.** Dexie schema, preloaded exercises, picker, save with Undo. Works after a reload. Target: a repeat exercise is logged in under 10 seconds.
- [ ] **5. Records and offline.** Records list, history, edit, delete. Manifest, icons, service worker, update prompt. Playwright test: cold start offline, log, reload, still there.
- [ ] **6. Sync.** Supabase migration with RLS, sign-in, outbox. Entries made before sign-in upload after it. Test: log offline, reconnect, appears on a second browser; one user can't read another's rows.
- [ ] **7. Launch.** impeccable `audit` then `polish`, security headers in `vercel.json`, JSON export, custom domain steps, checklist for a real iPhone.

## Preloaded exercises
- **Chest:** Bench Press, Incline Bench Press, Dumbbell Bench Press, Incline Dumbbell Press, Dip
- **Back:** Deadlift, Barbell Row, Dumbbell Row, T-Bar Row, Seated Cable Row, Lat Pulldown, Pull-Up
- **Shoulders:** Overhead Press, Dumbbell Shoulder Press, Lateral Raise
- **Legs:** Back Squat, Front Squat, Hack Squat, Leg Press, Romanian Deadlift, Bulgarian Split Squat, Hip Thrust, Leg Extension, Leg Curl, Calf Raise
- **Arms:** Barbell Curl, Dumbbell Curl, Hammer Curl, Triceps Pushdown, Skull Crusher
- **Core:** Cable Crunch
