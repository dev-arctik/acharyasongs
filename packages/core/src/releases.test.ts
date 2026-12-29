// packages/core/src/releases.test.ts
// The app updates itself from what these functions accept, so the refusals matter as much as the successes.

import { describe, expect, it } from "vitest";

import {
  applyCheck, CHECK_INTERVAL_MS, downloadPercent, downloadSize, emptyUpdateState, isCheckDue, isNewerVersion, parseRelease, sanitizeUpdateState, trustedReleaseUrl, updateToOffer,
} from "./releases.js";

const REPO = "owner/app";
const PAGE = "https://github.com/owner/app/releases/tag/v1.0.4";
const APK = "https://github.com/owner/app/releases/download/v1.0.4/app-v1.0.4.apk";
const SHA = "ab".repeat(32);
const asset = { name: "app-v1.0.4.apk", browser_download_url: APK, size: 68_570_749, digest: `sha256:${SHA}` };
const release = { tag_name: "v1.0.4", html_url: PAGE, assets: [{ name: "notes.txt", browser_download_url: PAGE }, asset] };
const FOUND = { version: "1.0.4", url: APK, apk: { url: APK, sizeBytes: 68_570_749, sha256: SHA } };

describe("isNewerVersion", () => {
  it.each([
    ["1.0.4", "1.0.3", true],
    ["v1.0.10", "1.0.9", true],
    ["2.0.0", "1.9.9", true],
    ["1.0.3", "1.0.3", false],
    ["1.0.2", "1.0.3", false],
    ["1.9.9", "2.0.0", false],
    ["1.1.0-beta", "1.0.0", false],
    ["1.1", "1.0.0", false],
    ["1.1.0", "unknown", false],
  ])("%s over %s is %s", (candidate, installed, expected) => {
    expect(isNewerVersion(candidate, installed)).toBe(expected);
  });
});

describe("trustedReleaseUrl", () => {
  it.each([APK, PAGE, "HTTPS://GitHub.com/owner/app/releases/tag/v1.0.4"])("accepts %s", (url) => {
    expect(trustedReleaseUrl(url, REPO)).toMatch(/^https:\/\/github\.com\/owner\/app\/releases\//);
  });

  it.each([
    "https://github.com/owner/app/releases/../../other/repo",
    "https://github.com/owner/app/releases/%2e%2e/%2E./x",
    "https://github.com/owner/app/releases/.%2e/x",
    "https://github.com/owner/app/releases/./tag/v1.0.4",
    "https://github.com/owner/app/releases/..%2fx",
    "https://github.com/owner/app/releases/%zz",
    "https://github.com/owner/app/releases\\tag/v1.0.4",
    "http://github.com/owner/app/releases/tag/v1.0.4",
    "https://github.com.evil.com/owner/app/releases/tag/v1.0.4",
    "https://github.com./owner/app/releases/tag/v1.0.4",
    "https://evil.com/github.com/owner/app/releases/tag/v1.0.4",
    "https://user@github.com/owner/app/releases/tag/v1.0.4",
    "https://github.com:443/owner/app/releases/tag/v1.0.4",
    "https://github.com/owner/app-fake/releases/tag/v1.0.4",
    ` ${PAGE}`,
    "javascript:alert(1)",
    "",
    null,
    42,
    {},
  ])("refuses %j", (url) => {
    expect(trustedReleaseUrl(url, REPO)).toBeNull();
  });
});

describe("parseRelease", () => {
  it("offers the APK", () => {
    expect(parseRelease(release, REPO)).toEqual(FOUND);
  });

  it.each([
    ["no SHA-256", { ...asset, digest: null }],
    ["another kind of digest", { ...asset, digest: `sha512:${SHA}` }],
    ["a SHA-256 that is too short", { ...asset, digest: "sha256:abc" }],
    ["no size", { ...asset, size: undefined }],
    ["a size of zero", { ...asset, size: 0 }],
  ])("leaves the APK to the browser when it has %s", (_, unchecked) => {
    expect(parseRelease({ ...release, assets: [unchecked] }, REPO)).toEqual({ version: "1.0.4", url: APK, apk: null });
  });

  it("falls back to the release page when there is no APK, or its link is not ours", () => {
    expect(parseRelease({ ...release, assets: [] }, REPO)?.url).toBe(PAGE);
    expect(parseRelease({ ...release, assets: [{ ...asset, browser_download_url: "https://evil.com/x.apk" }] }, REPO)).toEqual({ version: "1.0.4", url: PAGE, apk: null });
  });

  it.each([
    ["a draft", { ...release, draft: true }],
    ["a pre-release", { ...release, prerelease: true }],
    ["a tag that is not a version", { ...release, tag_name: "nightly" }],
    ["no trusted link", { tag_name: "v1.0.4", html_url: "https://evil.com" }],
    ["an error message", { message: "Not Found" }],
    ["an array", [release]],
    ["nothing", null],
  ])("refuses %s", (_, json) => {
    expect(parseRelease(json, REPO)).toBeNull();
  });
});

describe("when to check and what to announce", () => {
  const found = FOUND;
  const now = 1_800_000_000_000;

  const due = (saved: { lastCheckedAt?: number; refusedAt?: number }, starting: boolean) => isCheckDue({ ...emptyUpdateState(), ...saved }, now, starting);

  it("checks on every start, however recent the last check was", () => {
    expect(due({}, true)).toBe(true);
    expect(due({ lastCheckedAt: now - 1000 }, true)).toBe(true);
  });

  it("checks after an hour when the listener comes back to an open app, and is not held up by a clock moved back", () => {
    expect(due({}, false)).toBe(true);
    expect(due({ lastCheckedAt: now - CHECK_INTERVAL_MS + 1 }, false)).toBe(false);
    expect(due({ lastCheckedAt: now - CHECK_INTERVAL_MS }, false)).toBe(true);
    expect(due({ lastCheckedAt: now + 5000 }, false)).toBe(true);
  });

  it("leaves GitHub alone for an hour after a refusal, even on a start", () => {
    expect(due({ refusedAt: now - 1000 }, true)).toBe(false);
    expect(due({ refusedAt: now - CHECK_INTERVAL_MS }, true)).toBe(true);
    expect(due({ refusedAt: now + 5000 }, true)).toBe(true);
  });

  it("announces a release until it is installed or skipped, and still announces the one after a skipped one", () => {
    const state = { ...emptyUpdateState(), found };
    expect(updateToOffer(state, "1.0.3")).toEqual(found);
    expect(updateToOffer(state, "1.0.4")).toBeNull();
    expect(updateToOffer({ ...state, skippedVersion: "1.0.4" }, "1.0.3")).toBeNull();
    expect(updateToOffer({ ...state, skippedVersion: "1.0.3" }, "1.0.2")).toEqual(found);
  });

  it("does not trust saved state", () => {
    const good = { lastCheckedAt: now, refusedAt: now, found, skippedVersion: "1.0.2" };
    expect(sanitizeUpdateState(good, REPO)).toEqual(good);
    expect(sanitizeUpdateState({ ...good, found: { version: "9.9.9", url: "https://evil.com/x.apk" } }, REPO).found).toBeNull();
    expect(sanitizeUpdateState({ ...good, found: { ...found, apk: { ...found.apk, url: "https://evil.com/x.apk" } } }, REPO).found).toEqual({ ...found, apk: null });
    expect(sanitizeUpdateState({ ...good, found: { ...found, apk: { ...found.apk, sha256: "no" } } }, REPO).found?.apk).toBeNull();
    // What versions before 0.3.1 saved.
    expect(sanitizeUpdateState({ lastCheckedAt: now, found: { version: "1.0.4", url: APK }, skippedVersion: null }, REPO)).toEqual({ lastCheckedAt: now, refusedAt: null, found: { ...found, apk: null }, skippedVersion: null });
    expect(sanitizeUpdateState({ lastCheckedAt: "soon", found: 3, skippedVersion: {} }, REPO)).toEqual(emptyUpdateState());
    expect(sanitizeUpdateState(null, REPO)).toEqual(emptyUpdateState());
  });
});

describe("applyCheck", () => {
  const before = emptyUpdateState();
  const check = (reply: Parameters<typeof applyCheck>[1], installed = "1.0.0", state = before) => applyCheck(state, reply, REPO, installed, 500);

  it("finds a newer release and remembers it", () => {
    const { state, result } = check({ status: 200, json: release });
    expect(result).toEqual({ kind: "available", release: FOUND });
    expect(updateToOffer(state, "1.0.0")?.version).toBe("1.0.4");
    expect(state.lastCheckedAt).toBe(500);
  });

  it("forgets the release once it is installed", () => {
    const found = check({ status: 200, json: release }).state;
    const { state, result } = check({ status: 200, json: release }, "1.0.4", found);
    expect(result.kind).toBe("up-to-date");
    expect(state.found).toBeNull();
  });

  it("takes a repository with no release as up to date", () => {
    expect(check({ status: 404, json: null })).toMatchObject({ result: { kind: "up-to-date" }, state: { lastCheckedAt: 500 } });
  });

  it("remembers being refused for asking too often, until the next answer", () => {
    for (const status of [403, 429]) expect(check({ status, json: null })).toMatchObject({ result: { kind: "failed" }, state: { lastCheckedAt: null, refusedAt: 500 } });
    expect(check({ status: 200, json: release }, "1.0.0", { ...before, refusedAt: 400 }).state.refusedAt).toBeNull();
  });

  it("does not count as a check when offline, broken or unreadable", () => {
    for (const reply of [null, { status: 500, json: null }, { status: 200, json: { tag_name: "nightly" } }]) {
      expect(check(reply)).toEqual({ state: before, result: { kind: "failed" } });
    }
  });

  it("keeps what an earlier check found when this one fails", () => {
    const found = check({ status: 200, json: release }).state;
    expect(check(null, "1.0.0", found).state.found?.version).toBe("1.0.4");
  });
});

describe("the download", () => {
  it("counts whole per cent, and never outside 0 to 100", () => {
    expect(downloadPercent(0, 200)).toBe(0);
    expect(downloadPercent(199, 200)).toBe(99);
    expect(downloadPercent(200, 200)).toBe(100);
    expect(downloadPercent(300, 200)).toBe(100);
    expect(downloadPercent(5, 0)).toBe(0);
  });

  it("says how big it is", () => {
    expect(downloadSize(68_570_749)).toBe("69 MB");
    expect(downloadSize(1000)).toBe("1 MB");
  });
});
