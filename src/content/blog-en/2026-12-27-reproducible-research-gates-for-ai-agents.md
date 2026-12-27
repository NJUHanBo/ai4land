---
title: 'Three Hard Verification Gates for AI Research Agents: Conservation, Drift Audits, and Auto-Hooks'
description: 'Reminding a model in prompts to double-check its work always leaves leaks. Replace verbal reminders with small zero-dependency scripts that intercept silent sample loss and stale manuscript numbers automatically.'
pubDate: '2026-12-27'
category: 'Engineering Gates'
tags: ['Data Conservation', 'Number Audit', 'Python', 'Hooks']
kitPath: 'open-source-kits/research_gates/'
---

Anyone who relies on AI agents for empirical research code, batch spatial processing, and multi-round manuscript revisions eventually encounters the same unsettling failure modes: an upstream cleaning script quietly drops extra observations without raising an exception and figures render normally, or Table 1 changes specification while the abstract and discussion still quote numbers from two drafts ago.

Repeating "please double-check all numbers" or "do not drop observations" in prompts has limited reliability when a model is focused on a complex primary task. Turning mandatory checks into deterministic scripts and automated lifecycle hooks is both safer and simpler. Below are three lightweight verification gates I keep in my own research workspace, all built strictly on the Python standard library (minimal source code in `open-source-kits/research_gates/`).

## Gate 1: Full-Count Conservation at Data Handoffs

During geospatial panel merges, remote-sensing tile aggregations, or bulk text extraction, explicit crashes are easy to spot; the real danger is silently missing 3% of counties or records. Every batch output in our pipeline must satisfy an elementary conservation identity:

```text
Total Input == Covered + Explicitly Dropped + Explicitly Logged Failures
AND: Duplicate Ownership == 0, Unrecognized IDs == 0
```

Upstream scripts write these counts to `report.json`, and downstream merging, regression, or plotting scripts call `gate_check.py` on their first line. If the ledger fails to balance or incomplete chunks remain, the downstream step aborts immediately before flawed intermediates can reach a figure.

```python
from gate_check import check_conservation

errors = check_conservation(
    total=16006,
    covered=15840,
    dropped=166,
    unaccounted=0,
    multi_owner=0,
    invalid_ids=0,
    label="county_panel_merge",
)
if errors:
    raise SystemExit("\n".join(errors))
```

Pair this with marking core conservation unit tests as **read-only benchmarks**: the agent may only edit cleaning or aggregation code to pass the test, never loosen tolerances or fabricate stub assertions to turn a suite green.

## Gate 2: Automated Cross-Checks Between Manuscript Prose and `facts.json`

By the fifth or eighth revision of a paper, keeping dozens of figures synchronized across the abstract, main text, table notes, and supplementary materials becomes error-prone. Export every headline metric from analysis scripts into a single machine-readable `facts.json`, then run `audit_manuscript_numbers.py` before any release:

```bash
python3 audit_manuscript_numbers.py manuscript/ --facts generated/facts.json --strict
```

The script strips code blocks, comments, and citation keys, extracts all numbers appearing in prose, and checks them against `facts.json`. For large integers that do not match exactly (such as sample sizes or total area), it also scans for near-match values within ±15%, surfacing version drift—such as `16,006` in the table while a sentence still reads `15,800`—alongside rigid boilerplate phrases that slip into drafts.

## Gate 3: Client Hooks That Trigger Checks Automatically After Edits

Even lightweight scripts get skipped under submission deadlines if they rely on manual memory. Modern AI coding clients (including Grok Build / Cursor, Codex, and Claude Code) support lifecycle hooks in `.cursor/hooks.json` at the workspace root:

- **After file edits (`postToolUse`)**: Whenever an agent modifies Python code under `scripts/` or `projects/`, the hook runs a millisecond syntax compile and executes unit tests if a gate script was touched; whenever a `.md` or `.tex` manuscript file is edited, it immediately runs `audit_manuscript_numbers.py`. Clean runs stay silent; only real syntax errors, flagged boilerplate, or suspected number drift feed line numbers back to the agent for immediate correction.
- **Before session stop (`stop`)**: Runs a final sweep over manuscript files modified in the current session, nudges one cleanup pass if unresolved issues remain, clears the queue with `loop_limit: 1` to avoid infinite loops, and fails open on unexpected errors so normal conversation is never blocked.

## Appendix: Independent Blind Recomputation Before Submission

Programmatic gates guarantee that prose matches `facts.json`, yet cannot detect when an upstream analysis script wrote a wrong number into `facts.json` in the first place. Before submitting major manuscripts, I add one final blind check: open an isolated read-only session—ideally with a different model—**without showing it the original analysis code**, give it only the frozen clean dataset (verified by SHA-256) and the manuscript's main table, and ask it to write a fresh throwaway script to recompute key totals and unit conversions from scratch. Unit-order mistakes and denominator slips that stay invisible within one train of thought surface immediately under independent recomputation.
