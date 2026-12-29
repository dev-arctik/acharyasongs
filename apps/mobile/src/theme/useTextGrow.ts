// apps/mobile/src/theme/useTextGrow.ts
// How much taller a fixed-height row has to be for the phone's own text size setting. Without it, large text would be cut off.

import { useWindowDimensions } from "react-native";

export const useTextGrow = (): number => Math.max(1, useWindowDimensions().fontScale);
