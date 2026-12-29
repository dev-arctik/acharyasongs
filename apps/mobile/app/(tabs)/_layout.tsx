// apps/mobile/app/(tabs)/_layout.tsx
// The tabs, with the mini player resting on them. Each tab keeps its own history, so a song opened from a search is still there after a look at the library.

import { BottomTabBar, Tabs } from "expo-router/js-tabs";

import PlayerBar from "../../src/features/player/PlayerBar";
import TabIcon, { type TabName } from "../../src/features/navigation/TabIcon";
import { useTheme } from "../../src/theme/useTheme";

const TABS: { name: TabName; title: string }[] = [
  { name: "home", title: "Home" },
  { name: "songs", title: "Songs" },
  { name: "search", title: "Search" },
  { name: "library", title: "Library" },
];

function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => (
        <>
          <PlayerBar />
          <BottomTabBar {...props} />
        </>
      )}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.canvas },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.muted,
        // While typing, the space above the keyboard belongs to the results.
        tabBarHideOnKeyboard: true,
      }}
    >
      {TABS.map(({ name, title }) => (
        <Tabs.Screen key={name} name={`(${name})`} options={{ title, tabBarIcon: ({ color }) => <TabIcon name={name} color={color} /> }} />
      ))}
    </Tabs>
  );
}

export default TabsLayout;
