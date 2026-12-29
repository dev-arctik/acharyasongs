// apps/mobile/src/platform/corpusSource.ts
// Where the phone reads songs and pictures from. An installed app carries them inside its APK (plugins/withBundledCorpus.js); in development they come from the Mac running `expo start`, which serves packages/corpus/data (see metro.config.js).
// Importing this file sets the source, so it must be imported before anything loads a song: app/_layout.tsx does it first.

import { File } from "expo-file-system";
import { NativeModules } from "react-native";

import { configureCorpus, CorpusError, servedCorpus, type CorpusSource } from "@acharyasongs/client";

/** Android's address for files packed inside the APK. Images take it as it is; `fetch` cannot read it. */
const BUNDLED = "asset:///corpus";

const bundledCorpus: CorpusSource = {
  base: BUNDLED,
  readJson: async (path) => {
    const file = new File(`${BUNDLED}/${path}`);
    if (!file.exists) throw new CorpusError(path, 404);
    return JSON.parse(await file.text()) as unknown;
  },
};

// The address the app's own code was loaded from: the Mac in development, a file inside the APK in a release. Expo's `hostUri` would be the obvious choice, but it is only set inside Expo Go.
const scriptUrl: unknown = NativeModules.SourceCode?.getConstants?.().scriptURL;
const devServer = typeof scriptUrl === "string" ? /^https?:\/\/[^/]+/.exec(scriptUrl)?.[0] : undefined;

configureCorpus(devServer ? servedCorpus(`${devServer}/corpus`) : bundledCorpus);
