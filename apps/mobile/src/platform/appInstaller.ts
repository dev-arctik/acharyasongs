// apps/mobile/src/platform/appInstaller.ts
// Downloads an update into the app's cache and hands it to Android's Update screen, through the native module in modules/app-installer. Which file, and what it must match, comes from core releases.ts.

import { requireNativeModule } from "expo";
import { Directory, File, Paths } from "expo-file-system";

import { downloadPercent, type ApkFile } from "@acharyasongs/core";

const native = requireNativeModule<{ canInstall: () => boolean; openInstaller: (path: string, sha256: string) => Promise<void> }>("AppInstaller");

const FOLDER = new Directory(Paths.cache, "updates");
/** The SHA-256 is the name, so a file left from another version is never mistaken for this one. */
const fileFor = (apk: ApkFile) => new File(FOLDER, `${apk.sha256}.apk`);

export function clearDownloads(): void {
  try {
    if (FOLDER.exists) FOLDER.delete();
  } catch {
    // It is in the cache, so Android removes it when space runs short.
  }
}

/** Downloads the APK unless it is already here whole. Rejects when it fails or is cancelled. */
export async function downloadApk(apk: ApkFile, signal: AbortSignal, onPercent: (percent: number) => void): Promise<void> {
  const file = fileFor(apk);
  if (file.exists && file.size === apk.sizeBytes) return;
  clearDownloads();
  FOLDER.create({ intermediates: true, idempotent: true });
  await File.downloadFileAsync(apk.url, file, { signal, onProgress: ({ bytesWritten }) => onPercent(downloadPercent(bytesWritten, apk.sizeBytes)) });
}

/** Whether the listener has already allowed this app to install updates, which Android asks once. */
export const canInstall = (): boolean => native.canInstall();

/** Checks the file and opens Android's Update screen over the app. Rejects when the file is not the published one. */
export const openInstaller = (apk: ApkFile): Promise<void> => native.openInstaller(decodeURIComponent(fileFor(apk).uri.replace(/^file:\/\//, "")), apk.sha256);
