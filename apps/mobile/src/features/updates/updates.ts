// apps/mobile/src/features/updates/updates.ts
// Asks GitHub whether a newer version of the app has been released, and remembers the answer. The rules (what counts as newer, which links are trusted, when to ask) are core releases.ts.
// One small store outside React, because Home's banner and the About page show the same answer and the same download.
// The download and the hand-over to Android are platform appInstaller.ts. The browser stays as the other way, for a release that cannot be checked and for when something fails.

import { useSyncExternalStore } from "react";
import { AppState, Linking } from "react-native";

import { readStored, writeStored } from "@acharyasongs/client";
import {
  applyCheck, emptyUpdateState, isCheckDue, sanitizeUpdateState, updateToOffer, type AppRelease, type CheckResult, type LatestReply, type UpdateState,
} from "@acharyasongs/core";

import { APP_VERSION, RELEASE_REPO } from "../../platform/appInfo";
import { canInstall, clearDownloads, downloadApk, openInstaller } from "../../platform/appInstaller";
import { phoneStorage } from "../../platform/phoneStorage";

const KEY = "acharyasongs.updates";
const TIMEOUT_MS = 10_000;

let state: UpdateState = RELEASE_REPO ? readStored(phoneStorage, KEY, (raw) => sanitizeUpdateState(raw, RELEASE_REPO!), emptyUpdateState) : emptyUpdateState();
/** Where the update under way has got to. `checking` is the moment between the last byte and Android's own screen. */
export type UpdateProgress = { step: "idle" } | { step: "downloading"; percent: number } | { step: "checking" } | { step: "failed" };

let progress: UpdateProgress = { step: "idle" };

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function announce() {
  for (const listener of listeners) listener();
}

function save(next: UpdateState) {
  state = next;
  writeStored(phoneStorage, KEY, state);
  announce();
}

function setProgress(next: UpdateProgress) {
  progress = next;
  announce();
}

async function askGitHub(repo: string): Promise<LatestReply> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: "application/vnd.github+json" }, signal: abort.signal });
    return { status: res.status, json: res.ok ? await res.json() : null };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Asks now, however recently it last asked. */
export async function checkForUpdate(): Promise<CheckResult> {
  if (!RELEASE_REPO) return { kind: "failed" };
  const reply = await askGitHub(RELEASE_REPO);
  const { state: next, result } = applyCheck(state, reply, RELEASE_REPO, APP_VERSION, Date.now());
  save(next);
  return result;
}

/** The update Android sent the listener to its settings for. Once they allow it, Android forgets the update and only comes back here. */
let awaitingPermission: AppRelease | null = null;

function continueAfterPermission() {
  const release = awaitingPermission;
  awaitingPermission = null;
  if (release && canInstall()) void installUpdate(release);
}

let started = false;

function checkQuietly(starting: boolean) {
  if (isCheckDue(state, Date.now(), starting)) void checkForUpdate();
}

/** Looks for a new version when the app starts, and again when the listener comes back to it later. Returns the cleanup. */
export function watchForUpdates(): (() => void) | undefined {
  if (!RELEASE_REPO) return undefined;
  if (!started) {
    started = true;
    // Once a version is installed, its APK is only taking up space.
    if (!updateToOffer(state, APP_VERSION)) clearDownloads();
    checkQuietly(true);
  }
  const subscription = AppState.addEventListener("change", (next) => {
    if (next !== "active") return;
    continueAfterPermission();
    checkQuietly(false);
  });
  return () => subscription.remove();
}

export const skipVersion = (version: string): void => save({ ...state, skippedVersion: version });

export const openInBrowser = (release: AppRelease): void => void Linking.openURL(release.url).catch(() => undefined);

let download: AbortController | null = null;

export function cancelUpdate(): void {
  download?.abort();
}

/** Downloads the release and opens Android's Update screen. Pressed again after the listener backed out of that screen, it opens at once. */
export async function installUpdate(release: AppRelease): Promise<void> {
  const { apk } = release;
  if (!apk || download) return;
  const abort = new AbortController();
  download = abort;
  setProgress({ step: "downloading", percent: 0 });
  try {
    await downloadApk(apk, abort.signal, (percent) => {
      if (progress.step === "downloading" && percent !== progress.percent) setProgress({ step: "downloading", percent });
    });
    setProgress({ step: "checking" });
    awaitingPermission = canInstall() ? null : release;
    await openInstaller(apk);
    setProgress({ step: "idle" });
  } catch {
    // Half a file, or the wrong one, is of no use to the next try.
    clearDownloads();
    setProgress({ step: abort.signal.aborted ? "idle" : "failed" });
  } finally {
    download = null;
  }
}

export const useUpdateProgress = (): UpdateProgress => useSyncExternalStore(subscribe, () => progress);

/** The release to announce, or null. */
export function useUpdateOffer(): AppRelease | null {
  const current = useSyncExternalStore(subscribe, () => state);
  return updateToOffer(current, APP_VERSION);
}
