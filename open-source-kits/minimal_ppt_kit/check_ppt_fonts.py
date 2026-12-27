#!/usr/bin/env python3
"""学术 PPT 小字自动扫描脚本（零第三方依赖，不需要安装 python-pptx）。

直接读取 .pptx 内部 XML，逐页检查每个文本框和表格里的字号，把小于指定底线（默认 18 pt）
的文字连同页码和原文摘录打印出来，方便赶报告前十秒钟扫雷。

用法：
  python3 check_ppt_fonts.py my_talk.pptx
  python3 check_ppt_fonts.py my_talk.pptx --min-pt 18 --ignore-bottom-ratio 0.88
  python3 check_ppt_fonts.py --self-test
"""

from __future__ import annotations

import argparse
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
}


def _slide_number(name: str) -> int:
    m = re.search(r"slide(\d+)\.xml$", name)
    return int(m.group(1)) if m else 0


def scan_pptx_fonts(
    pptx_path: Path, min_pt: float = 18.0, ignore_footer_pt: float = 12.0
) -> list[dict]:
    """扫描所有幻灯片正文，找出字号小于 min_pt（且高于页脚阈值或属于正文）的片段。"""
    if not pptx_path.is_file():
        raise SystemExit(f"找不到 PPT 文件：{pptx_path}")

    findings: list[dict] = []
    with zipfile.ZipFile(pptx_path, "r") as zf:
        slides = sorted(
            (n for n in zf.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)),
            key=_slide_number,
        )
        for slide_name in slides:
            page = _slide_number(slide_name)
            root = ET.fromstring(zf.read(slide_name))
            for para in root.findall(".//a:p", NS):
                p_default_sz = None
                def_rpr = para.find("a:pPr/a:defRPr", NS)
                if def_rpr is not None and "sz" in def_rpr.attrib:
                    p_default_sz = int(def_rpr.attrib["sz"]) / 100.0

                for run in para.findall("a:r", NS):
                    t_el = run.find("a:t", NS)
                    text = (t_el.text or "").strip() if t_el is not None else ""
                    if not text:
                        continue
                    rpr = run.find("a:rPr", NS)
                    sz = p_default_sz
                    if rpr is not None and "sz" in rpr.attrib:
                        sz = int(rpr.attrib["sz"]) / 100.0
                    if sz is None:
                        continue
                    # 过小且极短的纯页码/日期（<= ignore_footer_pt）可选择跳过，重点抓 12–17.5 pt 的正文小字
                    if sz < min_pt and not (sz <= ignore_footer_pt and len(text) <= 24):
                        findings.append({
                            "page": page,
                            "pt": sz,
                            "text": text[:60],
                        })
    return findings


def run_self_test() -> None:
    import tempfile

    sample_xml = """<?xml version="1.0" encoding="UTF-8"?>
    <p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
           xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
      <p:cSld><p:spTree><p:sp><p:txBody>
        <a:p><a:r><a:rPr sz="2400"/><a:t>清晰的标题文字</a:t></a:r></a:p>
        <a:p><a:r><a:rPr sz="1300"/><a:t>这段正文只有十三磅，后排观众根本看不清。</a:t></a:r></a:p>
        <a:p><a:r><a:rPr sz="1000"/><a:t>2026-12</a:t></a:r></a:p>
      </p:txBody></p:sp></p:spTree></p:cSld>
    </p:sld>"""

    with tempfile.TemporaryDirectory() as td:
        demo = Path(td) / "demo.pptx"
        with zipfile.ZipFile(demo, "w") as zf:
            zf.writestr("ppt/slides/slide1.xml", sample_xml)
        hits = scan_pptx_fonts(demo, min_pt=18.0)
        assert len(hits) == 1 and hits[0]["pt"] == 13.0, hits
        print("自检通过：放行 24 磅标题与页脚日期，准确揪出 13 磅正文小字。")


def main() -> None:
    ap = argparse.ArgumentParser(description="检查 .pptx 文件里是否存在小于底线的正文小字")
    ap.add_argument("pptx", nargs="?", type=Path, help="要检查的 .pptx 文件路径")
    ap.add_argument("--min-pt", type=float, default=18.0, help="正文最小字号底线（默认 18 磅）")
    ap.add_argument("--ignore-footer-pt", type=float, default=12.0, help="跳过不高于此字号的短页脚（默认 12 磅，设 0 则全查）")
    ap.add_argument("--self-test", action="store_true", help="运行内置演示自检")
    args = ap.parse_args()

    if args.self_test:
        run_self_test()
        return

    if not args.pptx:
        ap.error("请提供 .pptx 文件路径，或者加上 --self-test 试用。")

    hits = scan_pptx_fonts(args.pptx.resolve(), min_pt=args.min_pt, ignore_footer_pt=args.ignore_footer_pt)
    if not hits:
        print(f"检查通过：整份 PPT 没有发现低于 {args.min_pt:g} 磅的正文小字。")
        return

    print(f"发现 {len(hits)} 处低于 {args.min_pt:g} 磅的文字：")
    for h in hits:
        print(f"  - 第 {h['page']} 页 | {h['pt']:g} pt | {h['text']}")
    sys.exit(2)


if __name__ == "__main__":
    main()
