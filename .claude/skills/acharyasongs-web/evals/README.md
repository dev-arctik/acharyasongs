<!-- .claude/skills/acharyasongs-web/evals/README.md
     Three scenarios for checking whether the skill actually changes behaviour.
     Run each in a fresh session; compare against expected_behavior in evals.jsonl. -->

# Evals

Three scenarios that test the gaps this skill exists to close. Run each as the **first** request in a
fresh session (so the skill loads from its description alone), then score against
`expected_behavior` in `evals.jsonl`.

There is no built-in runner — read the expectations and judge the transcript.

| # | Tests | The failure it guards against |
|---|---|---|
| 1 | Boundary + player persistence | Writing a player inside a route component, so audio dies on navigation |
| 2 | Tokens + kit-first + text rules | Hand-rolling a styled verse block with hex colours and default line height |
| 3 | The mismatch policy | Positionally pairing verses with translations when the counts differ |

**Re-run these after editing the skill.** If a change makes a scenario fail, the change was wrong.
