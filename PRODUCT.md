# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Vite, React, TypeScript, Tailwind, Dexie, vite-plugin-pwa, Supabase, Vercel.

## Users
People who lift, on an iPhone, between sets, one hand, often with bad signal. The job: write down a lift before the next set, and check a best when choosing a weight.

## Product Purpose
Logs lifts and shows the best one for each exercise. It works when a repeat exercise is logged in under 10 seconds and nothing is ever lost.

## Operating Context
Installed to the Home Screen. Short, interrupted visits. Gyms are bright, dim or in a basement, so it follows the phone's light or dark setting and never needs a network.

## Capabilities and Constraints
- Three tabs: Log, Plan and Records.
- A plan is named workouts, each a list of exercises. No sets, schedule or targets.
- Best is the heaviest weight; ties go to more reps. 0 lb is a bodyweight lift.
- Never blocks or judges an entry. Pounds only.
- 31 preloaded exercises, plus custom ones.
- Backup is optional and in the background. Anyone can create an account with an email and password, confirmed by an emailed code when an email provider is connected.
- Not in v1: charts, ready-made programs, timers, streaks, social, 1RM estimates.
- Undecided: the final name. "PR" is a working name.

## Brand Commitments
None beyond the working name. No Apple logos, images or bundled fonts.

## Evidence on Hand
None. Lifts in screenshots and tests are made up.

## Product Principles
- The next lift matters more than the last one: Log opens first and is always ready.
- Saved means saved on the phone. The network is a bonus.
- Quiet by default. A new best gets one plain sentence.
- Undo over "are you sure?".

## Accessibility & Inclusion
WCAG 2.2 AA, 44px targets, the iOS text size setting, reduced motion, reduced transparency and increased contrast.
