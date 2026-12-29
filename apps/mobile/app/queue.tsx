// apps/mobile/app/queue.tsx
// What plays next, and where it came from. Tap a song to go to it, or take one out.

import { useRouter } from "expo-router";
import { FlatList, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { usePlayer } from "@acharyasongs/client";
import { describeSource, stripLeadingNumber } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../src/components/AppText";
import CoverArt from "../src/components/CoverArt";
import IconButton from "../src/components/IconButton";
import ListRow, { PICTURE_SIZE } from "../src/components/ListRow";
import Notice from "../src/components/Notice";
import { useTheme } from "../src/theme/useTheme";

function QueueScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { queue, current, jumpToIndex, removeFromQueue } = usePlayer();
  const first = queue.index + 1;
  const source = queue.source && describeSource(queue.source);

  return (
    <FlatList
      data={queue.items.slice(first)}
      // The same recording can be queued twice, so its place is part of the key.
      keyExtractor={(item, i) => `${item.recording.id}-${first + i}`}
      renderItem={({ item, index }) => {
        const title = stripLeadingNumber(item.songTitle);
        return (
          <ListRow
            picture={<CoverArt slug={item.songSlug} theme={item.theme} size={PICTURE_SIZE} />}
            title={title}
            subtitle={item.recording.performerName}
            onPress={() => {
              jumpToIndex(first + index);
              router.back();
            }}
            action="button"
            trailing={<IconButton icon="close" size={18} color={colors.muted} label={`Remove ${title} from the queue`} onPress={() => removeFromQueue(first + index)} />}
          />
        );
      }}
      ListHeaderComponent={
        <>
          {current && (
            <>
              <AppText variant="h2" accessibilityRole="header" style={styles.heading}>Now playing</AppText>
              <ListRow active picture={<CoverArt slug={current.songSlug} theme={current.theme} size={PICTURE_SIZE} />} title={stripLeadingNumber(current.songTitle)} subtitle={current.recording.performerName} onPress={() => router.back()} />
            </>
          )}
          <AppText variant="h2" accessibilityRole="header" style={styles.heading}>{source?.name ? `Next from ${source.name}` : "Next"}</AppText>
        </>
      }
      ListEmptyComponent={<Notice message="Nothing queued after this." />}
      contentContainerStyle={{ paddingBottom: insets.bottom + space(4) }}
    />
  );
}

const styles = StyleSheet.create({
  heading: { paddingHorizontal: space(4), paddingTop: space(4), paddingBottom: space(2) },
});

export default QueueScreen;
