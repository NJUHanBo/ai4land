# Open-Source Research Kits

本目录收纳博客文章配套的轻量科研小工具与纯文本模板。尽量不装第三方扩展包、不含任何私有数据或专有配置，方便同行和研究生直接放进自己的项目目录里使用。

## 1. `research_templates/` — AI 科研协作纯文本模板包（零代码门槛）
- `MY_AI_HABITS.txt`：个人写作与协作习惯起步记事本
- `DEAD_ENDS.md`：走不通的研究路线登记表
- `DATA_PILOT_CHECKLIST.md`：拿到新数据后的多路独立试算检查单
- `COLD_REVIEW_PROMPT.md`：干净窗口分角色冷审 + 投稿前独立盲算提示词

## 2. `research_gates/` — 数据对账与稿件数字核对小工具
- 依赖：仅 Python 标准库
- 用途：`gate_check.py` 核对上下游样本总数是否丢数或重复；`audit_manuscript_numbers.py` 把稿件数字和 `facts.json` 比对，揪出改表忘改字的旧数字和常见套话。
- 试跑：
  ```bash
  python3 research_gates/gate_check.py --self-test
  python3 research_gates/audit_manuscript_numbers.py --self-test
  ```

## 3. `cartography_kit/` — 科研插图印刷尺寸自检与制图清单
- 依赖：仅 Python 标准库
- 用途：`check_figure_print.py` 直接读取 PNG 文件头，检查按 300 dpi 折算的印刷毫米宽度与 DPI；`CARTOGRAPHY_CHECKLIST.md` 为可直接贴给 AI 的地学出图与审图核查单。
- 试跑：
  ```bash
  python3 cartography_kit/check_figure_print.py --self-test
  ```

## 4. `minimal_ppt_kit/` — 纯白极简学术 PPT 约束与小字扫描器
- 依赖：仅 Python 标准库（不需要安装 `python-pptx`）
- 用途：`MINIMAL_PPT_RULES.md` 约束 AI 避开满屏方框小字模板；`check_ppt_fonts.py` 直接扫描 `.pptx` 揪出低于 18 磅的正文小字。
- 试跑：
  ```bash
  python3 minimal_ppt_kit/check_ppt_fonts.py --self-test
  ```

## 5. `adversarial_stress/` — 空间统计方法「过夜找茬器」
- 依赖：仅 `numpy`（Python 3.9+）
- 用途：锁死主方法与常识护栏，只开放模拟场景给 AI 过夜搜寻方法翻车边界并生成失效排行榜。
- 试跑：
  ```bash
  cd adversarial_stress
  python3 evaluate_runner.py --seeds 5
  ```

## 6. `batch_checkpoint/` — 批量任务完成清单与本地目录速查
- 依赖：仅 Python 标准库
- 用途：`checkpoint_runner.py` 记录已完成单元，断了从上次停下的地方接着算；`catalog_search.py` 给服务器或移动硬盘导出轻巧本地目录清单，平时本地秒查。
- 试跑：
  ```bash
  python3 batch_checkpoint/checkpoint_runner.py --self-test
  python3 batch_checkpoint/catalog_search.py --self-test
  ```
