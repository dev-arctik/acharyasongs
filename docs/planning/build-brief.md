<!-- docs/planning/build-brief.md
     The goal prompt for building the AcharyaSongs web app: objective, entity model, phases with
     acceptance criteria, stated assumptions, and definition of done. Paste the Objective section
     into a fresh session to start a build run. -->

# Build Brief — AcharyaSongs Web

**Status as of 2026-12-09: all six phases are complete.** The brief below is kept as the historical
record of the build, not rewritten. Evidence is the commit history (`git log`, 40 commits,
2026-09-25 to 2026-11-29): Phase 1 `dbcea16`, Phase 2 `3bcf43a`, Phase 3 `ba0d25b`, Phases 4 and 5
`2c5d355`, Phase 6 `bcd0a4b`. Work after the brief was polish: a redesign as a listening app,
lyric-derived theme artwork, singer and acarya biographies and portraits, and an Acaryas index. Where a
figure or assumption below has since changed, a "Now:" note records it. Current facts live in
`docs/overview.md`.

## Objective

Build the AcharyaSongs web reader at `apps/web`: a lyrics-first app for the songs of the Gaudiya
Vaishnava acaryas, with a Spotify-shaped listening layer on top. One song has many recordings by
different performers; a reader can follow performers they love, and the app orders recordings by that
preference instead of picking arbitrarily.

Guardrails: follow the `acharyasongs-web` skill (`.claude/skills/acharyasongs-web/`) for every
frontend decision, and `docs/overview.md` for corpus facts. Run
`bash .claude/skills/acharyasongs-web/scripts/audit.sh` before calling any phase done.

---

## The entity model — get this right first

The Spotify analogy maps onto **two different kinds of person**, and the source data keeps them in
separate fields. Conflating them breaks the whole feature.

| Concept | Source field | Distinct count | Spotify analogue |
|---|---|---|---|
| **Composer** — the acarya who wrote the song | `author` | **54** | Songwriter |
| **Performer** — the devotee who sang this recording | `link[].linkname` | **73** (canonicalised; ~100 raw names) | Artist |
| **Song** — the composition | record | **1,392** | Track |
| **Recording** — one performance of one song | `link[]` entry | **1,362** | A specific master |

*Now:* the brief originally said 108 performers, ~2,330 songs and 1,351 recordings. Those were
pre-parse estimates; the counts above are what `pnpm extract` produces. The 108 was a raw-name count
that included duplicates the canonicalisation later merged.

Bhaktivinoda Thakura (77 songs) is a composer and died in 1914. HH Radhanath Swami (44 recordings) is
a performer. **Both are followable, and they are not the same list.** A reader may follow Bhaktivinoda
because they love his poetry, and follow Jai Sachinandana Prabhu because they love his voice.

### Data-quality problems to solve at extract time

- **Duplicate performers.** `HG Jai Sachinandana Prabhu` (164) and `HG Jai Sachinandana Prabhu (01)`
  (74) are one person. Normalize and merge; keep a canonical-name map in `packages/core` so it is
  reviewable, not buried in a regex.
- **Non-person performers.** `Vaishnavas` (107) is a group, not an individual. Model it, don't drop it,
  but don't give it a follow button that implies a person.
- **One recording has no `linkname`** (1,351 addresses vs 1,350 names). Fall back gracefully.
  *Now:* those two counts are raw `linkaddress:` / `linkname:` key counts across the whole bundle
  (re-verified), which includes non-song content, so they do not equal the 1,362 extracted
  recordings (the Prabhupada recordings are bare URL strings with no such keys). `addRecording` in
  `extract.ts` falls back to a performer named "Unknown" when the name is empty; no "Unknown"
  performer appears in the current output, so the nameless entry does not belong to an extracted
  song.
- `docs/overview.md` says "228 author entries" — that is 228 *occurrences*, 54 distinct. Correct it.

`Recording.singer` must become a reference with a stable id, not a bare string, or none of the follow
or ordering features can be built.

---

## Preference-aware recording ordering

The distinguishing feature. A pure function in `packages/core`, fully testable, no React:

```ts
orderRecordings(recordings: Recording[], prefs: ListenerPrefs): Recording[]
```

`ListenerPrefs` combines explicit and implicit signals, explicit weighted higher:

| Signal | Weight | Source |
|---|---|---|
| Followed performer | highest | The reader pressed follow |
| Performer appears in the reader's playlists | high | Inferred from playlist contents |
| Play count for that performer | medium | Accumulated locally |
| Recently played performer | low | Recency tiebreak |
| Nothing known | — | Stable fallback: recording count desc, then name |

Used wherever the app picks a recording without being told which: opening a song, shuffle, and
autoplay. **Never reorder a list the reader explicitly ordered**, and always show which recording was
chosen and why it is first, with a way to switch.

Playlists hold **songs**, not recordings — the reader is saving the composition. The performer that
plays back is resolved through `orderRecordings` at play time. That is the mechanism that makes a
shuffle feel personal without asking the reader to curate performers by hand.

---

## Phases

Each phase ends with a working, reviewable thing. Do not start the next until the audit script is clean.

**Phase 1 — Corpus.** Implement `packages/corpus/src/extract.ts`: `scanBalanced`, `parseBody`, and
`main`. Read both the top-level array and the nested `books[].chap[].song[]`, dedupe, normalize
performers, split `BookRef` from the right, and emit the output files per `architecture.md` (in `.claude/skills/acharyasongs-web/references/`). *Now:* `extract.ts` writes `index.json`,
`books.json`, `search.json`, `search-fulltext.json`, `by-performer.json`, `by-composer.json`,
`performers.json`, `composers.json`, `covers.json`, `covers/<slug>.jpg` and `songs/<slug>.json`.
*Done when:* the counts match `docs/overview.md` (originally stated as ~2,330 songs, 18 books, 108
performers, 54 composers; actual: 1,392 songs, 19 books / 181 chapters, 73 performers, 54
composers) and a spot-check of five songs renders correct verses and translations.

**Phase 2 — Core.** Types for `Performer`, `Composer`, `ListenerPrefs`, `Playlist`. Implement
`orderRecordings`, the MiniSearch index build and query, verse/translation pairing, and grouping.
Unit tests for `orderRecordings` and the pairing edge cases.
*Done when:* tests pass and no app code is needed to exercise them.

**Phase 3 — Scaffold and kit.** Vite + React 19 + TS, root `tsconfig.json`, router, `styles/tokens.css`
with the two-layer token system, and `/ui-kit` showing every token and primitive in every state.
*Done when:* `/ui-kit` is complete and the audit script is clean.

**Phase 4 — Reader.** Song page: verses beside translations honouring the mismatch policy, book
breadcrumb, composer link, recording list ordered by `orderRecordings`. Books, composers, performers,
and search pages. Text-size, hide-translation and night-mode controls.
*Done when:* a song reads well on a phone at 320px and at 200% zoom.

**Phase 5 — Listening layer.** `PlayerProvider` above the outlet, persistent player bar, Media Session,
follow/unfollow performers and composers, playlists, liked songs, shuffle through `orderRecordings`.
All reader state in `localStorage` behind one typed module.
*Done when:* playback survives navigation across every route, and following a performer visibly
changes which recording plays first.

**Phase 6 — Polish.** Empty and error states everywhere, skeletons that mirror layout, a11y pass
(1.4.3, 1.4.11, 2.4.7, 1.4.1), keyboard-only pass, Lighthouse.

---

## Stated assumptions

Proceed on these; do not re-litigate. Flag if one turns out wrong.

1. **Corpus use.** The owner has accepted the translation-rights position for now and intends to write
   translations himself later. Extracted data is used for local development. `packages/corpus/data/`
   stays gitignored, and nothing is published publicly until the owner says so.
2. **Verse/translation mismatch:** keep the verse, leave the translation empty, never pair positionally.
3. **Styling:** Tailwind v4 with CSS custom properties as the token layer, semantic tokens only in
   components. *Now:* confirmed, Tailwind `^4.3.3` via `@tailwindcss/vite`.
4. **Client state:** one small store (Zustand with `persist`, or Context + reducer) for player and
   reader preferences. No Redux — there is no server state. *Now:* React Context was chosen
   (`PlayerProvider`, `ListenerProvider`); Zustand is not a dependency. Listener state persists to
   `localStorage`.
5. **Audio stays hotlinked** for now, with the failure path handled. Mirroring is a later decision.
6. **No accounts, no backend.** Everything is local to the browser.

---

## Definition of done

- `pnpm install && pnpm extract && pnpm dev` works from a clean clone.
- A reader can search, open a song, read it comfortably on a phone, play a recording, navigate away
  while it keeps playing, follow a performer, and see their next shuffle favour that performer.
- The audit script is clean, or every remaining finding has a written justification.
- `docs/overview.md` is updated where this work changed the facts.

## Out of scope

Accounts, sync, mobile app, offline/PWA, slokas and prayers as a content kind, comments, sharing,
recommendations beyond `orderRecordings`.


---

## Open questions from the build run

**Resolved — the two superseded files were deleted** on the owner's instruction:
`features/song/RecordingList.tsx` (replaced by `SingerStrip.tsx`) and
`features/song/SongRow.tsx` (replaced by `TrackRow.tsx`).

**Shuffle's favoured share is 0.7.** A followed singer's songs make up a small slice of the corpus
(HH Radhanath Swami sings 43 of the 458 songs with audio, so 9.4% under a uniform draw), which made
following feel inert. 70% is a guess at the right balance between honouring taste and still
allowing discovery — worth tuning once it has been lived with.
