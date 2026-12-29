// apps/mobile/src/platform/artworkFile.ts
// The lock screen's picture is loaded by Android's own code, which cannot open a file inside the APK. So a bundled picture is copied out once and handed over from there.

import { File, Paths } from "expo-file-system";

export function artworkFile(url: string): string | undefined {
  if (!url.startsWith("asset:")) return url;
  try {
    const bundled = new File(url);
    const copy = new File(Paths.cache, `artwork-${bundled.name}`);
    if (!copy.exists) copy.write(bundled.bytesSync());
    return copy.uri;
  } catch {
    // A missing picture must never stop the song from appearing on the lock screen.
    return undefined;
  }
}
