# 纯白极简学术 PPT 约束与字号自检

面向日常组会、课堂汇报和学术报告的两件小东西：一份直接贴给 AI 的排版规矩，和一段零依赖的 PPT 小字检查脚本。

- **`MINIMAL_PPT_RULES.md`** — 八条不含花哨修饰的具体版式规矩（纯白画布、无阴影卡片、正文不低于 18 磅、三线表）。
- **`check_ppt_fonts.py`** — 不用安装任何第三方包，直接扫 `.pptx` 每一页，把偷偷混进来的小字连同页码列出来：
  ```bash
  python3 check_ppt_fonts.py --self-test
  python3 check_ppt_fonts.py my_talk.pptx --min-pt 18
  ```
