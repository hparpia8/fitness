---
name: PR
description: Log a lift, see your best.
colors:
  ground: "#f1f1ef"
  surface: "#ffffff"
  pressed: "#e2e2de"
  active: "#f8f8f6"
  ink: "#14130f"
  muted: "#5c5a52"
  line: "#dddcd6"
  field: "#85837a"
  accent: "#ffcb1f"
  on-accent: "#14130f"
  danger: "#b3261e"
  ground-dark: "#0e0e0c"
  surface-dark: "#1d1c19"
  pressed-dark: "#302e29"
  active-dark: "#252420"
  ink-dark: "#f5f4ef"
  muted-dark: "#a9a69b"
  line-dark: "#33312c"
  field-dark: "#7d7a70"
  danger-dark: "#ff9289"
typography:
  title:
    fontSize: "1.25rem"
    fontWeight: 700
    letterSpacing: "-0.025em"
  lift:
    fontSize: "1.125rem"
    fontWeight: 600
    fontFeature: "tnum"
  body:
    fontSize: "1rem"
    fontWeight: 400
  button:
    fontSize: "0.9375rem"
    fontWeight: 600
  label:
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  button: "0.625rem"
  card: "0.75rem"
  sheet: "1.25rem"
components:
  form-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    height: "2.75rem"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    height: "2.125rem, taps over 2.75rem"
---

# Design System: PR

## Overview
**Creative North Star: "A form you already know how to fill in."** Log is one short iOS form and nothing else: no history, no big numbers, no poster. Controls are regular iPhone sizes, never enlarged. Hussein chose this over denser layouts, so when in doubt, leave it out. The character comes from one yellow.

A lift is always written the same way, `225 lb × 5`, with the unit small and never touching the digits.

## Colors
Chalk, iron and one accent: the yellow of a bumper plate, the same in light and dark. The rest follows the phone's setting, because gyms are both.

- **Accent** is a fill, never text on a light ground (it would be unreadable). It marks the button to press and your best. Nothing else.
- **Ink** does the rest: numbers, text buttons, the current tab, focus rings.
- **Danger** is only for errors and Delete.
- **Muted** is for values you can change by picking, dates and empty zeros. **Active** tints the row being typed in. **Line** separates rows and carries no meaning.

## Typography
The system font, sized in rem. On iOS the root is the "callout" style: 16px by default, and it follows the Text Size setting. Titles are bold; lifts and typed numbers semibold; everything else regular. Digits are tabular. A lift never wraps in the middle. Inputs never go below 16px, or iOS zooms.

## Layout
One column, 16px margins, at most 34rem wide. Each screen opens with one 44px line: its name, the account, then its main button. That keeps Save above the iOS keypad (a test checks it) and leaves no empty band at the top. The rest starts right under it.

## Elevation & Depth
Flat. Only things that float have depth: the tab bar (translucent, content scrolls under it), sheets and the Undo message in History.

## Shapes
Cards 12px, buttons 10px, sheets 20px on the top corners. Rows share one card and are split by lines, never a card each.

## Components
- **Form row:** 44px, name on the left, value on the right for numbers. A tap anywhere on it starts typing. Used by Log, Edit, workouts and sign-up.
- **Button:** looks 34px tall and as wide as its words, but takes taps over 44px. Sign-up's is the exception: it spans the fields above it.
- **Records list:** A to Z, one row per exercise, numbers right-aligned.
- **Plan:** one card per workout, its name above it with Edit beside it. Rows open Log.
- **Best tag:** small and yellow, on the best lift in an exercise's list and on the message after a new best.
- **Sheet:** for choosing an exercise, and editing a lift or a workout. Save is in its header, clear of the keypad. Nearly full height, so the keypad never covers its fields. Drag the header, tap outside, tap Close or press Escape to dismiss.
- **Tab bar:** a translucent capsule floating above the home indicator, as wide as its three tabs. The current tab has a filled icon and a soft neutral highlight, which slides across on a change.
- **Notice:** what happened, then Undo. Leaves after 10 seconds.
- **Profile:** a page opened from the header, not a tab. The email and backup status, then Sync now and Export, then Log out. Without an account the same page is the sign-up form.
- **Account forms:** one step at a time, one yellow button each, other routes as grey buttons below it.
- **Account button:** a person icon until there's an account, then its initial. A word appears only when something needs attention: Offline, Enter code, Not synced.

**Motion:** 180ms for a press, 340ms for a sheet or the tab highlight, on one curve with no bounce. A new best fills its yellow tag from the left in 620ms. A sheet can be caught mid-flight and a flick carries through. Reduced motion swaps movement for fades.

## Do's and Don'ts
- **Do** keep one filled button per screen.
- **Do** offer Undo instead of asking for confirmation.
- **Do** say what happened and what to do next in errors, and keep what was typed.
- **Don't** enlarge a control to make it stand out. Its place and the yellow do that.
- **Don't** celebrate in words. The yellow does it. No confetti or exclamation marks.
- **Don't** show a spinner for anything saved on the phone.
- **Don't** add a fourth tab.
