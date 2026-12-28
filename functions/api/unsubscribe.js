/**
 * Cloudflare Pages Function: /api/unsubscribe
 *
 * 支持两种退订方式：
 * 1. GET  /api/unsubscribe?token=...  — 读者点击邮件底部退订链接，直接删除并展示简洁双语确认页
 * 2. POST /api/unsubscribe?token=...  — RFC 8058 邮件客户端原生「一键退订」（List-Unsubscribe-Post）
 */

const SUBSCRIBERS_KEY = 'subscribers:list:v1';

function getKv(env) {
	return env.AI4LAND_SUBSCRIBERS || env.AI4LAND_MESSAGES || null;
}

async function removeByToken(kv, token) {
	if (!kv || !token) return { found: false, email: '' };
	const raw = await kv.get(SUBSCRIBERS_KEY);
	if (!raw) return { found: false, email: '' };
	let list = [];
	try {
		const parsed = JSON.parse(raw);
		if (Array.isArray(parsed)) list = parsed;
	} catch {
		return { found: false, email: '' };
	}

	const hit = list.find((item) => item && item.token === token);
	if (!hit) return { found: false, email: '' };

	const next = list.filter((item) => item && item.token !== token);
	await kv.put(SUBSCRIBERS_KEY, JSON.stringify(next));
	return { found: true, email: hit.email || '', lang: hit.lang || 'zh' };
}

function renderHtml(status) {
	const titleZh = status === 'ok' ? '已退订邮件周报' : '退订链接已失效或已处理';
	const titleEn = status === 'ok' ? 'Unsubscribed' : 'Link expired or already processed';
	const descZh =
		status === 'ok'
			? '你的邮箱已从 AI4LAND 邮件周报列表中移除，之后不会再收到任何推送。'
			: '没有找到对应的订阅记录，可能此前已经退订过了。如有疑问可直接写信至 hanbonju@nju.edu.cn。';
	const descEn =
		status === 'ok'
			? 'Your address has been removed from the AI4LAND weekly digest list. You will not receive further emails.'
			: 'No active subscription matched this link—it may have already been removed.';

	return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${titleZh} · AI4LAND</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px 16px;
      background: #f8f7f4;
      color: #252b31;
      font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', Inter, sans-serif;
      line-height: 1.75;
    }
    .card {
      width: 100%;
      max-width: 480px;
      background: #ffffff;
      border: 1px solid #dcd8ce;
      border-radius: 4px;
      padding: 30px 28px;
    }
    .eyebrow {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      letter-spacing: 0.1em;
      color: #1b5e4a;
      margin-bottom: 10px;
    }
    h1 {
      margin: 0 0 12px;
      font-size: 22px;
      color: #14171a;
      font-family: 'Noto Serif SC', Georgia, serif;
    }
    p {
      margin: 0 0 12px;
      font-size: 14.5px;
      color: #5c656d;
    }
    .en {
      font-size: 13.5px;
      color: #848c93;
      padding-top: 12px;
      border-top: 1px solid #efece5;
    }
    a.home {
      display: inline-block;
      margin-top: 18px;
      padding: 8px 16px;
      border: 1px solid #1b5e4a;
      border-radius: 2px;
      color: #1b5e4a;
      text-decoration: none;
      font-size: 13.5px;
    }
    a.home:hover {
      background: #1b5e4a;
      color: #ffffff;
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="eyebrow">AI4LAND // EMAIL DIGEST</div>
    <h1>${titleZh}</h1>
    <p>${descZh}</p>
    <p class="en"><strong>${titleEn}.</strong> ${descEn}</p>
    <a class="home" href="/">返回 AI4LAND 首页 &rarr;</a>
  </main>
</body>
</html>`;
}

export async function onRequestGet(context) {
	const { env, request } = context;
	const url = new URL(request.url);
	const token = (url.searchParams.get('token') || '').trim();
	const kv = getKv(env);
	const result = await removeByToken(kv, token);

	return new Response(renderHtml(result.found ? 'ok' : 'missing'), {
		status: 200,
		headers: {
			'content-type': 'text/html; charset=utf-8',
			'cache-control': 'no-store',
		},
	});
}

export async function onRequestPost(context) {
	const { env, request } = context;
	const url = new URL(request.url);
	let token = (url.searchParams.get('token') || '').trim();

	if (!token) {
		try {
			const ct = request.headers.get('content-type') || '';
			if (ct.includes('application/json')) {
				const data = await request.json();
				token = String(data.token || '').trim();
			}
		} catch {
			// ignore
		}
	}

	const kv = getKv(env);
	const result = await removeByToken(kv, token);

	return new Response(JSON.stringify({ ok: true, removed: result.found }), {
		status: 200,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'cache-control': 'no-store',
		},
	});
}
