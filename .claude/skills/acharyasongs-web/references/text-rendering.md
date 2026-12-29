<!-- .claude/skills/acharyasongs-web/references/text-rendering.md
     Typography for IAST and Indic scripts, the verse/translation layout and mismatch policy,
     and the reader controls that matter. -->

# Text Rendering — IAST, Verses, Translations

Read when: rendering lyrics or translations, changing fonts or type scale, building reader controls, highlighting search matches.

## Contents

- Why this file exists
- IAST typography rules
- Indic scripts
- The verse/translation mismatch policy
- Layout: verses beside translations
- Verse numbering
- Reader controls
- Highlighting without breaking diacritics
- Anti-patterns

---

## Why this file exists

The text is the product. Everything else is chrome around it. A reader will forgive a plain layout and
will not forgive lyrics that are hard to read.

---

## IAST typography rules

The lyrics are romanized with combining diacritics — `ṛ ṣ ṭ ḍ ṇ ṁ ḥ ā ī ū ñ ś`. Marks sit above and
below the baseline, so Latin defaults are wrong.

| Rule | Why |
|---|---|
| **Line height ≥ 1.7** for verse text | Combining marks collide with the line above at 1.4–1.5 |
| **No `text-transform: uppercase`** | Uppercasing mangles or drops diacritics depending on the font |
| **No `letter-spacing`** on verse text | Tracking separates a base letter from its mark visually |
| **No hyphenation, no `text-align: justify`** | Both break lines inside transliterated words that must stay whole |
| **Preserve the source's line breaks** | A verse's line structure is metrical, not cosmetic. Never reflow a line that the source broke |
| **Measure 45–70 characters** | Longer and the eye loses the line on return |
| **Font size ≥ 18px on mobile** for verses | Diacritics become mud below that |

Verify a font change against a verse with heavy diacritics — a mid-word fallback to a different face
is immediately visible. See `ui-kit.md` §Fonts for the stack.

---

## Indic scripts

Bengali, Devanagari and Odia all appear in the corpus. Each needs its own fallback face (see
`ui-kit.md`) and each needs **more** line height than Latin — ascenders and descenders in these
scripts are taller. Set line height per script via a class on the text container, keyed off the song's
`language` field, rather than one global value that compromises everything.

Never assume a language. `Song.language` is inferred at extract time and may be wrong; render
gracefully if it is missing.

---

## The verse/translation mismatch policy

This is prime directive 8, and the numbers are real: 218 of 1,392 songs have no translation at all, 68 have verse and translation counts that disagree, and some translations carry no numbering.

**The policy (implemented in `pairSong`, `packages/core/src/pairing.ts` — see `docs/overview.md` OPEN #1):**

| Case | Render |
|---|---|
| Counts match, both numbered | Pair by number |
| Verse *n* exists, translation *n* does not | Render the verse. Leave the translation slot visibly empty with a quiet "Translation not available" — do not collapse the slot, do not hide the verse |
| Translation exists but is unnumbered | Render it as a single block for the whole song, clearly marked as covering all verses. Do NOT split it across verses by guessing |
| No translation at all | Render lyrics alone. The song is not broken and must not look it |

**NEVER pair positionally when the counts disagree.** Attaching the wrong English meaning to a verse
of scripture is a worse failure than showing nothing, and the reader has no way to detect it. If you
find code doing this, treat it as a correctness bug, not a nit.

---

## Layout: verses beside translations

**Mobile first, stacked.** Verse block, then its translation, then the next verse. Side-by-side
columns at a phone width force a measure too narrow for either.

At wide viewports, two columns are allowed — verse left, translation right, aligned per verse so the
pairing is visible. Use a container query on the text column, not a viewport media query: the layout
depends on how wide the reading column is, not how wide the window is.

The translation is visually subordinate — same size or one step down, `--text-translation`, never
italic for long runs (italic IAST is hard to read). Keep it clearly distinct from the verse so nobody
mistakes a translation for lyrics.

---

## Verse numbering

The source numbers verses `(1)` and translations `1)`. Render the number as a distinct, quiet element
— `--text-muted`, an existing type step, never a new one. It is a locator, not a heading.

Where a verse has no number in the source, do not invent a visible one. Use a synthetic index
internally for keys and anchors, and render no number.

Each verse gets a stable anchor id so a reader can link to a verse.

---

## Reader controls

The few that earn their place in a reading app:

- **Text size** — three or four steps, persisted. The single most requested control in any text app.
- **Show/hide translation** — some readers want lyrics only, and it halves the scroll.
- **Night mode** — reading happens early and late. One class that redefines primitives (`ui-kit.md`).

Everything else is a knob nobody asked for. Do not ship a font picker, a line-height slider or a
justification toggle.

---

## Highlighting without breaking diacritics

A real trap. Search matches are found against the **folded** string, but highlighting must be applied
to the **original**. Folding with NFD normalization changes string length — `ṛ` becomes two code
units — so an offset from the folded text does not point at the same place in the original.

**Never slice the original string using offsets computed on the folded one.** Either have core return
offsets mapped back to the original, or highlight whole tokens rather than character ranges. Slicing
across a base character and its combining mark renders a visibly broken glyph.

Token-level highlighting is the safe default. Get it from core; do not compute it in a component.

---

## Anti-patterns

- Line height below 1.7 on verse text.
- `text-transform`, `letter-spacing` or `justify` on transliterated text.
- Reflowing or joining the source's verse lines.
- Pairing verse *n* with translation *n* when the counts differ.
- Hiding a verse because it has no translation, or collapsing the empty slot silently.
- Splitting an unnumbered translation across verses by guessing.
- A font stack in JSX, or a font change shipped without checking a heavy-diacritic verse.
- Highlighting by slicing the original string with folded offsets.
- Italic for a full translation block.
