#!/usr/bin/env python3
"""本地文件目录建账与秒查小工具（零第三方依赖，仅用 Python 标准库）。

适合管理移动硬盘、服务器或超算上的大量历史结果文件：
1. 在数据所在机器跑一遍 `scan`，导出几百 KB 的纯文本清单（记录相对路径、大小和修改日期）；
2. 把这份清单拷回自己的电脑，以后想找三个月前的某版数据，直接本地 `search` 几毫秒定位，不用来回插硬盘或登服务器翻找。

用法：
  python3 catalog_search.py scan /path/to/data_dir --out my_archive.tsv
  python3 catalog_search.py search my_archive.tsv 关键词1 关键词2
  python3 catalog_search.py --self-test
"""

from __future__ import annotations

import argparse
from datetime import datetime
from pathlib import Path


def format_size(num_bytes: int) -> str:
    val = float(num_bytes)
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if val < 1024.0 or unit == "TB":
            return f"{val:.1f} {unit}" if unit != "B" else f"{int(val)} B"
        val /= 1024.0
    return f"{num_bytes} B"


def scan_directory(root: Path, out_file: Path) -> int:
    root = root.resolve()
    if not root.is_dir():
        raise SystemExit(f"找不到目录：{root}")
    rows: list[str] = ["rel_path\tsize_bytes\tmtime"]
    count = 0
    for p in sorted(root.rglob("*")):
        if not p.is_file():
            continue
        st = p.stat()
        mtime = datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")
        rows.append(f"{p.relative_to(root).as_posix()}\t{st.st_size}\t{mtime}")
        count += 1
    out_file.parent.mkdir(parents=True, exist_ok=True)
    out_file.write_text("\n".join(rows) + "\n", encoding="utf-8")
    return count


def search_catalog(catalog: Path, keywords: list[str], limit: int = 40) -> list[tuple[str, int, str]]:
    if not catalog.is_file():
        raise SystemExit(f"找不到清单文件：{catalog}")
    needles = [k.lower() for k in keywords]
    hits: list[tuple[str, int, str]] = []
    for i, raw in enumerate(catalog.read_text(encoding="utf-8").splitlines()):
        if i == 0 and raw.startswith("rel_path\t"):
            continue
        parts = raw.split("\t")
        if len(parts) < 3:
            continue
        rel, size_s, mtime = parts[0], parts[1], parts[2]
        low = rel.lower()
        if all(n in low for n in needles):
            hits.append((rel, int(size_s), mtime))
            if len(hits) >= limit:
                break
    return hits


def run_self_test() -> None:
    import tempfile

    with tempfile.TemporaryDirectory() as td:
        base = Path(td) / "project_archive"
        (base / "2026-11_yield").mkdir(parents=True)
        (base / "2026-11_yield" / "county_panel_v3.csv").write_text("a,b\n1,2\n", encoding="utf-8")
        (base / "2026-12_maps").mkdir(parents=True)
        (base / "2026-12_maps" / "fig1_china_300dpi.png").write_bytes(b"0" * 2048)

        cat = Path(td) / "catalog.tsv"
        n = scan_directory(base, cat)
        assert n == 2
        hits = search_catalog(cat, ["county", "v3"])
        assert len(hits) == 1 and hits[0][0].endswith("county_panel_v3.csv"), hits
        print("自检通过：成功生成 2 条目录记录，并本地秒查定位目标文件。")


def main() -> None:
    ap = argparse.ArgumentParser(description="给归档文件夹或远程目录建一份本地可秒查的清单")
    ap.add_argument("--self-test", action="store_true", help="运行内置演示自检")
    sub = ap.add_subparsers(dest="cmd")

    p_scan = sub.add_parser("scan", help="扫描指定目录并生成清单文件")
    p_scan.add_argument("directory", type=Path, help="要建账的根目录")
    p_scan.add_argument("--out", type=Path, required=True, help="输出清单路径（如 archive.tsv）")

    p_search = sub.add_parser("search", help="在本地清单里按关键词检索文件")
    p_search.add_argument("catalog", type=Path, help="之前生成的清单文件")
    p_search.add_argument("keywords", nargs="+", help="一个或多个关键词（不区分大小写，同时命中）")
    p_search.add_argument("--limit", type=int, default=40, help="最多显示条数（默认 40）")

    args = ap.parse_args()
    if args.self_test:
        run_self_test()
        return

    if args.cmd == "scan":
        n = scan_directory(args.directory, args.out)
        print(f"已登记 {n} 个文件，清单保存在：{args.out}")
    elif args.cmd == "search":
        hits = search_catalog(args.catalog, args.keywords, args.limit)
        print(f"找到 {len(hits)} 条匹配记录：")
        for rel, sz, mtime in hits:
            print(f"  {mtime}  {format_size(sz):>9}  {rel}")
    else:
        ap.print_help()


if __name__ == "__main__":
    main()
