#!/usr/bin/env python3
"""科研插图印刷尺寸与分辨率自检脚本（零第三方依赖，仅用 Python 标准库）。

专门解决投稿前最常见的几件尴尬事：
- 图在电脑屏幕上看着很大，插进期刊双栏后字缩成蚂蚁；
- 导出时忘了设 300 dpi，投稿系统直接退回；
- 宽长比太奇怪，占满整页还显得空。

支持直接读取 PNG 文件头（IHDR + pHYs），不需要安装 Pillow 或 matplotlib。

用法：
  python3 check_figure_print.py fig1.png
  python3 check_figure_print.py figures/ --layout double
  python3 check_figure_print.py --self-test
"""

from __future__ import annotations

import argparse
import struct
import sys
import zlib
from pathlib import Path
from typing import Any

# 主流期刊常见印刷物理宽度区间（毫米）
LAYOUT_RANGES_MM = {
    "single": (80.0, 92.0, "单栏（约 85–90 mm）"),
    "one-half": (115.0, 140.0, "一点五栏（约 120–135 mm）"),
    "double": (160.0, 185.0, "双栏通栏（约 165–180 mm）"),
}


def inspect_png(path: Path) -> dict[str, Any]:
    """直接解析 PNG 二进制块，读取像素宽高与嵌入 DPI。"""
    data = path.read_bytes()
    if len(data) < 24 or data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"不是有效的 PNG 文件：{path.name}")

    width_px = height_px = 0
    dpi_x = dpi_y = None
    pos = 8
    while pos + 8 <= len(data):
        length = struct.unpack(">I", data[pos : pos + 4])[0]
        chunk_type = data[pos + 4 : pos + 8]
        chunk_data = data[pos + 8 : pos + 8 + length]
        pos += 12 + length

        if chunk_type == b"IHDR" and len(chunk_data) >= 8:
            width_px, height_px = struct.unpack(">II", chunk_data[:8])
        elif chunk_type == b"pHYs" and len(chunk_data) >= 9:
            ppu_x, ppu_y, unit = struct.unpack(">IIB", chunk_data[:9])
            if unit == 1 and ppu_x > 0 and ppu_y > 0:
                dpi_x = round(ppu_x * 0.0254, 1)
                dpi_y = round(ppu_y * 0.0254, 1)
        elif chunk_type == b"IEND":
            break

    if width_px == 0 or height_px == 0:
        raise ValueError(f"无法读取图像尺寸：{path.name}")

    eff_dpi = dpi_x if dpi_x else 300.0
    width_mm_embedded = round(width_px / eff_dpi * 25.4, 1)
    height_mm_embedded = round(height_px / eff_dpi * 25.4, 1)
    width_mm_at_300 = round(width_px / 300.0 * 25.4, 1)
    height_mm_at_300 = round(height_px / 300.0 * 25.4, 1)

    return {
        "file": str(path),
        "name": path.name,
        "width_px": width_px,
        "height_px": height_px,
        "dpi_embedded": dpi_x,
        "width_mm_embedded": width_mm_embedded,
        "height_mm_embedded": height_mm_embedded,
        "width_mm_at_300dpi": width_mm_at_300,
        "height_mm_at_300dpi": height_mm_at_300,
        "aspect_ratio": round(width_px / height_px, 2),
        "size_mb": round(len(data) / (1024 * 1024), 2),
    }


def evaluate_figure(info: dict[str, Any], layout: str, min_dpi: float) -> list[str]:
    """给出容易理解的投稿尺寸体检意见。"""
    warnings: list[str] = []
    dpi = info["dpi_embedded"]
    if dpi is None:
        warnings.append("文件头未写入 DPI 信息（部分期刊投稿系统会默认按 72 或 96 dpi 解析，建议导出时显式指定 dpi=300）。")
    elif dpi < min_dpi:
        warnings.append(f"嵌入分辨率只有 {dpi} dpi，低于目标 {min_dpi:.0f} dpi，印刷容易发糊。")

    lo, hi, label = LAYOUT_RANGES_MM[layout]
    w_mm = info["width_mm_at_300dpi"]
    if w_mm < lo:
        warnings.append(
            f"按 300 dpi 折算宽度仅 {w_mm} mm，小于{label}目标宽度，放进版面会被拉伸变模糊。"
        )
    elif w_mm > hi * 1.15:
        warnings.append(
            f"按 300 dpi 折算宽度达 {w_mm} mm，明显宽于{label}；硬缩进稿件后，图里的字号和线条会跟着等比变小。"
        )

    if info["height_mm_at_300dpi"] > 230.0:
        warnings.append(f"按 300 dpi 折算高度为 {info['height_mm_at_300dpi']} mm，接近或超过期刊整页正文高度（约 225 mm），可能放不下完整图注。")

    if info["size_mb"] > 15.0:
        warnings.append(f"单图体积 {info['size_mb']} MB，部分期刊系统单图上限为 10–15 MB。")

    return warnings


def _make_sample_png(width: int, height: int, dpi: int) -> bytes:
    """生成极小的内存测试 PNG（用于 --self-test）。"""
    def chunk(tag: bytes, payload: bytes) -> bytes:
        crc = zlib.crc32(tag + payload) & 0xFFFFFFFF
        return struct.pack(">I", len(payload)) + tag + payload + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    ppu = int(round(dpi / 0.0254))
    phys = struct.pack(">IIB", ppu, ppu, 1)
    raw_scanline = b"\x00" + b"\xff\xff\xff" * width
    idat = zlib.compress(raw_scanline * height)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"pHYs", phys) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


def run_self_test() -> None:
    import tempfile

    with tempfile.TemporaryDirectory() as td:
        good = Path(td) / "good_double.png"
        bad = Path(td) / "too_small.png"
        # 170 mm @ 300 dpi ≈ 2008 px
        good.write_bytes(_make_sample_png(2008, 1200, 300))
        bad.write_bytes(_make_sample_png(800, 600, 150))
        w_good = evaluate_figure(inspect_png(good), "double", 300.0)
        w_bad = evaluate_figure(inspect_png(bad), "double", 300.0)
        assert not w_good, f"预期通过，却有警告：{w_good}"
        assert len(w_bad) >= 2, f"预期检出分辨率与宽度问题：{w_bad}"
        print("自检通过：准确放行标准双栏 300 dpi 图，并拦住低分辨率小图。")


def main() -> None:
    ap = argparse.ArgumentParser(description="检查 PNG 科研插图的印刷宽度与分辨率是否适合期刊投稿")
    ap.add_argument("target", nargs="?", type=Path, help="PNG 文件或包含 PNG 的文件夹")
    ap.add_argument(
        "--layout",
        choices=list(LAYOUT_RANGES_MM.keys()),
        default="double",
        help="目标版面宽度：single（单栏）/ one-half（1.5栏）/ double（双栏，默认）",
    )
    ap.add_argument("--min-dpi", type=float, default=300.0, help="最低分辨率要求（默认 300）")
    ap.add_argument("--self-test", action="store_true", help="运行内置演示自检")
    args = ap.parse_args()

    if args.self_test:
        run_self_test()
        return

    if not args.target:
        ap.error("请提供 PNG 文件或目录，或者加上 --self-test 试用。")

    target = args.target.resolve()
    files = [target] if target.is_file() else sorted(target.rglob("*.png"))
    if not files:
        raise SystemExit(f"在 {target} 下没有找到 PNG 文件")

    failed = 0
    for f in files:
        info = inspect_png(f)
        warnings = evaluate_figure(info, args.layout, args.min_dpi)
        dpi_str = f"{info['dpi_embedded']} dpi" if info["dpi_embedded"] else "未写入 DPI"
        status = "通过" if not warnings else f"需注意（{len(warnings)} 项）"
        print(
            f"[{status}] {info['name']} | {info['width_px']}×{info['height_px']} px | "
            f"{dpi_str} | 按300dpi折算 {info['width_mm_at_300dpi']}×{info['height_mm_at_300dpi']} mm | "
            f"{info['size_mb']} MB"
        )
        for w in warnings:
            print(f"    - {w}")
        if warnings:
            failed += 1

    if failed:
        sys.exit(2)


if __name__ == "__main__":
    main()
