#!/usr/bin/env python3
"""批量任务完成清单小工具（零第三方依赖，仅用 Python 标准库）。

处理几百上千个空间切片、县域表格或文档时，最怕跑了一半断网或机器重启，结果全部重来。
这个极简工具只做一件事：每跑完一个单元，往清单文件里追加一行完成记录；下次重新启动时，
先读一遍清单，自动跳过已经算完的单元，只补跑剩下的。

在你的脚本里直接 import 使用，或者运行 `--self-test` 看演示：
  python3 checkpoint_runner.py --self-test
"""

from __future__ import annotations

import argparse
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Callable, Iterable, TypeVar

T = TypeVar("T")


class UnitChecklist:
    """用一行一条的 JSONL 文件记录已完成单元，追加写入、不怕中途断电。"""

    def __init__(self, log_path: Path | str) -> None:
        self.log_path = Path(log_path)
        self.done: dict[str, dict] = {}
        self._load()

    def _load(self) -> None:
        if not self.log_path.exists():
            return
        for raw in self.log_path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line:
                continue
            try:
                rec = json.loads(line)
            except json.JSONDecodeError:
                # 最后一行如果因为突然断电写了一半，安全跳过即可
                continue
            if rec.get("status") == "ok" and "unit_id" in rec:
                self.done[str(rec["unit_id"])] = rec

    def is_done(self, unit_id: str) -> bool:
        return str(unit_id) in self.done

    def mark_done(self, unit_id: str, output: str = "", elapsed_sec: float = 0.0) -> None:
        self.log_path.parent.mkdir(parents=True, exist_ok=True)
        rec = {
            "unit_id": str(unit_id),
            "status": "ok",
            "output": output,
            "elapsed_sec": round(elapsed_sec, 3),
            "finished_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        }
        with self.log_path.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
            fh.flush()
        self.done[str(unit_id)] = rec

    def mark_failed(self, unit_id: str, error: str) -> None:
        self.log_path.parent.mkdir(parents=True, exist_ok=True)
        rec = {
            "unit_id": str(unit_id),
            "status": "failed",
            "error": error[:300],
            "finished_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        }
        with self.log_path.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
            fh.flush()

    def run_pending(
        self,
        units: Iterable[T],
        get_id: Callable[[T], str],
        worker: Callable[[T], str],
        stop_on_error: bool = False,
    ) -> dict[str, int]:
        """遍历任务单元：已完成的自动跳过，未完成的逐个执行并实时登记。"""
        skipped = completed = failed = 0
        for u in units:
            uid = str(get_id(u))
            if self.is_done(uid):
                skipped += 1
                continue
            t0 = time.perf_counter()
            try:
                out = worker(u) or ""
                self.mark_done(uid, output=str(out), elapsed_sec=time.perf_counter() - t0)
                completed += 1
            except Exception as exc:
                self.mark_failed(uid, str(exc))
                failed += 1
                if stop_on_error:
                    raise
        return {"skipped": skipped, "completed": completed, "failed": failed}


def run_self_test() -> None:
    import tempfile

    with tempfile.TemporaryDirectory() as td:
        log = Path(td) / "done_units.jsonl"
        tiles = [f"tile_{i:02d}" for i in range(1, 6)]

        # 模拟第一轮：跑到第 3 个切片时意外中断
        run1_called: list[str] = []

        def flaky_worker(tile: str) -> str:
            run1_called.append(tile)
            if tile == "tile_03":
                raise RuntimeError("模拟机器回收中断")
            return f"out/{tile}.tif"

        c1 = UnitChecklist(log)
        try:
            c1.run_pending(tiles, lambda x: x, flaky_worker, stop_on_error=True)
        except RuntimeError:
            pass
        assert len(c1.done) == 2

        # 模拟第二轮重启：自动跳过前 2 个，只补跑剩下的 3 个
        run2_called: list[str] = []
        c2 = UnitChecklist(log)
        summary = c2.run_pending(tiles, lambda x: x, lambda t: (run2_called.append(t), f"out/{t}.tif")[1])
        assert summary == {"skipped": 2, "completed": 3, "failed": 0}, summary
        assert run2_called == ["tile_03", "tile_04", "tile_05"], run2_called
        print("自检通过：中断后重启自动跳过已完成 2 项，仅补跑剩余 3 项。")


def main() -> None:
    ap = argparse.ArgumentParser(description="批量任务单元级完成清单工具")
    ap.add_argument("--self-test", action="store_true", help="运行中断续跑演示自检")
    args = ap.parse_args()
    if args.self_test:
        run_self_test()
    else:
        ap.print_help()


if __name__ == "__main__":
    main()
