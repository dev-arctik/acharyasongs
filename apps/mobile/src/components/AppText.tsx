// apps/mobile/src/components/AppText.tsx
// All text in the app goes through this, so size, weight, line height and colour always come from the shared tokens.
// Verse text uses Android's built-in Noto Serif, which carries the full set of IAST marks.

import { Text, type StyleProp, type TextProps, type TextStyle } from "react-native";

import { collapseSpaces } from "@acharyasongs/core";
import { type as typeScale, type ColorName, type TypeName, type TypeStep } from "@acharyasongs/tokens";

import { useTheme } from "../theme/useTheme";

/** The full height of each typeface's letters and marks, as a share of the font size. Android cuts off whatever does not fit the line, where a browser lets it overflow, so a tight heading would lose the tails of its letters. */
const MIN_LINE_HEIGHT = { sans: 1.18, serif: 1.37 } as const;

interface Props extends Omit<TextProps, "style"> {
  variant?: TypeName;
  tone?: ColorName;
  /** The scripture typeface, for verses and song titles. */
  serif?: boolean;
  /** The reader's text size setting. Line height grows with it, so marks above and below a letter never collide. */
  scale?: number;
  /** Layout only: margins, flex, alignment. */
  style?: StyleProp<TextStyle>;
}

function AppText({ variant = "body", tone = "ink", serif = false, scale = 1, style, children, ...rest }: Props) {
  const { colors } = useTheme();
  const step: TypeStep = typeScale[variant];
  const fontSize = step.size * scale;

  return (
    <Text
      {...rest}
      style={[
        {
          color: colors[tone],
          fontFamily: serif ? "serif" : undefined,
          fontSize,
          lineHeight: Math.ceil(fontSize * Math.max(step.lineHeight, MIN_LINE_HEIGHT[serif ? "serif" : "sans"])),
          fontWeight: step.weight === 700 ? "700" : step.weight === 600 ? "600" : "400",
          letterSpacing: step.letterSpacing ? step.letterSpacing * fontSize : undefined,
        },
        style,
      ]}
    >
      {typeof children === "string" ? collapseSpaces(children) : children}
    </Text>
  );
}

export default AppText;
