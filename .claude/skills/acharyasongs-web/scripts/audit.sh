#!/usr/bin/env bash
# .claude/skills/acharyasongs-web/scripts/audit.sh
# Scans apps/web/src, and packages/client/src for browser code, for mechanically detectable violations of the acharyasongs-web skill's
# prime directives. Prints file:line per finding and exits non-zero if any were found.
# Run before declaring a frontend task complete, and as step one of any review.

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
SRC="${1:-$ROOT/apps/web/src}"   # optional arg: audit a subdirectory or a fixture instead
TOKENS="styles/tokens.css"

if [[ ! -d "$SRC" ]]; then
  echo "$SRC does not exist yet — nothing to audit."
  echo "(The web app is not scaffolded. See docs/overview.md.)"
  exit 0
fi

FINDINGS=0
CODE=(--include=*.ts --include=*.tsx)

# A rule can be genuinely wrong for one line. Put `audit-ignore: <reason>` in a comment above it
# and the finding is suppressed but still counted, so exceptions stay visible instead of quietly
# accumulating. A permanently red audit is one nobody reads.
#
# The window is six lines rather than one, because a good justification runs to two or three
# lines of comment and the expression it explains may itself span two — penalising a thorough
# reason for being thorough would push authors toward terse ones.
#
# The count goes through a file because the filter runs in a pipeline subshell, where a plain
# variable increment would be discarded.
SUPPRESS_LOG="$(mktemp)"
trap 'rm -f "$SUPPRESS_LOG"' EXIT

filter_ignored() {
  local file line from
  while IFS= read -r hit; do
    file="${hit%%:*}"
    line="${hit#*:}"; line="${line%%:*}"
    if [[ "$line" =~ ^[0-9]+$ ]]; then
      from=$(( line - 6 )); (( from < 1 )) && from=1
      if [[ $line -gt 1 ]] && sed -n "${from},$((line - 1))p" "$file" 2>/dev/null | grep -q 'audit-ignore:'; then
        echo x >> "$SUPPRESS_LOG"
        continue
      fi
    fi
    printf '%s\n' "$hit"
  done
}

# check <label> <hint> <extra-grep-args...> -- <pattern>
check() {
  local label="$1" hint="$2"; shift 2
  local args=() pattern=""
  while [[ "$1" != "--" ]]; do args+=("$1"); shift; done
  shift; pattern="$1"

  local out
  out="$(grep -rnE "${args[@]}" -- "$pattern" "$SRC" 2>/dev/null | filter_ignored)" || true
  if [[ -n "$out" ]]; then
    local count
    count="$(printf '%s\n' "$out" | wc -l | tr -d ' ')"
    echo ""
    echo "✗ $label  ($count)"
    echo "  → $hint"
    printf '%s\n' "$out" | sed "s|^$ROOT/|    |"
    FINDINGS=$((FINDINGS + count))
  fi
}

echo "Auditing $SRC"

# --- Boundary: logic that belongs in packages/core ---------------------------
check "Inline diacritic folding" \
  "Use fold() from @acharyasongs/core. Never a second implementation. (quality.md #2)" \
  "${CODE[@]}" -- 'normalize\(["'"'"']NF[KC]?D["'"'"']\)'

check "MiniSearch used directly in the app" \
  "Index build and query live in packages/core; the app calls core. (quality.md #1)" \
  "${CODE[@]}" -- 'from ["'"'"']minisearch'

check "Corpus JSON imported statically" \
  "Import a loader from data/, never the data itself — it lands in the bundle. (quality.md #5)" \
  "${CODE[@]}" -- "^import .*(data|corpus).*\.json"

check "fetch() outside data/" \
  "Corpus loading is centralised in packages/client/src/data/ with a cached promise. (architecture.md)" \
  "${CODE[@]}" --exclude-dir=data -- '\bfetch\('

# --- Tokens and styling ------------------------------------------------------
check "Hardcoded colour" \
  "Colours come from semantic tokens. Only $TOKENS may hold raw values. (quality.md #6)" \
  --include=*.ts --include=*.tsx --include=*.css --exclude=tokens.css \
  -- '#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\('

check "Primitive token used directly" \
  "Components reference semantic tokens (--text-verse), never primitives (--stone-700). (quality.md #7)" \
  --include=*.ts --include=*.tsx --include=*.css --exclude=tokens.css \
  -- 'var\(--[a-z]+-[0-9]{2,3}\)'

check "Font declared in JSX or component CSS" \
  "Fonts are declared once in global.css and reached via type-scale tokens. (quality.md #10)" \
  --include=*.ts --include=*.tsx -- 'font-family|fontFamily|fontSize:'

check "Pixel text size" \
  "Text sizes use rem so the reader's own font size is respected. (quality.md #38)" \
  --include=*.css --exclude=tokens.css -- 'font-size:[[:space:]]*[0-9.]+px'

# --- Composition ------------------------------------------------------------
check "Hand-rolled button" \
  "Compose components/actions/Button. (quality.md #12)" \
  "${CODE[@]}" --exclude-dir=components -- '<button[[:space:]]'

check "Bare fixed overlay (hand-rolled dialog)" \
  "Compose components/containment/Dialog. (quality.md #13)" \
  "${CODE[@]}" --exclude-dir=components -- 'fixed inset-0|position:[[:space:]]*fixed'

# --- React and TypeScript ---------------------------------------------------
# components/icons is exempt: those are single-expression glyphs with no hooks and no logic,
# and a table of 25 of them reads better as uniform consts than as 25 declarations.
# forwardRef is exempt because it cannot be written as a bare declaration without losing typing.
check "Arrow-function component" \
  "Components are function declarations: function Name() {}. (quality.md #17)" \
  "${CODE[@]}" --exclude-dir=icons -- '^(export )?const [A-Z][A-Za-z0-9]*(: *React\.FC[^=]*)? *= *(\(|memo\()'

check "props.x access" \
  "Destructure props in the signature. (quality.md #18)" \
  "${CODE[@]}" -- '\bprops\.[a-zA-Z]'

check "any / ts-ignore" \
  "Narrow from unknown, or add a comment justifying it. (quality.md #19)" \
  "${CODE[@]}" -- ':[[:space:]]*any\b|\bas any\b|@ts-ignore|@ts-expect-error'

check "enum" \
  "Use a const array plus a derived union. Core already declares these. (quality.md #16)" \
  "${CODE[@]}" -- '^[[:space:]]*(export )?(const )?enum[[:space:]]'

check "Boolean loading flag" \
  "Model async state as a discriminated union on status. (quality.md #20)" \
  "${CODE[@]}" -- '\bisLoading\b *[:=]|\bloading: *(true|false)\b'

check "Debug logging" \
  "Remove before shipping. (quality.md #25)" \
  "${CODE[@]}" -- 'console\.(log|debug|warn)\('

check "Commented-out JSX" \
  "Delete it; git is the archive. (quality.md #26)" \
  "${CODE[@]}" -- '^[[:space:]]*(//|\*) *<[A-Z]'

# --- Player -----------------------------------------------------------------
check "Audio element outside the platform adapter" \
  "Exactly one, created in platform/webAudio.ts, so no route or re-render can remount it. (player.md)" \
  "${CODE[@]}" --exclude=webAudio.ts -- '<audio|new Audio\(|createElement\(["'"'"']audio'

# The shared package also runs on the phone, where none of these exist. Only checked on a full run, not when auditing a chosen folder.
if [[ $# -eq 0 ]]; then
  SRC="$ROOT/packages/client/src" check "Browser API in the shared client package" \
    "Put it behind an adapter: storage.ts or player/audioEngine.ts, implemented in apps/web/src/platform. (architecture.md)" \
    "${CODE[@]}" -- '\b(window|document|navigator|localStorage|sessionStorage)\.'
fi

check "Autoplay" \
  "Never autoplay. A devotional text must not open with sudden sound. (quality.md #34)" \
  "${CODE[@]}" -- 'autoPlay|autoplay'

# --- Text rendering ---------------------------------------------------------
# Negative tracking on large display sizes is ordinary typographic practice; it is only
# destructive on transliterated text, where it separates a letter from its combining mark.
# So: tracking is flagged everywhere EXCEPT the token file, and separately the verse and
# translation roles are checked for tracking by name.
check "Transform or tracking on text" \
  "Never on transliterated text — it mangles combining diacritics. (quality.md #29)" \
  --include=*.css --include=*.tsx --exclude=tokens.css \
  -- 'text-transform:[[:space:]]*uppercase|text-align:[[:space:]]*justify|letter-spacing'

check "Tracking on a scripture type role" \
  "Verse and translation must never carry letter-spacing. (quality.md #29)" \
  --include=tokens.css -- '--text-(verse|translation)--letter-spacing'

# --- Accessibility ----------------------------------------------------------
check "outline: none" \
  "Never without a replacement focus ring. WCAG 2.4.7. (quality.md #35)" \
  --include=*.css --include=*.tsx -- 'outline:[[:space:]]*(none|0)'

SUPPRESSED=$(wc -l < "$SUPPRESS_LOG" | tr -d ' ')

echo ""
if (( FINDINGS > 0 )); then
  echo "───────────────────────────────────────────"
  echo "$FINDINGS finding(s)$( ((SUPPRESSED > 0)) && echo ", plus $SUPPRESSED suppressed"). Fix them, then re-run this script."
  echo "Some may be justified exceptions — each one needs a reason before you leave it."
  exit 1
fi

if (( SUPPRESSED > 0 )); then
  echo "✓ Clean — $SUPPRESSED justified exception(s) suppressed via audit-ignore."
else
  echo "✓ Clean — no mechanical violations found."
fi
echo "  Naming, layout, wording and whether logic belongs in core still need human review."
exit 0
