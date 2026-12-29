// apps/mobile/app/(tabs)/(home,songs,search,library)/_layout.tsx
// One tab's own stack of pages. The folder name makes a copy for each tab, so songs, people and books open inside whichever tab the listener is in.

import { Stack } from "expo-router";

import { useHeaderOptions } from "../../../src/features/navigation/useHeaderOptions";

/** A link straight to a song still has its tab's first page beneath it to go back to. */
export const unstable_settings = {
  home: { anchor: "index" },
  songs: { anchor: "songs/index" },
  search: { anchor: "search" },
  library: { anchor: "library" },
};

/** These pages open with their own name set large, so repeating it in the bar would only crowd long ones. */
const NAMELESS = ["songs/[slug]", "performers/[id]", "composers/[id]", "books/[id]", "collections/[id]", "playlists/[id]/index", "saved"];

const TITLES: Record<string, string> = {
  "songs/index": "Songs",
  search: "Search",
  library: "Your library",
  "playlists/[id]/add": "Add songs",
  "performers/index": "Singers",
  "composers/index": "Acaryas",
  "books/index": "Songbooks",
  credits: "About",
};

function TabStack() {
  const headerOptions = useHeaderOptions();
  return (
    <Stack
      screenOptions={({ route }) => ({
        ...headerOptions,
        title: NAMELESS.includes(route.name) ? "" : TITLES[route.name],
        // The greeting is the home page's title.
        headerShown: route.name !== "index",
      })}
    />
  );
}

export default TabStack;
