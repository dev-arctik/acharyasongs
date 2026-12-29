#!/usr/bin/env bash
# scripts/release.sh
# One command to release the Android app: checks, builds the signed APK, verifies it, pushes main and creates the GitHub Release that installed apps update from.
# The version, versionCode and public repository come from apps/mobile/app.json; the signing key comes from ~/.gradle/gradle.properties through the withReleaseSigning plugin, and this script never reads it. Adapted from dev-arctik/hundi.
# Usage: scripts/release.sh [--dry-run] <release-notes.md>   (--dry-run builds and verifies, then stops before anything leaves this computer; the notes are optional with it)

set -euo pipefail

# SHA-256 of the app's signing certificate (CN=Devansh Raj, O=AcharyaSongs, C=IN), which is public. An APK signed by any other key could not update the installed app, so it must never be released.
EXPECTED_CERT_SHA256="49100fa07ed89431eb694513c0bc9e90c328b6966cb169ccb8f994b423dd3995"
RELEASE_BRANCH="main"
# 64-bit phones only, which keeps the APK small. Development builds still include every kind.
RELEASE_ABI="arm64-v8a"
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"

DRY_RUN=0
NOTES_FILE=""
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    -h|--help) sed -n '3,5p' "$0" | sed 's/^# //'; exit 0 ;;
    -*) echo "Unknown option: $arg" >&2; exit 2 ;;
    *) NOTES_FILE="$arg" ;;
  esac
done

step() { printf '\n==> %s\n' "$*"; }
fail() { printf '\nRELEASE STOPPED: %s\n' "$*" >&2; exit 1; }
# Something only a real release needs: a dry run mentions it and carries on.
need() { if ((DRY_RUN)); then echo "Before a real release: $*"; else fail "$*"; fi; }

REPO_ROOT="$(git rev-parse --show-toplevel)"
APP_DIR="$REPO_ROOT/apps/mobile"
cd "$REPO_ROOT"
PNPM="$(command -v pnpm || echo "$REPO_ROOT/node_modules/.bin/pnpm")"
from_app_json() { node -p "require('$APP_DIR/app.json').expo.$1 ?? ''"; }

# --- Before building ---------------------------------------------------------

step "Reading apps/mobile/app.json"
VERSION="$(from_app_json version)"
VERSION_CODE="$(from_app_json android.versionCode)"
PUBLIC_REPO="$(from_app_json extra.releaseRepo)"
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "The version '$VERSION' is not X.Y.Z, which is all installed apps understand."
[[ "$VERSION_CODE" =~ ^[0-9]+$ ]] || fail "android.versionCode '$VERSION_CODE' is not a whole number."
TAG="v$VERSION"
echo "AcharyaSongs $VERSION (versionCode $VERSION_CODE) as $TAG"
[[ "$PUBLIC_REPO" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]] || need "set extra.releaseRepo to the public repository, as owner/name."
[[ -n "$EXPECTED_CERT_SHA256" ]] || need "fill in EXPECTED_CERT_SHA256 in this script."
if [[ -n "$NOTES_FILE" ]]; then
  [[ -s "$NOTES_FILE" ]] || fail "The release notes '$NOTES_FILE' are missing or empty."
  NOTES_FILE="$(cd "$(dirname "$NOTES_FILE")" && pwd)/$(basename "$NOTES_FILE")"
else
  need "write release notes and pass the file."
fi

step "Checking the branch and working tree"
[[ "$(git branch --show-current)" == "$RELEASE_BRANCH" ]] || need "switch to '$RELEASE_BRANCH'."
[[ -z "$(git status --porcelain)" ]] || need "commit or set aside the uncommitted changes."

if [[ -n "$PUBLIC_REPO" ]]; then
  step "Checking what is already released"
  gh auth status >/dev/null 2>&1 || need "log in with 'gh auth login'."
  git ls-remote --exit-code --tags "https://github.com/$PUBLIC_REPO.git" "refs/tags/$TAG" >/dev/null 2>&1 && fail "$TAG is already on $PUBLIC_REPO. Raise version and versionCode first."
  LATEST="$(gh api "repos/$PUBLIC_REPO/releases/latest" --jq .tag_name 2>/dev/null || true)"
  # When there is no release, gh prints GitHub's error instead of a tag.
  if [[ "$LATEST" =~ ^v[0-9.]+$ ]]; then
    HIGHEST="$(printf '%s\n%s\n' "$LATEST" "$TAG" | sort -V | tail -1)"
    [[ "$TAG" != "$LATEST" && "$HIGHEST" == "$TAG" ]] || fail "$TAG is not newer than the latest release, $LATEST."
    # Android installs an update only when this number is higher too, so a forgotten bump would strand everyone on the old version.
    RELEASED_CODE="$(gh api "repos/$PUBLIC_REPO/contents/apps/mobile/app.json?ref=$LATEST" --jq .content 2>/dev/null | base64 --decode 2>/dev/null | node -p "JSON.parse(require('fs').readFileSync(0, 'utf8')).expo.android.versionCode" 2>/dev/null || true)"
    [[ "$RELEASED_CODE" =~ ^[0-9]+$ ]] || fail "Could not read the versionCode of $LATEST from $PUBLIC_REPO to compare with."
    ((VERSION_CODE > RELEASED_CODE)) || fail "versionCode $VERSION_CODE is not higher than $LATEST's $RELEASED_CODE."
    echo "$TAG ($VERSION_CODE) is newer than $LATEST ($RELEASED_CODE)."
  else
    echo "This would be the first release on $PUBLIC_REPO."
  fi
fi

# --- Build -------------------------------------------------------------------

step "Typecheck, tests and conventions"
"$PNPM" typecheck >/dev/null || fail "The typecheck failed."
"$PNPM" test >/dev/null || fail "A test failed."
"$PNPM" lint:kit >/dev/null || fail "lint:kit found something."

step "Building the APK ($RELEASE_ABI)"
[[ -f packages/corpus/data/index.json ]] || fail "There is no corpus. Run 'pnpm extract' first."
# android/ is generated, so this is what carries the version, icon and signing into Gradle.
(cd "$APP_DIR" && CI=1 npx expo prebuild --platform android --no-install >/dev/null) || fail "expo prebuild failed."
(cd "$APP_DIR/android" && ./gradlew assembleRelease -PreactNativeArchitectures="$RELEASE_ABI" --console=plain -q) || fail "The build failed. If it mentions signing, see apps/mobile/README.md."
APK="$APP_DIR/android/app/build/outputs/apk/release/app-release.apk"
[[ -f "$APK" ]] || fail "There is no APK at $APK."

# --- Verify ------------------------------------------------------------------

BUILD_TOOLS="$ANDROID_HOME/build-tools/$(ls "$ANDROID_HOME/build-tools" | sort -V | tail -1)"

step "Checking the signature"
CERTS="$("$BUILD_TOOLS/apksigner" verify --print-certs "$APK")" || fail "The APK's signature is not valid."
CERT_SHA256="$(sed -n 's/.*certificate SHA-256 digest: //p' <<<"$CERTS" | head -1)"
echo "Signed by $CERT_SHA256"
grep -q "CN=Android Debug" <<<"$CERTS" && need "sign with the app's own key; this is the shared debug key."
[[ -z "$EXPECTED_CERT_SHA256" || "$CERT_SHA256" == "$EXPECTED_CERT_SHA256" ]] || fail "This is not the app's own key ($EXPECTED_CERT_SHA256), so installed apps would refuse the update."

step "Checking what is inside"
BADGING="$("$BUILD_TOOLS/aapt2" dump badging "$APK")"
grep -q "versionCode='$VERSION_CODE' versionName='$VERSION'" <<<"$BADGING" || fail "The APK's version is not $VERSION ($VERSION_CODE)."
CONTENTS="$(unzip -Z1 "$APK")"
ABIS="$(sed -n 's#^lib/\([^/]*\)/.*#\1#p' <<<"$CONTENTS" | sort -u | tr '\n' ' ')"
[[ "$ABIS" == "$RELEASE_ABI " ]] || fail "The APK is built for '$ABIS', expected only $RELEASE_ABI."
SONGS="$(grep -c '^assets/corpus/songs/' <<<"$CONTENTS" || true)"
EXPECTED_SONGS="$(find packages/corpus/data/songs -type f | wc -l | tr -d ' ')"
[[ "$SONGS" == "$EXPECTED_SONGS" ]] || fail "The APK carries $SONGS songs, expected $EXPECTED_SONGS."
echo "Version $VERSION ($VERSION_CODE), $ABIS, $SONGS songs"
if [[ "$(from_app_json extra.includeTranslations)" != "true" ]]; then
  # Read back from the APK itself: a packing mistake would hand out translations that are not ours, and a published APK cannot be called back.
  # "the", "of" and "with" occur in any English text and in none of the lyrics, so this does not lean on the rule that removed it.
  TEXTS="$(mktemp -d)"
  unzip -q "$APK" 'assets/corpus/*.json' -d "$TEXTS"
  node -e '
    const fs = require("fs"), dir = process.argv[1] + "/assets/corpus/", read = (f) => JSON.parse(fs.readFileSync(dir + f, "utf8"));
    const english = /(^|[^\p{L}\p{M}])(the|of|with)(?![\p{L}\p{M}])/iu;
    const bad = fs.readdirSync(dir + "songs").filter((f) => { const s = read("songs/" + f); return s.translation.length || s.glossary.length || s.verses.some((v) => english.test(v.text)); });
    const index = read("search-fulltext.json"), field = index.fieldIds.translation;
    if (Object.values(index.fieldLength).some((lengths) => lengths[field] > 1)) bad.push("search-fulltext.json");
    if (read("index.json").some((s) => english.test(s.incipit))) bad.push("index.json");
    if (bad.length) { console.error(bad.slice(0, 5).join("\n")); process.exit(1); }' "$TEXTS" || fail "The APK still carries English translations, in the files above."
  rm -rf "$TEXTS"
  echo "No translations inside"
fi

step "Preparing the download"
DIST_DIR="${TMPDIR:-/tmp}/acharyasongs-dist/$TAG"
mkdir -p "$DIST_DIR"
ASSET="$DIST_DIR/acharyasongs-$TAG.apk"
cp "$APK" "$ASSET"
APK_SHA256="$(shasum -a 256 "$ASSET" | cut -d' ' -f1)"
FINAL_NOTES="$DIST_DIR/release-notes.md"
{
  [[ -n "$NOTES_FILE" ]] && cat "$NOTES_FILE" && echo
  echo "---"
  echo
  echo "**Install:** download \`acharyasongs-$TAG.apk\` below and open it. It installs over an earlier AcharyaSongs and keeps your saved songs. 64-bit Android phones only."
  echo
  echo "**Verify:**"
  echo "- APK SHA-256: \`$APK_SHA256\`"
  echo "- Signing certificate SHA-256: \`$CERT_SHA256\`"
} > "$FINAL_NOTES"
echo "$ASSET ($(du -h "$ASSET" | cut -f1 | tr -d ' '))"
echo "$FINAL_NOTES"

# --- Publish -----------------------------------------------------------------

if ((DRY_RUN)); then
  step "Dry run finished. Nothing was published."
  echo "A real run would now push $RELEASE_BRANCH and create release $TAG on ${PUBLIC_REPO:-the public repository} with the APK above."
  exit 0
fi

step "Pushing $RELEASE_BRANCH"
git push origin "$RELEASE_BRANCH"

step "Creating the GitHub Release"
gh release create "$TAG" "$ASSET" -R "$PUBLIC_REPO" --target "$(git rev-parse HEAD)" --title "AcharyaSongs $TAG" --notes-file "$FINAL_NOTES" --latest
echo "Released: https://github.com/$PUBLIC_REPO/releases/tag/$TAG"
