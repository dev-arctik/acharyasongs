<!-- docs/planning/mobile-app.md
     Plan for the Android app: its structure and build order, and how it is released and updated through GitHub Releases.
     The release and update design is adapted from dev-arctik/hundi; the open questions at the end were still open at the first public release, and none blocks development. -->

# Feature: Android app, released and updated through GitHub

**Version:** v1.0
**Status:** Draft
**Type:** Feature Spec
**Created:** 2026-12-29
**Last Modified:** 2026-12-29

---

## Problem Statement

AcharyaSongs needs an Android app that keeps playing with the screen off and keeps the lyrics readable offline.
The app is open source on GitHub and never goes on the Play Store.
Installed copies therefore have to find new versions themselves and install them over the old one without losing follows, likes or listening taste.

## Goals and success criteria

- Every version is a GitHub Release with a signed APK that downloads without a GitHub account.
- An installed app notices a newer release and offers it.
- Installing the new APK over the old one keeps all on-device data.
- One command publishes a release and refuses to publish a wrong build.
- Done means: install version N from GitHub, publish N+1, see the banner, download, install over N, and find the same follows, likes and taste.

## Decisions (made by the owner)

| Area | Decision |
|---|---|
| Distribution | Open source on GitHub, never the Play Store, one GitHub Release with a signed APK per version |
| Model | The owner's public repo [dev-arctik/hundi](https://github.com/dev-arctik/hundi) |
| Platform | Android only |
| Stack | Expo SDK 58, Expo Router, expo-audio |
| Shared code | `packages/core`, `packages/client`, `packages/tokens` |
| Repository | One public repo, [dev-arctik/acharyasongs](https://github.com/dev-arctik/acharyasongs), where all work and releases happen |
| Translations | The public app has no English translations until there is permission to include them |
| Attribution | The app and the README say it is inspired by Vaishnava Songs |

iPhone apps cannot be installed or updated from GitHub the way Android apps can, so iPhone listeners use the web app.

## Structure

```
apps/mobile/
├── app/                 Expo Router screens, composition only
├── assets/              app icon (a lotus drawn for this app), the control icons and the silent clip the player uses
├── modules/             app-installer, the app's own small Expo module that installs updates (since 0.3.1)
├── plugins/             what prebuild adds: the bundled corpus and release signing
├── scripts/             pack-corpus.mjs, which gathers what a release APK carries, and draw-icons.py
└── src/
    ├── components/      shared presentation
    ├── features/        home, menu, navigation, people, player, playlist, search, song, updates
    ├── platform/        storage, audio, corpus source, installed version, update installer
    └── theme/           current colours from packages/tokens
```

Logic stays in `packages/core` with tests, as for the web app.

The tabs are Home, Songs, Search and Library.
`app/(tabs)/(home,songs,search,library)/` holds the pages every tab can open: singers, acaryas, songbooks, ready-made lists, playlists, saved songs, a song, and About with the credits.
The full player, the full-screen lyrics and the Up next queue open above the tabs.
The home page's rules are in `packages/core` (`home.ts`, `tiles.ts`, `credits.ts`) with `packages/client/src/browse/useHome.ts`, and the web's Home and Credits pages use them too.
Playlists exist only on the phone so far, though their rules are in `packages/core` (`playlists.ts`).
Both apps hide the 9 of 19 songbooks for which the source has no text (`booksWithSongs`).

### Screen design

The phone app is designed after Spotify, a design first released in 0.3.0.

- Page headers, the player and the lyrics take a dark colour from each song's cover (`cover-colors.json`, `packages/client/src/data/covers.ts`); page headers stay plain in day mode.
- A mini player rests on the tab bar and opens the full player, which holds the controls and, below them, a lyrics card, the other voices and a card about the singer.
- The lyrics card opens full-screen lyrics. No line is highlighted as it is sung, because the source has no timing data.
- A tap on a song plays it, and the three dots open the song menu: save, add to playlist, play next, add to queue, the singer and the song page.
- Shuffle is a lasting mode of the queue (`packages/core/src/queue.ts`).
- Home opens with shortcuts, Search with cards for the ready-made lists, singers, acaryas and songbooks, and Library lists saved songs, playlists and follows.
- React Native cannot show SVG without a native library, so `apps/mobile/scripts/draw-icons.py` draws the icons into `assets/icons` as PNGs.

### What the phone implements

| Interface | Defined in | Used by |
|---|---|---|
| `KeyValueStore` | `packages/client/src/storage.ts` | Listener state and reading preferences |
| `AudioEngine` | `packages/client/src/player/audioEngine.ts` | `PlayerProvider` |
| `NowPlayingControls` | `packages/client/src/player/audioEngine.ts` | Lock screen and headset buttons |

`PlayerProvider` takes the engine and the controls as props, so queue, sleep timer and listen tracking behave the same as on the web (`apps/web/src/App.tsx:54` shows the web wiring).

Two constraints shaped the phone side:

- `KeyValueStore.getItem` is synchronous, so the phone storage behind it reads files synchronously (`src/platform/phoneStorage.ts`).
- `NowPlayingControls` expects next and previous, and on Android `expo-audio` shows those only for its `AudioPlaylist`, not for a single `AudioPlayer`. The phone engine therefore keeps one playlist, with the song between two silent clips (`src/platform/phoneAudio.ts`).

### Current state

The app is on `main`, with package id `com.acharyasongs.app`.
Version 0.3.1, `versionCode` 5, was [released publicly](https://github.com/dev-arctik/acharyasongs/releases/tag/v0.3.1) on 2026-12-29, signed with the app's own key and without translations.
It adds updating from inside the app.
Version 0.3.0, `versionCode` 4, released the same day, contains the Spotify-style redesign, listener playlists, prayers and slokas, the ready-made lists, borrowed recordings and grouped search.
The first public release was 0.2.0, `versionCode` 3, on the same day.
The first release's public download was installed on an emulator, played a song, and its update check works against the real repo.
The app has been tested on an emulator only, not yet on a real phone.
The owner created the signing key on 2026-12-29; it is kept outside the repo and backed up by the owner.

Before the first release, a release-mode APK signed by the debug key was tested on an emulator:

- It opens in about half a second.
- Reading, search and pictures work in airplane mode, and playing a recording offline says "Couldn't load".
- The lock-screen controls and picture work.
- The update banner, Download, Skip and the manual check work against the releases of `dev-arctik/hundi` as a stand-in.
The package id must not change after the first release, because Android treats a different id as a different app.

## Content delivery

Hundi ships no content, so this part has no model to copy.

Everything except the recordings is inside the APK, covers included, so reading, search and pictures work offline.
This was settled by building it, not by the owner, and **still awaits the owner's confirmation** because every update downloads all of it again.
It replaces the earlier proposal to load covers from the public repo's GitHub Pages, so no Pages hosting and no separate cover address is needed.

| Content | Where it lives |
|---|---|
| Original lyrics including prayers and slokas, search indexes, ready-made lists, cover colours, portraits, theme art | Inside the APK |
| English translations and word meanings | Left out while `extra.includeTranslations` is `false` |
| Painted covers, resized from 768px to 640px (about 31 MB, from 118 MB) | Inside the APK |
| Recordings | Always streamed |

The first release's arm64 APK was 65 MB (Hundi's, without content, is 57 MB).

How it works:

- `apps/mobile/plugins/withBundledCorpus.js` runs `apps/mobile/scripts/pack-corpus.mjs` on every release build, which packs `packages/corpus/data/` into the gitignored `apps/mobile/.corpus/`.
- `pnpm extract` must have run first, because `packages/corpus/data/` is gitignored.
  It also writes `packages/corpus/data-lyrics-only/`, which the packing script lays over the full corpus while translations are left out.
- `packages/core/src/lyricsOnly.ts` removes translations, word meanings and the English found inside verse text, such as transcripts of talks and purports.
- The app hides its translation controls through `HAS_TRANSLATIONS` in `apps/mobile/src/platform/appInfo.ts`.
- Setting `extra.includeTranslations` in `apps/mobile/app.json` to `true` is all it takes once permission exists.
- The covers are resized with `sips`, which only macOS has, so a build elsewhere packs them at full size.
- `apps/mobile/src/platform/corpusSource.ts` reads `asset:///corpus` in a release and the Metro server on the Mac in development.

## Build order

| Step | Scope | Proves |
|---|---|---|
| 1 | Song list and lyrics | Corpus loading on the phone, IAST and Bengali rendering, bundled JSON on Android |
| 2 | Player | `AudioEngine`, `NowPlayingControls`, background playback |
| 3 | Search and library | Search index load, `KeyValueStore` |
| 4 | Home | Parity with the web rules in `packages/core` |
| 5 | Updates and first release | Signing, update check, release script |

The update check must be in the first published APK, because a build without it cannot tell its users about later versions.

## Update check

This applies from 0.3.1.
Version 0.3.0 and earlier check on start at most once every 24 hours and open the download in the browser, so those users install 0.3.1 through the browser one last time.

```
  maintainer's Mac          public repo                  phone
  ────────────────          ───────────                  ─────
  release script                                  on every start, and on return
    checks, build, verify ──publish──> Release <──GET /releases/latest── (at most hourly)
                            vX.Y.Z               newer? show banner
                            signed APK <──────── Update: download to cache (progress, Cancel)
                                                 check SHA-256 and package name
                                                 Android's Update screen ──> installed over old app

                                                 no valid digest, or a failure ──> browser
```

GitHub's latest release is the update feed and the download host, so there is no server to run.
The app downloads and checks the file itself, but the listener confirms every update on Android's own screen, and Android refuses one that is not signed with the app's key.

### Rules

- **FR-001:** On every start, and on coming back to an app that is still open at most once an hour, the app requests `https://api.github.com/repos/<owner>/<public repo>/releases/latest`.
  The repository is `extra.releaseRepo` in `apps/mobile/app.json`, set to `dev-arctik/acharyasongs`, and while it is empty nothing is checked or offered.
  After a 403 or 429 the app waits an hour (`refusedAt`) before checking by itself again, and even a start respects this.
- **FR-002:** **Check for updates** runs the same check on demand and ignores both waits.
- **FR-003:** The `vX.Y.Z` tag is compared with the installed version.
- **FR-004:** A newer version shows a banner with **Update** and the download size, and **Skip this version**.
- **FR-005:** A found release is stored, so the banner survives a restart, and is cleared once the installed version catches up.
- **FR-006:** **Update** downloads the APK into the cache folder, showing progress and **Cancel**, and then opens Android's Update screen, which installs it over the old app, keeping follows, likes and taste.
  - The APK's size and SHA-256 come from the GitHub asset's `size` and `digest`, and without a valid pair the banner shows **Download**, which opens the browser.
  - The native module opens the Update screen only if the file's SHA-256 matches and its package name is the app's own, and Android itself enforces the signing key.
  - The app holds `REQUEST_INSTALL_PACKAGES`, and Android asks the listener once to allow it, then forgets the update, so the app reopens it when they return.
  - A downloaded APK is reused if the listener backs out of the Update screen, and is deleted once installed.
  - After a failure the app offers **Try again** and **Use the browser**.
- **FR-007:** Only links under `https://github.com/<owner>/<public repo>/releases/` are ever downloaded or opened, including links read back from storage.
- **FR-008:** The check is a plain `GET` that sends nothing about the user.
- **FR-009:** Automatic checks that are offline or fail stay silent.

The check needs no login, so it works only once the repo holding the releases is public.
A private repo answers 404, which Hundi's code treats as "up to date", so a misconfigured release would look healthy.
The first release must be tested from a phone.

| Response | Result | Counts as a check | Holds back automatic checks |
|---|---|---|---|
| Newer release | Available | Yes | On return only, for an hour |
| Same or older release, or 404 | Up to date | Yes | On return only, for an hour |
| 403 or 429 (rate limit) | Failed | No, sets `refusedAt` | Starts and returns, for an hour |
| Timeout, offline, other error, unreadable JSON | Failed | No | No |

### Where the code goes

| Part | Location | Hundi source |
|---|---|---|
| Version comparison, release parsing, link and digest checking, check timing, size and progress figures | `packages/core`, with tests | `src/core/semver.ts`, `src/updates/releaseCheck.ts` |
| Fetch with timeout, stored state, download and install flow, banner, manual check | `apps/mobile/src/features/updates/` (`updates.ts`, `UpdateAction.tsx`, `UpdateBanner.tsx`, `UpdateCheck.tsx`) | `src/updates/useUpdateCheck.ts`, `src/components/UpdateBanner.tsx` |
| Download into the cache | `apps/mobile/src/platform/appInstaller.ts` | None |
| SHA-256 and package name checks, Android's Update screen, the install permission | `apps/mobile/modules/app-installer/`, a small local Expo module that adds no new library | None |
| Installed version and release repo | `apps/mobile/src/platform/appInfo.ts` | `src/updates/appVersion.ts` |

Stored state holds the last check time, the last refusal time, the found release and the skipped version, and is checked field by field on read like `packages/core/src/persisted.ts`.

On an Android 15 emulator, a build labelled 0.2.9 updated itself to the public 0.3.0.
The in-app update has not been verified on a real phone.

## Signing

- The app gets its own keystore, created by the owner and kept outside the repo.
- Its path and passwords go in `~/.gradle/gradle.properties`, for example as `ACHARYASONGS_UPLOAD_STORE_FILE`, `ACHARYASONGS_UPLOAD_STORE_PASSWORD`, `ACHARYASONGS_UPLOAD_KEY_ALIAS` and `ACHARYASONGS_UPLOAD_KEY_PASSWORD`.
- `apps/mobile/plugins/withReleaseSigning.js` adds the signing config, because `android/` is generated by prebuild.
- Release builds never fall back to the debug key.
- Losing the keystore or its password means nobody can update without uninstalling, so back both up before the first release.
- Every build handed to another person is signed with this key, because switching keys later forces an uninstall.

## Release script

`scripts/release.sh`, in the style of Hundi's, takes a release notes file.
The version and `versionCode` in `apps/mobile/app.json` are bumped together in one commit before it runs.
The runbook is in [apps/mobile/README.md](../../apps/mobile/README.md#release-it).

1. Stop unless the branch is `main`, the tree is clean, `extra.releaseRepo` is set and the certificate fingerprint is filled in.
2. Stop unless the version is newer than the latest release and the tag is unused.
3. Run `pnpm typecheck`, `pnpm test` and `pnpm lint:kit`.
4. Stop unless the corpus has been extracted, then run `expo prebuild`.
5. Build an `arm64-v8a` release APK, which packs the corpus.
6. Verify the APK: a valid signature matching the pinned certificate fingerprint and not the debug key, the expected version and `versionCode`, only `arm64-v8a` libraries, and every song present.
   While translations are left out, it also reads the APK back and stops if any translation is inside.
7. Push `main`.
8. Create the GitHub Release with the APK, the notes and SHA-256 checksums.

`--dry-run` stops before anything is pushed or published.
The signing key's public fingerprint is pinned as `EXPECTED_CERT_SHA256` in the script.
The script also refuses a `versionCode` that is not higher than the released one, read from the public repo at the latest tag.
The arm64-only build does not install on 32-bit phones, and the release notes say so.

Every release in the public repo carries an APK, because `/releases/latest` is what the app reads.

## One public repo

All work and releases happen in the public repo `dev-arctik/acharyasongs`.
The former private repo is kept read-only as a backup, `dev-arctik/acharyasongs-archive`.

The painted covers, portraits, code, docs and MIT licence are public.
No licence exists for 38 of the 50 portraits, which are used with attribution only; by the owner's decision they are published, each with its credit, and the credits page promises to take any down on request.

Git does not track these, which stay gitignored on the owner's computer:

- The corpus data
- The cover briefs, `packages/corpus/covers/briefs/`
- `playwright-screenshots/`
- `docs/planning/singer-photo-worklist.json`

## Testing

- [ ] Unit: version comparison, including the `v` prefix and pre-release tags.
- [ ] Unit: release parsing with a draft, a pre-release, no APK and malformed JSON.
- [ ] Unit: link checking against other hosts, other repos, `http`, ports, usernames and encoded `..`.
- [ ] Unit: the check timing, including the wait after a refusal and a clock moved backwards.
- [ ] Device: offline start stays silent and reading works.
- [ ] Device: skip a version, then see a newer one.
- [ ] Device: install N+1 over N and confirm follows, likes and taste survive.

## Risks

| Risk | Mitigation |
|---|---|
| Lost keystore | Offline backup before the first release |
| Stored data becomes unreadable after an update | Only add fields, and keep the `persisted.ts` guards tolerant of old shapes |
| Translations get into a public APK, which cannot be called back | `scripts/release.sh` reads the APK back and stops if any is inside |
| A bad release | Android refuses a lower `versionCode`, so fix forward with a new release |
| Google developer verification | See below |

Google's [developer verification](https://developer.android.com/developer-verification) does not affect APKs installed from GitHub today: since 30 September 2026 it covers only installs from participating stores in Brazil, Indonesia, Singapore and Thailand.
Google says it will cover all apps on certified Android devices in 2027, without a date for each country.
From then the owner has these choices, as described in Google's [FAQ](https://developer.android.com/developer-verification/guides/faq) and checked on 2026-12-29:

| Choice | Cost to the owner | What listeners do |
|---|---|---|
| Full distribution account, with the package name and signing certificate registered | $25 and identity verification | Install as they do today |
| Limited distribution account | Free, no government ID, at most 50 devices | Approve the app on their device first |
| Stay unregistered | None | Turn on Android's advanced flow once, which includes a one-day wait. Without it, updates fail too |

The full account is the only choice that keeps installs and updates simple for a public audience.
Registration needs the signing key, which is one more reason never to lose it.

## Open questions

These were still open at the first public release, and none blocks development.

- [ ] **Permission for the translations.** It is needed only to add translations, so it does not block the first release ([overview §4](../overview.md#4-corpus-provenance-and-licensing)).
- [ ] **Audio hosting.** Every recording is hotlinked from other people's hosts ([overview OPEN #5](../overview.md#5-open-questions)).
- [x] **The public repo's name.** `dev-arctik/acharyasongs`.
- [x] **Portraits.** By the owner's decision, the 38 portraits that have no licence ship, each with its credit.
- [ ] **Content delivery.** Is bundling everything but the recordings accepted, given that each update downloads it all again?
- [x] **Signing key backup.** The owner confirmed on 2026-12-29 that the key and its password are backed up.
  A copy must also live off the build machine.
- [x] **Going public.** The repo is public, and the APK ships without translations.
- [ ] **Developer verification.** Not needed for the first release. Will the owner register a full account before the rules reach the listeners' countries in 2027?

## References

- Hundi: `scripts/release.sh`, `hundi-reactnative/plugins/withReleaseSigning.js`, `hundi-reactnative/src/updates/`, `docs/deployment/tester-apk-build.md`
- [docs/overview.md](../overview.md)
