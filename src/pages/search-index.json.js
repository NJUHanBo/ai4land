import { getCollection } from 'astro:content';
import { KITS } from '../data/kits';
import { formatIsoDate } from '../utils/posts';

export async function GET() {
	const posts = (await getCollection('blog')).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
	);
	const enPosts = await getCollection('blogEn');
	const enMap = new Map(enPosts.map((p) => [p.id, p]));

	const index = [
		...posts.map((p) => {
			const en = enMap.get(p.id);
			const hasEn = Boolean(en);
			const catZh = p.data.category || '';
			const catEn = en?.data.category || catZh;
			return {
				group: 'note',
				hasEn,
				typeZh: '文章',
				typeEn: hasEn ? 'Note' : 'Note · ZH',
				titleZh: p.data.title,
				titleEn: en?.data.title || p.data.title,
				descZh: p.data.description,
				descEn: en?.data.description || p.data.description,
				metaZh: `${formatIsoDate(p.data.pubDate)}${catZh ? ' · ' + catZh : ''}`,
				metaEn: `${formatIsoDate(p.data.pubDate)}${catEn ? ' · ' + catEn : ''}`,
				tags: `${catZh} ${catEn} ${(p.data.tags || []).join(' ')} ${(en?.data.tags || []).join(' ')}`,
				href: `/blog/${p.id}/`,
			};
		}),
		...KITS.map((k) => ({
			group: 'kit',
			hasEn: true,
			typeZh: k.code,
			typeEn: k.code,
			titleZh: k.name,
			titleEn: k.enName,
			descZh: k.summary,
			descEn: k.enSummary,
			metaZh: k.stack,
			metaEn: k.enStack,
			tags: `${k.code} ${k.category} ${k.enCategory} ${k.repoPath} ${k.enName}`,
			href: '/tools',
		})),
		{
			group: 'page',
			hasEn: true,
			typeZh: '页面',
			typeEn: 'Page',
			titleZh: '文章归档',
			titleEn: 'Writing Archive',
			descZh: '按主题筛选地球科学、制图规范与 AI 科研工作流笔记',
			descEn: 'Filter notes on Earth science methods, cartography, and AI workflows',
			metaZh: '/blog',
			metaEn: '/blog',
			tags: 'blog articles writing 目录 文章',
			href: '/blog',
		},
		{
			group: 'page',
			hasEn: true,
			typeZh: '页面',
			typeEn: 'Page',
			titleZh: '开源工具',
			titleEn: 'Open-Source Kits',
			descZh: '可直接放进研究项目的轻量脚本与核查清单',
			descEn: 'Zero-dependency Python/R verification scripts and cartography checklists',
			metaZh: '/tools',
			metaEn: '/tools',
			tags: 'tools scripts github kits 工具',
			href: '/tools',
		},
		{
			group: 'page',
			hasEn: true,
			typeZh: '页面',
			typeEn: 'Page',
			titleZh: '关于与学术简历',
			titleEn: 'About & CV',
			descZh: '南京大学地理与海洋科学学院 · 个人简介与完整学术简历',
			descEn: 'School of Geography and Ocean Science, Nanjing University · Bio & CV',
			metaZh: '/about',
			metaEn: '/about',
			tags: 'about profile cv njuhanbo cambridge 简历 关于',
			href: '/about',
		},
		{
			group: 'page',
			hasEn: true,
			typeZh: '页面',
			typeEn: 'Page',
			titleZh: '留言联系',
			titleEn: 'Contact',
			descZh: '免登录在线留言板与直接邮箱联系',
			descEn: 'Guestbook and direct academic email contact',
			metaZh: '/contact',
			metaEn: '/contact',
			tags: 'contact guestbook email 留言 联系',
			href: '/contact',
		},
	];

	return new Response(JSON.stringify(index), {
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'cache-control': 'public, max-age=3600',
		},
	});
}
