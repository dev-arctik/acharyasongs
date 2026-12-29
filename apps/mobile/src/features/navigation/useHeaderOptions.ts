// apps/mobile/src/features/navigation/useHeaderOptions.ts
// How every stack's title bar looks: the page's own colour with no line under it, so the bar reads as part of the page.

import { useTheme } from "../../theme/useTheme";

export function useHeaderOptions() {
  const { colors } = useTheme();
  return {
    contentStyle: { backgroundColor: colors.canvas },
    headerStyle: { backgroundColor: colors.canvas },
    headerTintColor: colors.ink,
    headerShadowVisible: false,
  };
}
