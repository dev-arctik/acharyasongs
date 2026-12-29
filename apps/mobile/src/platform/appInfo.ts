// apps/mobile/src/platform/appInfo.ts
// This installation's version, the GitHub repository its releases come from, and whether it carries the translations, all written into the APK from app.json at build time.

import Constants from "expo-constants";

/** "0.0.0" cannot happen in a real build; if it did, no release could be mistaken for older. */
export const APP_VERSION: string = Constants.expoConfig?.version ?? "0.0.0";

const repo: unknown = Constants.expoConfig?.extra?.releaseRepo;

/** "owner/name", or null until the public repository exists. Without it the app never checks and offers no way to. */
export const RELEASE_REPO: string | null = typeof repo === "string" && /^[\w.-]+\/[\w.-]+$/.test(repo) ? repo : null;

/** False in the public app, which carries the original lyrics only. Everything about translations is hidden then, rather than shown as missing. */
export const HAS_TRANSLATIONS: boolean = Constants.expoConfig?.extra?.includeTranslations === true;
