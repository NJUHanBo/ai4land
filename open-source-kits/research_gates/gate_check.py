#!/usr/bin/env python3
"""数据管线交接通用全量守恒硬门禁（零第三方依赖）。

用于批量数据清洗、空间聚合、文本抽取或实体归并等上下游交接：
- 上游落盘 JSON 报告（至少含 total / covered / dropped / unaccounted / multi_owner / invalid_ids）
- 下游分析或画图脚本启动第一行调用 assert_gate_report()，账不平直接熔断退出。

命令行用法：
    python3 gate_check.py path/to/pipeline_report.json
    python3 gate_check.py --self-test
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime
from pathlib import Path
from typing import Any


class GateError(RuntimeError):
    """门禁验收不通过时抛出的明确异常。"""


def check_conservation(
    *,
    total: int,
    covered: int,
    dropped: int = 0,
    unaccounted: int | None = None,
    multi_owner: int = 0,
    invalid_ids: int = 0,
    max_unaccounted: int = 0,
    label: str = "pipeline",
) -> list[str]:
    """核验输入全量守恒，返回所有违规项列表（空列表表示通过）。"""
    errors: list[str] = []
    if total < 0 or covered < 0 or dropped < 0:
        errors.append(
            f"[{label}] 计数出现负值: total={total}, covered={covered}, dropped={dropped}"
        )
    calc_unaccounted = total - covered - dropped
    if unaccounted is not None and unaccounted != calc_unaccounted:
        errors.append(
            f"[{label}] 守恒等式自相矛盾: report unaccounted={unaccounted}, "
            f"但 total({total}) - covered({covered}) - dropped({dropped}) = {calc_unaccounted}"
        )
    effective_unaccounted = (
        calc_unaccounted if unaccounted is None else max(unaccounted, calc_unaccounted)
    )
    if effective_unaccounted < 0:
        errors.append(
            f"[{label}] 覆盖加剔除超过输入总量: covered({covered}) + dropped({dropped}) > total({total})"
        )
    elif effective_unaccounted > max_unaccounted:
        errors.append(
            f"[{label}] 未归集记录数 {effective_unaccounted} 超过允许上限 {max_unaccounted}"
        )
    if multi_owner > 0:
        errors.append(f"[{label}] 存在 {multi_owner} 条记录被重复归属到多个实体（要求为 0）")
    if invalid_ids > 0:
        errors.append(f"[{label}] 存在 {invalid_ids} 条不在上游输入集合中的非法 ID（要求为 0）")
    return errors


def write_gate_report(
    report_path: Path | str,
    *,
    label: str,
    total: int,
    covered: int,
    dropped: int = 0,
    multi_owner: int = 0,
    invalid_ids: int = 0,
    max_unaccounted: int = 0,
    extra: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """计算守恒并落盘标准化 JSON 门禁报告。"""
    unaccounted = total - covered - dropped
    errors = check_conservation(
        total=total,
        covered=covered,
        dropped=dropped,
        unaccounted=unaccounted,
        multi_owner=multi_owner,
        invalid_ids=invalid_ids,
        max_unaccounted=max_unaccounted,
        label=label,
    )
    payload: dict[str, Any] = {
        "label": label,
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "passed": len(errors) == 0,
        "total": total,
        "covered": covered,
        "dropped": dropped,
        "unaccounted": unaccounted,
        "multi_owner": multi_owner,
        "invalid_ids": invalid_ids,
        "errors": errors,
    }
    if extra:
        payload["extra"] = extra
    out = Path(report_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return payload


def assert_gate_report(
    report_path: Path | str,
    *,
    max_unaccounted: int = 0,
) -> dict[str, Any]:
    """读取 JSON 门禁报告并执行强校验，不通过直接抛出 GateError。"""
    p = Path(report_path)
    if not p.exists():
        raise GateError(f"门禁报告不存在: {p}")
    report = json.loads(p.read_text(encoding="utf-8"))
    if report.get("passed") is False:
        raise GateError(f"上游门禁报告标记为未通过: {report.get('errors')}")
    required = ("total", "covered", "dropped")
    missing = [k for k in required if k not in report]
    if missing:
        raise GateError(f"门禁报告缺少字段 {missing}: {p}")
    errors = check_conservation(
        total=int(report["total"]),
        covered=int(report["covered"]),
        dropped=int(report["dropped"]),
        unaccounted=(
            int(report["unaccounted"]) if "unaccounted" in report else None
        ),
        multi_owner=int(report.get("multi_owner", 0)),
        invalid_ids=int(report.get("invalid_ids", 0)),
        max_unaccounted=max_unaccounted,
        label=str(report.get("label", p.stem)),
    )
    if errors:
        raise GateError("门禁验收失败:\n  - " + "\n  - ".join(errors))
    return report


def _self_test() -> int:
    assert check_conservation(total=100, covered=90, dropped=10) == []
    bad = check_conservation(total=100, covered=85, dropped=10, multi_owner=2)
    assert len(bad) == 2, f"Expected 2 errors, got {bad}"
    print("[OK] gate_check.py self-test passed (2/2).")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="数据管线全量守恒门禁校验器")
    parser.add_argument("report", nargs="?", help="JSON 门禁报告路径")
    parser.add_argument("--max-unaccounted", type=int, default=0)
    parser.add_argument("--self-test", action="store_true", help="运行内置内存单元测试")
    args = parser.parse_args()

    if args.self_test:
        return _self_test()
    if not args.report:
        parser.print_help()
        return 2
    try:
        assert_gate_report(args.report, max_unaccounted=args.max_unaccounted)
    except GateError as exc:
        print(f"[GATE BLOCKED] {exc}", file=sys.stderr)
        return 1
    print(f"[GATE PASSED] {args.report}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
