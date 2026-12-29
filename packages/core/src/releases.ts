// packages/core/src/releases.ts
// Decides whether a GitHub release is a newer version of the app, and whether its download link can be trusted.
// The app is installed from GitHub Releases rather than a store, so this is the whole update mechanism apart from the request itself. Pure, so every rule is tested without a network.
// Adapted from the owner's hundi app (github.com/dev-arctik/hundi), which works the same way.

/** An APK the app can download and check for itself. */
export interface ApkFile {
  url: string;
  sizeBytes: number;
  /** GitHub's own SHA-256 of the file, in lower-case hex. */
  sha256: string;
}

export interface AppRelease {
  /** Without the "v", e.g. "1.0.4". */
  version: string;
  /** For the browser: the APK when the release has one, otherwise the release page. */
  url: string;
  /** Null when there is nothing to check the file against. The browser is the only way then. */
  apk: ApkFile | null;
}

/** What the app remembers between launches. */
export interface UpdateState {
  lastCheckedAt: number | null;
  /** When GitHub last refused to answer because it was asked too often. */
  refusedAt: number | null;
  found: AppRelease | null;
  /** A version the listener chose to skip. A later one is still announced. */
  skippedVersion: string | null;
}

export const emptyUpdateState = (): UpdateState => ({ lastCheckedAt: null, refusedAt: null, found: null, skippedVersion: null });

/** How long coming back to an app that is still open waits between checks, and how long any check waits after a refusal. GitHub allows 60 anonymous requests an hour per address, shared by everyone on the same network. */
export const CHECK_INTERVAL_MS = 60 * 60 * 1000;

type Version = readonly [major: number, minor: number, patch: number];

/** Only plain vX.Y.Z. Anything else, a pre-release such as 1.2.0-beta included, is not something to offer. */
function parseVersion(text: unknown): Version | null {
  const m = typeof text === "string" ? /^v?(\d{1,6})\.(\d{1,6})\.(\d{1,6})$/.exec(text.trim()) : null;
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** False when either version cannot be read: an unknown version is never offered as an update. */
export function isNewerVersion(candidate: string, installed: string): boolean {
  const a = parseVersion(candidate);
  const b = parseVersion(installed);
  if (!a || !b) return false;
  const differs = a.findIndex((n, i) => n !== b[i]);
  return differs !== -1 && a[differs]! > b[differs]!;
}

/** Checked on the raw text, because URL quietly tidies these away: it resolves "..", turns a backslash into "/", trims spaces and drops ":443". */
function hasUnsafeForm(raw: string): boolean {
  if (/[\s\u0000-\u001f\u007f\\]/.test(raw)) return true;
  const parts = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]*)([^?#]*)/i.exec(raw);
  if (!parts) return true;
  const [, authority = "", path = ""] = parts;
  if (authority.includes(":")) return true;
  return path.split("/").some((segment) => {
    try {
      const decoded = decodeURIComponent(segment);
      // An encoded "/" would let one segment carry a ".." past this split.
      return decoded === "." || decoded === ".." || decoded.includes("/");
    } catch {
      return true;
    }
  });
}

/** The link if it leads into this repository's own releases on github.com, otherwise null. Nothing else is ever opened, whatever the response or the saved state says. `repo` is "owner/name". */
export function trustedReleaseUrl(value: unknown, repo: string): string | null {
  if (typeof value !== "string" || hasUnsafeForm(value)) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const trusted =
    url.protocol === "https:" && url.hostname === "github.com" && url.username === "" && url.password === "" && url.port === "" &&
    url.pathname.startsWith(`/${repo}/releases/`);
  return trusted ? url.href : null;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The file, if it can be downloaded and checked: a trusted link, a real size and a SHA-256. */
function readApk(value: { url: unknown; sizeBytes: unknown; sha256: unknown }, repo: string): ApkFile | null {
  const url = trustedReleaseUrl(value.url, repo);
  const { sizeBytes, sha256 } = value;
  if (!url || typeof sizeBytes !== "number" || !Number.isSafeInteger(sizeBytes) || sizeBytes <= 0) return null;
  return typeof sha256 === "string" && /^[0-9a-f]{64}$/.test(sha256) ? { url, sizeBytes, sha256 } : null;
}

/** Reads GitHub's "latest release" response. Null when it is not a finished release with a plain version and a trusted link. */
export function parseRelease(json: unknown, repo: string): AppRelease | null {
  if (!isRecord(json) || json.draft === true || json.prerelease === true) return null;
  const version = parseVersion(json.tag_name);
  if (!version) return null;
  const assets = Array.isArray(json.assets) ? json.assets.filter(isRecord) : [];
  const asset = assets.find((a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk"));
  const url = trustedReleaseUrl(asset?.browser_download_url, repo) ?? trustedReleaseUrl(json.html_url, repo);
  if (!url) return null;
  const digest = typeof asset?.digest === "string" ? asset.digest.toLowerCase() : "";
  const apk = readApk({ url: asset?.browser_download_url, sizeBytes: asset?.size, sha256: digest.replace(/^sha256:/, "") }, repo);
  return { version: version.join("."), url, apk };
}

/** A saved time in the future means the clock was moved back, so it does not hold a check up. */
const hasPassed = (since: number | null, now: number): boolean => since === null || now < since || now - since >= CHECK_INTERVAL_MS;

/** Every start of the app looks for a new version, so nobody waits a day to hear of one. `starting` is false when the listener only comes back to an app that is still open. */
export function isCheckDue(state: UpdateState, now: number, starting: boolean): boolean {
  return hasPassed(state.refusedAt, now) && (starting || hasPassed(state.lastCheckedAt, now));
}

export type CheckResult = { kind: "available"; release: AppRelease } | { kind: "up-to-date" } | { kind: "failed" };

/** What GitHub answered: a status and its JSON, or null when nothing readable came back. */
export type LatestReply = { status: number; json: unknown } | null;

/**
 * What one check means, and what to remember of it.
 * Only a definite answer counts as a check, so coming back online is enough to look again.
 */
export function applyCheck(state: UpdateState, reply: LatestReply, repo: string, installed: string, now: number): { state: UpdateState; result: CheckResult } {
  const checked = { ...state, lastCheckedAt: now, refusedAt: null };
  if (!reply) return { state, result: { kind: "failed" } };
  if (reply.status === 403 || reply.status === 429) return { state: { ...state, refusedAt: now }, result: { kind: "failed" } };
  // 404 is a repository with no release yet.
  if (reply.status === 404) return { state: { ...checked, found: null }, result: { kind: "up-to-date" } };
  if (reply.status !== 200) return { state, result: { kind: "failed" } };
  const release = parseRelease(reply.json, repo);
  if (!release) return { state, result: { kind: "failed" } };
  if (!isNewerVersion(release.version, installed)) return { state: { ...checked, found: null }, result: { kind: "up-to-date" } };
  return { state: { ...checked, found: release }, result: { kind: "available", release } };
}

/** The release to announce, or null once it is installed or skipped. */
export function updateToOffer(state: UpdateState, installed: string): AppRelease | null {
  const { found, skippedVersion } = state;
  return found && found.version !== skippedVersion && isNewerVersion(found.version, installed) ? found : null;
}

const savedTime = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

/** Saved state is untrusted, so the link is checked again on the way in. */
export function sanitizeUpdateState(raw: unknown, repo: string): UpdateState {
  if (!isRecord(raw)) return emptyUpdateState();
  const found = isRecord(raw.found) ? raw.found : null;
  const version = parseVersion(found?.version);
  const url = trustedReleaseUrl(found?.url, repo);
  const apk = found?.apk;
  return {
    lastCheckedAt: savedTime(raw.lastCheckedAt),
    refusedAt: savedTime(raw.refusedAt),
    found: version && url ? { version: version.join("."), url, apk: isRecord(apk) ? readApk({ url: apk.url, sizeBytes: apk.sizeBytes, sha256: apk.sha256 }, repo) : null } : null,
    skippedVersion: typeof raw.skippedVersion === "string" ? raw.skippedVersion : null,
  };
}

/** Whole per cent, so the screen changes at most a hundred times during a download. */
export const downloadPercent = (receivedBytes: number, totalBytes: number): number =>
  totalBytes > 0 ? Math.max(0, Math.min(100, Math.floor((receivedBytes / totalBytes) * 100))) : 0;

/** "69 MB", counted the way Android's own screens count. */
export const downloadSize = (bytes: number): string => `${Math.max(1, Math.round(bytes / 1_000_000))} MB`;
