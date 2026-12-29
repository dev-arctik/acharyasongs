<!-- CLAUDE.md
     Project instructions for Claude Code sessions in the AcharyaSongs monorepo: commands, where things live, the rules that keep it working, and how the listening model and painted covers work.
     Detail lives in docs/overview.md and the acharyasongs-web skill; this file points there rather than repeating it. -->

# AcharyaSongs

A lyrics-first listening app for the songs of the Gaudiya Vaishnava acaryas: one song, many voices. Read `docs/overview.md` before any non-trivial task; it holds the corpus facts, data model, licensing position and open questions.

## Commands

pnpm is a local dev dependency, so call it through `./node_modules/.bin/pnpm` unless it is on PATH.

| Command | What |
|---|---|
| `pnpm extract` | Rebuild the corpus into `packages/corpus/data/` (also copies covers, portraits and theme art, and writes `covers.json` and `collections.json`) |
| `pnpm dev` | Run the web app on port 5173 |
| `pnpm --filter @acharyasongs/mobile android` | Build and run the Android app on a phone or emulator |
| `scripts/release.sh --dry-run` | Build and check a release APK without publishing |
| `pnpm test` | Core and token tests (vitest) |
| `pnpm typecheck` | Typecheck every package |
| `pnpm lint:kit` | Audit `apps/web/src` and `packages/client/src` against the conventions |

Run `typecheck`, `test` and `lint:kit` before every commit; all three must be clean.

## Layout

| Path | What |
|---|---|
| `packages/core` | Every piece of logic, pure TS with tests, shared by the web and phone apps |
| `packages/client` | The React layer both apps share: song loading, listener state, reading preferences, the player. No browser or phone APIs; those come in through adapters (`storage.ts`, `player/audioEngine.ts`) |
| `packages/tokens` | Colours, type and spacing as data for the phone; a test fails if it differs from the web's `tokens.css` |
| `packages/corpus` | The extract script; `data/` and `.cache/` are gitignored. `covers/`, `singers/` (portraits) and `art/` (one image per theme) are committed and published into `data/` |
| `apps/web` | React 19 + Vite + Tailwind v4 + React Router 7; presentation only, with its browser adapters in `src/platform/` |
| `apps/mobile` | Android app (React Native, Expo SDK 58); presentation only, with its phone adapters in `src/platform/`. Running and releasing it: `apps/mobile/README.md` |

## Rules

- **Logic lives in `packages/core`, with a test.** The web app composes; it never parses, sorts, scores or pairs. Web work follows the `acharyasongs-web` skill in `.claude/skills/` (kit primitives only, semantic tokens only, four states, one `<audio>` in `src/platform/webAudio.ts`).
- **Never commit corpus text.** Song texts and translations are licensed to the source project; `packages/corpus/data/` and `data-lyrics-only/` stay gitignored. Painted covers are our own work and are committed; their briefs quote the translations, so they are gitignored and stay on the owner's computer.
- **Ask before adding or upgrading a dependency.** This repository is public, so whatever is pushed is published: no personal email, song translations or keys in a commit.
- **The public app carries no English translations** until their owners agree. `extra.includeTranslations` in `apps/mobile/app.json` decides it, `lyricsOnly.ts` in core removes them, and `scripts/release.sh` refuses an APK that still has any.
- **The mobile app ships through GitHub Releases, never an app store.** Installed apps check GitHub for a newer version, download it themselves and open Android's Update screen (`modules/app-installer`, a small native module of our own). The user's public `dev-arctik/hundi` repo is the pattern to follow.
- **Docs under `docs/` are written through the `global-doc-master` agent.**
- **Merging:** PRs into `main` use a merge commit (no squash or rebase), and branches are kept after merging unless the user asks to delete them.

## Listening model

How the app learns taste, all in `packages/core`:

- `taste.ts` classifies each play from real playing time, never the playhead.
  - **Listen:** 30 seconds, or half of a short track.
  - **Skip:** moving to another track within 15 seconds.
  - **Neutral:** anything else, including reaching the end after a seek.
  - `listenedInTick` checks each playhead move against the wall clock, so seeks count for nothing and late updates from a locked phone still count.
- **Stored signals:** per singer, listens and skips (both on a 30-day half-life; a singer's score is listens minus skips). Per song, the listener's verdict on each voice; negative verdicts fade on a 10-day half-life.
- **What reads them:**
  - `ordering.ts` picks a song's first voice and weights shuffle toward favoured singers (followed, plus the top 5 listened, with a 30% random discovery slice).
  - `similarity.ts` suggests similar singers.
  - `home.ts` decides the home page: shortcuts, shelves and quick shuffles. `explore.ts` finds "Because you listen to".
- **Before changing weights:** re-check them against a simulated listener on the real corpus. Srila Prabhupada is the only voice on 188 of the 458 songs with their own recordings, and a rule that looks fine in unit tests can let him inflate into the favourites.

## Songs, prayers and lists

- `Song.kind` is `song`, `prayer` or `slokas`. Prayers and slokas come from scripture, and each verse carries its reference (`Verse.ref`, "SB 1.8.18").
- `Song.recordedAs`: a songbook text with the same words as a recorded song borrows its recordings and cover. `sameWords.ts` finds the match, and singer totals leave borrowed ones out.
- Anything the app picks by itself (shuffle, suggestions, home shelves) must pass `isMixable` in `collections.ts`, so no Gita chapter lands among bhajans and no song comes round twice.
- `packages/corpus/src/collections.ts` holds the source's own lists (temple songs, ashtakams, pranama mantras). Do not invent moods or albums; listeners make their own playlists (`playlists.ts`).
- On the phone a tap on a song plays it, and the three dots hold everything else. Search puts songs that play first. The phone design follows Spotify; its icons are drawn by `apps/mobile/scripts/draw-icons.py`.

## Painted song covers

- `packages/corpus/covers/<slug>.jpg`: one per song with its own recordings (458), 768px square JPEG. The prayers and Gita chapters have none yet.
  - Resize with `sips -Z 768 -s format jpeg -s formatOptions 78`.
  - The extract copies covers into `data/covers/` and maps each song to its picture in `covers.json`. `CoverArt` shows theme art only for a song with no cover.
  - After adding covers run `python3 packages/corpus/scripts/cover-colors.py` (needs Pillow): it picks each page's colour into `covers/colors.json`, which is committed.
- `packages/corpus/covers/briefs/<slug>.txt` (gitignored): the prompt for each cover, written after reading the song's translation.
  - Sections: USE, MEANING, SUBJECT, COMPOSITION, MOOD/PALETTE, then the shared STYLE block.
  - Generated with the `codex-image-bridge` skill (1024x1024, 4–6 minutes each).
- Content rules the user set:
  - Show what the song means, not scenery or abstraction. A figure is the subject at full size, never a speck in a landscape. Object still-lifes are rare.
  - Deities yes, acaryas no.
  - Every brief carries the anatomy rule: exactly two arms per figure, each hand given a job, and no hand touching another figure.
- Review before accepting:
  - Zoom in and count every figure's arms and hands; image models add extra ones.
  - When showing covers to the user, label each image with its song and what it depicts.
