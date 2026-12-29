<!-- .claude/skills/acharyasongs-web/references/search.md
     The fold() contract, how the MiniSearch index is built and shipped, ranking, and query UX. -->

# Search

Read when: building or changing search, the index, ranking, or any filter over the corpus.

## Contents

- The fold contract
- Two-tier index
- Building the index
- Ranking
- Query UX
- Anti-patterns

---

## The fold contract

Nobody types `kṛṣṇa`. They type `krsna`. `fold()` in `packages/core/src/diacritics.ts` normalizes NFD
and strips `U+0300`–`U+036F`, lowercasing as it goes.

**Fold both sides. Always.** The index is built from folded text and the query is folded before it is
run. Folding one side silently misses almost everything, and the failure looks like "search is bad"
rather than like a bug.

```ts
import { fold } from "@acharyasongs/core";

const hits = index.search(fold(query));
```

**NEVER write a second fold.** No inline `.normalize("NFD").replace(...)` in a component, no
`toLowerCase()` standing in for it. One implementation, in core, used everywhere. `scripts/audit.sh`
greps for this.

---

## Two-tier index

The corpus is ~7 MB of song text. A full-text index over all of it is too large to ship eagerly.

| Tier | Contents | When |
|---|---|---|
| **Metadata** | Title, author, book, chapter, incipit (the first line of the first verse) | Eager. Small. Powers instant-as-you-type results |
| **Full text** | Verse and translation bodies | Lazy. Fetched on demand when a reader asks to search inside lyrics |

Default to the metadata tier. Most searches are for a song by name or an author. Offer full-text as an
explicit "search inside lyrics" affordance that loads the second tier on first use, with a loading
state — it is a real download, not a free toggle.

---

## Building the index

Built at **extract time** in `packages/corpus`, shipped as JSON, loaded and rehydrated in the app.
NEVER build the index in the browser at startup — it is wasted work on every visit.

- Index the folded text; keep the original in the record for display.
- Store only what a result row renders: slug, title, author, book position, incipit. The full song
  arrives from its own chunk when opened.
- Serialize with MiniSearch's own export and rehydrate with `loadJSON`. Do not re-add documents.
- The index-building code lives in core so the mobile app can use the same index.

---

## Ranking

Field-weighted, roughly title ≫ author > incipit > body. A reader typing "nitai" wants the song called
*Doyal Nitai Caitanya* first, not the twelfth verse of something else that mentions Nitai.

- Prefix matching on, fuzzy matching low (0.2 or so). Transliterated text has many near-identical
  words and aggressive fuzz turns results to noise.
- Author matches deserve their own grouping in the UI rather than being interleaved — "songs by
  Bhaktivinoda Thakura" is a different intent from "songs mentioning Bhaktivinoda".
- Ties break by title, alphabetically, so results are stable between keystrokes.

Ranking config lives in core beside the index build. It is not a component concern.

---

## Query UX

- **Query lives in the URL** (`/search?q=...`). Shareable, bookmarkable, survives back.
- **Debounce 200–300ms** on the metadata tier. It is in memory, so do not over-debounce and make it
  feel laggy.
- **Show the diacritics in results, not the folded form.** Folding is a matching mechanism, never
  something the reader sees.
- **Empty query** is not an error state — show books and authors as browse entry points.
- **No results** names what was searched and offers the wider tier: "Nothing titled 'x'. Search inside
  lyrics?"
- Highlighting: token-level, from core. See `text-rendering.md` §Highlighting — never slice the
  original string with folded offsets.

---

## Anti-patterns

- A second `fold()`, or an inline NFD strip, anywhere outside core.
- Folding the index but not the query, or the reverse.
- Building the MiniSearch index in the browser on load.
- Shipping the full-text index eagerly.
- Showing folded text to the reader.
- Search state in component state instead of the URL.
- Filtering or sorting the corpus inside a component instead of calling core.
- Fuzzy matching high enough that "krsna" matches "krsnaya", "karuna" and "kirtana" equally.
