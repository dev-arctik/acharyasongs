<!-- apps/web/README.md
     Orientation for the AcharyaSongs web app: how to run it, where things live, and the few rules that keep it working.
     Detail lives in docs/overview.md and the acharyasongs-web skill; this file points there rather than repeating it. -->

# AcharyaSongs — Web

The reader and listening app. React 19 + Vite + TypeScript + Tailwind v4, client-rendered, no backend. The corpus is static JSON built by `packages/corpus` and served from `public/data`, which is a symlink to `packages/corpus/data`.

## Run it

From the repo root:

```bash
pnpm install
pnpm extract   # builds the corpus JSON; the app has nothing to show without it
pnpm dev
```

`pnpm build` typechecks and builds; `pnpm lint:kit` scans `src/` for convention violations.

## Where things live

| Path | What |
|---|---|
| `src/App.tsx` | The shell: providers, nav, routes, and the player bar outside the router outlet |
| `src/routes/` | One file per page — home, song, songs, search, library, books, performers, composers, credits, `/ui-kit` |
| `src/platform/` | What only a browser has, behind the interfaces in `packages/client`: the single `<audio>` element, Media Session, `localStorage` |
| `src/features/player/` | The player bar, the full player, the queue and the sleep menu |
| `src/features/song/`, `verse/` | The song page: singer strip, reader toolbar, verse and translation layout |
| `src/components/` | Kit primitives, grouped the way `/ui-kit` groups them (actions, containment, navigation…) |
| `src/styles/tokens.css` | The two-layer token system: primitives, then the semantic tokens components use |

Song loading, follows and likes, reading preferences and the player itself are in `packages/client`, shared with the mobile app. Covers, portraits and theme art are in `packages/corpus` and arrive through `pnpm extract`.

## The rules that matter

- **No logic here.** Ordering, pairing, search, queue transitions and folding live in `packages/core`, tested, so the mobile app reuses them unchanged.
- **One `<audio>`, in `src/platform/webAudio.ts`.** Playback must survive navigation; never create audio inside a route or component.
- **Semantic tokens only**, composed from kit primitives. A missing token or primitive gets built on `/ui-kit` first.
- **Never pair a verse with a translation by position.** A missing translation shows as missing.

The full set is in [`.claude/skills/acharyasongs-web/SKILL.md`](../../.claude/skills/acharyasongs-web/SKILL.md); corpus facts and open questions are in [`docs/overview.md`](../../docs/overview.md).
