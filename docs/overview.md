<!-- docs/overview.md
     Project overview for AcharyaSongs: what it is, where the source corpus comes from,
     how the data is modelled, the licensing position, and every question still open.
     The single entry point for anyone (human or agent) picking this repo up. -->

# AcharyaSongs — Project Overview

A lyrics-first reader for the songs of the Gaudiya Vaishnava acaryas: original lyrics, IAST
transliteration, English translation, and multiple sung recordings per song.

A rebuild of [Vaishnava Songs](https://vsnectar.web.app) (`vsnectar.web.app`), which is an
excellent corpus behind an interface built audio-first. AcharyaSongs inverts that: the text is
the primary object, search actually works, and the player keeps playing while you browse.

**Status as of 2026-12-29:** The web app is feature-complete.
All six build-brief phases are done, plus a polish pass (singer and acarya biographies and portraits, lyric-derived theme artwork, an Acaryas index), a bug-fix pass from tester and developer sessions, a listening model that learns taste from real listens, a home dashboard, and a painted cover for every song with its own recordings (prayers and slokas have none yet).
[Version 0.3.1](https://github.com/dev-arctik/acharyasongs/releases/tag/v0.3.1) of the Android app, the current release, adds updating from inside the app.
[Version 0.3.0](https://github.com/dev-arctik/acharyasongs/releases/tag/v0.3.0), released on 2026-12-29, brings the Spotify-style redesign, the listener's own playlists, prayers and slokas, the source's ready-made lists, borrowed recordings and grouped search, and the mood pages are gone.
The repo is public on GitHub (`dev-arctik/acharyasongs`), and all work and releases happen there; `pnpm extract` produces the full corpus in `packages/corpus/data/`, `pnpm typecheck` is clean, and `packages/core` has 292 passing tests (23 files) and `packages/tokens` has 8.
What remains is mostly decisions: licensing, audio hosting, content scope and corpus distribution (§5, §6).
Beyond those there are the open parsing follow-ups under OPEN #1.
The Android app in `apps/mobile` is at version 0.3.1, after a first public release, 0.2.0, on 2026-12-29, and has been tested on an emulator only, not yet on a real phone.
Its public build carries the original lyrics without English translations (§4).
The code both apps share is now in `packages/client` and `packages/tokens`, and the repo has an MIT `LICENSE` and a `CONTRIBUTING.md`.
The Android app will be open source on GitHub, never on the Play Store, and updated from GitHub Releases ([plan](planning/mobile-app.md)).
Commands and working rules are in the root `CLAUDE.md`.

**Name:** written *AcharyaSongs* in UI and prose, `acharyasongs` lowercase for machines.
Verified available on `.com` / `.app` / `.in` / `.org`, `github.com/acharyasongs`, and npm.

---

## 1. Repository layout

pnpm monorepo, `pnpm@9.12.0`, workspaces `apps/*` and `packages/*` (`pnpm-workspace.yaml`).

| Path | Role | Actual state |
|---|---|---|
| `packages/core` | Types, verse pairing, preference ordering, grouping, search, queue, themes, diacritic folding. Pure TS, no React. | Complete and tested (292 tests in 23 files). Modules: `ordering`, `pairing`, `queue`, `grouping`, `search`, `recordings`, `themes`, `slug`, `diacritics`, `taste`, `similarity`, `explore`, `persisted`, `count`, `home`, `tiles`, `credits`, `lookup`, `neighbours`, `artwork`, `releases`, `text`, `lyricsOnly`, `collections`, `sameWords`, `playlists`, plus `types` |
| `packages/client` | The React layer both apps share: corpus loading, `useAsync`, painted covers, listener state, reading preferences, the player, shuffle and collection play | Complete and used by the web app. Platform differences come in through `KeyValueStore` (`src/storage.ts`), `AudioEngine` and `NowPlayingControls` (`src/player/audioEngine.ts`) |
| `packages/tokens` | Palette, colour roles, type scale, corner sizes and spacing as TypeScript in hex, for React Native | Complete; a test fails if it and `apps/web/src/styles/tokens.css` drift apart |
| `packages/corpus` | Extract script, painted covers, singer portraits (`singers/`) and theme art (`art/`); writes `data/` | `extract.ts` is complete; it publishes the covers, their page colours, portraits and theme art into `data/` beside the JSON and writes `covers.json` and `collections.json`; it also writes `data-lyrics-only/` for the public app. `singers.ts` and `acaryas.ts` hold the researched biographies and photo credits that are merged in at extract time; `collections.ts` names the source's ready-made lists, and `scripts/cover-colors.py` picks the page colours into `covers/colors.json` |
| `apps/web` | React 19 + Vite + Tailwind v4 + React Router 7 | A working app: 14 routes plus a not-found catch-all (`apps/web/src/App.tsx:69-83`), a persistent player, listener state, `/ui-kit`. Component folders follow the kit (`actions`, `communication`, `containment`, `navigation`, `selection`, ...), with `features/` for player, reader, search, shared, song and verse, and the web adapters in `src/platform/` (`webAudio.ts`, `webNowPlaying.ts`, `webStorage.ts`) |
| `apps/mobile` | Android app: Expo React Native, released through GitHub | Released as 0.3.1: Home, Songs, Search and Library tabs, the player and queue, playlists, prayers, ready-made lists and in-app updates. Its public build has no translations. How to run and release it is in `apps/mobile/README.md`; see also [the plan](planning/mobile-app.md) |

Tooling, as pinned in the package files: pnpm 9.12.0 (`package.json:6`), react-router `^7.18.7`, vite `^6.4.6`, tailwindcss `^4.3.3` (`apps/web/package.json`), vitest `^4.1.12` (`packages/core/package.json`).
The kit-convention check is `pnpm lint:kit` (`package.json:13`, which runs the web skill's `scripts/audit.sh` over `apps/web/src` and `packages/client/src`); it was renamed from `audit` so it no longer shadows `pnpm audit`.
Run `typecheck`, `test` and `lint:kit` before every commit.

**The one architectural rule: share logic, never share UI.** `packages/core`, `packages/client` and `packages/tokens` are for both apps. Components are not shared, because React renders `div` with CSS and
React Native renders `View` with `StyleSheet` — an abstraction spanning both costs more than
writing each twice.

### Known scaffold gaps

All resolved. Kept as a record of what the first scaffold lacked.

- ~~No `tsconfig.json` anywhere in the repo.~~ `tsconfig.base.json` at the root, extended by one per package and app.
- ~~`packages/corpus/package.json` runs `tsx` but does not depend on it.~~ `tsx` is now a devDependency.
- ~~`.gitignore` and `README.md` reference this document, which did not exist.~~ It exists.

### Why not Next.js

This phase is local iteration; SSR and App Router complexity buy nothing yet. Routing stays in
one thin layer and the logic lives in `packages/core` and `packages/client`, so a later move is cheap.

Worth revisiting if this ever goes public. The original app is fully client-rendered and serves
an identical `<title>Vaishnava Songs</title>` on every route, so it is effectively invisible to
search engines — a corpus this good being unfindable is the main argument for SSR later. (An
earlier revision of the READMEs said "Next.js"; the current ones correctly say React + Vite.)

---

## 2. Where the source data lives

**The source app has no backend.** No Firebase SDK, no Firestore, no API, no CMS. Verified by
live network trace and by fetching the bundle directly. Everything — every lyric, translation
and audio URL — is baked into one JavaScript file:

```
https://vsnectar.web.app/assets/index-WsiKjwYF.js
  10,669,043 bytes
  sha256 6016afbd1053131f1502d97d08c49a461a82f0829fc47a1b049b03396dd472a1
  verified 2026-09-25
```

Roughly 7.07 MB (70%) is song text as JS object literals; the remaining ~2.87 MB is
React/Ionic/Capacitor code. `index.html` references it as `/assets/index-WsiKjwYF.js`.

### Verified record counts

Counted by parsing the bundle's object literals, not by grepping. These supersede the
grep-based estimates that preceded them — several were wrong.

The data lives in **three separate regions**, and they do not share a shape:

| Region | Records | Audio | Composer | Body format |
|---|---|---|---|---|
| `dj.songs` — standalone songs | **272** | 1,176 recordings | 227 have one | `(n)` verses, `TRANSLATION`, `n)` lines |
| `fj` — the collected songbooks | **934** in 19 books / 181 chapters | none | none | `Song N` / `Text N` blocks with word-by-word glossary |
| `pj.songs` — Srila Prabhupada's recordings | **186** | 186 (`link` is a bare URL string) | none | verses only, no translation |
| `hj`, prayers and slokas | **155**: 120 prayers from Srimad Bhagavatam and the Bhagavad Gita, 35 sloka sets including the Gita by chapter | 163 recordings on 53 texts | none | a scripture reference above each verse, translations after each verse or together at the end |

| Total | Value |
|---|---|
| Texts | **1,547**: 1,392 songs and 155 prayers and sloka sets |
| Books / chapters | **19** / 181 |
| Recordings | **1,525** |
| Distinct performers (canonicalised) | **75** |
| Distinct composers | **54** |
| Songs with no translation | **208** — of which 186 are the Prabhupada recordings (218 before the 2026-12 pairing fix moved English paragraphs out of verse slots) |
| Texts where verse and translation counts disagree | 62 |

### Corrections to earlier estimates

Every figure below was wrong before the bundle was actually parsed. Recorded so nobody
re-derives them from the old greps.
The "Actual" figures count the three song regions only, without `hj`.

| Claimed | Actual | Why the estimate was wrong |
|---|---|---|
| 325 top-level song records | 272 standalone, 1,392 total | Guessed; the bulk is nested in books |
| ~2,330 records (from `body:` count) | 1,392 | `body:` also matches `document.body`, fetch options and CSS |
| 18 books | **19** | A grep for `name:\`X\`,chap:` missed *The Acaryas Songs Glorifying Lord Gauranga and Govinda* |
| 228 authors | **54 distinct** | 228 was the occurrence count, not the distinct count |
| 1,351 recordings | **1,362 extracted** | `pj` stores `link` as a string, so it has no `linkaddress:` key to grep |
| ~193 songs lack a translation | **218** (since 208, see above) | Derived from a `TRANSLATION` marker count across a corpus where most records never use that marker |
| One body format | **Two** | The songbooks use an entirely different structure from the standalone songs |

**Only 511 of 1,547 texts have recordings of their own**: the 272 standalone songs, the 186 Prabhupada recordings and 53 prayers and sloka sets.
`packages/core/src/sameWords.ts` lends a recording to a text that has none when its words match a recorded song (letter 5-grams, Jaccard 0.4 or more), because titles are spelled too differently to join them.
187 texts borrow this way (184 songbook songs and 3 prayers) and name the lender in `Song.recordedAs`, so 698 texts play in all.
Borrowed copies, prayers and slokas are left out of shuffles and suggestions (`isMixable` in `packages/core/src/collections.ts`), and borrowers are left out of singer totals.
About 750 songbook songs have no recording anywhere in the source, so the reading experience has to stand on its own for them.

### The corpus is not only songs

Route definitions extracted from the bundle:

```
/home/songs/        /home/authors      /home/astakams     /home/pranama
/home/temple        /home/settings     /home/privacy      /home/terms
/books/*            /lists/*           /history
/sb/*   /sb/${canto}_${chapter}   /sb/translations_note
/sp/${index}
```

Label frequencies in the bundle: Bhajans 1615, Prayers 385, Pranama 123, Slokas 97, Canto 97,
Bhagavatam 75, Srimad 66, Astakam 17.

So the content divides into at least six kinds: **Bhajans** (the songbooks), **Srimad Bhagavatam
slokas** (`/sb/`, addressed by canto and chapter), **Prayers**, **Pranama mantras**, **Astakams**,
and `/sp/` which serves recordings credited to the singer "Srila Prabhupada".

AcharyaSongs now carries these kinds (OPEN #7).
Prayers and sloka sets are `Song`s with a `kind` and a `reference`, while the temple songs, ashtakams and pranama mantras are lists that point at standalone songs.

### The 19 books

Gitavali · Saranagati · Kalyanakalpataru · Gitamala · Baula Sangita · Prarthana ·
Prema Bhakti Chandrika · Songs of the Gaudiya Vaishnava Acaryas · Stavamrita Lahari ·
More Songs of the Vaisnava Acaryas · Sri Ksanada Gita Cintamani · The Acaryas Songs Glorifying Lord Gauranga and Govinda ·
Songs of Vaishnava Acaryas ·
Sri Krsna Vijaya · Krsna Lila Stava · Vrindavane Bhajan · Gopala Campu ·
Miscellaneous Songs · More Songs

The source has no song text for 9 of the 19, and both apps hide those (`booksWithSongs` in `packages/core/src/tiles.ts`).

### Source record shapes

```js
// song
{ name: "Doyal Nitai Caitanya",
  author: "Bhaktivinoda Thakura",
  book: "Gitavali_6_1",                    // bookName _ chapterIdx _ songIdx
  link: [ { linkname: "HH Radhanath Swami", linkaddress: "https://...mp3" } ],
  body: "(1)\ndoyal nitai caitanya...\nTRANSLATION\n1) Nitai and..." }

// book
{ name: "Gitavali", chap: [ { name: "...", song: [ ... ] } ] }
```

URL scheme: `/home/songs/<name>_<book>_<chapter>_<index>`; a trailing `_` means standalone,
no book.

**Parsing trap:** the `book` field is `bookName_chapterIdx_songIdx`, and book names themselves
contain spaces and can contain underscores ("More Songs of the Vaisnava Acaryas"). Split from the
**right**, taking the last two segments as chapter and index. A left-to-right split corrupts every
multi-word book.

### User data in the original app

The original stores user state in the user's *own* Google Drive `appDataFolder` — file
`vaishnavasongsappdata`, scope `drive.appdata`. No server, and the maintainer cannot read it.
An elegant choice worth understanding before designing our own. AcharyaSongs has decided nothing
here yet (OPEN #6).

---

## 2b. What the web app is

A listening app, not a document reader. The original serves its corpus as pages of text; this
one is built around the fact that a song has many voices.

- **Dark-first**, OKLCH neutrals with a single periwinkle accent (hue 279; saffron was deliberately rejected as the expected devotional cliche). Day mode stays, because reading long
  scripture in daylight matters, and it works by redefining primitive tokens on the root — every
  semantic token follows with no JS in components.
- **Artwork from the lyrics, then painted covers.** The corpus has no images at all, so a song's fallback artwork comes from its own
  text: `packages/core/src/themes.ts` scores the verses and translation against a vocabulary and
  assigns one of 15 themes (dawn, night, river, grove, lotus, kirtan, separation, surrender, guru,
  rain, lamp, pastoral, nectar, samsara, dance) or `default`, which covers 275 of the 1,547 texts.
  Each theme has an image at `packages/corpus/art/<theme>.jpg`, published by the extract to `data/art/`. `CoverArt.tsx` also keeps a
  deterministic id-hash gradient (eight curated hues) as the fallback under the artwork and as the
  base for singer and book tiles, which have no text to read. People are shown as a monogram with a
  licensed photograph painted over it when one exists. A generated face is never used.
  Every song with its own recordings also has a painted cover that `CoverArt` draws over this theme art (see "Painted song covers" below); songs without one, or whose cover fails to load, show the theme art, which is never drawn beneath a cover that is still loading.
- **Real people, credited.** 48 of 75 performers have a photograph and 45 have a summary or note;
  2 of 54 composers have a photograph and 14 have a bio or summary. Every image carries an
  `ImageCredit` (author, licence, source, and whether it is `licensed` or merely `attributed`), shown
  on `/credits`.
- **The singer strip** is the song page's primary control: the voices as a row of avatars you tap
  to switch. A song here is one composition with up to fifteen performances, so choosing a voice
  is the main action rather than a hidden menu.
- **Navigation** is a rail on desktop and a tab bar on phones, from one shared definition.
- **The player** sits above the router outlet (`apps/web/src/App.tsx:54`), so playback survives navigation.
  `PlayerProvider` lives in `packages/client/src/player/` and owns no audio element: each app passes it an `AudioEngine` and `NowPlayingControls`, and the web's single `<audio>` is in `apps/web/src/platform/webAudio.ts`.
  The player hands the controls the song's picture, play and pause as separate actions, stop, next, previous, seek and skip (`PlayerProvider.tsx:261-274`), and the web maps them to Media Session and `playbackState` (`apps/web/src/platform/webNowPlaying.ts`).
  The full player mounts its lyrics or queue panel once (`hooks/useMediaQuery.ts`) and traps focus with `hooks/useModal.ts`.
- **Home.** `/` is a dashboard (`HomeRoute.tsx`), described under "Home dashboard" below.
- **Ready-made lists.** `/collections/:collectionId` shows one of the source's lists.
  The web home page links Temple songs and Prayers, and the search page shows all five lists under "Browse" before a search (`collectionTile` in `packages/core/src/tiles.ts`).
- **Not on the web yet.** The web app has no playlist screens.
- **Reader theme** is day or night only, applied once at the app root by `apps/web/src/features/reader/ReaderPrefsProvider.tsx` (the preferences themselves are shared, in `packages/client/src/reader/`), with a pre-paint script in `index.html:9-11` so a saved day theme shows on every route from first paint.
  A legacy saved `"auto"` is treated as the dark default.
- **Failure states.** Load failures show `features/shared/LoadError.tsx`, kept distinct from "not found".
  A render crash or corrupt `localStorage` is caught by `AppErrorBoundary.tsx` and the guards in `persisted.ts`.

Accessibility is verified rather than asserted: every text pair clears WCAG 1.4.3 in both themes
(dark/day, per the comment in `tokens.css`: ink 16.6/16.5, translation 12.1/10.1, muted 7.0/5.5,
faint 4.9/5.0), interactive borders reach
3:1 for 1.4.11, the focus ring clears 2.4.7, no focusable control is obscured by the fixed bars
(2.4.11), and there is no horizontal overflow at 320px (long compounds wrap, fixed in `styles/global.css`).

### Home dashboard

What appears on the home page, in what order and under what name is decided in `packages/core/src/home.ts`, on the rules in `explore.ts`, and both apps draw it through `packages/client/src/browse/useHome.ts`.

- A greeting that follows the part of the day (`dayPart`, `explore.ts`): morning 04-11, day 11-17, evening 17-21, night otherwise.
- The web offers quick shuffles: Shuffle (everything mixable) and, once a singer is favoured, "Your singers" (`favouredSingersSongs`).
- The phone instead opens with up to eight shortcuts: saved songs, recent playlists, followed singers and recent songs, topped up with well-recorded singers.
- Shelves, each only when it has something to show: "Jump back in", "Because you listen to <singer>" (`becauseYouListen`), "Saved songs", songs to listen to, Temple songs, Prayers, acaryas and voices to follow.

The mood pages of an earlier version are gone from both apps, because those groupings were our own invention and not the tradition's.
"Because you listen to" is built on listening rather than follows (the top listened singer, minimum score 2, songs not played lately), so it is the app noticing something the listener never said.

### Playing, lists and search

- **Ready-made lists** come from the source: temple songs, ashtakams and pranama mantras (`packages/corpus/src/collections.ts`), plus Prayers and Gita and slokas built from region `hj`.
  The extract writes them to `collections.json` and stops if a listed song is missing.
  Everyday names such as "Mangal Arati" are searchable.
- **Playlists** are the listener's own, kept on the device with the rest of the listener state, with the list edits in `packages/core/src/playlists.ts`.
  A playlist holds songs, not recordings, so the voice still follows taste.
- **Shuffle is a lasting mode of the queue** (`packages/core/src/queue.ts`): it stays on when something else starts, and turning it off restores the collection's own order.
- **A song tapped on the phone plays**, and in search it carries on with up to 60 songs the listener is likely to enjoy (`usePlaySong`); the three dots hold the other actions.
  A song without a recording opens its lyrics.
- **Search results are grouped** on both apps by `groupResults` (`search.ts`): songs that play, then prayers and slokas, then "Lyrics to read".

Whole-collection play is `usePlayCollection` (`packages/client/src/player/usePlayCollection.ts`), and quick shuffles go through `useShuffle`, which draws 25 distinct songs with `drawShuffle`.

### Listening model

The rules are pure code in `packages/core`, and the state is stored on the device through `packages/client`, so the mobile app gets the same behaviour.
It replaces an earlier scheme that counted every press of Play.

**Classifying a play** (`taste.ts`).
A play is judged from time actually played, never the playhead position (`classifyListen`, `taste.ts:56`):

| Outcome | Rule |
|---|---|
| Listen | 30 seconds played, or half of a track that is shorter than a minute (`LISTEN_RULES`, `taste.ts:42`) |
| Skip | Moving on to another track within 15 seconds |
| Neutral | Everything else, including reaching the end after a seek, pressing stop, or closing the app |

Only moving on can be a skip, because closing the app or pressing stop is not a verdict on the voice.
`PlayerProvider.tsx` accumulates the time with `listenedInTick` (`taste.ts:73`, used at `PlayerProvider.tsx:308`), which checks each playhead move against the wall clock.
A move longer than real time allows (plus 1 second of slack) is a seek and counts for nothing, while a late update from a locked phone, whose playhead and wall clock agree, still counts.
A listen is reported the moment it qualifies (`PlayerProvider.tsx:314`), so closing the app halfway through a long kirtan keeps it.
A recording that fails to load is never counted (`PlayerProvider.tsx:329`).

**What is stored** (`Taste`, `taste.ts:13`, held inside `ListenerState` in `persisted.ts`):

- Per singer: listens (`performers`) and skips (`performerSkips`), both fading on a 30-day half-life (`HALF_LIFE_DAYS`).
  A singer's score is listens minus skips (`tasteScores`, `taste.ts:122`).
- Per song and voice (`songVoices`): the listener's verdict on that voice for that song.
  Negative verdicts, which come from early skips, fade on a 10-day half-life (`SKIP_HALF_LIFE_DAYS`) because a skip is a "not now".
- Scores that fade below 0.05 are dropped before saving (`pruneTaste`).
- A song's saved-playlist weight is no longer a stored counter; it is derived from `likedSongPerformers` by `savedPerformerCounts` (`ordering.ts:182`), because the old counter drifted.

**What reads it:**

- `ordering.ts` ranks a song's recordings so the first voice suits the listener.
  Weights are in `WEIGHT` (`ordering.ts:32`): a per-song voice verdict outweighs a follow, which outweighs everything else, and each signal is capped so one obsession cannot dominate.
- The same file weights shuffle: `favouredPerformers` (`ordering.ts:220`) is every followed singer plus the top 5 listened, and `pickShuffleSlug` (`ordering.ts:236`) draws from songs those singers sing 70% of the time and from the whole playable pool the other 30%, so shuffle never turns into a filter.
- `similarity.ts` spreads liking to singers with overlapping repertoire, to suggest similar singers.
- `explore.ts` and `home.ts` drive the home page as described above.

**Why skips are counted per singer.**
Srila Prabhupada is the only voice on 188 of the 458 songs a shuffle draws from (verified against `by-performer.json`).
A listener who lets plays run on those songs, however often they skip him, used to see him inflate into the favourites.
Counting skips per singer (`performerSkips`) was the fix, found by simulating listeners on the real corpus (commit `61a108a`).
**Before changing any weight, re-check it against a simulated listener on the real corpus**; a rule that looks fine in unit tests can still let him dominate.

### Painted song covers

All 458 songs that have their own recordings, prayers and slokas aside, have a hand-briefed, generated painting.

- `packages/corpus/covers/<slug>.jpg`: 458 files, one per such song, 768px square JPEG, committed because they are our own work and cannot be regenerated byte for byte.
- `packages/corpus/covers/briefs/<slug>.txt`: the prompt for each cover, written after reading the song's translation.
  The briefs are gitignored and kept on the owner's computer.
  Sections are USE, MEANING, SUBJECT, COMPOSITION, MOOD/PALETTE, then a STYLE block shared by every brief.
- The extract copies covers into `data/covers/` and writes `data/covers.json`, which maps a song to its picture (`packages/corpus/src/extract.ts:836-846`); a song that borrows recordings borrows the cover too, 645 entries in all.
- `useSongCover` (`packages/client/src/data/covers.ts:50`) fetches that map once and returns the cover URL, null for a song with none, or undefined until the map is known; the web's `CoverArt.tsx:59,127` paints the cover.
- `useSongColor` in the same file gives each cover's dark page colour, on which white text reads, from `cover-colors.json`; the phone uses it for page headers, the player and the lyrics.
  Asking the list first avoids a 404 per tile, and theme art is drawn only for a song with no cover or a failed one, never beneath a loading cover.
- Covers were generated with the `codex-image-bridge` skill (1024x1024), then resized.

Content rules set by the owner, carried in every brief:

- Show what the song means, not scenery or abstraction: the figure is the subject at full size, never a speck in a landscape.
- Deities are shown; acaryas are not.
  A historical teacher appears only as a symbol such as sandals or an empty seat.
- Manjaris are shown only by their feet or from behind, never with a face.
  In the Sad Gosvamy Astaka covers any devotee is seen only from behind, because the song praises the Six Gosvamis and any face would read as one of them.
  The guru is never painted; guru songs show an anonymous devotee from behind, or symbols.
- Anatomy: exactly two arms per figure, each hand given a job, and no hand touching another figure.
  Every cover is checked by zooming in and counting arms and hands before it is accepted.


---

## 3. Data model

Defined in `packages/core/src/types.ts`. Two decisions are already encoded:

**Song-centric, not track-centric.** One song commonly has five to ten recordings by different
singers. `Recording` hangs off `Song` rather than being a top-level entity, because a listener
looking for *Doyal Nitai Caitanya* wants the song and then a voice — not a flat list of 1,525 files.

**Parsed at extract time, not render time.** `verses` and `translation` are structured arrays.
The `body` blob is split exactly once, in `packages/corpus`, and every consumer downstream sees
clean types. Nothing in the apps ever touches a `TRANSLATION` marker.

Types, as they stand in `types.ts`:

| Group | Types |
|---|---|
| Content | `Song` (carries `kind`, `reference`, `recordedAs`, `origin`, `language`, `theme`, `translationMissing`, `hasAudio`), `SongSummary` (the light row in `index.json`, with `incipit`), `Verse{n,text,numbered,ref?}` (where `ref` is a scripture reference such as "SB 1.8.18"), `TranslationLine{n,text,numbered}`, `Collection`, `CollectionEntry`, `GlossaryLine`, `BookRef{bookId,bookName,chapter,chapterName,index}`, `Book`, `Chapter` |
| People | `Composer` (the 54 acaryas; `lived`, `summary`, `bio`, `photoUrl`, `photoCredit`), `Performer` (the 75 singers; `isGroup`, `songCount`, `topComposers`, `topBooks`, plus the same profile fields), `ImageCredit` |
| Audio | `Recording{id,performerId,performerName,url,source,durationSec}` — a reference by `performerId`, not a bare name — and `RecordingSource = "idt"\|"r2"\|"other"\|"user"` |
| Listener | `ListenerPrefs` (follows, saved-song and listen scores, recents), `Playlist` (holds song slugs, never recordings), `emptyPrefs()` |
| Enums | `SongLanguage = bengali\|sanskrit\|odia\|hindi\|unknown`, `SongOrigin = standalone\|book\|prabhupada\|scripture`, `SongKind = song\|prayer\|slokas`, `SongTheme` (in `themes.ts`) |

The logic that works on these lives beside them in `packages/core`: `ordering` (preference-aware
`orderRecordings`, shuffle weighting, collection order), `pairing` (verse to translation, never positional), `queue` (shuffle, autoplay, repeat), `grouping`, `search` (MiniSearch build and query, with AND phrase matching for the full-text tier), `recordings`, `themes`, `slug`, `diacritics`, `taste`, `similarity`, `explore` (listening and home, above), `persisted` (the shapes kept on the device and the guards that read them back) and `count` (pluralisation, `countOf`), `collections`, `sameWords` and `playlists`. None of it imports React.

**Pairing rules.**
`splitNumbered` in `extract.ts` keys unnumbered lead content (a refrain block, or a translation's "Refrain:" line) as `0` with `numbered: false`.
Keying it 1 collided with the real first verse and put the refrain's translation under verse 1.
`pairSong` (`pairing.ts:28`) then follows these rules:

- A translation pairs with the verse of the same number; a second translation with the same number is kept under "Further translation" rather than lost.
- A single translation that is unnumbered describes the whole song and is not split across verses, except where an unnumbered verse (a refrain) shares its key (`pairing.ts:42`).
- English paragraphs that the source printed among the verses are moved out of the verse slot into the translation, by an English-word share test (`extract.ts:397` and `477-506`): 10% for a paragraph that opens a block, 5% for a later one.
  Songs that are English poems in the source are left as written (`isEnglishSong`).
  Gloss lines that wrap are kept with the glossary.
- Scripture texts have their own parser, `parseScriptureBody` in `extract.ts`.
  Two prayers whose translation count differs from their verse count keep the translation as one whole, never paired by guess.

The 2026-12 fix (commit `15bb9cd`) changed the extract output: duplicate translation numbers went from 24 songs to 0, duplicate verse numbers from 46 to 1, and songs with no translation from 218 to 208.

There are **75** performers after canonicalisation, which merges duplicates such as "HG Jai Sachinandana Prabhu" and "... (01)".

`pnpm extract` writes `index.json`, `books.json`, `search.json`, `search-fulltext.json`,
`by-performer.json`, `by-composer.json`, `performers.json`, `composers.json`, `collections.json`, `covers.json`, `cover-colors.json`, `covers/<slug>.jpg` and one
`songs/<slug>.json` per song to `packages/corpus/data/`, which `apps/web/public/data` symlinks to.
It also copies the JPEGs in `packages/corpus/singers/` and `packages/corpus/art/` to `data/singers/` and `data/art/` (`extract.ts:850-854`), so both apps load every image from one base URL (`configureCorpus` and `corpusUrl` in `packages/client/src/data/corpus.ts`).
It also writes lyrics-only copies of the song data to `packages/corpus/data-lyrics-only/`.

### Gaps between the model and the source

Each of these needs an extract-time decision; none can be copied from the source data.

| Model expects | Source has | Resolution needed |
|---|---|---|
| `Song.language` | nothing | Inferred at extract time; `"unknown"` is allowed when nothing decides it |
| `Verse.n` / `TranslationLine.n` as required numbers | some verses unnumbered | Done: positional numbers assigned, with `Verse.numbered = false` marking them |
| `Recording.source` | `linkaddress` only | Done: derived from URL hostname (`sourceOf` in `extract.ts`) |
| `Recording.durationSec` | nothing | Still null until files are probed |
| `"user"` recording source | n/a | Implies an add-your-own feature not in scope |
| `Song` and `Collection` | 6 content kinds | Done: prayers and slokas are a `SongKind`, pranama mantras and ashtakams are collections (OPEN #7) |

### Search

A prebuilt MiniSearch index with diacritic folding applied to **both** the index and the query —
NFD normalize, then strip `U+0300`–`U+036F`. Nobody types "kṛṣṇa"; they type "krsna", and folding
only one side makes search silently miss nearly everything. `fold()` is implemented at
`packages/core/src/diacritics.ts:11`.
The title index also covers each song's scripture reference and everyday names, such as "Mangal Arati".

---

## 4. Corpus provenance and licensing

This is the section that governs whether the corpus can be committed, and it is unresolved.

### What the source app states

The original app's `/sb/translations_note` page says, verbatim (extracted from the bundle, since
the page is client-rendered and fetches as empty):

> We have updated our Prayer and Sloka translations to those of HH Bhanu Swami Maharaj. This
> change addresses the BBT's copyright concerns regarding Srila Prabhupada's translations. We are
> deeply grateful to HH Bhanu Swami Maharaj — a dedicated, learned, and direct disciple of Srila
> Prabhupada — for granting our humble request. On behalf of the Vaishnava Songs community, we
> remain ever grateful for this permission.

It adds that a link to `vedabase.io` sits at the top of each sloka for readers wanting
Prabhupada's originals, and it links Bhanu Swami's published translations for sale on
`amazon.in/stores/author/B01F1JK6W6` and `bhanuswamivanimedia.com`.

### Three distinct rights layers

Conflating these is the main risk, so keep them separate:

| Layer | Position |
|---|---|
| **Original lyrics** | Public domain. Bhaktivinoda Thakura (d. 1914), Narottama dasa Thakura, Salabega — all long out of copyright. |
| **English translations** | Recent and separately owned. Sloka and prayer translations are Bhanu Swami's, under a project-scoped permission. Bhajan translation provenance is **unknown**. |
| **Audio** | 1,525 recordings are extracted (949 on ISKCON Desire Tree, 569 on R2, 7 elsewhere), every one hotlinked. The original app self-hosts nothing. |

### What follows from the note

**The replacement is narrower than it first appears.** The note says "Prayer and Sloka
translations" — not the whole corpus, and specifically not the Bhajan translations. An earlier
reading of this as "the entire sloka corpus was replaced" is correct about slokas but must not be
generalized. Where the *bhajan* translations came from is undetermined and needs separate
investigation before any of them are redistributed.

**The permission is scoped to that project.** "Our humble request", "the Vaishnava Songs
community". A grant to one named project does not transfer to a derivative project by default.
AcharyaSongs would need to ask Bhanu Swami Maharaj for its own permission. That his translations
are commercially published books strengthens this reading rather than weakening it.

**What is verified vs. what is a judgment call.** Verified: the note's text, and that the grant
names that project. Not verified, and not for this document to decide: whether AcharyaSongs may
redistribute those translations. That is the owner's call, ideally after simply asking — the note
records a request that was granted graciously once already.

Note that `.gitignore:11-13` already asserts as settled fact that "Translations are licensed to
the original project, not redistributable", and points at this document as justification. That
assertion is directionally consistent with the note, but it was written before anyone read the
note. It is a reasonable default, not a finding.

### What this means for the Android app

The extracted corpus now includes the prayer and sloka translations that the note is about.
The public APK carries no English translations.
`packages/core/src/lyricsOnly.ts` removes translations, word meanings and the English found inside verse text (treating hyphenated Sanskrit as one word, so "am-mayāni" is not read as the English "am"), and `scripts/release.sh` stops if any translation is inside the APK.
Permission is needed only to add them, after which setting `extra.includeTranslations` in `apps/mobile/app.json` to `true` is enough.

---

## 5. Open questions

**OPEN #1 — Verse/translation mismatch.** About
193 of 2,330 records carry no `TRANSLATION` marker; some songs have more verses than translation
lines; some translations are unnumbered. Three options: (a) drop mismatched songs, (b) keep verses
and leave translation empty, (c) pair positionally and accept drift.

*Recommendation: (b).* Dropping removes devotional text over a formatting defect. Positional
pairing silently attaches the wrong English meaning to a verse of scripture, and a reader has no
way to detect it — an absent translation is honest, a wrong one is not.

**RESOLVED — implemented as (b)** in `parseBody` and `pairSong` (`packages/core/src/pairing.ts`),
with `Song.translationMissing` for songs that carry no translation at all. The owner can still
override the policy. The "193 of 2,330" figures above are the original estimates; the parsed
numbers are in §2 (208 songs with no translation, 62 texts where counts disagree).

**Parsing follow-ups still open** (from the developer's fix report; the approved pairing rules are in §3, and none of these has been approved or done):

- **Songbook refrain before `Text 1` is dropped.**
  Six songbook songs carry a "(refrain)" between the song heading and `Text 1`, and `parseSongbookBody` ignores everything before the first `Text` marker, so the refrain is lost.
  Examples: `5-hare-krsna-hare-krsna-krsna-krsna-hare-hare`, `7-nitai-ki-nama-eneche-re`, `8-elo-re-gaurangacanda-preme-elothelo`, `1-jagannatha-suta-mahaprabhu-biswambhara`.
  Proposed fix: treat that lead as a block keyed 0 and run it through the same gloss and English split.
- **A lecture transcript shows as verse 1 on 119 Prabhupada recordings.**
  They open with a transcript ("Prabhupada: ...") before `(1)`.
  It now appears as an unnumbered first row instead of colliding with verse 1, but it is still presented as lyric.
  The fix report counts 119; a narrower test on the extracted data finds 63, so the true number should be measured when this is fixed.
- **`1-abhinna-madana` verse 3 is still English.**
  Its sentence has 3 listed English words in 34 (8.8%), just under the 10% cut-off for a paragraph that opens a block.
  Lowering the cut-off or adding "like" and "an" to the word list would catch it, and needs approval first.
- **`sri-gurv-astaka-9` has two verse 7s.**
  The source numbers two stanzas "(7)", so the page has two elements with `id="verse-7"`.
  It is the only song with duplicate verse numbers (confirmed in the extracted data); a source-correction table in the extractor would fix it.

**OPEN #2 — Commit the corpus, or fetch it at setup?** *Still open.* Currently gitignored
(`packages/corpus/data/` and `.cache/` in `.gitignore`) on the provisional assumption that it is not
redistributable. Depends entirely on §4. Public-domain lyrics could be committed even if
translations cannot. The repo is public and carries no corpus data; licensing of the corpus is unresolved.

**OPEN #3 — The bundle URL is content-hash-pinned.** *Mitigated, not solved.* `extract.ts` caches
the download to `packages/corpus/.cache/bundle.js` and checks it against the pinned SHA-256 from §2
(warning, not failing, on a mismatch). With the cache present extraction is reproducible. The URL
itself (`index-WsiKjwYF.js`) will still 404 after `vsnectar` redeploys, so a fresh clone with no
cache would fail. The cache is gitignored, so it lives only on machines that have already run
extraction.

**OPEN #4 — `extract.ts` plans to `eval` a remote bundle.** **RESOLVED.** `extract.ts` uses
`scanBalanced` to find literal boundaries and a hand-written literal parser to read them; there is
no `eval`, so no third-party code runs on a contributor's machine. The original concern is kept
because it is why the parser is hand-written.

**OPEN #5 — Hotlinking other people's bandwidth.** *Still open.* Recomputed on 2026-12-29.
The extracted corpus references 1,525 recordings (949 on ISKCON Desire Tree, 569 across six Cloudflare R2 buckets, 7 elsewhere), at 1,518 unique URLs.
The earlier count of 1,466 MP3 URLs in the bundle appears to have missed the files ending `.MP3`.
A popular rebuild spends the R2 owner's egress budget without asking.
Needs a position: mirror, self-host, ask, or at minimum attribute prominently.

**OPEN #6 — User data.** **DECIDED for now:** everything is local to the device (the browser on the web). Follows, playlists,
learned listening taste (`taste`, see "Listening model") and recents live in `localStorage` under one key, `acharyasongs.listener` (`ListenerProvider.tsx:20`), behind
`packages/client/src/listener/ListenerProvider.tsx`; reader preferences are in `packages/client/src/reader/ReaderPrefsProvider.tsx` under `acharyasongs.reader`.
Both go through the `KeyValueStore` interface (`packages/client/src/storage.ts`), which guards every read and write, since storage throws in private windows; the web's implementation is `apps/web/src/platform/webStorage.ts`. Stored JSON is treated as untrusted and each field is guarded on read (`persisted.ts`). No accounts, no sync, no backend.
Revisit only if cross-device sync is wanted, in which case the original's Drive `appDataFolder`
approach is the model to weigh.

**OPEN #7 — Unmodelled content kinds.** **RESOLVED.**
Prayers and slokas are extracted from region `hj` as `Song`s with a `kind`, and the temple songs, ashtakams and pranama mantras are `Collection`s of existing songs.
Their translations fall under §4, so the public app carries only the original text.

---

## 6. Immediate next steps

The original list (`git init`, implement the extractor, scaffold the web app) is done. What is
genuinely open now:

The web app is feature-complete, so the remaining work is decisions and follow-ups rather than features:

1. **Licensing and permission (§4).** Ask Bhanu Swami Maharaj for AcharyaSongs' own permission if
   sloka and prayer translations are ever wanted, and investigate where the bhajan translations came
   from. The repo is public, and the Android app ships without translations, so permission is needed only to add them.
2. **Audio hosting (OPEN #5).** Choose between mirroring, self-hosting, asking, or prominent
   attribution before any public launch.
3. **Later work.** Possible additions: Hindi, Telugu and Nepali lyrics, offline downloads, covers for prayers, and playlists on the web.
4. **Corpus distribution (OPEN #2).** Depends on 1; public-domain lyrics may be committable on their
   own.
5. **Parsing follow-ups (OPEN #1).** The dropped songbook refrains, the Prabhupada lecture transcripts shown as verse 1, the `1-abhinna-madana` cut-off and the duplicate "(7)" in `sri-gurv-astaka-9`.
   Each needs the owner's approval of the rule before it is changed.
   The public Android app removes English found in verse text, so the lecture transcripts do not show there.
6. **The Android app.** Version 0.3.1, which updates from inside the app, is [released](https://github.com/dev-arctik/acharyasongs/releases/tag/v0.3.1) and still needs a test on a real phone. Bundling everything but the recordings in the APK awaits the owner's confirmation.
   Structure, build order, signing, releases and in-app updates are in [planning/mobile-app.md](planning/mobile-app.md).
7. **SSR and discoverability,** only if the app goes public (see "Why not Next.js").

## 7. Roadmap

The web app (React + Vite) is built first.
The Android app comes next, on Expo SDK 58, reusing `packages/core`, `packages/client` and `packages/tokens`.
It is open source on GitHub, never on the Play Store, with a signed APK on each GitHub Release and an in-app update check ([plan](planning/mobile-app.md)).
iPhone listeners use the web app, because iPhone apps cannot be installed or updated from GitHub.
Nothing beyond that is decided.
