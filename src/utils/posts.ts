export interface ReadingStats {
	minutes: number;
	chars: number;
}

export function estimateReadingStats(rawBody: string | undefined): ReadingStats {
	if (!rawBody) return { minutes: 3, chars: 900 };
	const clean = rawBody
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/`[^`]*`/g, ' ')
		.replace(/[#>*_\-\[\]\(\)|]/g, ' ');
	const cjkCount = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
	const latinWords = (clean.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
	const effectiveUnits = cjkCount + latinWords * 1.4;
	const minutes = Math.max(1, Math.round(effectiveUnits / 360));
	return {
		minutes,
		chars: cjkCount + latinWords,
	};
}

export function formatIsoDate(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}.${m}.${d}`;
}
