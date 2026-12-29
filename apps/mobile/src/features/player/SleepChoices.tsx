// apps/mobile/src/features/player/SleepChoices.tsx
// The sleep timer. Kirtan is often played at night, and one left running until morning is what this prevents.

import { StyleSheet, View } from "react-native";

import { usePlayer, type Sleep } from "@acharyasongs/client";
import { SLEEP_MINUTES } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Chip from "../../components/Chip";

interface Props {
  onDone: () => void;
}

function SleepChoices({ onDone }: Props) {
  const { sleep, setSleep } = usePlayer();
  const choose = (next: Sleep) => {
    setSleep(next);
    onDone();
  };
  return (
    <View style={styles.block}>
      <AppText tone="muted" accessibilityRole="header">Stop playing after</AppText>
      <View style={styles.row}>
        {SLEEP_MINUTES.map((m) => (
          <Chip key={m} label={`${m} min`} selected={false} onPress={() => choose({ kind: "at", endsAt: Date.now() + m * 60_000 })} />
        ))}
        <Chip label="End of this song" selected={sleep?.kind === "end-of-track"} onPress={() => choose({ kind: "end-of-track" })} />
        {sleep && <Chip label="Turn off" selected={false} onPress={() => choose(null)} />}
        <Chip label="Back" accessibilityLabel="Back to the player controls" selected={false} onPress={onDone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: space(2), alignItems: "center" },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space(2) },
});

export default SleepChoices;
