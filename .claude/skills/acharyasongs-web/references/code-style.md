<!-- .claude/skills/acharyasongs-web/references/code-style.md
     Folder structure (mirrors the kit taxonomy), TypeScript conventions, component and hook
     patterns, import order, file headers and comment discipline. -->

# Code Style — Structure, TypeScript, Components

Read when: writing or editing any file under `apps/web/`, deciding where a file lives, reviewing component shape.

## Contents

- Folder structure and why it mirrors the kit
- TypeScript conventions
- Component patterns
- Hooks
- Import order
- File headers and comments

---

## Folder structure

**The kit's taxonomy is the folder taxonomy.** A primitive's section on `/ui-kit` decides its
directory — `Actions / Button` becomes `components/actions/Button.tsx`. This keeps the design system
and the code in the same shape, so a designer's word and a developer's path are the same word.

```
apps/web/src/
├── main.tsx                  # entry
├── App.tsx                   # router + the persistent player shell
├── styles/
│   ├── tokens.css            # primitive + semantic tokens — the only styling source of truth
│   └── global.css            # resets, font faces, base type
├── components/
│   ├── actions/              # Button, IconButton, Link
│   ├── selection/            # Chip, Toggle, SegmentedControl
│   ├── input/                # TextField, SearchField
│   ├── communication/        # Toast, Banner, Skeleton, Spinner
│   ├── containment/          # Card, Sheet, Dialog, Divider, FlatZone
│   └── navigation/           # AppBar, BottomNav, Tabs, Breadcrumb
├── features/                 # compound, domain-aware components
│   ├── verse/                # VerseList, VerseBlock, TranslationBlock
│   ├── player/               # PlayerProvider, PlayerBar, Transport, SingerPicker
│   ├── search/               # SearchBox, ResultList, ResultRow
│   └── song/                 # SongHeader, RecordingList, BookCrumb
├── routes/                   # one file per route, thin — compose features
├── data/                     # chunk loaders + cache (see architecture.md)
├── hooks/                    # thin React wrappers over packages/core
└── lib/                      # browser-only helpers (media, storage). NOT domain logic
```

### Hard rules

- **`components/` holds nothing domain-aware.** A `Button` knows nothing about songs. Anything that
  mentions a verse, a recording or a book belongs in `features/`.
- **`routes/` files stay thin** — read params, call a loader, compose features. No layout maths, no
  derivations, no fetch logic inline.
- **`lib/` is browser plumbing only.** If it would run in Node, it belongs in `packages/core`.
- **No `utils/`.** It becomes a junk drawer. Name the module for what it does.

### Naming

- Components and their files: `PascalCase.tsx`, one component per file, named the same as the file.
- Hooks: `useThing.ts`.
- Non-component modules: `camelCase.ts`.
- Directories: `lowercase`.

---

## TypeScript conventions

- **`interface` for object shapes** (props, records), **`type` for unions and aliases**.
- **Props interface named `Props`**, local to the file. Export it only when another module needs it.
- **NEVER `any`.** Use `unknown` and narrow. `any`, `as unknown as` and `@ts-ignore` each require a
  comment saying why, or they don't ship.
- **Discriminated unions over boolean flags.** `{ status: "loading" } | { status: "ready"; data: T }`,
  not `{ isLoading: boolean; data?: T }`. Impossible states should not typecheck.
- **No `enum`.** Use a const object plus a derived union:
  ```ts
  const SOURCES = ["idt", "r2", "user"] as const;
  type RecordingSource = (typeof SOURCES)[number];
  ```
  Core already declares these unions — import them rather than redeclaring.
- **`satisfies` for config objects** so you keep literal types while checking the shape.
- **Import types from core, never restructure them locally.** If a component needs a different shape,
  add a derivation to core that returns it.

```tsx
interface Props {
  song: Song;
  activeVerse?: number;
  onVerseSelect?: (n: number) => void;
}

function VerseList({ song, activeVerse, onVerseSelect }: Props) { /* ... */ }
```

---

## Component patterns

1. **Function declarations only.** `function VerseList() {}` — NEVER `const VerseList = () => {}`.
   Arrow functions are correct for callbacks and inline handlers; this rule is about components.
2. **Props destructured in the signature**, with defaults there. NEVER `props.song`.
3. **Early returns over nesting.** `if (!song) return null;` at the top.
4. **No nested ternaries in JSX.** Extract to a variable or a sub-component.
5. **Split at ~40 lines of JSX**, or when a block is reused, or when a multi-state block passes ~30 lines.
6. **No component over 200 lines.** Routes orchestrate; features render.
7. **One default export per component file**, at the bottom.
8. **Memoization is the compiler's job.** React 19's compiler handles it. Reach for `useMemo` /
   `React.memo` only when you have measured a problem — the one predictable exception is a derivation
   over the full song index, which is worth memoizing on sight.

---

## Hooks

- A custom hook is a **thin** wrapper over a pure core function (see `architecture.md`). If a hook
  contains domain logic, that logic is in the wrong package.
- Name the return value, don't return positional tuples beyond two items.
- Cleanup is not optional: every subscription, event listener and timer gets torn down.
- NEVER call a hook conditionally, and never inside a loop over verses.

---

## Import order

```ts
// 1. React
import { useState, use } from "react";

// 2. Third-party
import { useSearchParams } from "react-router";

// 3. Workspace packages
import { fold, type Song } from "@acharyasongs/core";

// 4. Local data / hooks / lib
import { loadSong } from "../data/songs";

// 5. Kit primitives
import Button from "../components/actions/Button";

// 6. Feature components
import VerseList from "../features/verse/VerseList";

// 7. Styles
import "./SongRoute.css";
```

---

## File headers and comments

Every file opens with a 2–5 line header. Line 1 is the relative path; the rest says what the file is
and its role. Update it only when the role changes.

```tsx
// apps/web/src/features/verse/VerseList.tsx
// Renders a song's verses beside their translations, handling the case where a verse has none.
```

**Comments explain WHY.** Identifiers already say what. A comment that restates the code gets deleted.

```ts
// Combining marks sit above the baseline, so IAST needs more leading than Latin at the same size.
```

**NEVER hard-wrap a sentence across lines.** One sentence, one line, however long. Break between
sentences only. This applies to comments, JSDoc and strings.

**Delete commented-out code.** Git is the archive.
