// apps/web/src/components/containment/Tile.tsx
// A card in a shelf or grid: cover, title, one line of context. One component for songs,
// singers, acaryas and books so every browse surface reads the same.

import { Link } from "react-router";

import type { Tile as TileData } from "@acharyasongs/core";

import CoverArt from "./CoverArt";

type Props = Omit<TileData, "subtitle" | "kind"> & Partial<TileData>;

function Tile({ to, id, title, subtitle, theme, kind = "song", photoUrl }: Props) {
  return (
    <Link
      to={to}
      className="group flex w-36 shrink-0 flex-col gap-3 rounded-lg bg-surface p-3 transition-colors hover:bg-surface-hover sm:w-40"
    >
      <CoverArt id={id} label={title} shape={kind === "person" ? "circle" : "square"} theme={theme} kind={kind} photoUrl={photoUrl} fill />
      <span className="min-w-0">
        <span className="line-clamp-2 text-h3 text-ink">{title}</span>
        {subtitle && <span className="mt-0.5 line-clamp-1 text-caption text-muted">{subtitle}</span>}
      </span>
    </Link>
  );
}

export default Tile;
