<!-- .claude/skills/acharyasongs-web/references/quality.md
     Anti-patterns to reject on sight, the engineering discipline for approaching changes,
     how to run the audit script, and the review checklist. -->

# Quality — Anti-Patterns, Discipline, Review

Read when: reviewing code, refactoring, before declaring a task complete, when something feels off.

## Contents

- Run the audit first
- Anti-patterns, numbered
- Engineering discipline
- Review checklist

---

## Run the audit first

```bash
bash .claude/skills/acharyasongs-web/scripts/audit.sh
```

It reports mechanically detectable violations with `file:line` and exits non-zero if any are found.
Run it, fix, re-run until clean — a feedback loop, not a one-shot. It is cheaper and more reliable
than reading for these by eye, so do not hand-grep for them.

It cannot judge naming, layout, wording, or whether logic belongs in core. That is what the rest of
this file and your reading are for.

---

## Anti-patterns — reject on sight

Numbered so review comments can cite them ("#12 — see quality.md").

### Boundary
1. Parsing, folding, sorting, filtering or verse-pairing inside a component or hook body.
2. A second `fold()` implementation, or an inline `.normalize("NFD")`.
3. Domain logic in `lib/` instead of `packages/core`.
4. A type redeclared in the app that already exists in core.
5. Corpus JSON imported statically into a component.

### Tokens and styling
6. A hex, `rgb()` or named colour outside `styles/tokens.css`.
7. A component referencing a primitive token (`var(--stone-700)`) instead of a semantic one.
8. A magic px value matching no token — including one measured off a design.
9. A new token invented to hit a design's odd value.
10. A font stack, size or weight in JSX.
11. `style={{}}` for a static, tokenizable value. Dynamic values and gradients are fair exceptions.

### Composition
12. A hand-rolled `<button className=...>`, or a `<div>` with card styling instead of `Card`.
13. A dialog built from a bare fixed overlay instead of `Dialog`.
14. A near-copy of a primitive in a page file. That is a variant request.
15. A domain-aware component under `components/` instead of `features/`.
16. Two icon families in one build.

### React and TypeScript
17. `const Component = () => {}` for a component — except `components/icons/`, whose glyphs are
    single expressions with no hooks, and `forwardRef`, which cannot be a bare declaration.
18. `props.x` instead of destructuring in the signature.
19. `any`, `as unknown as` or `@ts-ignore` without a justifying comment.
20. `isLoading: boolean` plus optional data instead of a discriminated union.
21. A nested ternary in JSX.
22. A component over 200 lines, or a route file with layout maths in it.
23. A promise created during render and passed to `use()`.
24. Preemptive `useMemo` / `React.memo` with no measured cause.
25. `console.log` left in.
26. Commented-out code.

### Text and player
27. Verse *n* paired with translation *n* when the counts differ.
28. A verse hidden, or its translation slot collapsed, because no translation exists.
29. Line height below 1.7 on verse text, or `text-transform` / `justify` on it. Tracking is the
    subtler case: negative tracking on large display type is ordinary practice, so it is allowed
    in `tokens.css` but must never be set on the `verse` or `translation` roles, where it would
    separate a letter from its combining mark.
30. Highlighting the original string with offsets computed on the folded one.
31. An `<audio>` element anywhere except the single one in `PlayerProvider`.
32. A seek bar assuming `durationSec` is known.
33. Preloading or probing remote MP3s the reader has not requested.
34. Autoplay.

### Accessibility
35. `outline: none` without a replacement focus ring.
36. An icon-only control with no `aria-label`.
37. State communicated by colour alone.
38. `px` for text sizes.
39. A blank screen in any of the four states.

---

## Engineering discipline

**Trace before touching.** Read the file fully. Trace where data comes from and where a click lands.
Find every consumer before changing a shared thing — `grep -rn "ComponentName" apps/web/src` proves
it; assuming does not. Batch your reads and greps in one message.

**Refactor in this order.** Write the new thing. Point consumers at it. Grep for stale references.
Delete the old thing only once grep is clean. **Never delete first**, and confirm with the user before
deleting anything — even when the deletion is obviously part of a move they just asked for.

**DRY beats YAGNI here.** The same constant, helper or block appearing in two places gets extracted
now, not when a third appears. Do not cite YAGNI to defer it. Genuinely speculative abstractions —
config flags for hypothetical cases, wrappers around one-off transforms — are still wrong.

**One source of truth per concern.** Tokens in one place, component visuals in one kit, domain logic in
core. The test: if the same value lives in two places, which wins when they disagree? If the answer is
"it depends", there is no source of truth yet.

**Behaviour parity when refactoring.** Trace the edge cases through old and new: no data, partial data,
error. Any difference is a bug, not a refactor. If the old code returned `null` for empty, the new one
returns `null`.

**Defensive defaults at every boundary.** `if (!song) return null`. A pure function given nothing
returns the empty shape, same type as success. Never crash on `undefined`.

**Ask at decision points.** Two valid approaches and no decision in `docs/overview.md` → list them,
recommend one, wait. Never invent a convention and proceed.

**Say what you did not change.** Every report ends with it: files left alone and why, decisions
deferred, out-of-scope things noticed. Silence there reads as "nothing else exists", which is rarely
true.

---

## Review checklist

### Boundary
- [ ] No domain logic in components, hooks or `lib/`
- [ ] Types imported from core, not redeclared
- [ ] One `fold()`, in core
- [ ] Data loaded through `data/` loaders, promises cached outside render

### Structure
- [ ] File in the right folder; `components/` domain-free, `features/` domain-aware, routes thin
- [ ] File header present, path on line 1
- [ ] Function declaration, props destructured
- [ ] Imports in order
- [ ] Under 200 lines

### Types
- [ ] No unjustified `any` / `@ts-ignore`
- [ ] Async and partial data are discriminated unions
- [ ] No `enum`

### Tokens and kit
- [ ] No hex or magic px outside `styles/tokens.css`
- [ ] Semantic tokens only in components
- [ ] Every styled element composes a kit primitive
- [ ] New primitives and tokens appear on `/ui-kit` in every state before use
- [ ] Flat zone respected where backgrounds differ
- [ ] One hero per view

### Text
- [ ] Verse line height ≥ 1.7, no transform/tracking/justify
- [ ] Source line breaks preserved
- [ ] Mismatch policy followed; missing translations visible, not hidden
- [ ] `lang` set per script
- [ ] Highlighting is token-level

### Player
- [ ] One `<audio>`, above the outlet
- [ ] Playback survives navigation
- [ ] Remote-failure path handled with the singer named
- [ ] No autoplay, no auto-advance, no preloading
- [ ] Media Session populated and guarded

### States
- [ ] All four handled; skeleton mirrors final layout
- [ ] Empty handled at the leaf
- [ ] Error distinguishes not-found from failure, with a retry path
- [ ] No stale content flash between songs

### Accessibility
- [ ] 1.4.3, 1.4.11, 2.4.7, 1.4.1 verified
- [ ] Keyboard-only pass done
- [ ] 200% zoom and 320px width hold
- [ ] Touch targets ≥ 44×44
- [ ] `prefers-reduced-motion` respected
