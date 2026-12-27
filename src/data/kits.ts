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
		name: 'AI 科研协作纯文本模板包',
		enName: 'Plain-Text AI Research Templates',
		category: '零门槛模板',
		enCategory: 'Zero-Code Templates',
		stack: '纯文本 · 记事本即可',
		enStack: 'Markdown & TXT · No Code',
		summary:
			'不用懂编程，下载就能直接复制进文件夹的四份通用模板：个人写作与协作习惯记事本、失败路线登记表、新数据多路试算检查单，以及换干净窗口审稿与独立盲算的提示词。',
		enSummary:
			'Four drop-in plain-text templates requiring zero coding: a personal AI habits notebook, a dead-ends ledger, a multi-trajectory data pilot checklist, and clean-window cold-review / blind-recompute prompts.',
		repoPath: 'open-source-kits/research_templates/',
		snippet: 'ls open-source-kits/research_templates/',
		highlights: [
			'不绑定任何平台，换新窗口或换模型时让 AI 先读一遍就能接着配合',
			'覆盖起步磨合、数据预研、失败避坑到投稿前核查四个常见环节',
		],
		enHighlights: [
			'Platform-agnostic plain files that carry your preferences across models and sessions',
			'Covers onboarding, data piloting, recording dead ends, and pre-submission blind checks',
		],
		articleHref: '/blog/2026-12-27-local-folder-keep-habits/',
		articleTitle: '《用一个普通文件夹，把你和 AI 磨合过的习惯留住》',
		enArticleTitle: 'Keeping Your AI Habits in a Plain Local Folder',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/research_templates`,
	},
	{
		code: 'KIT-02',
		name: '数据对账与稿件数字核对小工具',
		enName: 'Data Accounting & Manuscript Number Checker',
		category: '数据与改稿防错',
		enCategory: 'Data & Manuscript Checks',
		stack: 'Python 自带库 · 免安装',
		enStack: 'Python stdlib · Zero-dependency',
		summary:
			'两段不装任何扩展包就能跑的轻量脚本：合并数据表时自动核对样本总数有没有悄悄丢数，改论文时把正文数字和结果表自动比对，揪出改表忘改字的旧数字和常见套话。',
		enSummary:
			'Two zero-dependency Python checks: a handoff accounting check that stops silently dropped or duplicated samples, and a manuscript auditor that compares prose numbers against your generated facts.json to catch stale figures after revisions.',
		repoPath: 'open-source-kits/research_gates/',
		snippet: 'python3 open-source-kits/research_gates/audit_manuscript_numbers.py --self-test',
		highlights: [
			'上下游交接自动对账：进来多少条、算进去多少条、删掉多少条必须严丝合缝',
			'专门提醒落在真数 ±15% 以内的相近大数，专治改稿漏改旧口径',
		],
		enHighlights: [
			'Verifies Total = Covered + Dropped + Logged Failures with zero duplicate IDs',
			'Flags near-match numbers within ±15% to catch leftover counts from earlier drafts',
		],
		articleHref: '/blog/2026-12-27-reproducible-research-gates-for-ai-agents/',
		articleTitle: '《用 AI 跑数据和改论文久了，最怕的其实根本不是报错》',
		enArticleTitle: 'Three Hard Verification Gates for AI Research Agents',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/research_gates`,
	},
	{
		code: 'KIT-03',
		name: '科研插图印刷尺寸自检与制图清单',
		enName: 'Publication Figure Size Checker & Map Checklist',
		category: '出图与审图',
		enCategory: 'Figures & Cartography',
		stack: 'Python 自带库 · 清单',
		enStack: 'Python stdlib · Checklist',
		summary:
			'免装第三方库直接读取 PNG 文件头，按 300 dpi 折算实际印刷毫米宽度，提前拦住字缩成蚂蚁、分辨率不够或超页高的问题；附一套可直接贴给 AI 的地学制图与审图避坑清单。',
		enSummary:
			'Zero-dependency PNG header inspector that verifies true print width (single/double column in mm) and embedded DPI before submission, paired with an actionable geoscience map and figure checklist.',
		repoPath: 'open-source-kits/cartography_kit/',
		snippet: 'python3 open-source-kits/cartography_kit/check_figure_print.py --self-test',
		highlights: [
			'一键体检单栏（85–90 mm）与双栏（165–180 mm）印刷尺寸、DPI 与体积',
			'配套三层视觉分工、配色原则与中国区域标准投影及边界核查清单',
		],
		enHighlights: [
			'Checks single-column (85–90 mm) and double-column (165–180 mm) print fit and DPI',
			'Includes a three-layer map hierarchy, colormap guide, and boundary compliance checklist',
		],
		articleHref: '/blog/2026-12-27-geoscience-figures-and-maps-checklist/',
		articleTitle: '《为什么让 AI 帮着画科研地图，越改越像「半成品」？》',
		enArticleTitle: 'Writing Geoscience Figure and Map Standards for AI Agents',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/cartography_kit`,
	},
	{
		code: 'KIT-04',
		name: '纯白极简学术 PPT 约束与小字扫描器',
		enName: 'Minimal Academic PPT Rules & Font Checker',
		category: '学术汇报',
		enCategory: 'Academic Slides',
		stack: 'Python 自带库 · 规则单',
		enStack: 'Python stdlib · Style Guide',
		summary:
			'不想让 AI 交出满屏圆角方框和小字的通用商务模板？把这份八条纯白极简规矩直接贴给它；出稿前再用零依赖脚本十秒扫完整个 .pptx，把小于 18 磅的正文小字连同页码全列出来。',
		enSummary:
			'Eight concrete rules to steer AI away from cluttered boxed slide templates toward clean white academic slides, plus a zero-dependency .pptx XML scanner that lists every body text run below 18 pt.',
		repoPath: 'open-source-kits/minimal_ppt_kit/',
		snippet: 'python3 open-source-kits/minimal_ppt_kit/check_ppt_fonts.py --self-test',
		highlights: [
			'无需安装 python-pptx，直接解析 .pptx 内部文件揪出后排看不清的小字',
			'完全中性无校徽模板约束，组会、答辩与课堂分享都能直接套用',
		],
		enHighlights: [
			'Parses .pptx XML directly without installing python-pptx to catch unreadable small text',
			'Institution-neutral minimalist rules ready for lab meetings, talks, and defenses',
		],
		articleHref: '/blog/2026-12-27-ai-ppt-why-uglier/',
		articleTitle: '《让 AI 帮做 PPT，为什么反而越改越难看了？》',
		enArticleTitle: 'Why AI-Generated Slides Often Get Worse as You Tweak Them',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/minimal_ppt_kit`,
	},
	{
		code: 'KIT-05',
		name: '空间统计方法「过夜找茬器」',
		enName: 'Adversarial Stress Kit',
		category: '方法压力测试',
		enCategory: 'Method Stress-Testing',
		stack: 'Python · NumPy',
		enStack: 'Python · NumPy',
		summary:
			'把你的主估计方法和地学常识护栏放进只读文件里锁死，只把模拟场景脚本交给 AI 过夜试错，专门搜寻方法在什么真实数据毛病下会翻车或不如最土的老方法，自动生成失效排行榜。',
		enSummary:
			'Locks your primary spatial estimator and geoscientific plausibility guardrails with SHA-256, exposes only the synthetic scenario script to an AI agent, and searches overnight for realistic regimes where the method breaks down.',
		repoPath: 'open-source-kits/adversarial_stress/',
		snippet: 'python3 open-source-kits/adversarial_stress/evaluate_runner.py --seeds 5',
		highlights: [
			'每次开跑前自动核对数字封条，防止 AI 为了赢游戏偷偷改动你的主方法',
			'每个场景固定跑 20 遍取平均误差，避免单次随机数碰运气',
		],
		enHighlights: [
			'Read-only SHA-256 check prevents silent edits to your estimator or guardrails',
			'Evaluates 20 fixed random seeds per scenario and logs a ranked Markdown failure table',
		],
		articleHref: '/blog/2026-12-27-ai-geoscience-without-p-hacking/',
		articleTitle: '《为什么让 AI 替你「找茬」，比让它替你「找结果」更有用？》',
		enArticleTitle: 'Accelerating Earth Science with AI Without Automating p-Hacking',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/adversarial_stress`,
	},
	{
		code: 'KIT-06',
		name: '批量任务完成清单与本地目录速查',
		enName: 'Batch Unit Checklist & Local Archive Search',
		category: '批量计算与归档',
		enCategory: 'Batch Jobs & Archives',
		stack: 'Python 自带库 · 免安装',
		enStack: 'Python stdlib · Zero-dependency',
		summary:
			'跑几百上千个空间切片或文件时，每算完一个就往清单里记一笔，断电断网重启自动从上次停下的地方接着算；顺带把移动硬盘或服务器上的目录导成轻巧清单，本地一秒查清旧文件在哪。',
		enSummary:
			'Two zero-dependency utilities for large batch workflows: an append-only per-unit checklist so interrupted runs resume cleanly, and a lightweight TSV directory indexer to locate archived files locally in milliseconds.',
		repoPath: 'open-source-kits/batch_checkpoint/',
		snippet: 'python3 open-source-kits/batch_checkpoint/checkpoint_runner.py --self-test',
		highlights: [
			'逐行追加记录已完成单元，中途停电或机器回收也不会损坏已有进度',
			'把远端或硬盘目录存成本地小表格，几个月后翻找旧版结果不必来回翻文件夹',
		],
		enHighlights: [
			'Append-only JSONL completion log resumes interrupted batch runs safely',
			'Scans remote or external drives into a tiny local TSV for instant keyword search',
		],
		articleHref: '/blog/2026-12-27-hpc-geoscience-batch-jobs/',
		articleTitle: '《在超算上跑地学批量任务，最难的不是提交作业》',
		enArticleTitle: 'What Is Actually Hard About Running Batch Geoscience Jobs on HPC',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/batch_checkpoint`,
	},
	{
		code: 'KIT-07',
		name: '农业景观形态与时间节律解耦代码库',
		enName: 'cropland-form-rhythm',
		category: '已公开论文仓库',
		enCategory: 'Published Paper Repo',
		stack: 'GitHub · 完整复现',
		enStack: 'GitHub · Reproducible Pipeline',
		summary:
			'农田空间形态与农事时间节律解耦研究的公开分析与出图仓库，涵盖遥感物候节律提取、景观格局指标计算与论文插图复现脚本。',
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
