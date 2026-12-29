// apps/mobile/src/features/player/SingerCard.tsx
// Who is singing, at the bottom of the player: their face, a few lines about them, and Follow.

import { Pressable, StyleSheet, View } from "react-native";

import { useListener } from "@acharyasongs/client";
import { countOf, type Performer } from "@acharyasongs/core";
import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Chip from "../../components/Chip";
import SingerPortrait from "../../components/SingerPortrait";
import { useTheme } from "../../theme/useTheme";

function SingerCard({ singer, onOpen }: { singer: Performer; onOpen: () => void }) {
  const { colors } = useTheme();
  const { isFollowingPerformer, toggleFollowPerformer } = useListener();
  const following = isFollowingPerformer(singer.id);
  return (
    <View style={[styles.card, { backgroundColor: colors["surface-raised"] }]}>
      <Pressable accessibilityRole="link" accessibilityLabel={`About ${singer.name}`} onPress={onOpen} style={styles.who}>
        <SingerPortrait id={singer.id} name={singer.name} photoUrl={singer.photoUrl} size={space(16)} />
        <View style={styles.text}>
          <AppText variant="h2" numberOfLines={2}>{singer.name}</AppText>
          <AppText variant="caption" tone="muted">{countOf(singer.recordingCount, "recording")}</AppText>
        </View>
      </Pressable>
      {singer.note && <AppText tone="translation-ink" numberOfLines={3}>{singer.note}</AppText>}
      {!singer.isGroup && <View style={styles.follow}><Chip label={following ? "Following" : "Follow"} selected={following} onPress={() => toggleFollowPerformer(singer.id)} /></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: space(4), padding: space(4), gap: space(4), borderRadius: radius.lg },
  who: { flexDirection: "row", alignItems: "center", gap: space(4) },
  text: { flex: 1, gap: 2 },
  follow: { flexDirection: "row" },
});

export default SingerCard;
