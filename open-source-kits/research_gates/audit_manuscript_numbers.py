#!/usr/bin/env python3
"""稿件数字核对与中文套话检查工具（零第三方依赖，仅用 Python 标准库）。

解决两件改论文时最烦的小事：
1. 把稿件里的数字和统计脚本导出的 facts.json 一一比对，揪出改表忘改字的旧数字（含 ±15% 相近大数提醒）；
2. 顺手扫出中文稿里容易混进来的常见 AI 套话和互联网黑话。

用法：
  python3 audit_manuscript_numbers.py manuscript.md --facts facts.json
  python3 audit_manuscript_numbers.py sections/ --facts facts.json --strict
  python3 audit_manuscript_numbers.py --self-test
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

# 高确定性的套话与黑话模式（宁少勿滥，避免误伤正常学术表达）
PROSE_PATTERNS: list[tuple[str, str, re.Pattern[str]]] = [
    ("AI_CONTRAST", "常见对仗否定句式（不是X，而是Y）", re.compile(r"(?:这)?不是[^，。！？；\n]{1,25}[，,]\s*而是")),
    ("AI_CONNECTOR", "常见报告腔连接词", re.compile(r"(?:总的来说|综上所述|值得一提的是|总而言之)")),
    ("INTERNET_JARGON", "常见互联网黑话", re.compile(r"(?:底层逻辑|强抓手|核心抓手|打通闭环|形成闭环|商业闭环|全面赋能|深度赋能|颗粒度对齐)")),
]


def strip_non_prose_lines(text: str, suffix: str) -> list[tuple[int, str]]:
    """逐行跳过代码块和 LaTeX 注释行，返回 (1-based 行号, 正文)。"""
    in_fence = False
    cleaned: list[tuple[int, str]] = []
    for lineno, raw in enumerate(text.splitlines(), 1):
        s = raw.strip()
        if s.startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        if suffix == ".tex":
            line = re.sub(r"(?<!\\)%.*$", "", raw)
        else:
            line = raw
        cleaned.append((lineno, line))
    return cleaned


def lint_prose_text(text: str, suffix: str = ".md") -> list[dict[str, Any]]:
    """扫描稿件正文里的常见套话。"""
    hits: list[dict[str, Any]] = []
    for lineno, line in strip_non_prose_lines(text, suffix):
        scan = re.sub(r"`[^`]+`", "", line)
        for code, desc, pat in PROSE_PATTERNS:
            for m in pat.finditer(scan):
                hits.append({
                    "line": lineno,
                    "rule": code,
                    "desc": desc,
                    "match": m.group(0),
                    "excerpt": line.strip()[:120],
                })
    return hits


def flatten_numeric_facts(obj: Any, prefix: str = "") -> dict[str, int | float]:
    """把 facts.json 里的数值展平为 {字段路径: 数值}，跳过普通年份和小计数。"""
    out: dict[str, int | float] = {}
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in {"generated_at", "snapshot_date", "schema_version", "sources"}:
                continue
            key = f"{prefix}.{k}" if prefix else k
            out.update(flatten_numeric_facts(v, key))
    elif isinstance(obj, (int, float)) and not isinstance(obj, bool):
        if isinstance(obj, int) and (abs(obj) < 100 or 1900 <= obj <= 2100):
            return out
        out[prefix] = obj
    return out


def extract_numbers_from_text(text: str, suffix: str = ".md") -> set[str]:
    """提取稿件里的数字（自动忽略网址和 LaTeX 引用键）。"""
    nums: set[str] = set()
    for _, line in strip_non_prose_lines(text, suffix):
        scan = re.sub(r"\\(?:cite[a-z]*|label|ref|eqref|url)\{[^}]*\}", "", line)
        scan = re.sub(r"https?://\S+", "", scan)
        for m in re.finditer(r"(?<![A-Za-z0-9_])(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?![A-Za-z0-9_])", scan):
            nums.add(m.group(1).replace(",", ""))
    return nums


def audit_facts_against_manuscript(
    facts: dict[str, Any], corpus_numbers: set[str]
) -> dict[str, list[dict[str, Any]]]:
    """核对 facts.json 里的数值是否在稿件中准确出现，并标出 ±15% 以内的相近旧数。"""
    flat = flatten_numeric_facts(facts)
    parsed_corpus: list[tuple[str, float]] = []
    for s in corpus_numbers:
        try:
            parsed_corpus.append((s, float(s)))
        except ValueError:
            pass

    matched: list[dict[str, Any]] = []
    possible_drift: list[dict[str, Any]] = []
    unreferenced: list[dict[str, Any]] = []

    for key, val in sorted(flat.items()):
        candidates: set[str] = set()
        if isinstance(val, int):
            candidates.add(str(val))
            if val >= 1_000_000:
                candidates.add(f"{val / 1e6:.2f}")
                candidates.add(f"{val / 1e6:.1f}")
        else:
            candidates.add(f"{val:.2f}".rstrip("0").rstrip("."))
            candidates.add(f"{val:.2f}")
            candidates.add(f"{val:.1f}")

        if candidates & corpus_numbers:
            matched.append({"key": key, "fact_value": val})
            continue

        near: list[str] = []
        if isinstance(val, int) and val >= 1_000:
            lo, hi = val * 0.85, val * 1.15
            for s, fv in parsed_corpus:
                if "." not in s and lo <= fv <= hi and int(fv) != val:
                    near.append(s)
        if near:
            possible_drift.append({"key": key, "fact_value": val, "nearby_in_text": sorted(set(near))[:5]})
        else:
            unreferenced.append({"key": key, "fact_value": val})

    return {"matched": matched, "possible_drift": possible_drift, "unreferenced": unreferenced}


def collect_files(target: Path) -> list[Path]:
    if target.is_file():
        return [target]
    if target.is_dir():
        return sorted(
            p for p in target.rglob("*")
            if p.is_file() and p.suffix.lower() in {".md", ".tex", ".txt"}
        )
    raise SystemExit(f"找不到目标路径：{target}")


def run_self_test() -> None:
    sample_text = "本研究覆盖 20,400 个县域样本，平均增产 3.85%。总的来说，效果明显。"
    sample_facts = {"sample_counties": 21150, "mean_yield_gain_pct": 3.85}
    nums = extract_numbers_from_text(sample_text, ".md")
    res = audit_facts_against_manuscript(sample_facts, nums)
    prose = lint_prose_text(sample_text, ".md")
    assert len(res["matched"]) == 1, res
    assert len(res["possible_drift"]) == 1 and res["possible_drift"][0]["nearby_in_text"] == ["20400"], res
    assert len(prose) == 1 and prose[0]["match"] == "总的来说", prose
    print("自检通过：成功识别出 1 处疑似旧数字（20400 vs 21150）和 1 处套话（总的来说）。")


def main() -> None:
    ap = argparse.ArgumentParser(description="稿件数字核对与常见中文套话检查")
    ap.add_argument("target", nargs="?", type=Path, help="文稿文件或章节目录（支持 .md / .tex / .txt）")
    ap.add_argument("--facts", type=Path, help="可选：统计脚本导出的 facts.json 路径")
    ap.add_argument("--no-prose-lint", action="store_true", help="跳过中文套话检查")
    ap.add_argument("--json-out", type=Path, help="可选：把检查结果存成 JSON 文件")
    ap.add_argument("--strict", action="store_true", help="发现套话或疑似旧数字时返回非零退出码")
    ap.add_argument("--self-test", action="store_true", help="运行内置演示自检")
    args = ap.parse_args()

    if args.self_test:
        run_self_test()
        return

    if not args.target:
        ap.error("请提供要检查的文稿文件或目录，或者加上 --self-test 试用。")

    files = collect_files(args.target.resolve())
    if not files:
        raise SystemExit(f"在 {args.target} 下没有找到 .md / .tex / .txt 文件")

    prose_findings: dict[str, list[dict[str, Any]]] = {}
    corpus_numbers: set[str] = set()

    for f in files:
        text = f.read_text(encoding="utf-8")
        corpus_numbers |= extract_numbers_from_text(text, f.suffix.lower())
        if not args.no_prose_lint:
            hits = lint_prose_text(text, f.suffix.lower())
            if hits:
                prose_findings[str(f.name)] = hits

    facts_audit = None
    if args.facts:
        facts_data = json.loads(args.facts.resolve().read_text(encoding="utf-8"))
        facts_audit = audit_facts_against_manuscript(facts_data, corpus_numbers)

    report = {
        "target": str(args.target.resolve()),
        "files_scanned": len(files),
        "prose_findings_count": sum(len(v) for v in prose_findings.values()),
        "prose_findings": prose_findings,
        "facts_audit": facts_audit,
    }

    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"=== 稿件检查结果（共扫描 {len(files)} 个文件）===")
    if not args.no_prose_lint:
        print(f"常见套话检查：命中 {report['prose_findings_count']} 处")
        for fn, items in prose_findings.items():
            for it in items:
                print(f"  - {fn}:{it['line']} [{it['rule']}] {it['match']}  | {it['excerpt']}")

    if facts_audit is not None:
        print(
            f"数字核对：完全对上 {len(facts_audit['matched'])} 项，"
            f"疑似旧数字 {len(facts_audit['possible_drift'])} 项，"
            f"文中未出现 {len(facts_audit['unreferenced'])} 项"
        )
        for d in facts_audit["possible_drift"]:
            print(f"  ! [疑似旧数字] {d['key']}: 表里是 {d['fact_value']:,}，文里出现了相近数 {d['nearby_in_text']}")

    if args.strict and (report["prose_findings_count"] > 0 or (facts_audit and facts_audit["possible_drift"])):
        sys.exit(2)


if __name__ == "__main__":
    main()
