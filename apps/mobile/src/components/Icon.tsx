// apps/mobile/src/components/Icon.tsx
// The app's icons: white pictures drawn by scripts/draw-icons.py and tinted here, so no icon library is needed. Decorative; the control around an icon carries its name.

import { Image, type ColorValue } from "react-native";

const ICONS = {
  add: require("../../assets/icons/add.png"),
  "add-to-playlist": require("../../assets/icons/add-to-playlist.png"),
  close: require("../../assets/icons/close.png"),
  delete: require("../../assets/icons/delete.png"),
  down: require("../../assets/icons/down.png"),
  edit: require("../../assets/icons/edit.png"),
  forward: require("../../assets/icons/forward.png"),
  heart: require("../../assets/icons/heart.png"),
  lyrics: require("../../assets/icons/lyrics.png"),
  more: require("../../assets/icons/more.png"),
  next: require("../../assets/icons/next.png"),
  note: require("../../assets/icons/note.png"),
  pause: require("../../assets/icons/pause.png"),
  person: require("../../assets/icons/person.png"),
  play: require("../../assets/icons/play.png"),
  previous: require("../../assets/icons/previous.png"),
  queue: require("../../assets/icons/queue.png"),
  repeat: require("../../assets/icons/repeat.png"),
  "repeat-one": require("../../assets/icons/repeat-one.png"),
  save: require("../../assets/icons/save.png"),
  saved: require("../../assets/icons/saved.png"),
  shuffle: require("../../assets/icons/shuffle.png"),
  "text-size": require("../../assets/icons/text-size.png"),
  timer: require("../../assets/icons/timer.png"),
} as const;

export type IconName = keyof typeof ICONS;

interface Props {
  name: IconName;
  size?: number;
  color: ColorValue;
}

function Icon({ name, size = 24, color }: Props) {
  return <Image source={ICONS[name] as number} tintColor={color} fadeDuration={0} accessibilityElementsHidden importantForAccessibility="no" style={{ width: size, height: size }} />;
}

export default Icon;
