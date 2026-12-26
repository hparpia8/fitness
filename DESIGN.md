---
name: Benchmate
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
  entry:
    fontSize: "1.25rem"
    fontWeight: 600
    fontFeature: "tnum"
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
  card: "0.875rem"
  sheet: "1.25rem"
components:
  title-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    height: "3rem"
  number-box:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.entry}"
    rounded: "{rounded.button}"
    height: "2.75rem"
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

# Design System: Benchmate

## Overview
**Creative North Star: "One card, one lift."** Log is a single card under a title bar and nothing else: no history, no big numbers, no poster. Controls are regular iPhone sizes, never enlarged. Hussein chose this over denser layouts, so when in doubt, leave it out. The character comes from one yellow.

A lift is always written the same way, `225 lb × 5`, with the unit small and never touching the digits.

## Colors
Chalk, iron and one accent: the yellow of a bumper plate, the same in light and dark. The rest follows the phone's setting, because gyms are both.

- **Accent** is a fill, never text on a light ground (it would be unreadable). It marks the button to press, your best and the logo. Nothing else.
- **Ink** does the rest: numbers, text buttons, the current tab, focus rings.
- **Danger** is only for errors and Delete.
- **Muted** is for values you can change by picking, dates and empty zeros. **Active** tints the row being typed in. **Line** separates rows and carries no meaning.

## Typography
The system font, sized in rem. On iOS the root is the "callout" style: 16px by default, and it follows the Text Size setting. Titles are bold; lifts and typed numbers semibold; everything else regular. Digits are tabular. A lift never wraps in the middle. Inputs never go below 16px, or iOS zooms.

## Layout
One column, 16px margins, at most 34rem wide. Every screen starts with the title bar, then 16px, then cards. Save sits inside Log's card, close to the numbers and always above the iOS keypad (a test checks it).

## Elevation & Depth
Cards lie on the ground with a faint shadow. Things that float have more: the tab bar (translucent, content scrolls under it), sheets and the Undo message in History.

## Shapes
Cards 14px, buttons and number boxes 10px, sheets 20px on the top corners. Rows share one card and are split by lines, never a card each.

## Components
- **Title bar:** stays at the top. The logo and the screen's name on the left (the app's name on Log), the account on the right. Deeper pages swap the logo and name for the way back. No other buttons go in it.
- **Lift card:** the exercise and its best, tappable to change it. Then weight and reps side by side, then the date and Save. Log and Edit share it.
- **Form row:** 44px, name on the left, input on the right. A tap anywhere on it starts typing. Used by workouts and sign-up.
- **Button:** looks 34px tall and as wide as its words, but takes taps over 44px. Sign-up's is the exception: it spans the fields above it.
- **Records list:** A to Z, one row per exercise, numbers right-aligned.
- **Plan:** the plans in a row at the top, the current one filled, then a plus and Edit plan. Under it, that plan's workouts: a card each, headed by its name and Edit. Rows open Log. Add workout follows the last card.
- **Best tag:** small and yellow, on the best lift in an exercise's list and on the message after a new best.
- **Sheet:** for choosing an exercise, and editing a lift, a workout or a plan. A workout's Save is in its header, clear of the keypad. Nearly full height, so the keypad never covers its fields. Drag the header, tap outside, tap Close or press Escape to dismiss.
- **Tab bar:** a translucent capsule floating above the home indicator, as wide as its three tabs. The current tab has a filled icon and a soft neutral highlight, which slides across on a change.
- **Notice:** what happened, then Undo. Leaves after 10 seconds.
- **Profile:** a page opened from the title bar, not a tab. The email and backup status, then Sync now and Export, then Log out. Without an account the same page is the sign-up form.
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
