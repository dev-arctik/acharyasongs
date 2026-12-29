// apps/mobile/src/components/Tile.tsx
// A picture with a name under it, for shelves and grids. What it says and where it leads come from core tiles.ts; songs and books are square, people are round.

import { useRouter, type Href } from "expo-router";
import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import type { Tile as TileData } from "@acharyasongs/core";
import { radius, space } from "@acharyasongs/tokens";

import { useTextGrow } from "../theme/useTextGrow";
import { useTheme } from "../theme/useTheme";
import AppText from "./AppText";
import CoverArt from "./CoverArt";
import SingerPortrait from "./SingerPortrait";

/** On a shelf: wide enough for a cover to be recognised, narrow enough that the next tile shows there is more. */
const SHELF_TILE_WIDTH = 148;

/** Wider with larger text, or long names would break in the middle of a word. Beyond this only one tile would fit. */
const MOST_GROWTH = 1.5;

export const useShelfTileWidth = (): number => Math.round(SHELF_TILE_WIDTH * Math.min(useTextGrow(), MOST_GROWTH));

const PADDING = space(2);

interface Props {
  tile: TileData;
  width: number;
  /** Plays a song instead of opening its page. Ignored for a tile that cannot play. */
  onPlay?: (slug: string) => void;
  /** Everything else there is to do with a song. */
  onMenu?: (slug: string) => void;
}

function Tile({ tile, width, onPlay, onMenu }: Props) {
  const router = useRouter();
  const { colors } = useTheme();
  const { to, id, title, subtitle, kind, theme, photoUrl, plays } = tile;
  const play = plays && onPlay ? () => onPlay(id) : undefined;
  const menu = kind === "song" && onMenu ? () => onMenu(id) : undefined;
  const picture = width - PADDING * 2;
  return (
    // `to` is one of this app's own paths, but it arrives as text, which the typed router cannot check.
    <Pressable accessibilityRole={play ? "button" : "link"} accessibilityHint={play ? "Plays it. Hold for more." : undefined} android_ripple={{ color: colors["surface-hover"] }} onPress={play ?? (() => router.push(to as Href))} onLongPress={menu} style={[styles.tile, { width }]}>
      {kind === "person" ? <SingerPortrait id={id} name={title} photoUrl={photoUrl} size={picture} /> : <CoverArt slug={id} theme={theme} size={picture} />}
      <View style={styles.text}>
        <AppText variant="h3" numberOfLines={2}>{title}</AppText>
        {subtitle !== "" && <AppText variant="caption" tone="muted" numberOfLines={1}>{subtitle}</AppText>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { padding: PADDING, gap: space(2), borderRadius: radius.lg, overflow: "hidden" },
  text: { gap: 2 },
});

export default memo(Tile);
