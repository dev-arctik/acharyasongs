// apps/mobile/scripts/pack-corpus.mjs
// Gathers what a release APK carries (songs, search indexes, portraits, theme art and covers) from packages/corpus/data into .corpus/, which Gradle adds to the app. Run by every release build.
// The English translations are left out unless app.json says extra.includeTranslations, because they belong to their translators and an APK hands them to everyone.
// Covers are made smaller on the way: at full size they are most of a 150 MB download, and no phone shows them that large.

import { execFile } from "node:child_process";
import { cp, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.resolve(app, "../../packages/corpus/data");
const lyricsOnly = path.resolve(app, "../../packages/corpus/data-lyrics-only");
const target = path.join(app, ".corpus", "corpus");
const includeTranslations = JSON.parse(await readFile(path.join(app, "app.json"), "utf8")).expo.extra?.includeTranslations === true;

const COVER_SIZE = 640;
/** On sips' own scale. Compared side by side, 35 and 60 cannot be told apart at this size, and 60 is twice the download. */
const COVER_QUALITY = 40;
const AT_ONCE = 8;

/** When a file last changed, or null when it is not there. */
const modified = (file) => stat(file).then((s) => s.mtimeMs, () => null);

if ((await modified(path.join(source, "index.json"))) === null || (!includeTranslations && (await modified(path.join(lyricsOnly, "index.json"))) === null)) {
  console.error("There is no corpus to pack. Run `pnpm extract` from the repository root first.");
  process.exit(1);
}

await mkdir(path.join(target, "covers"), { recursive: true });

for (const name of await readdir(target)) {
  if (name !== "covers") await rm(path.join(target, name), { recursive: true });
}
for (const name of await readdir(source)) {
  if (name !== "covers") await cp(path.join(source, name), path.join(target, name), { recursive: true });
}

// Written over the full versions of the same files, so nothing with a translation in it is left behind.
if (!includeTranslations) await cp(lyricsOnly, target, { recursive: true });

const covers = (await readdir(path.join(source, "covers"))).filter((name) => name.endsWith(".jpg"));
for (const name of await readdir(path.join(target, "covers"))) {
  if (!covers.includes(name)) await rm(path.join(target, "covers", name));
}

const canShrink = await run("which", ["sips"]).then(() => true, () => false);
if (!canShrink) console.warn("sips is only on macOS, so the covers are packed at full size and the APK will be about 90 MB larger.");

let packed = 0;

// A change to the size or quality above has to reach covers that were already packed.
const settingsChanged = await modified(fileURLToPath(import.meta.url));

/** A cover that has not changed since it was packed is left as it is. */
async function packCover(name) {
  const from = path.join(source, "covers", name);
  const to = path.join(target, "covers", name);
  const packedAt = await modified(to);
  if (packedAt !== null && packedAt >= Math.max(await modified(from), settingsChanged)) return;
  if (canShrink) await run("sips", ["-Z", String(COVER_SIZE), "-s", "format", "jpeg", "-s", "formatOptions", String(COVER_QUALITY), from, "--out", to]);
  else await cp(from, to);
  packed += 1;
}

const waiting = [...covers];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let name = waiting.pop(); name; name = waiting.pop()) await packCover(name);
  }),
);
console.log(`Packed the corpus ${includeTranslations ? "with" : "without"} translations: ${covers.length} covers, ${packed} of them new or changed.`);
