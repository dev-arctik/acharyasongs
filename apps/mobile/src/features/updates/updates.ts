// apps/mobile/src/features/updates/updates.ts
// Asks GitHub whether a newer version of the app has been released, and remembers the answer. The rules (what counts as newer, which links are trusted, when to ask) are core releases.ts.
// One small store outside React, because Home's banner and the About page show the same answer. Nothing is installed from here: Download opens the APK's link in the browser.

import { useSyncExternalStore } from "react";
import { Linking } from "react-native";

import { readStored, writeStored } from "@acharyasongs/client";
import {
  applyCheck, emptyUpdateState, isCheckDue, sanitizeUpdateState, updateToOffer, type AppRelease, type CheckResult, type LatestReply, type UpdateState,
} from "@acharyasongs/core";

import { APP_VERSION, RELEASE_REPO } from "../../platform/appInfo";
import { phoneStorage } from "../../platform/phoneStorage";

const KEY = "acharyasongs.updates";
const TIMEOUT_MS = 10_000;

let state: UpdateState = RELEASE_REPO ? readStored(phoneStorage, KEY, (raw) => sanitizeUpdateState(raw, RELEASE_REPO!), emptyUpdateState) : emptyUpdateState();
const listeners = new Set<() => void>();

function save(next: UpdateState) {
  state = next;
  writeStored(phoneStorage, KEY, state);
  for (const listener of listeners) listener();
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

let askedThisLaunch = false;

/** Asks quietly, once per launch and at most once a day. */
export function checkWhenDue(): void {
  if (askedThisLaunch || !RELEASE_REPO) return;
  askedThisLaunch = true;
  if (isCheckDue(state, Date.now())) void checkForUpdate();
}

export const skipVersion = (version: string): void => save({ ...state, skippedVersion: version });

export const downloadUpdate = (release: AppRelease): void => void Linking.openURL(release.url).catch(() => undefined);

/** The release to announce, or null. */
export function useUpdateOffer(): AppRelease | null {
  const current = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
  return updateToOffer(current, APP_VERSION);
}
