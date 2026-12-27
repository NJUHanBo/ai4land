// Cloudflare Pages Functions middleware: attach a lightweight edge geo-language hint cookie
// without altering caching for static assets or overriding the visitor's manual choice.

const ZH_COUNTRIES = new Set(['CN', 'HK', 'MO', 'TW']);

export async function onRequest(context) {
	const response = await context.next();
	const contentType = response.headers.get('content-type') || '';
	if (!contentType.includes('text/html')) {
		return response;
	}

	const country = (
		context.request.cf?.country ||
		context.request.headers.get('cf-ipcountry') ||
		''
	).toUpperCase();

	if (!country || country === 'XX' || country === 'T1') {
		return response;
	}

	const geoLang = ZH_COUNTRIES.has(country) ? 'zh' : 'en';
	const headers = new Headers(response.headers);
	headers.append(
		'Set-Cookie',
		`hanbo-geo=${geoLang}; Path=/; Max-Age=86400; SameSite=Lax; Secure`,
	);

	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}
