---
name: acharyasongs-web
description: Conventions for all React web work in the AcharyaSongs monorepo (apps/web) — components, pages, routing, the persistent audio player, IAST and Bengali text rendering, search wiring, design tokens, accessibility, and code review. Enforces the monorepo boundary (all logic lives in packages/core; apps/web is presentation only), kit-first composition with a two-layer token system, React 19 + Vite + TypeScript patterns, and a player that keeps playing across navigation. Use when writing, editing, reviewing or refactoring anything under apps/web/, when scaffolding the web app, when adding a component, page, route, hook, type or token, and when the user mentions the reader UI, lyrics or verse layout, translations, the recordings player, song search, the songbooks, or the UI kit. Loads topical references from references/ on demand.
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

<!-- .claude/skills/acharyasongs-web/SKILL.md
     Entry point for the AcharyaSongs web skill. Vocabulary, prime directives, and routing to
     references/ per task type. Topical detail lives in references/, loaded on demand. -->

# AcharyaSongs Web

`apps/web` is the reader for AcharyaSongs, a lyrics-first app for the songs of the Gaudiya Vaishnava
acaryas. **React 19 + Vite + TypeScript.** Client-rendered SPA. No SSR, no backend, no API — the
corpus is prebuilt static JSON.

Read `docs/overview.md` before any task. It holds the corpus facts, the data model, the licensing
position, and the open questions — several of which block implementation.

**Current state:** Built. `apps/web` is a working app — browse, search, read, play, follow, shuffle — with the kit at `/ui-kit`, primitives under `src/components/`, features under `src/features/` and one route per page under `src/routes/`. `packages/core` holds every piece of logic, tested. `packages/client` holds the React state shared with the mobile app: corpus loading, listener, reading preferences and the player. `packages/corpus/src/extract.ts` builds the corpus JSON without `eval`. Paths below describe the layout as it exists; extend it, don't reshape it.

**Scale that shapes every decision:** 1,392 songs in 19 books, 458 of them with audio, 1,362 hotlinked recordings, up to fifteen recordings per song. NEVER load the whole corpus into one bundle or hold it all in memory.

---

## Vocabulary

Get these straight before reading anything else — the domain overloads ordinary words.

| Term | Means |
|---|---|
| **Record** | One raw entry in the source bundle, from one of three regions with different shapes (standalone songs, songbooks, Prabhupada recordings). 1,392 of them. |
| **Song** | A composition — a bhajan from one of the 19 songbooks, a standalone song, or a Prabhupada recording. The `Song` type in `packages/core`; `Song.origin` says which. |
| **Sloka** | A Srimad Bhagavatam verse, addressed by canto and chapter. A *different content kind* from a song, with different translation provenance. Currently unmodelled. |
| **Verse** | One numbered stanza of romanized IAST lyric text. `Verse { n, text }`. |
| **Translation line** | The English rendering of the verse with the same number. `TranslationLine { n, text }`. Counts do not always match the verses. |
| **Recording** | One sung rendition of a Song by a named singer, as a hotlinked MP3 URL. Hangs off the Song. |
| **Book / Chapter** | A songbook (Gitavali, Saranagati…) and its subdivision. A song's position is a `BookRef { book, chapter, index }`. |
| **Standalone song** | A song belonging to no book — `book: null`. |
| **Chunk** | One lazily-fetched slice of corpus JSON. The unit of data loading. |
| **Index** | The small prebuilt search/browse manifest loaded eagerly. Never the full corpus. |
| **fold()** | Diacritic folding in `packages/core/src/diacritics.ts`. "kṛṣṇa" → "krsna". |
| **IAST** | The romanization the lyrics use, full of combining diacritics. |
| **The kit** | The design system at `/ui-kit` and its primitives under `apps/web/src/components/`. |
| **Primitive token** | A raw value — `--color-saffron-500`, `--space-4`. Components NEVER reference these. |
| **Semantic token** | A role — `--color-danger`, `--text-verse`. The only layer components may use. |
| **Flat zone** | A subtree whose background differs from its parent's, so its descendants drop elevation shadows. |
| **Transport** | The player's controls: play/pause, seek, singer switch. |

---

## Prime Directives

Ten rules. `ALWAYS` and `NEVER` mean exactly that. If a task requires breaking one, **stop and ask** —
never work around it silently.

1. **Logic belongs in `packages/core`. `apps/web` is presentation only.** NEVER parse, fold, sort,
   search, slug-build or pair verses inside a component. If core lacks it, add it there with a type
   and a test, then import. A React Native app must reuse every line unchanged.
   → `references/architecture.md`
2. **NEVER re-implement `fold()`.** Both the search index and the query go through the one in
   `packages/core`. A second implementation anywhere is a bug. → `references/search.md`
3. **The player outlives navigation.** ONE `<audio>` element, created once in `src/platform/webAudio.ts`,
   NEVER inside a component. If a route remounts it, playback stops and the feature is broken.
   → `references/player.md`
4. **The kit is canon; code bends to it.** Every styled element composes from a kit primitive. A value
   that matches no token gets rounded to the nearest token — NEVER an inline value, NEVER a call-site
   override. Missing primitive or token → **stop and ask**, then build it and its `/ui-kit` entry
   before the page that needs it. → `references/ui-kit.md`
5. **Components consume semantic tokens only.** `var(--text-verse)`, never `var(--color-stone-700)`
   and never a hex. Colors are named by role, never by appearance. → `references/ui-kit.md`
6. **Typed, no `any`.** Props are explicit interfaces. Async and partial data are discriminated
   unions, not a boolean plus optionals. `any`, `as unknown as` and `@ts-ignore` need a comment
   justifying them or they don't ship. → `references/code-style.md`
7. **Function declarations for components.** `function SongPage() {}`, NEVER
   `const SongPage = () => {}`. Props destructured in the signature. → `references/code-style.md`
8. **A missing translation renders honestly.** NEVER pair verse *n* with translation *n* positionally
   when the counts disagree, and never hide a verse that has no translation. 218 of 1,392 songs
   have no translation at all (186 of them are the Prabhupada recordings). → `references/text-rendering.md`
9. **Four states, always.** Every surface that loads a chunk handles loading (a skeleton matching the
   final layout), empty, error, and success. A blank screen in any state is a bug.
   → `references/architecture.md`
10. **The text is the product.** Reading comfort — line height that clears combining diacritics,
    measure, contrast, Indic font fallback — outranks visual flourish every time.
    → `references/text-rendering.md`

---

## Reference index — read on demand

Read only what the task needs. Do NOT preload everything.

| Task | Read |
|---|---|
| Scaffolding `apps/web` | `architecture.md` + `code-style.md` + `ui-kit.md` |
| New page or route | `architecture.md` + `code-style.md` + `ui-kit.md` |
| New component | `code-style.md` + `ui-kit.md` + `accessibility.md` |
| Anything touching audio | `player.md` + `accessibility.md` |
| Lyrics, verses, translations, fonts | `text-rendering.md` + `ui-kit.md` |
| Search, filtering, browse | `search.md` + `architecture.md` |
| Tokens, styling, restyling | `ui-kit.md` + `quality.md` |
| Data loading, chunking, caching | `architecture.md` |
| Reviewing code | `quality.md` + the topical reference for the area |
| Refactoring | `quality.md` + `architecture.md` |
| A11y audit | `accessibility.md` + `quality.md` |

| Reference | Covers |
|---|---|
| `references/architecture.md` | Monorepo boundary, corpus loading and chunking, routing, URL-as-state, four-state contract |
| `references/code-style.md` | Folder structure (mirrors the kit taxonomy), TypeScript conventions, component and hook patterns, imports, file headers |
| `references/ui-kit.md` | Two-layer tokens, the kit taxonomy, primitive inventory, layout gotchas, `/ui-kit` contract |
| `references/player.md` | Persistent audio architecture, hotlink failure handling, transport a11y, queue semantics |
| `references/text-rendering.md` | IAST and Indic typography, verse/translation layout, the mismatch policy, reader controls |
| `references/search.md` | MiniSearch index build, the `fold()` contract, ranking, query UX |
| `references/accessibility.md` | WCAG criteria by number, keyboard, focus, contrast, player and long-text specifics |
| `references/quality.md` | Anti-patterns, review checklist, and how to run `scripts/audit.sh` |

---

## Utility script — run it, don't hand-grep

**Before declaring any frontend task complete, and as step one of any review:**

```bash
bash .claude/skills/acharyasongs-web/scripts/audit.sh
```

It scans `apps/web/src` for the mechanically detectable violations of the directives above —
hardcoded colors, primitive tokens used directly, hand-rolled primitives, logic that belongs in core,
`any`, stray `<audio>` elements, arrow components, debug logs — and exits non-zero with `file:line`
for each. Fix, re-run, repeat until clean. → `references/quality.md`

---

## How to work

**Writing or editing code**

1. Read `docs/overview.md`, then the references listed for the task type.
2. Read the existing files fully; grep every consumer before changing anything shared.
3. Ask whether the logic belongs in `packages/core` instead. Usually it does.
4. Compose from kit primitives. Missing one → ask, then build it and its `/ui-kit` entry first.
5. Run `scripts/audit.sh`. Fix what it reports.
6. Say what you changed, and state plainly what you deliberately left alone.

**Reviewing code**

1. Run `scripts/audit.sh` first — it clears the mechanical findings cheaply.
2. Read every changed file in full.
3. Read `references/quality.md` plus the topical reference for the area.
4. Report findings most-severe first, each with `file:line` and a concrete fix.

**Building a new surface**

1. Confirm it against `docs/overview.md` — especially whether it depends on an unresolved open question.
2. List the primitives it needs. Build the missing ones on `/ui-kit` first.
3. Write the page from primitives and semantic tokens only.
4. Verify at mobile width first — this is a reading app and most reading happens on a phone.
   Screenshots go to `playwright-screenshots/`.

**One active surface at a time.** If both `/ui-kit` and a feature page represent the same UI, pick one
as the live surface for the session and treat the other as frozen reference. Porting between them is a
deliberate session, not a continuous obligation.

---

## Open decisions — ask, don't assume

Guessing wrong on these is expensive.

| Open | Why it matters | Current lean |
|---|---|---|
| Corpus committed or fetched | Changes how `apps/web` imports data | Unresolved pending licensing (`docs/overview.md` §4); `data/` stays gitignored and the repo stays private |
| Audio hosting | 569 MP3s point at someone else's R2 buckets | Unresolved (`docs/overview.md` OPEN #5) |

When one of these blocks you, name it, say what you'd pick and why, then wait.

Already decided — build on these, don't reopen them without asking:

| Decided | What was chosen |
|---|---|
| Verse/translation mismatch policy | Keep the verse, leave the translation empty, never pair positionally — `pairSong` in `packages/core/src/pairing.ts` |
| Styling implementation | Tailwind v4 via `@tailwindcss/vite`, with CSS custom properties in `styles/tokens.css` as the token layer |
| Client state | React Context: `PlayerProvider` and `ListenerProvider`, listener state persisted to `localStorage`. No Zustand, no Redux |

---

## Stop conditions

Ask before proceeding when:

- A prime directive would have to be broken.
- Any row in the open-decisions table blocks the work.
- A token or primitive the kit lacks is needed. NEVER paste a matching raw value "for now" —
  temporary always becomes permanent.
- Adding a dependency. Name it, say what it costs in bundle size, wait.
- Deleting a file, folder or significant block — even as part of a move just requested.
- Two valid approaches exist and `docs/overview.md` does not decide. List both, recommend one, wait.
- A change would alter what a reader sees of the scripture itself — verse order, numbering,
  transliteration, or which translation is shown. NEVER a silent judgment call.

---

## Decision table

The quick reference for when you are already at a decision point.

| Situation | Do this |
|---|---|
| Need a value the token system lacks | Stop and ask. Then add a semantic token, show it on `/ui-kit`, then use it |
| Value is close to an existing token | Round to the token. Never add a near-duplicate |
| Logic needed in a component | Move it to `packages/core`, import the result |
| Same logic appears in two places | Extract to core now. DRY beats YAGNI in this repo |
| Component's background differs from its parent's | Mark the subtree a flat zone; drop the shadow |
| A styled element looks like an existing primitive "but slightly different" | Extend the primitive with a prop. Never fork it |
| Data might be absent | Discriminated union + all four states. Never `data?.x || ""` as the whole story |
| Verse count ≠ translation count | Render verses; leave translations empty where absent. Never pair positionally |
| Adding an icon | Use the one committed icon family. Never mix families |
| Icon-only control | Give it a visible label unless the icon is globally unambiguous (home, search, heart, user) |
| Two elements both want to be the visual focal point | One hero per view. Quiet everything else |
| Text needs a bigger size for emphasis | Use an existing scale step plus a visual treatment. Never add a scale entry |
| Unsure whether a rule exists | Grep the references, then ask. Never invent a convention and proceed |
