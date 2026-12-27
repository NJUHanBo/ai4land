---
title: 'Accelerating Earth Science with AI Without Automating p-Hacking'
description: 'Where overnight autonomous experiment loops work in remote sensing, text extraction, and spatial method stress-testing—and where empirical causal inference must draw a hard line.'
pubDate: '2026-12-27'
category: 'Methods & AI Workflows'
tags: ['Spatial Causality', 'Stress-Testing', 'AI Workflows', 'Reproducibility']
kitPath: 'open-source-kits/adversarial_stress/'
---

In 2026, a widely adopted pattern in machine learning is to freeze data preparation and evaluation metrics, expose a single core script to an AI agent, and let it iteratively modify code, run experiments under a fixed time budget, and keep or revert commits based on a single scalar score—running over a hundred iterations overnight (exemplified by Andrej Karpathy's open-source `autoresearch`). That loop is remarkably productive for model training. Before bringing it into Earth science and spatial empirical research, however, we need to mark the boundary between legitimate optimization and automated self-deception.

## 1. Where Overnight Auto-Iteration Must Not Be Used

In causal inference and empirical geography, the central question concerns the real-world direction and magnitude of a policy, engineering project, or natural disturbance. If you freeze a county-level panel or remote-sensing dataset and let an AI agent run a hundred rounds aimed at lowering a p-value or enlarging a treatment effect, you have simply built a high-concurrency machine for specification search and p-hacking. The faster that loop runs, the further it drifts from valid inference.

For causal identification and mechanism testing on observational data, the right exploratory structure is parallel multi-branch testing. Given a single frozen dataset, launch three or four mutually blind tasks that independently run a conservative filtered baseline, spatial fixed effects, alternative spatial resolutions or buffer widths, and outlier-trimmed robust estimators. Place all four estimates side by side strictly to eliminate fragile signals: if three reasonable routes show no effect and only one barely crosses significance, the right step is to log that hypothesis in the project's dead-ends file and stop, rather than polishing the single flattering run for a manuscript.

## 2. Three Earth Science Tasks Where Automated Loops Shine

Once observational causal inference is fenced off, three time-intensive stages of Earth science research can safely benefit from autonomous iteration.

The first is **remote-sensing classification and out-of-sample spatial prediction**. Lock the spatial block cross-validation script and final holdout blind test set inside read-only files (the blind test set stays completely off-limits to the agent until final evaluation). Expose only feature engineering and lightweight classifier code, specify feature parsimony and cross-region generalization in the instructions, and let the agent run dozens of ablations with clean git diffs and comparison logs.

The second is **structured extraction from texts, bulletins, and literature**. Human geography and environmental management increasingly require extracting project areas, investments, dates, and actors from tens of thousands of documents. Rather than hand-tuning prompts and cleaning rules by trial and error, build a double-blind human-annotated ground truth split into a tuning set and a sealed final test set. Lock the scoring script to the tuning set, let the agent iterate twenty to thirty rounds on prompts and post-processing while tracking both accuracy and token cost, and verify once on the sealed holdout set at the end.

The third is the workflow I most recommend to methods researchers: **invert the objective and build an overnight adversarial stress-tester**.

## 3. Inverting the Objective: Letting AI Play Reviewer #2

When developing spatial statistics, downscaling, or causal discovery methods, authors designing simulation experiments naturally gravitate toward parameter regimes where their new estimator behaves well. Reversing the autonomous loop turns an AI agent into a tireless, physically grounded critic looking for where your method breaks.

The minimal harness requires only four files (template available in `open-source-kits/adversarial_stress/`):

1. **`method_locked.py` (read-only)**: Contains your primary estimator, a plain reference baseline (such as global OLS), and hard-coded geoscientific plausibility guardrails constraining sample size, signal-to-noise ratio, measurement-error ratio, and 2D coordinate geometry so the agent cannot cheat with absurd synthetic noise.
2. **`evaluate_runner.py` (read-only referee)**: Verifies the SHA-256 checksum of all read-only files before every run and aborts immediately if anyone altered the estimator or guardrails. Once verified, it evaluates 20 fixed random seeds to prevent single-seed luck, computes the RMSE ratio between the primary method and baseline, appends valid runs to a ledger, and generates a Markdown leaderboard ranked by failure severity.
3. **`scenario_editable.py` (the sole editable file)**: Each round constructs a new spatial data-generating mechanism—such as a spatially smooth covariate with classical measurement error, non-stationary spatial autocorrelation, heavy-tailed extreme shocks, or sensor smoothing mismatch.
4. **`program.md` (researcher protocol)**: Instructs the agent to explore distinct physical and statistical failure axes rather than repeatedly nudging a single scalar parameter, moving to a new axis once the baseline overtakes the primary estimator.

In the bundled 2D grid example comparing local spatial differencing against global OLS, the primary method achieves an RMSE of `0.021` under smooth spatial confounding—far ahead of OLS at `0.412`. Once the scenario shifts to a highly smooth covariate combined with moderate classical measurement error, local differencing amplifies observation noise and its RMSE jumps to `0.569`, losing to plain OLS (`0.153`) by more than threefold. Waking up to a reproducible boundary ledger complete with exact parameters and seeds lets you strengthen the method early and write a far more credible scope-of-validity discussion.

## 4. Two Plain-Text Habits That Turn Single Runs into Compounding Assets

Running dozens of experiments inside an ephemeral chat window wastes effort if the next session starts from scratch. Two lightweight plain-text habits pair cleanly with the tools above. First, keep a `DEAD_ENDS.md` file at the root of every project: whenever a route, resolution, or matching scheme is ruled out by data or diagnostics, spend one minute recording the reason, evidence path, and conditions for revisiting it. Second, for recurring contested questions in your subfield, maintain a compact literature comparison table logging each key paper's position, data product, spatial scale, verbatim quotes, and points of conflict—turning scattered literature searches into an enduring research asset.
