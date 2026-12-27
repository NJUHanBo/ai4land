# Open-Source Research Kits

本目录收纳博客文章中介绍的轻量、零冗余科研辅助工具，所有脚本均已脱敏，可直接复制到你自己的科研项目里使用。

## 1. `adversarial_stress/` — 空间统计方法「过夜找茬器」

- 依赖：仅 `numpy`（Python 3.9+）
- 用途：SHA-256 锁死你的主估计方法与地学现实性护栏，只开放模拟场景脚本给 AI，系统搜寻方法失效边界并自动输出 Markdown 排行榜。
- 快速试用：
  ```bash
  cd adversarial_stress
  python3 evaluate_runner.py --seeds 5
  python3 evaluate_runner.py --record
  ```

## 2. `research_gates/` — 数据全量守恒硬门禁

- 依赖：仅 Python 标准库（零第三方依赖）
- 用途：在数据清洗、实体归并或空间面板聚合出口写守恒报告，在下游分析与画图脚本入口硬校验，杜绝静默丢数。
- 快速试用：
  ```bash
  cd research_gates
  python3 gate_check.py --self-test
  ```
