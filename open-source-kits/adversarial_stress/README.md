# 方法论「过夜找茬器」通用最小套件（`adversarial_stress`）

受 Karpathy `autoresearch` 启发，将优化目标反转为「在现实护栏内替二号审稿人找失效边界」，适用于空间统计、因果识别、遥感重建等方法论论文的压力测试（绝不用于对实证数据刷显著性）。

## 文件分工
- `method_locked.py`（只读锁死）：放入你的主方法、简单对照基线和地学现实性护栏。
- `evaluate_runner.py`（只读锁死）：校验 `LOCK.sha256`、固定 20 种子跑评测、维护追加账本与 Markdown 失效边界表。
- `scenario_editable.py`（唯一可改）：找茬 AI 每次只改这个文件，构造新的地学压力场景。
- `program.md`（人写指令）：规定搜索轮数、多样化要求、临界点定位和收尾汇报格式。

## 一分钟接入你自己的论文方法
1. 备份或复制本目录到你的项目下，替换 `method_locked.py` 中的 `run_proposed_method`、`run_baseline_method` 与 `check_realism_constraints`。
2. 锁死只读指纹：
   ```bash
   python3 evaluate_runner.py --init-lock
   ```
3. 跑一轮基准对照确认流程正常：
   ```bash
   python3 evaluate_runner.py --record
   ```
4. 开一个新 Agent 会话，让它读 `program.md` 并执行 15–30 轮探索；第二天早上直接看 `results/FAILURE_BOUNDARIES.md`。
