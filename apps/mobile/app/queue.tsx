// apps/mobile/app/queue.tsx
// What plays next, and where it came from. Tap a song to go to it, or take one out.

import { useRouter } from "expo-router";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { usePlayer } from "@acharyasongs/client";
import { describeSource, stripLeadingNumber } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../src/components/AppText";
import CoverArt from "../src/components/CoverArt";
import ListRow, { PICTURE_SIZE } from "../src/components/ListRow";
import Notice from "../src/components/Notice";

function QueueScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { queue, jumpToIndex, removeFromQueue } = usePlayer();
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
            trailing={
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${title} from the queue`} onPress={() => removeFromQueue(first + index)} style={styles.remove}>
                <AppText variant="caption" tone="muted">Remove</AppText>
              </Pressable>
            }
          />
        );
      }}
      ListHeaderComponent={source ? (
        <View style={styles.source}>
          <AppText tone="muted">{source.from}{source.name && <AppText> · {source.name}</AppText>}</AppText>
        </View>
      ) : undefined}
      ListEmptyComponent={<Notice message="Nothing queued after this." />}
      contentContainerStyle={{ paddingBottom: insets.bottom + space(4) }}
    />
  );
}

const styles = StyleSheet.create({
  source: { paddingHorizontal: space(4), paddingBottom: space(3) },
  remove: { minHeight: space(12), justifyContent: "center", paddingHorizontal: space(2) },
});

export default QueueScreen;
