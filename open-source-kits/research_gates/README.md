# 数据对账与稿件数字核对小工具

两段不装任何第三方包、靠系统自带 Python 就能跑的小脚本，专门防科研里最容易悄悄翻车的两件事：合并数据表时漏样本，和改论文时表格换了新数、正文还留着旧数。

## 1. `gate_check.py` — 上下游数据对账

每次清洗、合并表格或批量处理完数据，让上游脚本顺手写一份小收据（记清一共进来多少条、算进去多少条、按规矩删掉多少条、失败多少条），下游脚本开跑前先拿 `gate_check.py` 对一遍账。总数对不上或出现重复编号就直接停下来。

```bash
python3 gate_check.py --self-test
python3 gate_check.py report.json
```

## 2. `audit_manuscript_numbers.py` — 稿件数字核对

让统计脚本把论文要引用的关键数字存成一份 `facts.json`，每次改完 Markdown 或 LaTeX 稿件跑一遍。它不光查数字有没有完全对上，还会重点揪出落在真数 ±15% 范围里的相近大数——那是改稿漏改旧数字最常藏身的地方。顺手也能扫掉中文稿里的常见套话。

```bash
python3 audit_manuscript_numbers.py --self-test
python3 audit_manuscript_numbers.py manuscript.md --facts facts.json --strict
```
