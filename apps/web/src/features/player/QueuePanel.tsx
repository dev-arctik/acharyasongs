// apps/web/src/features/player/QueuePanel.tsx
// What is playing and what follows. Shows where the queue came from, because "Playing from
// Gitavali" is the difference between a list and a place.

import CoverArt from "../../components/containment/CoverArt";
import IconButton from "../../components/actions/IconButton";
import { CloseIcon } from "../../components/icons";
import { describeSource } from "@acharyasongs/core";
import { usePlayer } from "@acharyasongs/client";

function QueuePanel() {
  const { queue, jumpToIndex, removeFromQueue } = usePlayer();
  const source = queue.source && describeSource(queue.source);
  const upNext = queue.items.slice(queue.index + 1);

  return (
    <section aria-label="Queue" className="flex min-h-0 flex-1 flex-col">
      {source && (
        <p className="shrink-0 px-1 pb-3 text-caption text-muted">
          {source.from}
          {source.name && <span className="text-ink"> · {source.name}</span>}
        </p>
      )}

      {upNext.length === 0 ? (
        <p className="px-1 text-body text-muted">Nothing queued after this.</p>
      ) : (
        <>
          <h3 className="shrink-0 px-1 pb-2 text-overline uppercase text-muted">Next up</h3>
          <ol className="min-h-0 flex-1 list-none overflow-y-auto p-0">
            {upNext.map((item, i) => {
              const absolute = queue.index + 1 + i;
              return (
                <li key={`${item.recording.id}-${absolute}`} className="flex items-center gap-3 rounded-md px-1 py-1.5 hover:bg-surface-hover">
                  <button
                    type="button"
                    onClick={() => jumpToIndex(absolute)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <CoverArt id={item.songSlug} label={item.songTitle} theme={item.theme} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate text-h3 text-ink">{item.songTitle}</span>
                      <span className="block truncate text-caption text-muted">
                        {item.recording.performerName}
                      </span>
                    </span>
                  </button>
                  <IconButton label={`Remove ${item.songTitle} from the queue`} onClick={() => removeFromQueue(absolute)}>
                    <CloseIcon size="sm" />
                  </IconButton>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}

export default QueuePanel;
