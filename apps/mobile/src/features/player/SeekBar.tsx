// apps/mobile/src/features/player/SeekBar.tsx
// Position within the song, and dragging to another. The song moves only when the finger lifts; seeking on every movement would make it stutter.
// Without a known length there is nothing honest to drag against, so only the elapsed time shows.

import { useState } from "react";
import { StyleSheet, View, type GestureResponderEvent } from "react-native";

import { clock, SKIP_SECONDS, spoken, usePlayer, usePlayerProgress } from "@acharyasongs/client";
import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import { ON_COVER, ON_COVER_MUTED, useTheme } from "../../theme/useTheme";

const THUMB = 12;

interface Props {
  /** On a cover's colour the usual ink and track would not show. */
  onCover?: boolean;
}

function SeekBar({ onCover = false }: Props) {
  const { colors } = useTheme();
  const ink = onCover ? ON_COVER : colors.ink;
  const track = onCover ? "rgba(255,255,255,0.25)" : colors["border-interactive"];
  const time = onCover ? { color: ON_COVER_MUTED } : undefined;
  const { seek, skipBy } = usePlayer();
  const { positionSec, durationSec } = usePlayerProgress();
  const [width, setWidth] = useState(0);
  /** Where the finger is, in seconds; null when not dragging. */
  const [dragSec, setDragSec] = useState<number | null>(null);

  if (!durationSec) return <AppText variant="caption" tone="muted" style={[styles.unknown, time]}>{clock(positionSec)}</AppText>;

  const shown = Math.min(dragSec ?? positionSec, durationSec);
  const x = (shown / durationSec) * width;
  const secondsAt = (e: GestureResponderEvent) => (width > 0 ? Math.max(0, Math.min(1, e.nativeEvent.locationX / width)) * durationSec : 0);

  return (
    <View>
      <View
        accessible
        hitSlop={space(2)}
        accessibilityRole="adjustable"
        accessibilityLabel="Position in the song"
        accessibilityValue={{ text: `${spoken(shown)} of ${spoken(durationSec)}` }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => skipBy(e.nativeEvent.actionName === "increment" ? SKIP_SECONDS : -SKIP_SECONDS)}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => setDragSec(secondsAt(e))}
        onResponderMove={(e) => setDragSec(secondsAt(e))}
        onResponderRelease={(e) => {
          seek(secondsAt(e));
          setDragSec(null);
        }}
        onResponderTerminate={() => setDragSec(null)}
        style={styles.touch}
      >
        {/* The drawing ignores touches, so locationX is always measured from the bar itself. */}
        <View pointerEvents="none" style={[styles.track, { backgroundColor: track }]}>
          <View style={[styles.track, { width: x, backgroundColor: ink }]} />
        </View>
        <View pointerEvents="none" style={[styles.thumb, { left: x - THUMB / 2, backgroundColor: ink }]} />
      </View>
      <View style={styles.times}>
        <AppText variant="caption" tone="muted" style={time}>{clock(shown)}</AppText>
        <AppText variant="caption" tone="muted" style={time}>{`−${clock(durationSec - shown)}`}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: space(8), justifyContent: "center" },
  track: { height: 4, borderRadius: radius.pill },
  thumb: { position: "absolute", width: THUMB, height: THUMB, borderRadius: THUMB / 2 },
  times: { flexDirection: "row", justifyContent: "space-between" },
  unknown: { textAlign: "center" },
});

export default SeekBar;
