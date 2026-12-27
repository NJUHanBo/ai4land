import { GITHUB_URL, REPO_URL } from '../consts';

export interface KitItem {
	code: string;
	name: string;
	enName: string;
	category: string;
	stack: string;
	summary: string;
	repoPath: string;
	snippet: string;
	highlights: string[];
	articleHref?: string;
	articleTitle?: string;
	githubHref: string;
}

export const KITS: KitItem[] = [
	{
		code: 'KIT-01',
		name: '空间统计方法「过夜找茬器」',
		enName: 'Adversarial Stress Kit',
		category: '方法论压力测试',
		stack: 'Python · NumPy',
		summary:
			'用 SHA-256 锁死主估计方法与地学现实性护栏，只开放空间模拟场景给 AI 迭代，自动搜寻方法失效或被简单基线反超的参数边界，生成可复现的失效排行榜。',
		repoPath: 'open-source-kits/adversarial_stress/',
		snippet: 'python3 open-source-kits/adversarial_stress/evaluate_runner.py',
		highlights: [
			'只读 SHA-256 指纹校验，杜绝篡改主方法与评估护栏',
			'固定 20 组随机种子与基线误差比，输出 Markdown 失效账本',
		],
		articleHref: '/blog/2026-12-27-ai-geoscience-without-p-hacking/',
		articleTitle: '《地球科学如何用 AI 加速科研，又不滑向全自动刷显著性》',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/adversarial_stress`,
	},
	{
		code: 'KIT-02',
		name: '数据守恒门禁与稿件数字防漂移检查器',
		enName: 'Research Conservation & Drift Gates',
		category: '数据交接与文稿核对',
		stack: 'Python 标准库 · 零依赖',
		summary:
			'两条零第三方依赖的程序硬卡点：上游批处理出口校验全量样本守恒等式，发版前将稿件正文数字与 facts.json 自动交叉比对，揪出改图忘改字的版本漂移。',
		repoPath: 'open-source-kits/research_gates/',
		snippet: 'python3 open-source-kits/research_gates/gate_check.py report.json',
		highlights: [
			'输入总量 = 覆盖 + 显式剔除 + 登记失败，重复归属强制归零',
			'自动识别 ±15% 区间相近大数，拦截隐藏数字串版',
		],
		articleHref: '/blog/2026-12-27-reproducible-research-gates-for-ai-agents/',
		articleTitle: '《给科研 AI 装上三道硬卡点》',
		githubHref: `${REPO_URL}/tree/main/open-source-kits/research_gates`,
	},
	{
		code: 'KIT-03',
		name: '地学科研出图与审图避坑核查清单',
		enName: 'Publication Cartography Checklist',
		category: '科研制图规范',
		stack: 'Python (frykit/cartopy) · R (sf)',
		summary:
			'面向高水平地学期刊的可执行制图约束：数据与画图硬拆脚本、三层视觉分工、最多两组色相、中国区域标准投影与边界合规，以及 300 dpi 实物宽度验收流程。',
		repoPath: 'checklist / skill template',
		snippet: '# 165mm 双栏物理尺寸 · 300 dpi · 纯黑 >= 6.5 pt · 最多两组色相',
		highlights: [
			'前景 / 中景 / 背景三层分工，感知均匀色带替代默认彩虹色',
			'防范 SVG 转 PNG 丢失 clipPath 导致的地图面图层溢出',
		],
		articleHref: '/blog/2026-12-27-geoscience-figures-and-maps-checklist/',
		articleTitle: '《把地学科研出图和审图规矩写给 AI》',
		githubHref: GITHUB_URL,
	},
	{
		code: 'KIT-04',
		name: '农业景观形态与时间节律解耦代码库',
		enName: 'cropland-form-rhythm',
		category: '已公开论文仓库',
		stack: 'GitHub · 可复现全链条',
		summary:
			'农田空间形态与农事时间节律解耦研究的完整分析与出图仓库，涵盖遥感物候节律提取、景观格局指标计算与论文插图复现脚本。',
		repoPath: 'NJUHanBo/cropland-form-rhythm',
		snippet: 'git clone https://github.com/NJUHanBo/cropland-form-rhythm.git',
		highlights: [
			'公开论文配套分析流程与完整可复现绘图代码',
			'直接托管于 GitHub，便于同行检视与复算',
		],
		githubHref: `${GITHUB_URL}/cropland-form-rhythm`,
	},
];
