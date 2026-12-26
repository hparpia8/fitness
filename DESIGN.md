---
name: PR
description: Log a lift, see your best.
colors:
  ground: "#f1f1ef"
  surface: "#ffffff"
  pressed: "#e2e2de"
  ink: "#14130f"
  muted: "#5c5a52"
  line: "#dddcd6"
  field: "#85837a"
  accent: "#ffcb1f"
  on-accent: "#14130f"
  on-accent-muted: "#5a4600"
  danger: "#b3261e"
  ground-dark: "#0e0e0c"
  surface-dark: "#1d1c19"
  pressed-dark: "#302e29"
  ink-dark: "#f5f4ef"
  muted-dark: "#a9a69b"
  line-dark: "#33312c"
  field-dark: "#7d7a70"
  danger-dark: "#ff9289"
typography:
  best:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "min(4.5rem, the width it has)"
    fontWeight: 700
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  entry:
    fontSize: "min(2.5rem, the width it has)"
    fontWeight: 700
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  title:
    fontSize: "1.875rem"
    fontWeight: 700
    letterSpacing: "-0.025em"
  lift:
    fontSize: "1.75rem"
    fontWeight: 700
    fontFeature: "tnum"
  body:
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontSize: "0.875rem"
    fontWeight: 500
rounded:
  card: "1rem"
  sheet: "1.25rem"
components:
  entry-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.entry}"
    rounded: "{rounded.card}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.card}"
    height: "3.5rem"
  best-block:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.best}"
    rounded: "{rounded.card}"
---

# Design System: PR

## Overview
**Creative North Star: "The lift is the loudest thing."** On an exercise's page that is the best one, as large as fits. On Log the lift being typed leads, but the card stays compact so the screen is calm. Structure is what an iPhone user already knows: one grouped card, a list, a tab bar. The character comes from bold numbers and one yellow.

A lift is always written the same way, `225 lb × 5`, with the unit small and never touching the digits.

## Colors
Chalk, iron and one accent: the yellow of a bumper plate, the same in light and dark. The rest follows the phone's setting, because gyms are both.

- **Accent** is a fill, never text on a light ground (it would be unreadable). It marks the button to press and your best. Nothing else.
- **Ink** does the rest: numbers, text buttons, the current tab, focus rings.
- **Danger** is only for errors and Delete.
- **Field** outlines text inputs at 3:1 or better and colours the empty zeros. **Line** separates rows and carries no meaning.

## Typography
The system font, sized in rem. On iOS the root follows the Text Size setting. Lifts and titles are bold; everything else is regular to semibold. Digits are tabular. Weight and reps share one size and shrink together as a number gets longer. A lift never wraps in the middle. Inputs never go below 16px, or iOS zooms.

## Layout
One column, 16px margins, at most 34rem wide. Log is packed to the top so Save stays above the iOS keypad: its bottom edge is within 462px on a 390px phone, and a test checks that. The confirmation and Undo sit directly under Save.

## Elevation & Depth
Flat. Only things that float have depth: the tab bar (translucent, content scrolls under it), sheets and the Undo message in History.

## Shapes
Cards and buttons 16px, sheets 20px on the top corners. Text buttons are pills. Rows share one card and are split by lines, never a card each.

## Components
- **Entry card:** one card is one lift: exercise, weight and reps, date. Save sits under it. Log and Edit share it.
- **Records list:** A to Z, one row per exercise, numbers right-aligned.
- **Plan:** one card per workout, its name above it with Edit beside it. Rows open Log. Editing is a sheet with Save in its header, clear of the keypad.
- **Best block:** heads an exercise's page. It is only for reading; nothing on it is tappable.
- **Sheet:** for choosing an exercise, and editing a lift or a workout. Nearly full height, so the keypad never covers its fields. Drag the header, tap outside, tap Close or press Escape to dismiss.
- **Tab bar:** a translucent capsule floating above the home indicator, as wide as its three tabs. The current tab has a filled icon and a soft neutral highlight, which slides across on a change.
- **Notice:** what happened, then Undo. Leaves after 10 seconds.
- **Profile:** a page opened from the header, not a tab. The email and backup status, then Sync now and Export, then Log out. Without an account the same page is the sign-up form.
- **Account forms:** one step at a time, one filled button each, other routes as text buttons below it.
- **Account button:** says Sign up until there's an account, or Sign in after logging out. Then the account's initial, with a word only when something needs attention: Offline, Enter code, Not synced.

**Motion:** 180ms for a press, 340ms for a sheet or the tab highlight, on one curve with no bounce. The one big moment is a new best: yellow fills the exercise row from the left in 620ms and stays until the next lift is typed. A sheet can be caught mid-flight and a flick carries through. Reduced motion swaps movement for fades.

## Do's and Don'ts
- **Do** keep one filled button per screen.
- **Do** offer Undo instead of asking for confirmation.
- **Do** say what happened and what to do next in errors, and keep what was typed.
- **Don't** make a display block tappable, or a tappable row look like a poster.
- **Don't** celebrate in words. The yellow does it. No confetti, badges or exclamation marks.
- **Don't** show a spinner for anything saved on the phone.
- **Don't** add a fourth tab.
