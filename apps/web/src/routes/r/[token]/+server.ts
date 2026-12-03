import { logServerFailure } from '$lib/server/platform/logging';
import crypto from 'node:crypto';
import { isValidGoogleReviewUrl } from '$lib/google-reviews';
import { createSupabaseAdminClient } from '$lib/server/platform/supabase';
import { tokens } from '$lib/theme/palette.js';
import type { RequestHandler } from './$types';

const responseHeaders = {
	'cache-control': 'no-store, max-age=0',
	'referrer-policy': 'no-referrer',
	'x-content-type-options': 'nosniff',
	'x-robots-tag': 'noindex, nofollow'
};

const paletteValue = (name: string, dark = false) => {
	const found = tokens.find((token) => token[0] === name);
	if (!found) throw new Error(`Unknown palette token ${name}`);
	return dark ? found[2] : found[1];
};

const unavailableHtml = () =>
	`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
	`<meta name="color-scheme" content="light dark"><title>Enlace no disponible</title>` +
	`<style>body{margin:0;min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:24px 16px;font-family:system-ui,-apple-system,sans-serif;background:${paletteValue('--bg')};color:${paletteValue('--text')};}` +
	`.card{width:100%;max-width:440px;background:${paletteValue('--surface')};border:1px solid ${paletteValue('--border')};border-radius:16px;padding:24px;box-sizing:border-box;}` +
	`h1{margin:0 0 10px;font-size:22px;line-height:1.3;}p{margin:0;font-size:16px;line-height:1.55;color:${paletteValue('--text-muted')};}` +
	`@media (prefers-color-scheme:dark){body{background:${paletteValue('--bg', true)};color:${paletteValue('--text', true)};}` +
	`.card{background:${paletteValue('--surface', true)};border-color:${paletteValue('--border-strong', true)};}` +
	`p{color:${paletteValue('--text-muted', true)};}}</style></head>` +
	`<body><main class="card"><h1>Este enlace ya no está disponible</h1>` +
	`<p>Este enlace para compartir tu opinión ya no está disponible o ya venció.</p></main></body></html>`;

const unavailable = () =>
	new Response(unavailableHtml(), {
		status: 404,
		headers: { ...responseHeaders, 'content-type': 'text/html; charset=utf-8' }
	});

export const GET: RequestHandler = async ({ params, fetch }) => {
	const token = params.token.trim();
	if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return unavailable();

	try {
		const supabase = await createSupabaseAdminClient('odonto', fetch);
		const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
		const { data, error } = await supabase
			.rpc('record_google_review_click', {
				target_click_token_hash: tokenHash,
				click_time: new Date().toISOString()
			})
			.maybeSingle();
		if (error) throw error;

		const result = data as { review_url: string } | null;
		const reviewUrl = String(result?.review_url ?? '').trim();
		if (!isValidGoogleReviewUrl(reviewUrl)) return unavailable();

		return new Response(null, {
			status: 303,
			headers: { ...responseHeaders, location: reviewUrl }
		});
	} catch (error) {
		logServerFailure('Error abriendo enlace de reseña', {
			code: error instanceof Error ? error.message.slice(0, 120) : 'unknown'
		});
		return unavailable();
	}
};
