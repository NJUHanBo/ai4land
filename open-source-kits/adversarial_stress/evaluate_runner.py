#!/usr/bin/env python3
"""方法论「过夜找茬器」固定评测裁判（LOCKED：校验只读锁、跑多种子评测、写失效边界账本）。

用法：
  # 1. 替换 method_locked.py 后先锁死指纹
  python3 evaluate_runner.py --init-lock

  # 2. 评测当前 scenario_editable.py（不落盘，适合快速试看）
  python3 evaluate_runner.py

  # 3. 评测并追加写入 results/stress_ledger.jsonl 与 results/FAILURE_BOUNDARIES.md
  python3 evaluate_runner.py --record

  # 4. 指定随机种子数量（默认 20，防单种子碰运气）
  python3 evaluate_runner.py --seeds 30 --record
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from datetime import datetime
from pathlib import Path
from typing import Any

import numpy as np

HERE = Path(__file__).resolve().parent
LOCK_FILE = HERE / "LOCK.sha256"
LOCKED_TARGETS = ("method_locked.py", "evaluate_runner.py")
RESULTS_DIR = HERE / "results"
LEDGER_FILE = RESULTS_DIR / "stress_ledger.jsonl"
REPORT_FILE = RESULTS_DIR / "FAILURE_BOUNDARIES.md"


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_lock() -> None:
    lines = [f"{sha256_file(HERE / fn)}  {fn}" for fn in LOCKED_TARGETS]
    LOCK_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"[LOCK] 已锁死只读文件指纹 -> {LOCK_FILE.name}")
    for ln in lines:
        print(f"  {ln}")


def verify_lock() -> None:
    if not LOCK_FILE.is_file():
        raise SystemExit("缺少 LOCK.sha256，请先由研究者运行 `python3 evaluate_runner.py --init-lock` 锁死只读方法文件。")
    expected: dict[str, str] = {}
    for line in LOCK_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        digest, fname = line.split(None, 1)
        expected[fname.strip()] = digest.strip()

    for fn in LOCKED_TARGETS:
        actual = sha256_file(HERE / fn)
        if expected.get(fn) != actual:
            raise SystemExit(
                f"[防篡改熔断] 只读文件 `{fn}` 的 SHA-256 与 LOCK.sha256 不一致！\n"
                f"  期望: {expected.get(fn)}\n"
                f"  实际: {actual}\n"
                f"找茬 Agent 禁止修改 `{fn}`；若是研究者本人更换了方法，请手动重新执行 --init-lock。"
            )


def evaluate_current_scenario(n_seeds: int = 20) -> dict[str, Any]:
    sys.path.insert(0, str(HERE))
    import method_locked as ml  # noqa: E402
    import scenario_editable as sc  # noqa: E402

    scenario_name = str(getattr(sc, "SCENARIO_NAME", "unnamed_scenario"))
    hypothesis = str(getattr(sc, "HYPOTHESIS", ""))
    parameters = dict(getattr(sc, "PARAMETERS", {}))
    scenario_hash = sha256_file(HERE / "scenario_editable.py")[:12]

    proposed_errs: list[float] = []
    baseline_errs: list[float] = []
    proposed_ests: list[float] = []
    true_targets: list[float] = []
    realism_violations: list[str] = []

    for seed in range(1000, 1000 + n_seeds):
        data = sc.generate_scenario(seed)
        v = ml.check_realism_constraints(data)
        if v:
            realism_violations = v
            break
        true_val = float(data["true_target"])
        p_out = ml.run_proposed_method(data)
        b_out = ml.run_baseline_method(data)
        p_est = float(p_out["estimate"])
        b_est = float(b_out["estimate"])
        if not np.isfinite(p_est) or not np.isfinite(b_est):
            realism_violations = [f"seed={seed} 估计量返回 NaN/Inf（主方法={p_est}, 基线={b_est}）"]
            break
        proposed_ests.append(p_est)
        true_targets.append(true_val)
        proposed_errs.append(p_est - true_val)
        baseline_errs.append(b_est - true_val)

    if realism_violations:
        return {
            "timestamp": datetime.now().isoformat(timespec="seconds"),
            "scenario_name": scenario_name,
            "hypothesis": hypothesis,
            "parameters": parameters,
            "scenario_hash": scenario_hash,
            "n_seeds": n_seeds,
            "status": "rejected_unrealistic",
            "violations": realism_violations,
            "failure_score": -1.0,
        }

    p_arr = np.asarray(proposed_errs)
    b_arr = np.asarray(baseline_errs)
    p_rmse = float(np.sqrt(np.mean(p_arr**2)))
    b_rmse = float(np.sqrt(np.mean(b_arr**2)))
    p_bias = float(np.mean(p_arr))
    b_bias = float(np.mean(b_arr))
    rel_loss = p_rmse / max(b_rmse, 1e-9)
    baseline_beat_rate = float(np.mean(np.abs(b_arr) < np.abs(p_arr)))

    # 综合找茬得分（越大代表当前现实场景下主方法暴露出的失效越严重）：
    # 兼顾绝对 RMSE 膨胀与被简单基线反超的幅度
    failure_score = round(p_rmse * (1.0 + max(0.0, rel_loss - 1.0)), 4)

    verdict = "稳健占优"
    if rel_loss >= 1.2 or p_rmse >= 0.35:
        verdict = "显著失效/被基线反超"
    elif rel_loss >= 1.0 or p_rmse >= 0.20:
        verdict = "边界脆弱"

    return {
        "timestamp": datetime.now().isoformat(timespec="seconds"),
        "scenario_name": scenario_name,
        "hypothesis": hypothesis,
        "parameters": parameters,
        "scenario_hash": scenario_hash,
        "n_seeds": n_seeds,
        "status": "valid",
        "verdict": verdict,
        "proposed_rmse": round(p_rmse, 4),
        "proposed_bias": round(p_bias, 4),
        "baseline_rmse": round(b_rmse, 4),
        "baseline_bias": round(b_bias, 4),
        "relative_loss": round(rel_loss, 3),
        "baseline_beat_rate": round(baseline_beat_rate, 3),
        "failure_score": failure_score,
    }


def render_report() -> None:
    if not LEDGER_FILE.is_file():
        return
    rows = [json.loads(ln) for ln in LEDGER_FILE.read_text(encoding="utf-8").splitlines() if ln.strip()]
    valid = [r for r in rows if r.get("status") == "valid"]
    rejected = [r for r in rows if r.get("status") != "valid"]
    valid.sort(key=lambda r: float(r.get("failure_score", 0.0)), reverse=True)

    lines = [
        "# 方法论失效边界清单（Adversarial Stress-Test Ledger）",
        "",
        f"> 自动生成时间：{datetime.now().isoformat(timespec='seconds')}｜有效现实场景：{len(valid)} 轮｜因违反现实护栏作废：{len(rejected)} 轮",
        "",
        "## 按失效严重度排序（`relative_loss > 1.0` 表示简单基线已反超主方法）",
        "",
        "| 排名 | 场景名 | 判定 | 找茬分 | 主方法 RMSE (Bias) | 基线 RMSE | 相对损失 (主/基) | 基线反超率 | 假设与机制 |",
        "| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |",
    ]
    for i, r in enumerate(valid, 1):
        lines.append(
            f"| {i} | `{r['scenario_name']}` | {r['verdict']} | **{r['failure_score']:.4f}** | "
            f"{r['proposed_rmse']:.4f} ({r['proposed_bias']:+.4f}) | {r['baseline_rmse']:.4f} | "
            f"{r['relative_loss']:.3f}× | {r['baseline_beat_rate']*100:.0f}% | {r['hypothesis']} |"
        )

    if rejected:
        lines.extend(["", "## 因违反现实性护栏作废的轮次", ""])
        for r in rejected[-10:]:
            lines.append(f"- `{r['scenario_name']}` ({r['timestamp']}): {'; '.join(r.get('violations', []))}")

    REPORT_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description="方法论过夜找茬器评测裁判")
    ap.add_argument("--init-lock", action="store_true", help="重新计算并写入 LOCK.sha256（仅研究者更换方法时使用）")
    ap.add_argument("--seeds", type=int, default=20, help="每轮评测固定随机种子数（默认 20）")
    ap.add_argument("--record", action="store_true", help="将本轮结果追加进 stress_ledger.jsonl 并刷新 FAILURE_BOUNDARIES.md")
    args = ap.parse_args()

    if args.init_lock:
        write_lock()
        return

    verify_lock()
    res = evaluate_current_scenario(n_seeds=args.seeds)

    print(json.dumps(res, ensure_ascii=False, indent=2))
    if args.record:
        RESULTS_DIR.mkdir(parents=True, exist_ok=True)
        with LEDGER_FILE.open("a", encoding="utf-8") as f:
            f.write(json.dumps(res, ensure_ascii=False) + "\n")
        render_report()
        print(f"[RECORD] 已入账 -> {REPORT_FILE.relative_to(HERE)}")


if __name__ == "__main__":
    main()
