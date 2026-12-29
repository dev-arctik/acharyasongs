#!/usr/bin/env bash
# scripts/publish-public.sh
# Publishes a snapshot of the committed `main` branch (or SOURCE_REF) to the public repository named in apps/mobile/app.json. Called by release.sh.
# The public repository has its own short history, kept on the local `public` branch: each run adds one commit with main's files, minus the paths in .publicignore. The private history never leaves this computer.
# Usage: scripts/publish-public.sh "AcharyaSongs v1.0.0"   (NO_PUSH=1 commits the snapshot locally and stops)

set -euo pipefail

MESSAGE="${1:?usage: scripts/publish-public.sh \"<commit message>\"}"
SOURCE_REF="${SOURCE_REF:-main}"
PUBLIC_BRANCH="public"
# GitHub's no-reply address, so the public commits do not show a personal email.
AUTHOR_NAME="Devansh Raj"
AUTHOR_EMAIL="82459345+dev-arctik@users.noreply.github.com"

cd "$(git rev-parse --show-toplevel)"
PUBLIC_REPO="$(git show "$SOURCE_REF:apps/mobile/app.json" | node -p "JSON.parse(require('fs').readFileSync(0, 'utf8')).expo.extra?.releaseRepo ?? ''")"
[[ -n "$PUBLIC_REPO" || "${NO_PUSH:-0}" == "1" ]] || { echo "Set extra.releaseRepo in apps/mobile/app.json first." >&2; exit 1; }

WORKTREE="$(mktemp -d)/acharyasongs-public"
trap 'git worktree remove --force "$WORKTREE" >/dev/null 2>&1 || true' EXIT
if git show-ref --verify --quiet "refs/heads/$PUBLIC_BRANCH"; then
  git worktree add --quiet "$WORKTREE" "$PUBLIC_BRANCH"
else
  git worktree add --quiet --orphan -b "$PUBLIC_BRANCH" "$WORKTREE"
fi
cd "$WORKTREE"

# Start from nothing each time, so files deleted on main disappear here too.
git rm -rqf --ignore-unmatch . >/dev/null
git checkout "$SOURCE_REF" -- .
while IFS= read -r path; do
  [[ -z "$path" || "$path" == \#* ]] && continue
  git rm -rqf --ignore-unmatch -- "$path" >/dev/null
done < .publicignore

# A photograph used with thanks but without a licence can appear in the app, where it is credited, but is not ours to offer for reuse here. The apps show initials instead.
UNLICENSED="$(node -e '
  const text = require("fs").readFileSync("packages/corpus/src/singers.ts", "utf8");
  for (const singer of text.split(/^  \{$/m).slice(1)) {
    const photo = /photoUrl: "\/([^"]+)"/.exec(singer);
    if (photo && !/status: "licensed"/.test(singer) && /status: "attributed"|license: "Used with attribution"/.test(singer)) console.log("packages/corpus/" + photo[1]);
  }')"
[[ -n "$UNLICENSED" ]] || { echo "Found no unlicensed photographs in singers.ts, which means its format changed. Stopping." >&2; exit 1; }
while IFS= read -r path; do git rm -qf -- "$path" >/dev/null; done <<< "$UNLICENSED"

# The songs are licensed to their source and are never tracked; this makes sure of it before anything is published.
if git ls-files --error-unmatch packages/corpus/data >/dev/null 2>&1; then
  echo "Corpus text is tracked by git and would be published. Stopping." >&2
  exit 1
fi

if git rev-parse --verify --quiet HEAD >/dev/null && git diff --cached --quiet; then
  echo "Nothing has changed since the last public snapshot."
  exit 0
fi
git -c user.name="$AUTHOR_NAME" -c user.email="$AUTHOR_EMAIL" commit --quiet -m "$MESSAGE"
git log --oneline -1

if [[ "${NO_PUSH:-0}" == "1" ]]; then
  echo "Committed on '$PUBLIC_BRANCH' and not pushed."
  exit 0
fi
git push "https://github.com/$PUBLIC_REPO.git" "$PUBLIC_BRANCH:main"
