<!-- .claude/skills/acharyasongs-web/references/player.md
     Architecture for an audio player that survives navigation, how to handle 1,466 hotlinked
     third-party MP3s, queue semantics, and transport accessibility. -->

# Player — Persistent Audio

Read when: touching anything that plays, pauses, seeks, selects a singer, or renders the player bar.

## Contents

- The constraint
- Where the player lives
- State shape
- Hotlinked audio fails — plan for it
- Queue and singer semantics
- Media Session
- Transport accessibility
- Anti-patterns

---

## Two players, not one

The mini bar and the full screen are one feature in two states, and every listening app
converged on the pair for the same reason: a bar has room to say what is playing but not to
control it properly. The bar carries identity and one action; tapping it opens the full player.

**The full player's layout follows the hand, not the page.** Around half of phone use is
one-handed and the thumb arcs across the bottom third, so the order down the screen is:

```
   dismiss            top      rare, and deliberately awkward
   artwork            middle   looked at, never touched
   title / singer     ↓        read, occasionally tapped
   scrubber           ↓        touched sometimes
   transport          bottom   touched constantly — centred, largest
   repeat / sleep     bottom   set once per session
```

Frequency of use increases down the screen. The primary control is the largest and sits where
the thumb already rests; the destructive one sits furthest from it.

---

## The constraint

"A player that keeps playing as you browse" is a headline goal of this rebuild. That is an
**architectural** requirement, not a feature to bolt on: an `<audio>` element stops when it unmounts,
and a route change unmounts route components.

```
   WRONG                              RIGHT

   <Routes>                           <PlayerProvider>      ← state + the one <audio>
     <SongRoute>                        <AppBar/>
       <audio/>   ← dies on nav          <Routes>
     </SongRoute>                          <SongRoute/>     ← renders controls only
   </Routes>                            </Routes>
                                        <PlayerBar/>        ← persistent, outside Routes
                                      </PlayerProvider>
```

The `<audio>` element and the state that describes it are mounted **above** the router outlet, once,
for the lifetime of the app. Route components dispatch intents (`play(recording)`) and read state.
They never own the element.

---

## Where the player lives

`packages/client/src/player/PlayerProvider.tsx` owns the queue, sleep timer and listen tracking and exposes a
context; it is shared with the mobile app. The single audio element is created in
`apps/web/src/platform/webAudio.ts` and Media Session is in `webNowPlaying.ts`; both reach the provider as props
(`AudioEngine`, `NowPlayingControls` in `player/audioEngine.ts`). `App.tsx` renders `<PlayerProvider>` around the router, and `<PlayerBar>` as a sibling of the outlet.

A recording row on a song page calls `play(recording)` and reads `isPlaying(recording.id)` to render
its own state. It does not create an element and does not hold playback state.

---

## State shape

Keep it small and derived-where-possible. This is the one piece of client state that is neither URL
state nor local component state.

```ts
interface PlayerState {
  current: { songSlug: string; recordingId: string; singer: string; url: string } | null;
  status: "idle" | "loading" | "playing" | "paused" | "error";
  positionSec: number;
  durationSec: number | null;   // null until metadata loads — the corpus has no durations
  error: string | null;
}
```

`durationSec` starts null because the source data carries none (`Recording.durationSec` in core is
`number | null`). NEVER render a progress bar that assumes a known duration — handle the unknown case
with an indeterminate or elapsed-only display until `loadedmetadata` fires.

`positionSec` updates on `timeupdate`, which fires ~4×/second. Do not put it in a context value that
re-renders the whole tree — keep it in a separate context, a ref plus subscription, or a store slice
so only the progress UI re-renders.

---

## Hotlinked audio fails — plan for it

All ~1,466 MP3s live on third-party hosts: 950 on `audio.iskcondesiretree.com`, 569 across six
Cloudflare R2 buckets belonging to the original maintainer. We control none of them.

Assume any given URL may 404, be slow, be CORS-restricted, or disappear between sessions.

| Event | Handle it by |
|---|---|
| `error` on the element | Set `status: "error"` with the singer's name in the message, and offer the next recording of the same song |
| Stalled load | Show loading in the transport after ~1s; do not leave a dead-looking button |
| No metadata | Elapsed-time only, no seek bar, until `loadedmetadata` |
| `ended` | Do not auto-advance to another singer — see below |

**Never probe every URL at page load.** 1,466 HEAD requests against someone else's bandwidth is abuse
(see `docs/overview.md` OPEN #5). Discover failures lazily, when a reader actually plays.

---

## Queue and singer semantics

A queue holds **songs**, each already resolved to one recording. That is what makes the
no-auto-advance rule coherent rather than contradictory: reaching the end of a track moves to the
next composition, never to a second performance of the same one.

Queue transitions live in `packages/core/src/queue.ts` and are tested there. Two of them are
routinely got wrong:

- **Repeat-one must not break the next button.** Replaying the same track is right when a track
  *ends* and wrong when the listener *presses next*. `advanceQueue(q, auto)` distinguishes them.
- **Previous restarts rather than skips** once you are a few seconds in. Listeners reach for it
  to hear something again far more often than to leave.

The data model is song-centric: one song, 5–10 recordings by different singers. That shapes the rest.

- **Switching singer restarts playback at 0.** The recordings are different lengths and different
  performances; carrying the position over lands the reader in an arbitrary place.
- **`ended` does not auto-advance to another singer of the same song.** Hearing the same song again
  in a different voice is not what "next" means. Stop, and keep the recording selected.
- **Browsing away does not stop playback.** That is the whole point.
- **Opening a different song does not change what is playing.** The reader may be reading one song
  while listening to another. The player bar keeps showing what is actually playing, with a link
  back to its song.
- **Only one thing plays at a time.** One element enforces this for free.

If a genuine queue (a book, a playlist) is ever wanted, that is a new decision — ask first.

---

## Media Session

Most reading happens on a phone with the screen locked. Populate the Media Session API so the lock
screen shows the song and singer and the hardware buttons work:

```ts
navigator.mediaSession.metadata = new MediaMetadata({
  title: song.title,
  artist: singer,
  album: song.book?.book ?? "Standalone",
});
```

Guard it — `navigator.mediaSession` is not universal. Wire `play`, `pause` and `stop` action
handlers; skip the track-skip handlers, since there is no queue.

---

## Transport accessibility

- Every transport control is a real `<button>` with an `aria-label` that names the action and the
  target: `aria-label="Play Doyal Nitai Caitanya, sung by HH Radhanath Swami"`.
- The play/pause button's label changes with state. Do not label it "Play/Pause".
- **Do not bind bare Space as a global play/pause shortcut.** On a page of scrolling lyrics, Space is
  page-down and readers expect that. Use an explicit control, or a non-conflicting key.
- Announce track changes once, politely: an `aria-live="polite"` region naming the new song and
  singer. Never `assertive` — it interrupts a screen-reader user mid-verse.
- The seek bar is a `<input type="range">` with `aria-valuetext` in minutes and seconds, not raw
  seconds.
- Never autoplay. A devotional text opening with sudden audio is a hostile default.

---

## Anti-patterns

- An `<audio>` element inside a route component, a recording row, or a list item.
- More than one `<audio>` element in the tree.
- `positionSec` in a context that re-renders the page on every `timeupdate`.
- A seek bar that assumes `durationSec` is known.
- Probing or preloading remote MP3s that the reader has not asked for.
- Auto-advancing to another singer on `ended`.
- Autoplay, or audio that restarts when the reader navigates.
- A play button that gives no feedback while the file loads.
