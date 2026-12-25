---
name: PR
description: Log a lift, see your best.
colors:
  ground: "#f1f4f2"
  surface: "#ffffff"
  pressed: "#e4e9e6"
  ink: "#111614"
  muted: "#56605b"
  line: "#dbe1de"
  field: "#7f8a85"
  accent: "#0a6b4d"
  on-accent: "#ffffff"
  danger: "#b3261e"
  ground-dark: "#111513"
  surface-dark: "#1c2220"
  pressed-dark: "#29312e"
  ink-dark: "#eef2f0"
  muted-dark: "#a4aea9"
  line-dark: "#2f3734"
  field-dark: "#78837e"
  accent-dark: "#62c99c"
  on-accent-dark: "#06231a"
  danger-dark: "#ff9289"
typography:
  number:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  title:
    fontSize: "1.875rem"
    fontWeight: 700
    letterSpacing: "-0.025em"
  lift:
    fontSize: "1.25rem"
    fontWeight: 600
    fontFeature: "tnum"
  body:
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontSize: "0.875rem"
    fontWeight: 500
rounded:
  card: "0.875rem"
  sheet: "1.25rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.card}"
    height: "3.25rem"
  number-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.number}"
    rounded: "{rounded.card}"
---

# Design System: PR

## Overview
**Creative North Star: "The lift as you'd say it."** A lift is always written the same way, `225 lb × 5`: typed that way on Log, listed that way in Records, confirmed that way after Save. The numbers are the largest thing on every screen; everything else is a familiar iPhone control that gets out of the way.

## Colors
Neutrals with a trace of green, and one accent: the green of a bumper plate. Follows the phone's light or dark setting, because gyms are both.

- **Accent** marks what can be tapped, the current tab and the best lift. Nothing decorative.
- **Danger** is only for errors and Delete.
- **Field** outlines inputs at 3:1 or better. **Line** separates rows and carries no meaning.

## Typography
The system font, sized in rem. On iOS the root follows the Text Size setting. Digits are tabular. A lift is joined with no-break spaces and never wraps in the middle. Inputs never go below 16px, or iOS zooms.

## Layout
One column, 16px margins, at most 34rem wide. Log is packed to the top so Save stays above the iOS keypad, right where the thumb is. The confirmation and Undo sit directly under Save.

## Elevation & Depth
Flat. Only things that float have depth: the tab bar (translucent, content scrolls under it), sheets and the Undo message in History.

## Shapes
Cards and buttons 14px, sheets 20px on the top corners. Rows share one card and are split by lines, never a card each.

## Components
- **Lift fields:** weight × reps, then the date. The same component on Log and Edit.
- **Sheet:** for choosing an exercise, editing and backup. Nearly full height, so the keypad never covers its fields. Drag the header, tap outside, tap Close or press Escape to dismiss.
- **Notice:** what happened, then Undo. Leaves after 10 seconds.
- **Account forms:** one step at a time in the backup sheet, one filled button each, other routes as text buttons below it.
- **Backup button:** a cloud with a word beside it only when something needs attention: Offline, Sign in, Enter code, Not synced.

**Motion:** 180ms for a press, 340ms for a sheet, on one curve with no bounce. A sheet can be caught mid-flight and a flick carries through. Reduced motion swaps movement for fades.

## Do's and Don'ts
- **Do** keep one filled accent button per screen.
- **Do** offer Undo instead of asking for confirmation.
- **Do** say what happened and what to do next in errors, and keep what was typed.
- **Don't** celebrate. No confetti, badges or exclamation marks.
- **Don't** show a spinner for anything saved on the phone.
- **Don't** add a third tab.
