// apps/mobile/src/features/song/SaveButton.tsx
// Save a song: a plus that becomes a filled tick.

import type { ColorValue } from "react-native";

import { useSavedSong } from "@acharyasongs/client";

import IconButton from "../../components/IconButton";
import { useTheme } from "../../theme/useTheme";

interface Props {
  slug: string;
  title: string;
  /** Before it is saved. Afterwards it is always the accent, or `color` where the accent would be lost on a cover's colour. */
  color?: ColorValue;
}

function SaveButton({ slug, title, color }: Props) {
  const { colors } = useTheme();
  const { saved, toggle } = useSavedSong(slug);
  return <IconButton icon={saved ? "saved" : "save"} label={saved ? `Remove ${title} from saved songs` : `Save ${title}`} color={color ?? (saved ? colors.accent : colors.muted)} onPress={toggle} />;
}

export default SaveButton;
