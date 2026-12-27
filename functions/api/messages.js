/**
 * Cloudflare Pages Function: /api/messages
 *
 * 绑定说明（在 Cloudflare Pages -> Settings -> Functions / Variables 中设置）：
 * - KV Namespace Binding: AI4LAND_MESSAGES（必填，用于持久化站内留言）
 * - Environment Variable (可选，二选一即可开启邮件通知)：
 *     WEB3FORMS_KEY  — https://web3forms.com 免费领取的 Access Key（填 hanbonju@nju.edu.cn）
 *     RESEND_API_KEY — 或 Resend API Key（可选，需配合 NOTIFY_FROM）
 * - Environment Variable (可选，用于命令行查看私密留言或回复留言)：
 *     ADMIN_TOKEN    — 自定义管理口令
 */

const LIST_KEY = 'messages:list:v1';
const MAX_MESSAGES = 300;
const RATE_WINDOW_SEC = 60;

const ALLOWED_TOPICS = new Set(['topic', 'feedback', 'tool', 'collab']);
const TOPIC_LABELS = {
	topic: '想了解什么',
	feedback: '评价与反馈',
	tool: '工具与模板需求',
	collab: '学术交流与合作',
};

function jsonResponse(payload, status = 200) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'cache-control': 'no-store',
		},
	});
}

function cleanText(input, maxLen) {
	if (typeof input !== 'string') return '';
	return input.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function sanitizePublicItem(item) {
	return {
		id: item.id,
		topic: item.topic,
		name: item.name,
		message: item.message,
		createdAt: item.createdAt,
		reply: item.reply || '',
		repliedAt: item.repliedAt || '',
	};
}

async function readAllMessages(kv) {
	const raw = await kv.get(LIST_KEY);
	if (!raw) return [];
	try {
		const arr = JSON.parse(raw);
		return Array.isArray(arr) ? arr : [];
	} catch {
		return [];
	}
}

async function sendEmailNotification(env, record) {
	const topicZh = TOPIC_LABELS[record.topic] || record.topic;
	const visZh = record.isPublic ? '公开留言墙' : '仅作者可见（私密）';
	const subject = `[AI4LAND 留言] ${topicZh} · ${record.name}`;
	const bodyLines = [
		`类型：${topicZh}`,
		`可见性：${visZh}`,
		`称呼：${record.name}`,
		`联系邮箱：${record.email || '（未留）'}`,
		`时间：${record.createdAt}`,
		'',
		'留言内容：',
		record.message,
	].join('\n');

	// 优先走 Web3Forms（免费、免配置发件域名）
	if (env.WEB3FORMS_KEY) {
		try {
			await fetch('https://api.web3forms.com/submit', {
				method: 'POST',
				headers: { 'content-type': 'application/json', accept: 'application/json' },
				body: JSON.stringify({
					access_key: env.WEB3FORMS_KEY,
					subject,
					from_name: `AI4LAND Guestbook (${record.name})`,
					replyto: record.email || undefined,
					message: bodyLines,
				}),
			});
			return true;
		} catch {
			return false;
		}
	}

	// 备选走 Resend
	if (env.RESEND_API_KEY) {
		try {
			await fetch('https://api.resend.com/emails', {
				method: 'POST',
				headers: {
					'content-type': 'application/json',
					authorization: `Bearer ${env.RESEND_API_KEY}`,
				},
				body: JSON.stringify({
					from: env.NOTIFY_FROM || 'AI4LAND <noreply@ai4land.org>',
					to: [env.NOTIFY_TO || 'hanbonju@nju.edu.cn'],
					reply_to: record.email || undefined,
					subject,
					text: bodyLines,
				}),
			});
			return true;
		} catch {
			return false;
		}
	}

	return false;
}

export async function onRequestGet(context) {
	const { env, request } = context;
	const kv = env.AI4LAND_MESSAGES;

	if (!kv) {
		return jsonResponse({
			configured: false,
			messages: [],
		});
	}

	const url = new URL(request.url);
	const wantAdmin = url.searchParams.get('admin') === '1';
	const token = request.headers.get('x-admin-token') || '';
	const isAdmin = wantAdmin && Boolean(env.ADMIN_TOKEN) && token === env.ADMIN_TOKEN;

	const all = await readAllMessages(kv);
	if (isAdmin) {
		return jsonResponse({ configured: true, count: all.length, messages: all });
	}

	const publicList = all.filter((item) => item.isPublic !== false).map(sanitizePublicItem);
	return jsonResponse({
		configured: true,
		count: publicList.length,
		messages: publicList,
	});
}

export async function onRequestPost(context) {
	const { env, request } = context;
	const kv = env.AI4LAND_MESSAGES;

	if (!kv) {
		return jsonResponse(
			{
				ok: false,
				configured: false,
				error: '留言存储尚未在 Cloudflare 后台绑定 KV（AI4LAND_MESSAGES）。',
			},
			503
		);
	}

	let body;
	try {
		body = await request.json();
	} catch {
		return jsonResponse({ ok: false, error: '请求格式不正确。' }, 400);
	}

	// 蜜罐反垃圾：隐藏字段非空时静默假装成功，不落库
	if (body.website && String(body.website).trim() !== '') {
		return jsonResponse({ ok: true, item: null });
	}

	const topic = ALLOWED_TOPICS.has(body.topic) ? body.topic : 'feedback';
	const name = cleanText(body.name, 40) || '匿名访客';
	const email = cleanText(body.email, 120);
	const message = cleanText(body.message, 1500);
	const isPublic = body.isPublic !== false;

	if (message.length < 4) {
		return jsonResponse({ ok: false, error: '留言内容请至少写四个字。' }, 400);
	}
	if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		return jsonResponse({ ok: false, error: '联系邮箱格式看起来不太对，请检查一下。' }, 400);
	}

	// 同一 IP 60 秒频控，防止刷屏
	const ip = request.headers.get('cf-connecting-ip') || 'unknown';
	if (ip !== 'unknown') {
		const rateKey = `rate:${ip}`;
		const recent = await kv.get(rateKey);
		if (recent) {
			return jsonResponse({ ok: false, error: '提交太快了，请稍等一分钟再试。' }, 429);
		}
		await kv.put(rateKey, '1', { expirationTtl: RATE_WINDOW_SEC });
	}

	const record = {
		id: `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
		topic,
		name,
		email,
		message,
		isPublic,
		createdAt: new Date().toISOString(),
		reply: '',
		repliedAt: '',
	};

	const all = await readAllMessages(kv);
	const next = [record, ...all].slice(0, MAX_MESSAGES);
	await kv.put(LIST_KEY, JSON.stringify(next));

	// 异步触发邮件通知，不影响响应速度
	if (typeof context.waitUntil === 'function') {
		context.waitUntil(sendEmailNotification(env, record));
	} else {
		await sendEmailNotification(env, record);
	}

	return jsonResponse({
		ok: true,
		notified: Boolean(env.WEB3FORMS_KEY || env.RESEND_API_KEY),
		item: isPublic ? sanitizePublicItem(record) : null,
	});
}

export async function onRequestPatch(context) {
	const { env, request } = context;
	const kv = env.AI4LAND_MESSAGES;
	const token = request.headers.get('x-admin-token') || '';

	if (!kv || !env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) {
		return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
	}

	let body;
	try {
		body = await request.json();
	} catch {
		return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
	}

	const id = cleanText(body.id, 60);
	if (!id) return jsonResponse({ ok: false, error: 'Missing id' }, 400);

	const all = await readAllMessages(kv);
	if (body.delete === true) {
		const filtered = all.filter((m) => m.id !== id);
		await kv.put(LIST_KEY, JSON.stringify(filtered));
		return jsonResponse({ ok: true, deleted: id });
	}

	const idx = all.findIndex((m) => m.id === id);
	if (idx === -1) return jsonResponse({ ok: false, error: 'Not found' }, 404);

	if (typeof body.reply === 'string') {
		all[idx].reply = cleanText(body.reply, 1500);
		all[idx].repliedAt = new Date().toISOString();
	}
	if (typeof body.isPublic === 'boolean') {
		all[idx].isPublic = body.isPublic;
	}

	await kv.put(LIST_KEY, JSON.stringify(all));
	return jsonResponse({ ok: true, item: all[idx] });
}
