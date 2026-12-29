// apps/mobile/src/features/player/ShuffleButton.tsx
// Shuffle, on or off. One switch for the whole app: it looks the same on every page and in the player, and stays as the listener left it.

import type { ColorValue } from "react-native";

import { usePlayer } from "@acharyasongs/client";

import IconButton from "../../components/IconButton";

function ShuffleButton({ color }: { color?: ColorValue }) {
  const { queue, toggleShuffle } = usePlayer();
  return <IconButton icon="shuffle" label={`Shuffle, ${queue.shuffled ? "on" : "off"}`} on={queue.shuffled} color={color} onPress={toggleShuffle} />;
}

export default ShuffleButton;
