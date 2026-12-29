// packages/client/src/index.ts
// The React layer both apps share: corpus loading, the listener's taste, reading preferences and the player.
// Nothing here may touch the DOM or React Native directly. What differs per platform (storage, audio, lock screen) comes in through the adapters each app supplies.

export * from "./storage";
export * from "./data/corpus";
export * from "./data/covers";
export * from "./data/useAsync";
export * from "./browse/usePerformers";
export * from "./browse/useSongMap";
export * from "./browse/useSongSearch";
export * from "./browse/useLibrary";
export * from "./browse/useHome";
export * from "./browse/usePersonSongs";
export * from "./listener/ListenerProvider";
export * from "./reader/useReaderPrefs";
export * from "./reader/ReaderPrefsProvider";
export * from "./player/audioEngine";
export * from "./player/PlayerProvider";
export * from "./player/buildQueue";
export * from "./player/transport";
export * from "./player/usePlayCollection";
export * from "./player/useShuffle";
export * from "./player/usePlaySong";
export * from "./listener/useSavedSong";
export * from "./browse/useCollection";
