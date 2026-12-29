// apps/mobile/app/(tabs)/(home,songs,search,library)/saved.tsx
// The songs this listener has saved, the latest first.

import { useMemo } from "react";

import { useLibrary } from "@acharyasongs/client";

import Notice from "../../../src/components/Notice";
import { HEADER_PICTURE_SIZE } from "../../../src/components/PageHeader";
import RowSkeletons from "../../../src/components/RowSkeletons";
import { SavedPicture } from "../../../src/features/playlist/PlaylistPicture";
import SongCollection from "../../../src/features/playlist/SongCollection";

function SavedScreen() {
  const { status, saved, retry } = useLibrary();
  const latestFirst = useMemo(() => [...saved].reverse(), [saved]);
  const footer =
    status === "loading" ? <RowSkeletons count={5} />
    : status === "error" ? <Notice tone="danger" message="Could not load your saved songs. Nothing is lost." onRetry={retry} />
    : saved.length === 0 ? <Notice message="Tap the plus beside any song to keep it here." />
    : undefined;
  return <SongCollection title="Saved songs" picture={<SavedPicture size={HEADER_PICTURE_SIZE} />} songs={latestFirst} source={{ kind: "saved", label: "Saved songs" }} footer={footer} />;
}

export default SavedScreen;
