<!-- .claude/skills/acharyasongs-web/references/architecture.md
     The monorepo boundary, how corpus data is loaded and chunked, routing, URL-as-state,
     and the four-state contract. -->

# Architecture — Boundary, Data Loading, Routing, States

Read when: scaffolding, adding a route or page, loading corpus data, deciding where code lives, refactoring.

## Contents

- The boundary: what belongs in `packages/core` vs `apps/web`
- Corpus on disk: index plus chunks
- Loading a chunk (React 19 gotcha)
- Routing and URL compatibility
- URL as state
- The four-state contract
- Bundle discipline

---

## The boundary: `packages/core` vs `apps/web`

The single most important rule in this repo. A React Native app has to reuse core unchanged, so
anything that is not JSX or browser API belongs in core.

| Belongs in `packages/core` | Belongs in `apps/web` |
|---|---|
| Types (`Song`, `Verse`, `Recording`, `BookRef`) | Components, pages, routes |
| `fold()` and every string normalization | `<audio>` wiring, DOM refs, media events |
| Search index build and query | Input handling, debouncing UI, focus |
| Pairing verses with translation lines | Rendering the paired result |
| Slug building and parsing | `useSearchParams`, navigation |
| Sorting, filtering, grouping songs by book or author | Which sort the user picked |
| Any pure derivation from corpus data | Layout, tokens, animation |

**The test:** could this function run in Node with no DOM? Then it goes in core.

**In between sits `packages/client`:** React state both apps need, such as corpus loading, `useAsync`, the listener
store, reading preferences and the player. It may use React but no browser or phone API. Anything that differs per
platform comes in through an adapter (`KeyValueStore`, `AudioEngine`, `NowPlayingControls`), and the web's are in
`apps/web/src/platform/`. `audit.sh` checks this.

### Pure function plus thin hook

When app code needs core logic bound to React state, write two layers. NEVER put the logic in the hook.

```ts
// packages/core/src/songs.ts — pure, no React, trivially testable
export function groupByBook(songs: Song[]): BookGroup[] { /* ... */ }
```

```ts
// apps/web/src/hooks/useBookGroups.ts — thin, React-bound, delegates
import { groupByBook } from "@acharyasongs/core";

export function useBookGroups(songs: Song[]) {
  return useMemo(() => groupByBook(songs), [songs]);
}
```

Components stay presentational — they take the derived result as a prop wherever the parent already
has the data.

---

## Corpus on disk: index plus chunks

`packages/corpus` writes to `data/`. The web app consumes that output; it never reads the source bundle.

```
packages/corpus/data/
├── index.json             # eager  — 374 kB raw / 67 kB gz — every song's summary row
├── books.json             # eager  —  48 kB raw / 15 kB gz — 19 books, 181 chapters
├── performers.json        # eager  —   6 kB raw /  1 kB gz — 73 performers
├── composers.json         # eager  —   3 kB raw /  0 kB gz — 54 composers
├── search.json            # on first search — 364 kB raw / 87 kB gz — metadata index
├── search-fulltext.json   # lazy   — 2.7 MB raw / 720 kB gz — "search inside lyrics"
└── songs/<slug>.json      # lazy   — 1,392 files, ~5.6 kB each — one song's full text
```

Measured, not estimated. Eager total is about 83 kB gzipped; a song opens for roughly 2 kB.

**Why the index is split from the search index.** `search.json` stores only each song's slug —
everything a result row renders already lives in `index.json`, and storing it twice doubled the
payload for nothing. `searchSongSummaries()` joins the two in memory.

**`search.json` loads on the reader's first search**, not at startup. Browsing never needs it,
so a session that only reads a song never pays its 87 kB.

**Chunk size rule:** if a fetch is bigger than ~50 KB or is needed by fewer than half of sessions, it
is lazy. Everything else can be eager.

---

## Loading a chunk

Cache the promise **outside** render. This is the React 19 trap: a promise created during render is a
new promise every render, so the Suspense fallback never clears.

```ts
// packages/client/src/data/corpus.ts (simplified)
const cache = new Map<string, Promise<Song>>();

export function loadSong(slug: string): Promise<Song> {
  let p = cache.get(slug);
  if (!p) {
    p = fetch(`/data/songs/${slug}.json`).then((r) => {
      if (!r.ok) throw new Error(`Song ${slug} not found`);
      return r.json() as Promise<Song>;
    });
    cache.set(slug, p);
  }
  return p;
}
```

Then `const song = use(loadSong(slug))` inside a Suspense boundary, or a small `useAsync` hook that
returns the discriminated union below. Either is fine; be consistent within the app.

**On failure, drop the rejected promise from the cache** so a retry can actually retry. A cached
rejection makes the error permanent for the session.

---

## Routing and URL compatibility

Clean, readable URLs. The source app's scheme was
`/home/songs/<name>_<book>_<chapter>_<index>` — do not reproduce it.

| Route | Renders |
|---|---|
| `/` | Home: search entry, books, recently opened |
| `/songs/:slug` | One song — verses, translation, recordings |
| `/books` | The 18 songbooks |
| `/books/:book` | Chapters in a book |
| `/books/:book/:chapter` | Songs in a chapter |
| `/authors` | Authors, with counts |
| `/authors/:author` | That author's songs |
| `/search` | Results, query in `?q=` |
| `/ui-kit` | The design system showcase |

**Keep old links working.** Add a redirect route that parses the legacy
`<name>_<book>_<chapter>_<index>` form and 301s to the clean slug. Parsing belongs in core — it is a
pure string transform, and remember the book segment splits from the **right**.

---

## URL as state

Anything a reader would expect to bookmark, share or reach with the back button lives in the URL,
not in component state: the search query, the active filter, the selected singer, the open book.

```ts
const [params, setParams] = useSearchParams();
const q = params.get("q") ?? "";
```

Keep in React state only what is genuinely transient — a dropdown's open flag, an unsent input value
before it is committed, scroll position.

**Player state is the exception.** It is neither URL state nor local state; see `player.md`.

---

## The four-state contract

Every surface that loads a chunk handles all four. A blank screen in any state is a bug.

Model it as a discriminated union, NEVER as `isLoading` plus optional fields — the union makes the
impossible states unrepresentable.

```ts
type Async<T> =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };
```

| State | What the reader sees |
|---|---|
| **loading** | A skeleton that mirrors the final layout — verse blocks at roughly the right count and width. NEVER a centered spinner on a blank page. |
| **empty** | A meaningful fallback at the leaf that is empty, not a blank content area. A song with no recordings shows "No recordings yet" in the recordings slot while the lyrics render normally. |
| **error** | Distinguish "not there" from "broke". A missing song is a calm not-found; a failed fetch is a retry affordance. Never a raw stack or a silent blank. |
| **ready** | Clean mount, no flash of the previously-opened song. Key the route component on the slug so it remounts rather than showing stale text. |

**Handle empty at the leaf, not the parent.** The recordings list owns its own empty case, so a song
with lyrics and no audio still renders fully without the page special-casing it.

---

## Bundle discipline

- Route-level `lazy()` for everything except home and the song view — those are the hot path.
- `index.json` and `search.json` are eager; song chunks are lazy.
- No corpus JSON imported statically into a component. Import the loader, not the data.
- Check the built output when adding a dependency. A lyrics reader that ships megabytes of JS has
  lost the point.
