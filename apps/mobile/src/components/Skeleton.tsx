// apps/mobile/src/components/Skeleton.tsx
// Grey blocks in the shape of the content on its way, so nothing jumps when it arrives.

import { StyleSheet, View, type DimensionValue } from "react-native";

import { radius } from "@acharyasongs/tokens";

import { useTheme } from "../theme/useTheme";

interface Props {
  width: DimensionValue;
  height: number;
}

function Skeleton({ width, height }: Props) {
  const { colors } = useTheme();
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.block, { width, height, backgroundColor: colors["surface-raised"] }]} />;
}

const styles = StyleSheet.create({ block: { borderRadius: radius.md } });

export default Skeleton;
