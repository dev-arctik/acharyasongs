// apps/web/src/features/player/SleepMenu.tsx
// The sleep timer. Unusually load-bearing for this app: devotional listening happens at night,
// and a kirtan left running until morning is the failure this prevents.
// "End of track" is offered alongside the durations because the natural unit here is a whole
// song, not an arbitrary count of minutes.

import { SLEEP_MINUTES } from "@acharyasongs/core";
import { usePlayer } from "@acharyasongs/client";


interface Props {
  onClose: () => void;
}

function SleepMenu({ onClose }: Props) {
  const { sleep, setSleep } = usePlayer();

  const choose = (next: Parameters<typeof setSleep>[0]) => {
    setSleep(next);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-label="Sleep timer"
      className="absolute bottom-full right-0 z-10 mb-2 w-56 rounded-lg border border-border bg-surface-raised p-1 shadow-overlay"
    >
      {SLEEP_MINUTES.map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => choose({ kind: "at", endsAt: Date.now() + m * 60_000 })}
          className="flex min-h-11 w-full items-center rounded-md px-3 text-left text-body text-ink hover:bg-surface-hover"
        >
          {m} minutes
        </button>
      ))}
      <button
        type="button"
        onClick={() => choose({ kind: "end-of-track" })}
        className="flex min-h-11 w-full items-center rounded-md px-3 text-left text-body text-ink hover:bg-surface-hover"
      >
        End of this song
      </button>
      {sleep && (
        <button
          type="button"
          onClick={() => choose(null)}
          className="flex min-h-11 w-full items-center rounded-md px-3 text-left text-body text-accent hover:bg-surface-hover"
        >
          Turn off
        </button>
      )}
    </div>
  );
}

export default SleepMenu;
