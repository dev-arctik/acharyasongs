// apps/web/src/components/icons/Icon.tsx
// The icon system. Every glyph in the app is drawn here on one 24-unit grid with one stroke
// weight, so a row of them has consistent optical weight — which is what separates a drawn set
// from an assortment.
//
// Why not a library: every generated app reaches for the same one, and its metrics are tuned for
// a different product. A dozen purpose-drawn icons cost nothing and can be built around this
// app's actual verbs — follow a singer, switch a voice, resize scripture.
//
// Rules, enforced by this wrapper rather than by discipline:
//   · 24-unit viewBox, geometry aligned to whole or half units
//   · 1.75 stroke, round caps and joins — matches Inter's terminals at text sizes
//   · currentColor only, so an icon inherits the semantic colour of whatever contains it
//   · decorative by default (aria-hidden); the accessible name lives on the control

import type { ReactNode } from "react";

export type IconSize = "sm" | "md" | "lg";

const PX: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };

interface Props {
  size?: IconSize;
  className?: string;
  children: ReactNode;
  /** Solid glyphs (play, pause) fill instead of stroke — they read as buttons, not outlines. */
  filled?: boolean;
}

function Icon({ size = "md", className = "", children, filled = false }: Props) {
  const px = PX[size];
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export default Icon;
