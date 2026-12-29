// apps/web/src/components/navigation/navItems.tsx
// One nav definition shared by the desktop rail and the mobile tab bar, so the two cannot drift.
// Every item carries a label as well as a glyph: icon-only is safe for a genuinely universal set
// (home, search), and "Singers" and "Books" are not that — an unlabelled microphone is a guess.
// Search is deliberately absent: it is an action, not a place, and it lives in the top bar.

import type { ComponentType } from "react";

import { AcaryasIcon, BooksIcon, HomeIcon, LibraryIcon, SingersIcon, SongsIcon } from "../icons";

export interface NavItem {
  to: string;
  label: string;
  Glyph: ComponentType<{ size?: "sm" | "md" | "lg"; className?: string }>;
  /** Rail only — the tab bar keeps to four, past which targets get too narrow to hit. */
  railOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Home", Glyph: HomeIcon },
  { to: "/songs", label: "Songs", Glyph: SongsIcon },
  { to: "/library", label: "Library", Glyph: LibraryIcon },
  { to: "/performers", label: "Singers", Glyph: SingersIcon },
  { to: "/composers", label: "Acaryas", Glyph: AcaryasIcon, railOnly: true },
  { to: "/books", label: "Books", Glyph: BooksIcon, railOnly: true },
];
