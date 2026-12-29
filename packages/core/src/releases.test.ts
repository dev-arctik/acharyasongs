// packages/core/src/releases.test.ts
// The app updates itself from what these functions accept, so the refusals matter as much as the successes.

import { describe, expect, it } from "vitest";

import {
  applyCheck, CHECK_INTERVAL_MS, emptyUpdateState, isCheckDue, isNewerVersion, parseRelease, sanitizeUpdateState, trustedReleaseUrl, updateToOffer,
} from "./releases.js";

const REPO = "owner/app";
const PAGE = "https://github.com/owner/app/releases/tag/v1.0.4";
const APK = "https://github.com/owner/app/releases/download/v1.0.4/app-v1.0.4.apk";
const release = { tag_name: "v1.0.4", html_url: PAGE, assets: [{ name: "notes.txt", browser_download_url: PAGE }, { name: "app-v1.0.4.apk", browser_download_url: APK }] };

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
    expect(parseRelease(release, REPO)).toEqual({ version: "1.0.4", url: APK });
  });

  it("falls back to the release page when there is no APK, or its link is not ours", () => {
    expect(parseRelease({ ...release, assets: [] }, REPO)?.url).toBe(PAGE);
    expect(parseRelease({ ...release, assets: [{ name: "x.apk", browser_download_url: "https://evil.com/x.apk" }] }, REPO)?.url).toBe(PAGE);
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
  const found = { version: "1.0.4", url: APK };
  const now = 1_800_000_000_000;

  it("checks at most once a day, and is not held up by a clock moved back", () => {
    const at = (lastCheckedAt: number | null) => isCheckDue({ ...emptyUpdateState(), lastCheckedAt }, now);
    expect(at(null)).toBe(true);
    expect(at(now - CHECK_INTERVAL_MS + 1)).toBe(false);
    expect(at(now - CHECK_INTERVAL_MS)).toBe(true);
    expect(at(now + 5000)).toBe(true);
  });

  it("announces a release until it is installed or skipped, and still announces the one after a skipped one", () => {
    const state = { ...emptyUpdateState(), found };
    expect(updateToOffer(state, "1.0.3")).toEqual(found);
    expect(updateToOffer(state, "1.0.4")).toBeNull();
    expect(updateToOffer({ ...state, skippedVersion: "1.0.4" }, "1.0.3")).toBeNull();
    expect(updateToOffer({ ...state, skippedVersion: "1.0.3" }, "1.0.2")).toEqual(found);
  });

  it("does not trust saved state", () => {
    const good = { lastCheckedAt: now, found, skippedVersion: "1.0.2" };
    expect(sanitizeUpdateState(good, REPO)).toEqual(good);
    expect(sanitizeUpdateState({ ...good, found: { version: "9.9.9", url: "https://evil.com/x.apk" } }, REPO).found).toBeNull();
    expect(sanitizeUpdateState({ lastCheckedAt: "soon", found: 3, skippedVersion: {} }, REPO)).toEqual(emptyUpdateState());
    expect(sanitizeUpdateState(null, REPO)).toEqual(emptyUpdateState());
  });
});

describe("applyCheck", () => {
  const before = emptyUpdateState();
  const check = (reply: Parameters<typeof applyCheck>[1], installed = "1.0.0", state = before) => applyCheck(state, reply, REPO, installed, 500);

  it("finds a newer release and remembers it", () => {
    const { state, result } = check({ status: 200, json: release });
    expect(result).toEqual({ kind: "available", release: { version: "1.0.4", url: APK } });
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

  it("waits a day after being refused for asking too often", () => {
    for (const status of [403, 429]) expect(check({ status, json: null })).toMatchObject({ result: { kind: "failed" }, state: { lastCheckedAt: 500 } });
  });

  it("does not use up the day's check when offline, broken or unreadable", () => {
    for (const reply of [null, { status: 500, json: null }, { status: 200, json: { tag_name: "nightly" } }]) {
      expect(check(reply)).toEqual({ state: before, result: { kind: "failed" } });
    }
  });

  it("keeps what an earlier check found when this one fails", () => {
    const found = check({ status: 200, json: release }).state;
    expect(check(null, "1.0.0", found).state.found?.version).toBe("1.0.4");
  });
});
