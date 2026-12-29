<!-- CONTRIBUTING.md
     How to set up, where a change belongs, and what must pass before a pull request.
     Conventions in depth live in CLAUDE.md and .claude/skills/acharyasongs-web; this file is the short version. -->

# Contributing to AcharyaSongs

## Set up

Follow the Setup section of the [README](README.md). `pnpm extract` has to run once before either app has anything to show.

## Where a change belongs

| You are changing | Put it in |
|---|---|
| How something is decided: ordering, search, pairing, queues, taste | `packages/core`, with a test |
| Loading, saved state or playback that both apps need | `packages/client` |
| A colour, size or spacing value | `packages/tokens` and `apps/web/src/styles/tokens.css` together; a test compares them |
| What a screen looks like | `apps/web` or `apps/mobile` |
| Song covers, portraits, theme art, or how songs are read from the source | `packages/corpus` |

## Before you open a pull request

```bash
pnpm typecheck && pnpm test && pnpm lint:kit
```

All three must pass. Branch from `main`, keep a pull request to one subject, and say what changed and why. Ask in an issue before adding a dependency.

## What not to send

- **Song texts or translations.** They belong to their publishers and are never committed; `packages/corpus/data/` is ignored for that reason. If a verse or translation looks wrong, open an issue naming the song.
- **Photographs you have no right to publish**, or a generated likeness of a real person. See [`packages/corpus/singers/README.md`](packages/corpus/singers/README.md).

By contributing you agree that your work is released under the [MIT licence](LICENSE).
