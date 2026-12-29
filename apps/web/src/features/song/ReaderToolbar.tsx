// apps/web/src/features/song/ReaderToolbar.tsx
// The three reading controls that earn their place: text size, translation visibility and
// theme. No font picker, no line-height slider — those are knobs nobody asked for.

import Chip from "../../components/selection/Chip";
import { type ReaderPrefs, TEXT_SCALE, type TextSize } from "@acharyasongs/client";

interface Props {
  prefs: ReaderPrefs;
  update: (patch: Partial<ReaderPrefs>) => void;
  hasGlossary: boolean;
}

const SIZES: { value: TextSize; label: string }[] = [
  { value: "s", label: "A−" },
  { value: "m", label: "A" },
  { value: "l", label: "A+" },
  { value: "xl", label: "A++" },
];

function ReaderToolbar({ prefs, update, hasGlossary }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Text size" className="flex gap-1">
        {SIZES.map((s) => (
          <Chip
            key={s.value}
            selected={prefs.textSize === s.value}
            onClick={() => update({ textSize: s.value })}
            aria-label={`Text size ${s.value.toUpperCase()}`}
          >
            {s.label}
          </Chip>
        ))}
      </div>

      <Chip
        selected={prefs.showTranslation}
        onClick={() => update({ showTranslation: !prefs.showTranslation })}
      >
        Translation
      </Chip>

      {hasGlossary && (
        <Chip selected={prefs.showGlossary} onClick={() => update({ showGlossary: !prefs.showGlossary })}>
          Word meanings
        </Chip>
      )}

      {/* The app is dark by default, so the choice worth offering is daylight reading. */}
      <Chip
        selected={prefs.theme === "day"}
        onClick={() => update({ theme: prefs.theme === "day" ? "night" : "day" })}
      >
        Day mode
      </Chip>

      <span className="sr-only">Current text scale {TEXT_SCALE[prefs.textSize]}</span>
    </div>
  );
}

export default ReaderToolbar;
