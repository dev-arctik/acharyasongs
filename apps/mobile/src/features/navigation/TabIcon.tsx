// apps/mobile/src/features/navigation/TabIcon.tsx
// The tab bar's pictures, drawn with plain views like the player's controls, so the app needs no icon library. Each tab also carries its name, so these only have to be told apart.

import { StyleSheet, View, type ColorValue } from "react-native";

export type TabName = "home" | "songs" | "search" | "library";

interface Props {
  name: TabName;
  color: ColorValue;
}

/** A roof over a room. */
const Home = ({ color }: { color: ColorValue }) => (
  <>
    <View style={[styles.part, styles.roof, { borderBottomColor: color }]} />
    <View style={[styles.part, { left: 5, top: 12, width: 14, height: 9, borderBottomLeftRadius: 1, borderBottomRightRadius: 1, backgroundColor: color }]} />
  </>
);

/** A note: its head, stem and flag. */
const Songs = ({ color }: { color: ColorValue }) => (
  <>
    <View style={[styles.part, { left: 4, bottom: 2, width: 9, height: 7, borderRadius: 4, backgroundColor: color }]} />
    <View style={[styles.part, { left: 11, top: 2, width: 2, height: 17, backgroundColor: color }]} />
    <View style={[styles.part, { left: 11, top: 2, width: 8, height: 4, borderRadius: 1, backgroundColor: color }]} />
  </>
);

const Search = ({ color }: { color: ColorValue }) => (
  <>
    <View style={[styles.part, { left: 2, top: 2, width: 15, height: 15, borderRadius: 8, borderWidth: 2, borderColor: color }]} />
    <View style={[styles.part, { left: 13, top: 17, width: 9, height: 2, borderRadius: 1, backgroundColor: color, transform: [{ rotate: "45deg" }] }]} />
  </>
);

/** Books on a shelf, the last one leaning. */
const Library = ({ color }: { color: ColorValue }) => (
  <>
    <View style={[styles.part, { left: 3, top: 3, width: 2, height: 18, borderRadius: 1, backgroundColor: color }]} />
    <View style={[styles.part, { left: 9, top: 3, width: 2, height: 18, borderRadius: 1, backgroundColor: color }]} />
    <View style={[styles.part, { left: 17, top: 3, width: 2, height: 18, borderRadius: 1, backgroundColor: color, transform: [{ rotate: "-20deg" }] }]} />
  </>
);

const DRAWINGS = { home: Home, songs: Songs, search: Search, library: Library } as const;

function TabIcon({ name, color }: Props) {
  const Drawing = DRAWINGS[name];
  return (
    <View style={styles.box}>
      <Drawing color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 24, height: 24 },
  part: { position: "absolute" },
  // Borders on a box with no size of its own meet in a triangle.
  roof: { left: 1, top: 2, width: 0, height: 0, borderLeftWidth: 11, borderRightWidth: 11, borderBottomWidth: 10, borderLeftColor: "transparent", borderRightColor: "transparent" },
});

export default TabIcon;
