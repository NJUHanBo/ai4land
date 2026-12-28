/**
 * Cloudflare Pages Function: /api/subscribe
 *
 * 绑定与环境变量说明（Cloudflare Pages -> Settings -> Bindings / Variables）：
 * - KV Namespace Binding:
 *     优先使用 AI4LAND_SUBSCRIBERS，若未单独建命名空间则自动复用已有的 AI4LAND_MESSAGES。
 * - Secrets / Environment Variables:
 *     RESEND_API_KEY — Resend API Key（可选，配置后新订阅立刻发一封含一键退订链接的欢迎信）
 *     DIGEST_FROM    — 发件人地址，默认 'AI4LAND <digest@ai4land.org>'
 *     ADMIN_TOKEN    — 与 /api/messages 共用，用于 GitHub Actions 周报脚本拉取订阅名单及同步已发文章 ID
 */

const SUBSCRIBERS_KEY = 'subscribers:list:v1';
const SENT_IDS_KEY = 'digest:sent_ids:v1';
const MAX_SUBSCRIBERS = 5000;
const RATE_WINDOW_SEC = 60;

function jsonResponse(payload, status = 200) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'cache-control': 'no-store',
		},
	});
}

function getKv(env) {
	return env.AI4LAND_SUBSCRIBERS || env.AI4LAND_MESSAGES || null;
}

function cleanEmail(input) {
	if (typeof input !== 'string') return '';
	return input.trim().toLowerCase().slice(0, 160);
}

function isValidEmail(email) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function generateToken() {
	const bytes = new Uint8Array(24);
	crypto.getRandomValues(bytes);
	return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function readSubscribers(kv) {
	const raw = await kv.get(SUBSCRIBERS_KEY);
	if (!raw) return [];
	try {
		const arr = JSON.parse(raw);
		return Array.isArray(arr) ? arr : [];
	} catch {
		return [];
	}
}

async function readSentIds(kv) {
	const raw = await kv.get(SENT_IDS_KEY);
	if (!raw) return [];
	try {
		const arr = JSON.parse(raw);
		return Array.isArray(arr) ? arr : [];
	} catch {
		return [];
	}
}

async function sendWelcomeEmail(env, subscriber, siteOrigin) {
	if (!env.RESEND_API_KEY) return { ok: false, error: 'RESEND_API_KEY not configured' };

	const isEn = subscriber.lang === 'en';
	const unsubUrl = `${siteOrigin}/api/unsubscribe?token=${encodeURIComponent(subscriber.token)}`;
	const from = env.DIGEST_FROM || env.NOTIFY_FROM || 'AI4LAND <digest@ai4land.org>';

	const subject = isEn
		? 'Subscribed to AI4LAND Weekly Digest'
		: '已订阅 AI4LAND 邮件周报';

	const text = isEn
		? [
				'Thanks for subscribing to AI4LAND (https://ai4land.org).',
				'',
				'You will receive at most one email per week when new research notes or open-source kits are published. If nothing new is posted that week, we stay quiet.',
				'',
				`Unsubscribe anytime with one click: ${unsubUrl}`,
			].join('\n')
		: [
				'感谢订阅 AI4LAND（https://ai4land.org）。',
				'',
				'之后每周有新文章或开源工具更新时，会汇总成一封邮件发给你；如果当周没有更新，就不会打扰。',
				'',
				`如果这不是你本人操作，或以后想取消订阅，点此一键退订：${unsubUrl}`,
			].join('\n');

	const html = isEn
		? `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px 16px;background:#f8f7f4;color:#252b31;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;line-height:1.7;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #dcd8ce;border-radius:4px;padding:28px 26px;">
    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.1em;color:#1b5e4a;margin-bottom:10px;">AI4LAND // WEEKLY DIGEST</div>
    <h1 style="margin:0 0 14px;font-size:20px;color:#14171a;font-family:Georgia,serif;">You're subscribed</h1>
    <p style="margin:0 0 14px;font-size:15px;">Thanks for subscribing to <a href="https://ai4land.org" style="color:#1b5e4a;">AI4LAND</a>. Whenever new research notes or open-source kits are published, you will receive a single weekly digest.</p>
    <p style="margin:0 0 22px;font-size:14px;color:#5c656d;">No new posts means no email. You can leave anytime with one click.</p>
    <div style="padding-top:16px;border-top:1px solid #dcd8ce;font-size:12px;color:#848c93;">
      Not you, or want to stop receiving updates? <a href="${unsubUrl}" style="color:#1b5e4a;">One-click unsubscribe</a>.
    </div>
  </div>
</body>
</html>`
		: `<!doctype html>
<html lang="zh-CN">
<body style="margin:0;padding:24px 16px;background:#f8f7f4;color:#252b31;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans SC',sans-serif;line-height:1.8;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #dcd8ce;border-radius:4px;padding:28px 26px;">
    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.1em;color:#1b5e4a;margin-bottom:10px;">AI4LAND // 邮件周报</div>
    <h1 style="margin:0 0 14px;font-size:20px;color:#14171a;font-family:'Noto Serif SC',Georgia,serif;">订阅已生效</h1>
    <p style="margin:0 0 14px;font-size:15px;">感谢订阅 <a href="https://ai4land.org" style="color:#1b5e4a;">AI4LAND</a>。每周有新研究笔记或开源工具更新时，会整理成一封简洁的周报发到你的邮箱；当周没有更新就不发信。</p>
    <p style="margin:0 0 22px;font-size:14px;color:#5c656d;">如果你用的是 QQ 邮箱并在微信里开启了邮箱提醒，新周报也会顺带出现在微信里。</p>
    <div style="padding-top:16px;border-top:1px solid #dcd8ce;font-size:12px;color:#848c93;">
      如果不是你本人订阅，或以后不想再收，随时可点此<a href="${unsubUrl}" style="color:#1b5e4a;">一键退订</a>。
    </div>
  </div>
</body>
</html>`;

	try {
		const res = await fetch('https://api.resend.com/emails', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				authorization: `Bearer ${env.RESEND_API_KEY}`,
			},
			body: JSON.stringify({
				from,
				to: [subscriber.email],
				reply_to: env.DIGEST_REPLY_TO || 'hanbonju@nju.edu.cn',
				subject,
				text,
				html,
				headers: {
					'List-Unsubscribe': `<${unsubUrl}>`,
					'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
				},
			}),
		});
		if (!res.ok) {
			const detail = await res.text().catch(() => '');
			return { ok: false, error: `Resend HTTP ${res.status}: ${detail.slice(0, 200)}` };
		}
		return { ok: true };
	} catch (err) {
		return { ok: false, error: String(err?.message || err) };
	}
}

export async function onRequestGet(context) {
	const { env, request } = context;
	const kv = getKv(env);
	const token = request.headers.get('x-admin-token') || '';
	const isAdmin = Boolean(env.ADMIN_TOKEN) && token === env.ADMIN_TOKEN;

	if (!kv) {
		return jsonResponse({ configured: false, count: 0 });
	}

	const all = await readSubscribers(kv);
	const active = all.filter((s) => s.status === 'active');

	if (!isAdmin) {
		return jsonResponse({ configured: true, count: active.length });
	}

	const sentIds = await readSentIds(kv);
	return jsonResponse({
		configured: true,
		count: active.length,
		subscribers: active,
		sentIds,
	});
}

export async function onRequestPost(context) {
	const { env, request } = context;
	const kv = getKv(env);

	if (!kv) {
		return jsonResponse(
			{
				ok: false,
				configured: false,
				error: '订阅存储尚未在 Cloudflare 后台绑定 KV。',
				errorEn: 'Subscription storage (KV) is not configured yet.',
			},
			503,
		);
	}

	let body;
	try {
		body = await request.json();
	} catch {
		return jsonResponse(
			{ ok: false, error: '请求格式不正确。', errorEn: 'Invalid request payload.' },
			400,
		);
	}

	// 蜜罐防机器人：隐藏字段非空时静默假装成功
	if (body.website && String(body.website).trim() !== '') {
		return jsonResponse({ ok: true, alreadySubscribed: false });
	}

	const email = cleanEmail(body.email);
	const lang = body.lang === 'en' ? 'en' : 'zh';

	if (!isValidEmail(email)) {
		return jsonResponse(
			{
				ok: false,
				error: '邮箱格式看起来不太对，请检查一下。',
				errorEn: 'Please enter a valid email address.',
			},
			400,
		);
	}

	const ip = request.headers.get('cf-connecting-ip') || 'unknown';
	if (ip !== 'unknown') {
		const rateKey = `subrate:${ip}`;
		const recent = await kv.get(rateKey);
		if (recent) {
			return jsonResponse(
				{
					ok: false,
					error: '提交太快了，请稍等一分钟再试。',
					errorEn: 'Too many requests. Please wait a minute and try again.',
				},
				429,
			);
		}
		await kv.put(rateKey, '1', { expirationTtl: RATE_WINDOW_SEC });
	}

	const all = await readSubscribers(kv);
	const existingIdx = all.findIndex((s) => s.email === email);
	const now = new Date().toISOString();

	if (existingIdx !== -1 && all[existingIdx].status === 'active') {
		// 如果语言偏好有变化，顺手更新
		if (all[existingIdx].lang !== lang) {
			all[existingIdx].lang = lang;
			all[existingIdx].updatedAt = now;
			await kv.put(SUBSCRIBERS_KEY, JSON.stringify(all));
		}
		return jsonResponse({
			ok: true,
			alreadySubscribed: true,
			welcomed: false,
		});
	}

	const record = {
		email,
		lang,
		status: 'active',
		token: generateToken(),
		createdAt: now,
		updatedAt: now,
	};

	let next;
	if (existingIdx !== -1) {
		all[existingIdx] = record;
		next = all;
	} else {
		if (all.length >= MAX_SUBSCRIBERS) {
			return jsonResponse(
				{
					ok: false,
					error: '当前订阅人数已达上限，请联系作者。',
					errorEn: 'Subscriber list has reached capacity.',
				},
				503,
			);
		}
		next = [record, ...all];
	}

	await kv.put(SUBSCRIBERS_KEY, JSON.stringify(next));

	const siteOrigin = new URL(request.url).origin || 'https://ai4land.org';
	const welcomeResult = await sendWelcomeEmail(env, record, siteOrigin);

	return jsonResponse({
		ok: true,
		alreadySubscribed: false,
		welcomed: welcomeResult.ok,
		...(welcomeResult.error ? { welcomeNote: welcomeResult.error } : {}),
	});
}

export async function onRequestPatch(context) {
	const { env, request } = context;
	const kv = getKv(env);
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

	// 记录已通过周报发送过的文章 ID，避免重复推送
	if (Array.isArray(body.addSentIds)) {
		const prev = await readSentIds(kv);
		const merged = Array.from(
			new Set([
				...prev,
				...body.addSentIds.map((x) => String(x || '').trim()).filter(Boolean),
			]),
		);
		await kv.put(SENT_IDS_KEY, JSON.stringify(merged));
		return jsonResponse({ ok: true, sentIds: merged });
	}

	// 管理员按邮箱删除订阅者
	if (typeof body.removeEmail === 'string') {
		const target = cleanEmail(body.removeEmail);
		const all = await readSubscribers(kv);
		const filtered = all.filter((s) => s.email !== target);
		await kv.put(SUBSCRIBERS_KEY, JSON.stringify(filtered));
		return jsonResponse({ ok: true, removed: all.length - filtered.length });
	}

	return jsonResponse({ ok: false, error: 'No supported action provided.' }, 400);
}
