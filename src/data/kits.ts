import { GITHUB_URL, REPO_URL } from '../consts';

export interface KitItem {
	code: string;
	name: string;
	enName: string;
	category: string;
	enCategory: string;
	stack: string;
	enStack: string;
	summary: string;
	enSummary: string;
	repoPath: string;
	snippet: string;
	highlights: string[];
	enHighlights: string[];
	articleHref?: string;
	articleTitle?: string;
	enArticleTitle?: string;
	githubHref: string;
}

export const KITS: KitItem[] = [
	{
		code: 'KIT-01',
		name: '空间统计方法「过夜找茬器」',
		enName: 'Adversarial Stress Kit',
		category: '方法论压力测试',
		enCategory: 'Method Stress-Testing',
		stack: 'Python · NumPy',
		enStack: 'Python · NumPy',
		summary:
			'用 SHA-256 锁死主估计方法与地学现实性护栏，只开放空间模拟场景给 AI 迭代，自动搜寻方法失效或被简单基线反超的参数边界，生成可复现的失效排行榜。',
		enSummary:
			'Locks your primary spatial estimator and geoscientific plausibility guardrails with SHA-256, exposes only the synthetic spatial scenario script to an AI agent, and searches overnight for parameter regimes where the method breaks down or loses to a plain baseline.',
		repoPath: 'open-source-kits/adversarial_stress/',
		snippet: 'python3 open-source-kits/adversarial_stress/evaluate_runner.py',
		highlights: [
			'只读 SHA-256 指纹校验，杜绝篡改主方法与评估护栏',
			'固定 20 组随机种子与基线误差比，输出 Markdown 失效账本',
		],
		enHighlights: [
			'Read-only SHA-256 integrity verification prevents silent edits to the estimator or guardrails',
			'Evaluates 20 fixed random seeds per scenario and appends a ranked Markdown failure ledger',
		],
		articleHref: '/blog/2026-12-27-ai-geoscience-without-p-hacking/',
		articleTitle: '《为什么让 AI 替你「找茬」，比让它替你「找结果」更有用？》',
		enArticleTitle: 'Accelerating Earth Science with AI Without Automating p-Hacking',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/adversarial_stress`,
	},
	{
		code: 'KIT-02',
		name: '数据守恒门禁与稿件数字防漂移检查器',
		enName: 'Research Conservation & Drift Gates',
		category: '数据交接与文稿核对',
		enCategory: 'Data & Manuscript Gates',
		stack: 'Python 标准库 · 零依赖',
		enStack: 'Python stdlib · Zero-dependency',
		summary:
			'两条零第三方依赖的程序硬卡点：上游批处理出口校验全量样本守恒等式，发版前将稿件正文数字与 facts.json 自动交叉比对，揪出改图忘改字的版本漂移。',
		enSummary:
			'Two zero-dependency Python checks: a strict conservation gate at pipeline handoffs ensuring no samples are silently dropped or double-counted, and a manuscript number auditor that cross-checks prose figures against a generated facts.json before submission.',
		repoPath: 'open-source-kits/research_gates/',
		snippet: 'python3 open-source-kits/research_gates/gate_check.py report.json',
		highlights: [
			'输入总量 = 覆盖 + 显式剔除 + 登记失败，重复归属强制归零',
			'自动识别 ±15% 区间相近大数，拦截隐藏数字串版',
		],
		enHighlights: [
			'Enforces Total = Covered + Dropped + Logged Failures with zero duplicate ownership',
			'Flags near-match large numbers within ±15% to catch stale manuscript counts after revisions',
		],
		articleHref: '/blog/2026-12-27-reproducible-research-gates-for-ai-agents/',
		articleTitle: '《用 AI 跑数据和改论文久了，最怕的其实根本不是报错》',
		enArticleTitle: 'Three Hard Verification Gates for AI Research Agents',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/research_gates`,
	},
	{
		code: 'KIT-03',
		name: '地学科研出图与审图避坑核查清单',
		enName: 'Publication Cartography Checklist',
		category: '科研制图规范',
		enCategory: 'Cartography & Figures',
		stack: 'Python (frykit/cartopy) · R (sf)',
		enStack: 'Python (frykit/cartopy) · R (sf)',
		summary:
			'面向高水平地学期刊的可执行制图约束：数据与画图硬拆脚本、三层视觉分工、最多两组色相、中国区域标准投影与边界合规，以及 300 dpi 实物宽度验收流程。',
		enSummary:
			'Actionable figure and map constraints for high-impact Earth science journals: decoupled compute and plotting scripts, three-layer visual hierarchy, at most two foreground hues, compliant China projections and boundaries, and print-scale visual inspection.',
		repoPath: 'checklist / skill template',
		snippet: '# 165mm double-column · 300 dpi · pure black >= 6.5 pt · max 2 hues',
		highlights: [
			'前景 / 中景 / 背景三层分工，感知均匀色带替代默认彩虹色',
			'防范 SVG 转 PNG 丢失 clipPath 导致的地图面图层溢出',
		],
		enHighlights: [
			'Strict foreground / reference / base layer separation with perceptually uniform colormaps',
			'Catches vector clipPath loss and text overlap at true 165–180 mm journal print width',
		],
		articleHref: '/blog/2026-12-27-geoscience-figures-and-maps-checklist/',
		articleTitle: '《为什么让 AI 帮着画科研地图，越改越像「半成品」？》',
		enArticleTitle: 'Writing Geoscience Figure and Map Standards for AI Agents',
		githubHref: GITHUB_URL,
	},
	{
		code: 'KIT-04',
		name: '农业景观形态与时间节律解耦代码库',
		enName: 'cropland-form-rhythm',
		category: '已公开论文仓库',
		enCategory: 'Published Paper Repo',
		stack: 'GitHub · 可复现全链条',
		enStack: 'GitHub · Reproducible Pipeline',
		summary:
			'农田空间形态与农事时间节律解耦研究的完整分析与出图仓库，涵盖遥感物候节律提取、景观格局指标计算与论文插图复现脚本。',
		enSummary:
			'Complete reproducible analysis and figure-generation code for our study on decoupling cropland spatial form from agricultural phenological rhythm, covering remote-sensing metrics, landscape indices, and manuscript figures.',
		repoPath: 'NJUHanBo/cropland-form-rhythm',
		snippet: 'git clone https://github.com/NJUHanBo/cropland-form-rhythm.git',
		highlights: [
			'公开论文配套分析流程与完整可复现绘图代码',
			'直接托管于 GitHub，便于同行检视与复算',
		],
		enHighlights: [
			'End-to-end analysis scripts and figure reproduction notebooks accompanying the paper',
			'Publicly hosted on GitHub for transparent peer verification and reuse',
		],
		githubHref: `${GITHUB_URL}/cropland-form-rhythm`,
	},
];
