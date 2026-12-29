// apps/mobile/src/features/player/SleepChoices.tsx
// The sleep timer. Kirtan is often played at night, and one left running until morning is what this prevents.

import { StyleSheet, View } from "react-native";

import { usePlayer, type Sleep } from "@acharyasongs/client";
import { SLEEP_MINUTES } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Sheet, { SheetRow } from "../../components/Sheet";

interface Props {
  open: boolean;
  onClose: () => void;
}

function SleepSheet({ open, onClose }: Props) {
  const { sleep, setSleep } = usePlayer();
  const choose = (next: Sleep) => {
    setSleep(next);
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose}>
      <View style={styles.heading}><AppText variant="h1" accessibilityRole="header">Stop playing after</AppText></View>
      {SLEEP_MINUTES.map((m) => <SheetRow key={m} icon="timer" label={`${m} minutes`} onPress={() => choose({ kind: "at", endsAt: Date.now() + m * 60_000 })} />)}
      <SheetRow icon="note" label="This song" on={sleep?.kind === "end-of-track"} onPress={() => choose({ kind: "end-of-track" })} />
      {sleep && <SheetRow icon="close" label="Turn off the timer" onPress={() => choose(null)} />}
    </Sheet>
  );
}

const styles = StyleSheet.create({ heading: { paddingHorizontal: space(5), paddingVertical: space(2) } });

export default SleepSheet;
