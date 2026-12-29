<!-- .claude/skills/acharyasongs-web/references/ui-kit.md
     The two-layer token system, the kit taxonomy that also names the component folders,
     layout gotchas worth building in from day one, and the /ui-kit contract. -->

# UI Kit — Tokens, Taxonomy, Primitives

Read when: writing or editing any styled JSX, adding a colour/size/spacing value, adding a primitive, working on `/ui-kit`.

## Contents

- Build order: the kit comes first
- The two-layer token system
- Colour: name by role
- Typography
- Spacing and radii
- The kit taxonomy (and the folder mapping)
- Layout gotchas to build in from day one
- Flat zones
- Icons
- The `/ui-kit` contract
- Anti-patterns

---

## Build order: the kit comes first

**Build the kit before the feature components.** Greenfield, that means `/ui-kit` and
`styles/tokens.css` are the first things in `apps/web` after the router.

Why this isn't busywork: the kit's section names become the codebase's folder names
(`Actions / Button` → `components/actions/Button.tsx`), so the taxonomy you choose once decides
structure, naming and conversation for the whole project. Deciding it while also building a feature
means deciding it badly.

**The kit is canon. Code bends to the kit, never the reverse.**

---

## The two-layer token system

Two layers, always. **Primitives** say what a value *is*. **Semantics** say what it *means*.
Components reference the semantic layer and NEVER the primitive layer.

```css
/* styles/tokens.css */
:root {
  /* Layer 1 — primitives. Raw values. Components never touch these. */
  --saffron-500: #d97706;
  --stone-700:   #44403c;
  --stone-100:   #f5f5f4;
  --red-600:     #dc2626;

  /* Layer 2 — semantics. Roles. The only layer components may use. */
  --text-verse:      var(--stone-700);
  --text-translation: var(--stone-700);
  --surface-page:    var(--stone-100);
  --accent:          var(--saffron-500);
  --danger:          var(--red-600);
}
```

**Why CSS custom properties rather than a JS theme object:** nested `var()` resolves in the
*consumer's* scope, not at `:root`. Redefine a primitive on a subtree and every descendant picks up
the local value with zero JS and no class-toggling in components.

```css
.night { --stone-700: #e7e5e4; --stone-100: #1c1917; }
```

Every `var(--text-verse)` inside `.night` now resolves to the light value. That is the whole dark
mode, and a reading app will want one. Keep the token *mechanism* CSS-native even if components are
styled with Tailwind on top — Tailwind v4's `@theme` block is a fine place to expose them as
utilities, but the resolution stays in CSS.

---

## The palette, and why it is not saffron

Written in OKLCH, not hex, so the logic is legible in the source: every neutral shares one hue
and a near-constant chroma, and only lightness moves. OKLCH is perceptually uniform, so equal
chroma reads as equal colourfulness across hues — a promise hex cannot make.

**The accent is a low-chroma periwinkle.** Saffron is the colour a Gaudiya Vaishnava app is
*expected* to be, and reaching for it is theming rather than designing: it states the subject
instead of serving it, and it is the most statistically obvious answer to the brief, which is
precisely how an interface ends up looking generated. Periwinkle carries no such signalling,
reads as contemplative and nocturnal rather than ceremonial, and sits opposite the warm end of
the generated cover art so the accent never disappears into the artwork beside it.

Three rules from dark-UI practice, applied here:

| Rule | Here |
|---|---|
| Desaturate accents 20–30% for dark; a saturated hue vibrates against a dark surface | Chroma held at 0.125 |
| Never pure black or pure white — both extremes fatigue the eye over a long read | Canvas L 0.15, ink L 0.965 |
| A dark interface gives every colour more weight, so use **one or two** accents | Exactly one |

Cover-art hues are chosen to sit clear of the accent's hue. Art within about 35 degrees of it
would swallow the accent wherever the two appear together — which is exactly where the playing
state is shown.

---

## Icons

Drawn in `components/icons/`, on one 24-unit grid, at one stroke weight, in `currentColor`.

**Why not a library.** Every generated app reaches for the same one, which is its own tell, and
a library's metrics are tuned for a different product. A dozen purpose-drawn glyphs cost nothing
and can be built around this app's actual verbs — switch a voice, resize scripture, stop at the
end of this song.

- Round caps and joins, because the radii are rounded. Icon family is a **curve-harmony**
  decision: rounded glyphs belong with soft shapes, sharp ones with geometric. Mixing families
  reads as dissonance even to someone who cannot name why.
- Solid for transport, outlined for everything else — an outlined play button reads as weaker
  than the primary action it is.
- `Icon.tsx` owns size, stroke and colour so a row of glyphs has consistent optical weight.
- Icon-only is safe only for a genuinely universal set (home, search, save). "Singers" and
  "Books" always carry their label.

---

## Colour: name by role

**NEVER name a colour by appearance.** `--danger`, not `--red`. A visual name breaks the moment the
hue changes, and it invites reusing "red" for something that isn't dangerous.

**The decision test:** if someone saw this colour in isolation, would they know what it means? If it
could plausibly mean two different things, split it into two semantic tokens even when the hex values
are identical today.

Roles this app actually needs: `--text-verse`, `--text-translation`, `--text-muted`,
`--surface-page`, `--surface-card`, `--accent` (the playing state), `--danger`, `--focus-ring`,
`--border-subtle`.

`--text-verse` and `--text-translation` may start identical. Keep them separate — the moment a reader
wants the translation dimmed, it is one token change instead of a hunt.

---

## Typography

A fixed role scale. Never invent a step.

| Role | Use |
|---|---|
| Display | The song title on a song page |
| H1 / H2 / H3 | Page and section headings |
| Verse | The IAST lyric text — this app's most important role |
| Translation | The English rendering |
| Body LG / Body | Prose, notes, the translations note |
| Caption | Singer names, durations, book positions |
| Overline | Section labels |
| Mono | Never needed here; keep it out unless something demands it |

**A distinguished value is never a new scale entry.** A bigger, heavier verse number is an existing
step plus a visual treatment, not a tenth size.

### Fonts

Coverage matters more than taste here — the text is full of combining diacritics and three Indic
scripts appear in the corpus.

- **UI:** Inter. The correct default; stop looking.
- **Verse (IAST):** a serif with complete diacritic coverage — Charis SIL, Gentium Plus or Noto
  Serif. SIL's faces were designed for exactly this and their `ṛ ṣ ṭ ṁ ā ī ū ñ ś` render without
  falling back mid-word.
- **Indic fallback chain:** Noto Sans Bengali, Noto Sans Devanagari, Noto Sans Oriya. Odia matters —
  Salabega's bhajans are in the corpus.

Declare the fallback chain once in `global.css`. **NEVER put a font stack in JSX.** A mid-word
fallback is visible and ugly; verify a verse with heavy diacritics renders in one face before
shipping a font change. See `text-rendering.md`.

---

## Spacing and radii

**4px base grid.** Every spacing token is a multiple. `--space-1: 4px` through `--space-16: 64px`.

A value that matches no token gets **rounded to the nearest token**. NEVER an inline value, NEVER a
near-duplicate token. When documenting spacing on `/ui-kit`, show it as the *gap between two blocks* —
a bar whose width equals the value teaches nothing.

Radii: three steps and a pill. More than that and nothing looks deliberate.

---

## The kit taxonomy

Organised after material.io, because it is a taxonomy people already share. **These section names are
the folder names** under `apps/web/src/components/`.

| Section | Folder | Primitives |
|---|---|---|
| Foundations | `styles/` | Colour, type, spacing, elevation, motion — documented, not components |
| Actions | `components/actions/` | Button, IconButton, Link |
| Selection | `components/selection/` | Chip, Toggle, SegmentedControl |
| Input | `components/input/` | TextField, SearchField |
| Communication | `components/communication/` | Toast, Banner, Skeleton, Spinner |
| Containment | `components/containment/` | Card, Sheet, Dialog, Divider, FlatZone |
| Navigation | `components/navigation/` | AppBar, BottomNav, Tabs, Breadcrumb |
| Compound patterns | `features/*` | Domain-aware: VerseBlock, PlayerBar, ResultRow |
| In-context mockups | `/ui-kit` | Whole surfaces assembled from the above |

**One primitive per role, shaped by optional props.** A different look is a `variant` prop on the
existing primitive, never a second component and never a fork in a page file.

---

## Layout gotchas to build in from day one

Each of these is cheap in the primitive and expensive to retrofit across call sites.

**Hugging content inside a flex column.** An element that should size to its content needs
`align-self: flex-start; width: fit-content`. Put it **on the component**, not the parent, so the fix
travels wherever the component is reused.

**Dialogs need all three, plus a cap.** `width: fit-content`, `height: fit-content`,
`align-self: flex-start`, and a `max-width` around 300–360px. Any one missing and the dialog silently
stretches.

**No tooltip arrows.** Plain pills. Arrow positioning at viewport edges is not worth the complexity.

**One hero per view.** Only one element gets the loud treatment; everything else stays quiet. Two
competing focal points read as a mistake.

---

## Flat zones

**Whenever a component's background differs from its parent's background, that component goes flat —
no elevation shadow.** A shadow only reads as elevation against the surface it was designed for.

Implement it once as context so descendants know without every author checking:

```tsx
// components/containment/FlatZone.tsx
const FlatContext = createContext(false);
export const useIsFlat = () => useContext(FlatContext);

function FlatZone({ children }: { children: ReactNode }) {
  return <FlatContext.Provider value={true}>{children}</FlatContext.Provider>;
}
```

`Card` reads `useIsFlat()` and drops its shadow. A card inside a tinted panel is then correct by
default rather than by vigilance.

---

## Icons

**Commit to one family and never mix.** Match it to the UI's curve language — rounded icons with soft
surfaces, sharp with geometric. Mixing families for variety always looks like an accident.

**An icon-only control needs a visible label** unless the glyph is globally unambiguous — home,
search, heart, user. Play and pause qualify. A "switch singer" glyph does not. See
`accessibility.md`.

---

## The `/ui-kit` contract

`routes/UiKitRoute.tsx` is the showcase and the source of truth. It documents every semantic token
with its value, the full type scale, spacing as gaps, and every primitive **in every state** —
default, hover, focus, active, disabled, loading, error.

**A new primitive or token appears on `/ui-kit` before anything consumes it.** That is the single
contract keeping the kit honest: if it exists in code, it is visible here.

If this skill and `/ui-kit` disagree, **`/ui-kit` wins** — then update this file.

---

## Anti-patterns

- A hex, `rgb()` or named colour anywhere in `apps/web/src` outside `styles/tokens.css`.
- A component referencing a primitive token — `var(--stone-700)` instead of `var(--text-verse)`.
- A magic px value that matches no token, including one copied off a design.
- A new token invented to hit an odd value from a mockup.
- A hand-rolled `<button className="...">`, or a `<div>` with card styling instead of `Card`.
- A dialog built from a bare fixed overlay instead of `Dialog`.
- A "looks similar but slightly different" copy of a primitive in a page file. That is a variant
  request — extend the primitive.
- A font stack, font size or font weight written in JSX.
- Two icon families in one build.
- Pasting a raw value "for now". Temporary always becomes permanent — stop and ask instead.
