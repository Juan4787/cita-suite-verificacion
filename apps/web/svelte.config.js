import { execSync } from 'node:child_process';
import cloudflareAdapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const isProd = process.env.NODE_ENV === 'production';
const gitRevision = (() => {
	try {
		return execSync('git rev-parse HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
	} catch {
		return '';
	}
})();
const buildVersion = process.env.CITA_BUILD_VERSION?.trim() || process.env.GIT_COMMIT_SHA?.trim() || gitRevision;

if (isProd && !buildVersion) {
	throw new Error('CITA_BUILD_VERSION o GIT_COMMIT_SHA es obligatorio para un build de producción reproducible.');
}

// Cloudflare Workers es el único destino de publicación del candidato comercial.
// Disposable verification must not share a local workerd SQLite directory.
// Keep real bindings emulated; only filesystem persistence is ephemeral in CI.
// https://developers.cloudflare.com/workers/wrangler/api/#getplatformproxy
const adapter = cloudflareAdapter({
 platformProxy: process.env.CITA_VERIFICATION_RUN_ID ? { persist: false } : undefined
});

const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),

	kit: {
		env: {
			dir: '../..'
		},
		adapter,
		version: {
			name: buildVersion || 'development',
			pollInterval: 0
		},
		// Replaced by src/lib/server/platform/cross-site-form.ts, with the same rule and two exact exceptions.
		csrf: { checkOrigin: false },
		csp: isProd
			? {
					mode: 'auto',
					directives: {
						'default-src': ['self'],
						'script-src': ['self', 'https://accounts.google.com', 'https://challenges.cloudflare.com'],
						'style-src': ['self', 'https://fonts.googleapis.com'],
						'style-src-elem': ['self', 'https://fonts.googleapis.com'],
						'style-src-attr': ['unsafe-inline'],
						'font-src': ['self', 'https://fonts.gstatic.com'],
						// The Supabase project of the deployment is added per request (hooks.server.ts).
						'img-src': ['self', 'data:', 'blob:'],
						'connect-src': [
							'self',
							'https://accounts.google.com',
							'https://fonts.googleapis.com',
							'https://fonts.gstatic.com',
							'https://oauth2.googleapis.com',
							'https://www.googleapis.com'
						],
						'frame-src': ['https://accounts.google.com', 'https://challenges.cloudflare.com'],
						'base-uri': ['self'],
						// Los navegadores aplican form-action a toda la cadena de redirects del envío.
						// WhatsApp: los mensajes preparados por el personal son un POST que termina
						// en un redirect, y wa.me pasa por api.whatsapp.com.
						// Mercado Pago ya no hace falta desde el 3-dic-2026: la acción de suscribir
						// lleva al panel de pago de la propia página, y a Mercado Pago se va por un
						// enlace, que form-action no alcanza.
						'form-action': [
							'self',
							'https://wa.me',
							'https://api.whatsapp.com',
							'https://web.whatsapp.com'
						]
					}
			  }
			: undefined
	}
};

export default config;
