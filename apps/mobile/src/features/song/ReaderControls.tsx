// apps/mobile/src/features/song/ReaderControls.tsx
// How the text is read: size, translation on or off, and day mode. Saved on the phone, and shared by every song.

import { StyleSheet, View } from "react-native";

import { useReaderPrefs, type TextSize } from "@acharyasongs/client";
import { space } from "@acharyasongs/tokens";

import Chip from "../../components/Chip";
import { HAS_TRANSLATIONS } from "../../platform/appInfo";

const SIZES: readonly { size: TextSize; label: string; name: string }[] = [
  { size: "s", label: "A−", name: "Small text" },
  { size: "m", label: "A", name: "Normal text" },
  { size: "l", label: "A+", name: "Large text" },
  { size: "xl", label: "A++", name: "Largest text" },
];

interface Props {
  /** Only some songs carry word meanings, so the switch is hidden for the rest. */
  hasGlossary: boolean;
}

function ReaderControls({ hasGlossary }: Props) {
  const { prefs, update } = useReaderPrefs();
  const isDay = prefs.theme === "day";
  return (
    <View style={styles.row}>
      {SIZES.map(({ size, label, name }) => (
        <Chip key={size} label={label} accessibilityLabel={name} selected={prefs.textSize === size} onPress={() => update({ textSize: size })} />
      ))}
      {HAS_TRANSLATIONS && <Chip label="Translation" selected={prefs.showTranslation} onPress={() => update({ showTranslation: !prefs.showTranslation })} />}
      {hasGlossary && <Chip label="Word meanings" selected={prefs.showGlossary} onPress={() => update({ showGlossary: !prefs.showGlossary })} />}
      <Chip label="Day mode" selected={isDay} onPress={() => update({ theme: isDay ? "night" : "day" })} />
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", flexWrap: "wrap", gap: space(2) } });

export default ReaderControls;
