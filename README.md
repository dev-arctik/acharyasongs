# AcharyaSongs

Lyrics, transliterations, translations and recordings of the songs of the Gaudiya Vaishnava acaryas.

Inspired by [Vaishnava Songs](https://vsnectar.web.app), with thanks to everyone who built and keeps that collection. This is a separate project, not run by them.

It is a listening app built around the fact that one song has many voices. Follow the singers you love and their
recordings come first — and shuffle leans toward the songs they actually sing.

## Get the Android app

Download the APK from the [latest release](https://github.com/dev-arctik/acharyasongs/releases/latest) on your phone and open it. Android asks you to allow installs from your browser the first time. After that the app tells you when a new version is out and installs it for you, once you allow it to.

It carries the original lyrics without the English translations, which belong to their translators.

## Layout

| Path | What |
|---|---|
| `packages/core` | Types, verse pairing, preference ordering, diacritic folding, search — pure TS with tests |
| `packages/client` | The React layer both apps share: song loading, follows and likes, reading preferences, the player |
| `packages/tokens` | Colours, type and spacing as data, checked against the web's stylesheet |
| `packages/corpus` | Extract script, painted covers, singer portraits and theme art; writes `data/` (gitignored) |
| `apps/web` | The web app: React 19 + Vite + TypeScript |
| `apps/mobile` | The Android app: Expo React Native. See its [README](apps/mobile/README.md) |

## Setup

The repo pins pnpm, but the machine needs a copy to bootstrap with. It is installed as a local
dev dependency rather than globally, so nothing outside this folder is touched:

```bash
npm install                  # installs pnpm itself into ./node_modules
./node_modules/.bin/pnpm install
./node_modules/.bin/pnpm extract   # builds the corpus into packages/corpus/data
./node_modules/.bin/pnpm dev
```

Once pnpm is on your PATH, `pnpm install && pnpm extract && pnpm dev` is all you need.

> `pnpm` 9 crashes building esbuild on Node 25; the pinned version is newer for that reason.

`pnpm extract` downloads the source bundle once and caches it at `packages/corpus/.cache/`,
checking it against a pinned SHA-256. The upstream filename is content-hashed, so it will 404 when
that app redeploys — the cache is what keeps extraction reproducible.

## Scripts

| Command | What |
|---|---|
| `pnpm dev` | Run the web app |
| `pnpm extract` | Rebuild the corpus from the source bundle |
| `pnpm test` | Run the core and token tests |
| `pnpm typecheck` | Typecheck every package |
| `pnpm lint:kit` | Scan `apps/web/src` and `packages/client/src` for convention violations |

## What's in the corpus

1,392 songs across 19 songbooks, 1,362 recordings by 73 singers, composed by 54 acaryas.
Only 458 songs have audio — the 934 songbook texts are lyrics only. See
[docs/overview.md](docs/overview.md) for how the source data is shaped and where it comes from.

## On the corpus

The song texts are **not** committed to this repository. See [docs/overview.md](docs/overview.md)
for the licensing position and what is and isn't reusable.

## Conventions

Frontend work follows the `acharyasongs-web` skill in `.claude/skills/`. It holds the prime
directives, the token system, and an audit script that checks the mechanical ones. To contribute,
start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

The code is [MIT](LICENSE) © Devansh Raj. That licence does not cover the song texts and translations,
the recordings, or the photographs of singers and acaryas: those belong to their own publishers,
performers and photographers. The app's credits page names the photographers.

If something here is yours and you want it changed or taken down, open an issue and it will be.
