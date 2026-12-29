<!-- .claude/skills/acharyasongs-web/references/accessibility.md
     WCAG criteria by number, semantic HTML, keyboard and focus rules, and the specifics that
     matter for a long-text reader with an audio player. -->

# Accessibility

Read when: building any interactive component, adding a primitive to the kit, auditing a surface, reviewing UI.

## Contents

- The standard we hold to
- The four criteria that catch most of it
- Semantic HTML first
- Keyboard and focus
- Dialogs
- Long-text specifics
- Player specifics
- Per-primitive checklist
- Tools

---

## The standard we hold to

WCAG 2.2 Level AA. **A visual style that cannot be made accessible is not a viable design system — it
can be art, but not design.** If a chosen look cannot meet the criteria below, the look changes.

Bake accessibility into the **kit primitives**. If `Button`, `TextField` and `Dialog` are right, every
page composing them is right by default and pages rarely need their own ARIA.

---

## The four criteria that catch most of it

Cite these by number in review comments.

**1.4.3 Contrast (Minimum)** — body text ≥ 4.5:1, large text (18pt, or 14pt bold) ≥ 3:1. Verse text is
body text. Verify every semantic token pair when it is added, and record the ratio as a comment beside
the token.

**1.4.11 Non-text Contrast** — interactive components and meaningful graphics need ≥ 3:1 against
adjacent colours, **including between their own states**. A hover that only shifts a shadow, or a
disabled state that only drops opacity, fails this. Check default vs hover vs focus vs disabled as
pairs, not just each against the page.

**2.4.7 Focus Visible** — a real, unambiguous focus indicator. A subtle shadow or a 5% opacity change
is not one. Use a dedicated `--focus-ring` token with ≥ 3:1 contrast, and never `outline: none`
without a replacement. Use `:focus-visible` so mouse clicks do not paint rings.

**1.4.1 Use of Color** — colour alone never carries meaning. The currently-playing recording cannot be
indicated by a colour change alone; it needs an icon or text too. Disabled needs a non-colour signal.

---

## Semantic HTML first

The first rule of ARIA is not to use ARIA. Native elements bring focus, keyboard handling and
announcements for free.

| Instead of | Use |
|---|---|
| `<div onClick>` | `<button type="button">` |
| `<span onClick={navigate}>` | `<a href>` for navigation, `<button>` for actions |
| `<div>` styled as a heading | `<h1>`–`<h3>`, in order, no skipped levels |
| `<div role="list">` | `<ul>` / `<li>` |
| A custom seek control | `<input type="range">` |

Verses are a list of blocks — mark them up as one. A screen reader user navigating by list item gets
verse-by-verse movement for free.

Every page has one `<h1>` (the song or page title) and a `<main>` landmark. With a persistent player
bar, give it its own landmark (`<aside aria-label="Now playing">`) so it is reachable and skippable.

---

## Keyboard and focus

- Tab order follows visual order. No positive `tabindex`.
- Every mouse action has a keyboard path.
- `Esc` closes dialogs and dismissible overlays.
- **Skip link** first in the DOM — with a persistent app bar and player, "Skip to lyrics" is the one
  that matters, not "skip to content".
- Focus must not be obscured by the sticky app bar or the player bar (WCAG 2.4.11). Add
  `scroll-margin-block` on focusable content so scrolling into view clears both.
- **Do not bind bare Space globally.** On a page of lyrics it is page-down. See `player.md`.

---

## Dialogs

Implement once in `components/containment/Dialog.tsx`; pages never re-implement it.

1. Focus moves into the dialog on open, to a sensible target.
2. Focus is trapped while open, cycling at both ends.
3. Focus returns to the trigger on close.
4. `Esc` closes.
5. Background is hidden from screen readers.
6. `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing at the heading.

Prefer the native `<dialog>` element with `showModal()` — it gives 1, 4, 5 and the top layer for free.
For full focus-trap edge cases, use a maintained library rather than hand-rolling.

---

## Long-text specifics

- **Text must survive 200% zoom** without loss of content or function (1.4.4). Test the song page at
  200%; a fixed-height player bar plus a fixed app bar is where this usually breaks.
- **Respect the user's font size.** Type in `rem`, never `px`, for text.
- The text-size control is an accessibility feature, not a preference toy. Persist it.
- Reflow at 320px width without horizontal scrolling (1.4.10). Long transliterated words are the risk —
  check a verse with the longest compound you can find.
- `lang` attribute on the text container, per script, so screen readers pick the right voice. A
  Bengali verse announced with an English voice is unusable.

---

## Player specifics

- Transport buttons are real buttons with labels naming action **and** target.
- The play/pause label changes with state; never "Play/Pause".
- Track changes announce once in an `aria-live="polite"` region. Never `assertive`.
- Seek bar exposes `aria-valuetext` as minutes and seconds.
- Playing state needs a non-colour indicator (1.4.1).
- Never autoplay.

---

## Per-primitive checklist

Before a primitive lands on `/ui-kit`:

- [ ] Native element used where one exists
- [ ] Icon-only control has `aria-label`; decorative icon has `aria-hidden="true"`
- [ ] Icon-only control has a visible label unless the glyph is globally unambiguous
- [ ] Focus ring visible, ≥ 3:1, via `:focus-visible`
- [ ] All four states pass 1.4.11 against each other
- [ ] Text pairs pass 1.4.3; ratio recorded beside the token
- [ ] Meaning never carried by colour alone
- [ ] Touch target ≥ 44×44 CSS px, ≥ 8px apart
- [ ] Keyboard-only pass: every action reachable
- [ ] `prefers-reduced-motion` respected
- [ ] Renders correctly at 200% zoom and 320px width

---

## Tools

- **axe DevTools** on every new surface — catches roughly half of WCAG issues mechanically.
- **Lighthouse** accessibility audit in Chrome DevTools.
- **Keyboard only.** Put the mouse down for five minutes per new page. It finds what tooling cannot.
- **A screen reader once per surface** — VoiceOver on macOS. One pass through the song page with audio
  playing will surface more than any checklist.
