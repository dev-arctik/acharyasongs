// apps/mobile/app/_layout.tsx
// The app shell: saved state and the player wrap the navigation, so every screen shares them and playback survives moving between screens.

import "../src/platform/corpusSource";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ListenerProvider, PlayerProvider, ReaderPrefsProvider, useListener } from "@acharyasongs/client";

import { SongMenuProvider } from "../src/features/menu/SongMenu";
import { useHeaderOptions } from "../src/features/navigation/useHeaderOptions";
import { phoneAudio, phoneNowPlaying } from "../src/platform/phoneAudio";
import { phoneStorage } from "../src/platform/phoneStorage";
import { useTheme } from "../src/theme/useTheme";

/** A link straight to the player still has the app beneath it to go back to. */
export const unstable_settings = { anchor: "(tabs)" };

function Screens() {
  const { isDay } = useTheme();
  const { notePlayed, noteListen } = useListener();
  const headerOptions = useHeaderOptions();
  return (
    <PlayerProvider engine={phoneAudio} nowPlaying={phoneNowPlaying} onPlayed={notePlayed} onListen={noteListen}>
      <StatusBar style={isDay ? "dark" : "light"} />
      <SongMenuProvider>
      <Stack screenOptions={headerOptions}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Above the tabs, so it covers them and the mini player. */}
        <Stack.Screen name="player" options={{ title: "Now playing", headerShown: false, animation: "slide_from_bottom" }} />
        <Stack.Screen name="queue" options={{ title: "Up next" }} />
        <Stack.Screen name="lyrics" options={{ title: "Lyrics", headerShown: false, animation: "slide_from_bottom" }} />
      </Stack>
      </SongMenuProvider>
    </PlayerProvider>
  );
}

function RootLayout() {
  return (
    <SafeAreaProvider>
      <ReaderPrefsProvider store={phoneStorage}>
        <ListenerProvider store={phoneStorage}>
          <Screens />
        </ListenerProvider>
      </ReaderPrefsProvider>
    </SafeAreaProvider>
  );
}

export default RootLayout;
