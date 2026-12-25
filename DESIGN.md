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
  poster:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "min(6.25rem, the width of the block)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  number:
    fontSize: "3.5rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  title:
    fontSize: "2.25rem"
    fontWeight: 800
    letterSpacing: "-0.04em"
  lift:
    fontSize: "1.875rem"
    fontWeight: 800
    fontFeature: "tnum"
  body:
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontSize: "0.875rem"
    fontWeight: 500
rounded:
  card: "1.125rem"
  panel: "1.75rem"
  sheet: "1.25rem"
components:
  record-block:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.poster}"
    rounded: "{rounded.panel}"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.card}"
    height: "3.5rem"
  number-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.number}"
    rounded: "{rounded.card}"
---

# Design System: PR

## Overview
**Creative North Star: "Yellow is the record."** Every main screen has one loud yellow block, and it holds your best lift in numbers as large as the phone allows. Everything around it is black, white and quiet, so the record can be read from the floor. A lift is always written the same way, `225 lb × 5`.

## Colors
Chalk, iron and one accent: the yellow of a bumper plate, the same in light and dark. The rest follows the phone's setting, because gyms are both.

- **Accent** is a fill, never text on a light ground (it would be unreadable). It marks the record, the way to the first one, and the current tab. Nothing else.
- **Ink** does the work: filled buttons, text buttons, focus rings.
- **Danger** is only for errors and Delete.
- **Field** outlines inputs at 3:1 or better. **Line** separates rows and carries no meaning.

## Typography
The system font, sized in rem. On iOS the root follows the Text Size setting. Lifts and titles are extra bold and tight; everything else is regular to semibold. Digits are tabular. The number on the record block fits itself to the width, and a lift never wraps in the middle. Inputs never go below 16px, or iOS zooms.

## Layout
One column, 16px margins, at most 34rem wide. Log is packed to the top so Save stays above the iOS keypad: its bottom edge is within 462px on a 390px phone, and a test checks that. The confirmation and Undo sit directly under Save.

## Elevation & Depth
Flat. Only things that float have depth: the tab bar (translucent, content scrolls under it), sheets and the Undo message in History.

## Shapes
The record block 28px, cards and buttons 18px, sheets 20px on the top corners. Text buttons are pills. Rows share one card and are split by lines, never a card each.

## Components
- **Record block:** exercise, date, then the lift. On Log it opens the exercise list, in Records it leads with the newest best, in History it heads the list.
- **Lift fields:** weight × reps, then the date beside the save button. The same component on Log and Edit.
- **Sheet:** for choosing an exercise, editing and backup. Nearly full height, so the keypad never covers its fields. Drag the header, tap outside, tap Close or press Escape to dismiss.
- **Notice:** what happened, then Undo. Leaves after 10 seconds.
- **Account forms:** one step at a time in the backup sheet, one filled button each, other routes as text buttons below it.
- **Account button:** says Sign up until there's an account, or Sign in after signing out. Then a cloud, with a word only when something needs attention: Offline, Enter code, Not synced.

**Motion:** 180ms for a press, 340ms for a sheet, on one curve with no bounce. The one big moment is a new best: the block refills with yellow from the bottom while the number rises into place, in 620ms. A sheet can be caught mid-flight and a flick carries through. Reduced motion swaps movement for fades.

## Do's and Don'ts
- **Do** keep one filled button per screen, and one yellow block.
- **Do** offer Undo instead of asking for confirmation.
- **Do** say what happened and what to do next in errors, and keep what was typed.
- **Don't** celebrate in words. The yellow does it. No confetti, badges or exclamation marks.
- **Don't** show a spinner for anything saved on the phone.
- **Don't** add a third tab.
