import { getCollection } from 'astro:content';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

export async function GET(context) {
	const site = (context.site ? String(context.site) : 'https://ai4land.org').replace(/\/$/, '');
	const enPosts = await getCollection('blogEn');
	const enMap = new Map(enPosts.map((p) => [p.id, p]));

	const posts = (await getCollection('blog')).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
	);

	const feed = {
		version: 'https://jsonfeed.org/version/1.1',
		title: SITE_TITLE,
		home_page_url: `${site}/`,
		feed_url: `${site}/feed.json`,
		description: SITE_DESCRIPTION,
		language: 'zh-CN',
		items: posts.map((post) => {
			const en = enMap.get(post.id);
			const url = `${site}/blog/${post.id}/`;
			return {
				id: post.id,
				url,
				title: post.data.title,
				summary: post.data.description,
				date_published: post.data.pubDate.toISOString(),
				...(post.data.updatedDate ? { date_modified: post.data.updatedDate.toISOString() } : {}),
				tags: [post.data.category, ...(post.data.tags || [])].filter(Boolean),
				_ai4land: {
					title_en: en?.data.title || null,
					summary_en: en?.data.description || null,
					url_en: en ? `${url}?lang=en` : null,
				},
			};
		}),
	};

	return new Response(JSON.stringify(feed, null, 2), {
		headers: {
			'content-type': 'application/feed+json; charset=utf-8',
		},
	});
}
