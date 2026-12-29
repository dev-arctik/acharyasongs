// apps/mobile/src/features/song/SectionedRows.tsx
// A scrolling list of songs and people under headings, drawn a screenful at a time. Search results, the library and a person's page are all this list with a different top.

import type { ReactElement } from "react";
import { SectionList, StyleSheet, View } from "react-native";

import type { Composer, Performer, SongSummary } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import PersonRow from "../people/PersonRow";
import SongRow from "./SongRow";

type Row = { kind: "song"; song: SongSummary; options: SongRowOptions } | { kind: "singer"; singer: Performer } | { kind: "acarya"; acarya: Composer };

interface SongRowOptions {
  /** Keeps the songbook's own numbers in the titles, for a page that shows the book in order. */
  numbered?: boolean;
  /** Plays the tapped song within its list. */
  onPlay?: (slug: string) => void;
  playlistId?: string;
}

export interface RowSection {
  /** "" for a list that needs no heading. */
  title: string;
  data: Row[];
}

export const songRows = (songs: readonly SongSummary[], options: SongRowOptions = {}): Row[] => songs.map((song) => ({ kind: "song", song, options }));
export const singerRows = (singers: readonly Performer[]): Row[] => singers.map((singer) => ({ kind: "singer", singer }));
export const acaryaRows = (acaryas: readonly Composer[]): Row[] => acaryas.map((acarya) => ({ kind: "acarya", acarya }));

const keyOf = (row: Row) => (row.kind === "song" ? row.song.slug : row.kind === "singer" ? row.singer.id : row.acarya.id);

function renderRow(row: Row) {
  switch (row.kind) {
    case "song": return <SongRow song={row.song} {...row.options} />;
    case "singer": return <PersonRow role="singer" person={row.singer} />;
    case "acarya": return <PersonRow role="acarya" person={row.acarya} />;
  }
}

interface Props {
  /** A section with no rows is left out, heading included. */
  sections: RowSection[];
  header?: ReactElement;
  footer?: ReactElement;
}

function SectionedRows({ sections, header, footer }: Props) {
  return (
    <SectionList
      sections={sections.filter((s) => s.data.length > 0)}
      keyExtractor={keyOf}
      renderItem={({ item }) => renderRow(item)}
      renderSectionHeader={({ section }) => section.title === "" ? null : (
        <View style={styles.heading}>
          <AppText variant="h1" accessibilityRole="header">{section.title}</AppText>
        </View>
      )}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      contentContainerStyle={styles.content}
      // One tap on a result opens it; otherwise the first tap would only put the keyboard away.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: space(6) },
  heading: { paddingHorizontal: space(4), paddingTop: space(6), paddingBottom: space(2) },
});

export default SectionedRows;
