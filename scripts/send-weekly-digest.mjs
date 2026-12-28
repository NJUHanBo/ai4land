#!/usr/bin/env node
/**
 * AI4LAND 每周邮件周报发送脚本（零第三方依赖，需 Node >= 22）
 *
 * 环境变量：
 *   RESEND_API_KEY  — Resend API Key（真实发信或 --test-to 时必填）
 *   ADMIN_TOKEN     — 与 Cloudflare Pages 中一致的管理口令（拉取订阅名单和同步已发记录）
 *   SITE_URL        — 默认 https://ai4land.org
 *   DIGEST_FROM     — 默认 'AI4LAND <digest@ai4land.org>'
 *   DIGEST_REPLY_TO — 默认 'hanbonju@nju.edu.cn'
 *
 * 常用命令：
 *   node scripts/send-weekly-digest.mjs --dry-run
 *   node scripts/send-weekly-digest.mjs --test-to hanbonju@nju.edu.cn --days 14
 *   node scripts/send-weekly-digest.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BLOG_ZH_DIR = path.join(ROOT, 'src', 'content', 'blog');
const BLOG_EN_DIR = path.join(ROOT, 'src', 'content', 'blog-en');

function parseArgs(argv) {
	const opts = {
		dryRun: false,
		days: 7,
		testTo: '',
		testLang: 'zh',
		maxEmails: 95,
	};
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === '--dry-run') opts.dryRun = true;
		else if (arg === '--days' && argv[i + 1]) opts.days = Math.max(1, Number(argv[++i]) || 7);
		else if (arg === '--test-to' && argv[i + 1]) opts.testTo = String(argv[++i]).trim();
		else if (arg === '--lang' && argv[i + 1]) opts.testLang = argv[++i] === 'en' ? 'en' : 'zh';
		else if (arg === '--max-emails' && argv[i + 1]) opts.maxEmails = Math.max(1, Number(argv[++i]) || 95);
	}
	return opts;
}

function stripQuotes(val) {
	const s = val.trim();
	if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
		return s.slice(1, -1);
	}
	return s;
}

function parseFrontmatter(raw) {
	const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!m) return {};
	const data = {};
	const lines = m[1].split(/\r?\n/);
	for (const line of lines) {
		const kv = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
		if (!kv) continue;
		const key = kv[1];
		const val = kv[2].trim();
		if (val.startsWith('[') && val.endsWith(']')) {
			data[key] = val
				.slice(1, -1)
				.split(',')
				.map((x) => stripQuotes(x))
				.filter(Boolean);
		} else {
			data[key] = stripQuotes(val);
		}
	}
	return data;
}

function loadCollection(dir) {
	if (!fs.existsSync(dir)) return new Map();
	const map = new Map();
	for (const file of fs.readdirSync(dir)) {
		if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;
		const id = file.replace(/\.(md|mdx)$/, '');
		const raw = fs.readFileSync(path.join(dir, file), 'utf8');
		const fm = parseFrontmatter(raw);
		if (!fm.title || !fm.pubDate) continue;
		const pubDate = new Date(fm.pubDate);
		if (Number.isNaN(pubDate.valueOf())) continue;
		map.set(id, {
			id,
			title: fm.title,
			description: fm.description || '',
			category: fm.category || '',
			pubDate,
			pubDateIso: pubDate.toISOString().slice(0, 10),
		});
	}
	return map;
}

function escapeHtml(str) {
	return String(str || '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function buildDigestEmail({ posts, lang, siteUrl, unsubUrl }) {
	const isEn = lang === 'en';
	const todayIso = new Date().toISOString().slice(0, 10);
	const count = posts.length;

	const subject = isEn
		? count === 1
			? `AI4LAND Weekly · ${posts[0].titleEn}`
			: `AI4LAND Weekly · ${count} new notes (${todayIso})`
		: count === 1
			? `AI4LAND 周报 · ${posts[0].titleZh}`
			: `AI4LAND 周报 · 本周 ${count} 篇新笔记（${todayIso}）`;

	const itemHtml = posts
		.map((p) => {
			const title = isEn ? p.titleEn : p.titleZh;
			const desc = isEn ? p.descEn : p.descZh;
			const url = isEn && p.hasEn ? `${siteUrl}/blog/${p.id}/?lang=en` : `${siteUrl}/blog/${p.id}/`;
			const cat = isEn ? p.catEn : p.catZh;
			const meta = [p.pubDateIso, cat].filter(Boolean).join(' · ');
			return `
        <div style="padding:18px 0;border-bottom:1px solid #efece5;">
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#848c93;margin-bottom:6px;">${escapeHtml(meta)}</div>
          <a href="${url}" style="display:block;font-size:17px;font-weight:700;color:#14171a;text-decoration:none;font-family:${isEn ? "Georgia,serif" : "'Noto Serif SC',Georgia,serif"};line-height:1.4;margin-bottom:6px;">${escapeHtml(title)}</a>
          ${desc ? `<p style="margin:0 0 8px;font-size:14px;color:#5c656d;line-height:1.7;">${escapeHtml(desc)}</p>` : ''}
          <a href="${url}" style="font-size:13px;color:#1b5e4a;text-decoration:none;">${isEn ? 'Read note →' : '阅读全文 →'}</a>
        </div>`;
		})
		.join('');

	const html = `<!doctype html>
<html lang="${isEn ? 'en' : 'zh-CN'}">
<body style="margin:0;padding:24px 16px;background:#f8f7f4;color:#252b31;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans SC',Inter,sans-serif;line-height:1.75;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dcd8ce;border-radius:4px;padding:28px 26px;">
    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.1em;color:#1b5e4a;margin-bottom:8px;">AI4LAND // WEEKLY DIGEST · ${todayIso}</div>
    <h1 style="margin:0 0 6px;font-size:21px;color:#14171a;font-family:${isEn ? "Georgia,serif" : "'Noto Serif SC',Georgia,serif"};">${isEn ? 'New Notes This Week' : '本周更新'}</h1>
    <p style="margin:0 0 10px;font-size:13.5px;color:#848c93;">${isEn ? 'Research notes on land-system science, spatial causality, and reproducible AI workflows.' : '土地系统科学、空间因果推断与可复现 AI 科研工作流笔记。'}</p>
    <div>${itemHtml}</div>
    <div style="padding-top:18px;font-size:12px;color:#848c93;line-height:1.7;">
      <a href="${siteUrl}/blog" style="color:#1b5e4a;text-decoration:none;">${isEn ? 'Browse all notes' : '查看全部文章'}</a>
      &nbsp;&middot;&nbsp;
      <a href="${siteUrl}/tools" style="color:#1b5e4a;text-decoration:none;">${isEn ? 'Open-source kits' : '开源工具'}</a>
      &nbsp;&middot;&nbsp;
      <a href="${unsubUrl}" style="color:#848c93;">${isEn ? 'One-click unsubscribe' : '一键退订'}</a>
    </div>
  </div>
</body>
</html>`;

	const textLines = [
		isEn ? `AI4LAND Weekly Digest (${todayIso})` : `AI4LAND 邮件周报（${todayIso}）`,
		'',
		...posts.flatMap((p) => {
			const title = isEn ? p.titleEn : p.titleZh;
			const desc = isEn ? p.descEn : p.descZh;
			const url = isEn && p.hasEn ? `${siteUrl}/blog/${p.id}/?lang=en` : `${siteUrl}/blog/${p.id}/`;
			return [`- ${title} (${p.pubDateIso})`, ...(desc ? [`  ${desc}`] : []), `  ${url}`, ''];
		}),
		isEn ? `Unsubscribe: ${unsubUrl}` : `一键退订：${unsubUrl}`,
	];

	return { subject, html, text: textLines.join('\n') };
}

async function fetchSubscriberState(siteUrl, adminToken) {
	const res = await fetch(`${siteUrl}/api/subscribe`, {
		headers: {
			accept: 'application/json',
			'x-admin-token': adminToken,
		},
	});
	if (!res.ok) {
		throw new Error(`Failed to fetch subscribers: HTTP ${res.status}`);
	}
	const data = await res.json();
	if (!data.configured) {
		throw new Error('KV storage is not configured on Cloudflare Pages.');
	}
	if (!Array.isArray(data.subscribers)) {
		throw new Error('ADMIN_TOKEN unauthorized or subscriber list missing.');
	}
	return {
		subscribers: data.subscribers,
		sentIds: new Set(Array.isArray(data.sentIds) ? data.sentIds : []),
	};
}

async function markSentIds(siteUrl, adminToken, ids) {
	const res = await fetch(`${siteUrl}/api/subscribe`, {
		method: 'PATCH',
		headers: {
			'content-type': 'application/json',
			'x-admin-token': adminToken,
		},
		body: JSON.stringify({ addSentIds: ids }),
	});
	if (!res.ok) {
		throw new Error(`Failed to record sentIds: HTTP ${res.status}`);
	}
}

async function sendBatchViaResend(apiKey, payloads) {
	const res = await fetch('https://api.resend.com/emails/batch', {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			authorization: `Bearer ${apiKey}`,
		},
		body: JSON.stringify(payloads),
	});
	if (!res.ok) {
		const errText = await res.text().catch(() => '');
		throw new Error(`Resend batch API failed: HTTP ${res.status} ${errText}`);
	}
	return res.json();
}

async function main() {
	const opts = parseArgs(process.argv.slice(2));
	const siteUrl = (process.env.SITE_URL || 'https://ai4land.org').replace(/\/$/, '');
	const from = process.env.DIGEST_FROM || 'AI4LAND <digest@ai4land.org>';
	const replyTo = process.env.DIGEST_REPLY_TO || 'hanbonju@nju.edu.cn';
	const resendKey = process.env.RESEND_API_KEY || '';
	const adminToken = process.env.ADMIN_TOKEN || '';

	const zhMap = loadCollection(BLOG_ZH_DIR);
	const enMap = loadCollection(BLOG_EN_DIR);

	const cutoffMs = Date.now() - opts.days * 24 * 60 * 60 * 1000;
	const recentPosts = Array.from(zhMap.values())
		.filter((p) => p.pubDate.valueOf() >= cutoffMs)
		.sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf())
		.map((p) => {
			const en = enMap.get(p.id);
			return {
				id: p.id,
				pubDateIso: p.pubDateIso,
				titleZh: p.title,
				descZh: p.description,
				catZh: p.category,
				hasEn: Boolean(en),
				titleEn: en?.title || p.title,
				descEn: en?.description || p.description,
				catEn: en?.category || p.category,
			};
		});

	console.log(`Found ${recentPosts.length} post(s) published in the last ${opts.days} day(s).`);

	// 测试发给自己（不拉线上名单、不改 sentIds）
	if (opts.testTo) {
		const samplePosts = recentPosts.length
			? recentPosts
			: Array.from(zhMap.values())
					.sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf())
					.slice(0, 3)
					.map((p) => {
						const en = enMap.get(p.id);
						return {
							id: p.id,
							pubDateIso: p.pubDateIso,
							titleZh: p.title,
							descZh: p.description,
							catZh: p.category,
							hasEn: Boolean(en),
							titleEn: en?.title || p.title,
							descEn: en?.description || p.description,
							catEn: en?.category || p.category,
						};
					});

		const preview = buildDigestEmail({
			posts: samplePosts,
			lang: opts.testLang,
			siteUrl,
			unsubUrl: `${siteUrl}/api/unsubscribe?token=preview-token`,
		});

		if (opts.dryRun) {
			console.log('--- DRY RUN TEST EMAIL ---');
			console.log('To:', opts.testTo);
			console.log('Subject:', preview.subject);
			console.log(preview.text);
			return;
		}
		if (!resendKey) throw new Error('RESEND_API_KEY is required to send test email.');

		await sendBatchViaResend(resendKey, [
			{
				from,
				to: [opts.testTo],
				reply_to: replyTo,
				subject: `[TEST] ${preview.subject}`,
				html: preview.html,
				text: preview.text,
			},
		]);
		console.log(`Test digest sent to ${opts.testTo} (${samplePosts.length} post(s)).`);
		return;
	}

	if (recentPosts.length === 0) {
		console.log('No new posts in window. Skipping weekly digest.');
		return;
	}

	// 干跑模式：无需线上密钥即可检查文案
	if (opts.dryRun && !adminToken) {
		const previewZh = buildDigestEmail({
			posts: recentPosts,
			lang: 'zh',
			siteUrl,
			unsubUrl: `${siteUrl}/api/unsubscribe?token=dry-run`,
		});
		console.log('--- DRY RUN (offline preview) ---');
		console.log('Subject:', previewZh.subject);
		console.log(previewZh.text);
		return;
	}

	if (!adminToken) throw new Error('ADMIN_TOKEN is required to load subscribers.');
	const { subscribers, sentIds } = await fetchSubscriberState(siteUrl, adminToken);

	const unsentPosts = recentPosts.filter((p) => !sentIds.has(p.id));
	if (unsentPosts.length === 0) {
		console.log('All recent posts have already been sent in earlier digests. Skipping.');
		return;
	}

	if (subscribers.length === 0) {
		console.log('No active subscribers yet. Skipping send.');
		return;
	}

	const recipients = subscribers.slice(0, opts.maxEmails);
	if (subscribers.length > opts.maxEmails) {
		console.warn(
			`Subscriber count (${subscribers.length}) exceeds max-emails (${opts.maxEmails}). Sending to first ${opts.maxEmails}.`,
		);
	}

	const payloads = recipients.map((sub) => {
		const unsubUrl = `${siteUrl}/api/unsubscribe?token=${encodeURIComponent(sub.token)}`;
		const built = buildDigestEmail({
			posts: unsentPosts,
			lang: sub.lang === 'en' ? 'en' : 'zh',
			siteUrl,
			unsubUrl,
		});
		return {
			from,
			to: [sub.email],
			reply_to: replyTo,
			subject: built.subject,
			html: built.html,
			text: built.text,
			headers: {
				'List-Unsubscribe': `<${unsubUrl}>`,
				'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
			},
		};
	});

	if (opts.dryRun) {
		console.log(`--- DRY RUN ---`);
		console.log(`Would send ${unsentPosts.length} post(s) to ${payloads.length} subscriber(s).`);
		console.log('Sample subject:', payloads[0].subject);
		console.log(payloads[0].text);
		return;
	}

	if (!resendKey) throw new Error('RESEND_API_KEY is required to send weekly digest.');

	// Resend batch 接口单次最多 100 封
	for (let i = 0; i < payloads.length; i += 95) {
		const chunk = payloads.slice(i, i + 95);
		await sendBatchViaResend(resendKey, chunk);
	}

	await markSentIds(
		siteUrl,
		adminToken,
		unsentPosts.map((p) => p.id),
	);
	console.log(`Sent weekly digest (${unsentPosts.length} post(s)) to ${payloads.length} subscriber(s).`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
