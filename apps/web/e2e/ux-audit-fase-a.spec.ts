import { test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { must } from './helpers/fixture-db';
import { layoutIssues, type LayoutIssue } from './helpers/layout-usability';
import { ownedAppointmentFixture } from './helpers/owned-appointment-fixture';
import { loginWithSharedSession } from './helpers/shared-auth';
import { chooseTheme, contrastViolations, type ContrastViolation } from './helpers/theme';

/**
 * Fase A — Medición informativa de auditoría UX (plan docs/plans/auditoria-experiencia-de-uso.md §6 paso 6).
 *
 * IMPORTANTE: en la Fase A esta suite INFORMA y NO APRUEBA (nunca falla una publicación).
 * Adjunta todas las mediciones reales en JSON (`ux-audit-fase-a-report.json`) y capturas JPEG acotadas
 * para inspección visual a ojo en `.verification/auditoria-experiencia-de-uso/fase-a/`.
 * Cada hallazgo confirmado pasa a prueba obligatoria al corregirse en Fase B o Fase C.
 */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const ALL_26_RESOLUTIONS = [
	[320, 568], [344, 882], [360, 740], [375, 667], [390, 844], [412, 915], [430, 932], [540, 720], [600, 960],
	[568, 320], [667, 375], [844, 390], [932, 430], [1024, 600],
	[768, 1024], [820, 1180], [912, 1368], [1024, 768], [1180, 820],
	[1280, 720], [1366, 768], [1440, 900], [1536, 864], [1600, 900], [1920, 1080], [2560, 1440]
] as const;

const CONTROLS = ['a', 'button', 'input:not(.ux-native-source):not(.sr-only):not([type="hidden"])', 'textarea', '.ux-control-trigger']
	.map((control) => `main ${control}:visible`)
	.join(', ');

type TouchTargetFinding = {
	screen: string;
	viewport: string;
	tag: string;
	text: string;
	width: number;
	height: number;
	kind: 'below-44-patient-or-primary' | 'below-24-any';
};

type FontFinding = {
	screen: string;
	tag: string;
	fontSize: number;
	text: string;
	kind: 'below-14' | 'body-below-16' | 'key-info-below-16';
};

type AxeFinding = {
	screen: string;
	mode: string;
	id: string;
	impact: string | null;
	help: string;
	nodes: number;
	targets: string[];
};

type FoldFinding = {
	screen: string;
	viewport: string;
	hasDateAboveFold: boolean;
	hasDepositAboveFold: boolean;
	dateBottom: number | null;
	depositBottom: number | null;
	primaryCtaBottom: number | null;
};

async function runFullAxe(page: Page, screen: string, mode: string): Promise<AxeFinding[]> {
	if (!(await page.evaluate(() => 'axe' in window))) {
		await page.evaluate(`${axeSource}\n;true`);
	}
	const raw = await page.evaluate(async () => {
		const axe = (
			window as unknown as {
				axe: {
					run: (
						context: unknown,
						options: unknown
					) => Promise<{
						violations: Array<{
							id: string;
							impact: string | null;
							help: string;
							nodes: Array<{ target: unknown[] }>;
						}>;
					}>;
				};
			}
		).axe;
		const res = await axe.run(document, {
			runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
		});
		return res.violations.map((v) => ({
			id: v.id,
			impact: v.impact,
			help: v.help,
			nodes: v.nodes.length,
			targets: v.nodes.slice(0, 5).map((n) => n.target.map(String).join(' '))
		}));
	});
	return raw.map((v) => ({ screen, mode, ...v }));
}

async function measureTouchTargets(page: Page, screen: string, viewport: string, isPatientScreen: boolean): Promise<TouchTargetFinding[]> {
	return page.evaluate(
		({ screen, viewport, isPatientScreen }) => {
			const findings: TouchTargetFinding[] = [];
			const els = document.querySelectorAll('main a, main button, main summary, main input:not([type="hidden"]):not(.sr-only):not(.ux-native-source), main [role="button"], nav a, nav button');
			for (const el of els) {
				if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
				const rect = el.getBoundingClientRect();
				if (rect.width <= 1 || rect.height <= 1) continue;
				const tag = el.tagName.toLowerCase();
				const style = getComputedStyle(el);
				// WCAG 2.5.8 inline exception: anchor inside a text paragraph
				const isInlineLink = tag === 'a' && style.display === 'inline' && Boolean(el.closest('p, li, dd'));
				if (isInlineLink) continue;
				const w = Math.round(rect.width);
				const h = Math.round(rect.height);
				const text = (el.textContent?.trim() || el.getAttribute('aria-label') || el.getAttribute('name') || '').slice(0, 60);
				const isPrimary = el.classList.contains('ux-btn-primary') || (tag === 'button' && (el as HTMLButtonElement).type === 'submit');
				if (w < 24 || h < 24) {
					findings.push({ screen, viewport, tag, text, width: w, height: h, kind: 'below-24-any' });
				} else if ((isPatientScreen || isPrimary) && (w < 44 || h < 44)) {
					findings.push({ screen, viewport, tag, text, width: w, height: h, kind: 'below-44-patient-or-primary' });
				}
			}
			return findings;
		},
		{ screen, viewport, isPatientScreen }
	);
}

async function measurePatientFonts(page: Page, screen: string): Promise<FontFinding[]> {
	return page.evaluate((screen) => {
		const findings: FontFinding[] = [];
		const seen = new Set<string>();
		const keyPattern = /(\$\s*\d|\d{1,2}:\d{2}|vence|lunes|martes|miércoles|jueves|viernes|sábado|domingo|\d+\s*horas?)/i;
		const walker = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			const text = node.textContent?.trim() ?? '';
			if (text.length < 2) continue;
			const parent = node.parentElement;
			if (!parent || parent.closest('script, style, svg, noscript, .sr-only')) continue;
			if (!parent.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
			const style = getComputedStyle(parent);
			const fs = parseFloat(style.fontSize);
			if (!Number.isFinite(fs)) continue;
			const tag = parent.tagName.toLowerCase();
			const sample = text.slice(0, 70);
			const dedupe = `${tag}:${Math.round(fs * 10)}:${sample}`;
			if (seen.has(dedupe)) continue;
			if (fs < 13.95) {
				seen.add(dedupe);
				findings.push({ screen, tag, fontSize: Math.round(fs * 10) / 10, text: sample, kind: 'below-14' });
			} else if (fs < 15.95 && keyPattern.test(text)) {
				seen.add(dedupe);
				findings.push({ screen, tag, fontSize: Math.round(fs * 10) / 10, text: sample, kind: 'key-info-below-16' });
			} else if (fs < 15.95 && tag === 'p' && text.length >= 25) {
				seen.add(dedupe);
				findings.push({ screen, tag, fontSize: Math.round(fs * 10) / 10, text: sample, kind: 'body-below-16' });
			}
		}
		return findings;
	}, screen);
}

async function measureAboveFold(page: Page, screen: string): Promise<FoldFinding> {
	return page.evaluate((screen) => {
		const vh = window.innerHeight;
		const dateEl = document.querySelector('main dd, main [data-appointment-date], main time, main h1, main p');
		const depositEl = document.querySelector('[data-deposit-card], [data-deposit-notice]');
		const ctaEl = document.querySelector('main .ux-btn-primary');
		const bottomOf = (el: Element | null) => (el ? Math.round(el.getBoundingClientRect().bottom) : null);
		const dateBottom = bottomOf(dateEl);
		const depositBottom = bottomOf(depositEl);
		const primaryCtaBottom = bottomOf(ctaEl);
		return {
			screen,
			viewport: `${window.innerWidth}x${vh}`,
			hasDateAboveFold: dateBottom !== null && dateBottom <= vh,
			hasDepositAboveFold: depositBottom !== null && depositBottom <= vh,
			dateBottom,
			depositBottom,
			primaryCtaBottom
		};
	}, screen);
}

test('@ux-audit-fase-a medición informativa completa de criterios UX, accesibilidad, resoluciones y capturas', async ({ page, browserName }, info) => {
	test.setTimeout(1_200_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
	const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
	const biz = await must(f.admin.from('businesses').select('slug, timezone').eq('id', f.businessId).single());

	const prevDepositPolicy = f.sql(
		`select coalesce((select row_to_json(dp)::text from public.deposit_policies dp where dp.business_id='${f.businessId}'), 'null');`
	);
	const prevAutomation = f.sql('select enabled::text from private.deposit_automation where singleton;');

	const patientId = randomUUID();
	const aptPendingId = randomUUID();
	const aptPendingToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const aptReportedId = randomUUID();
	const aptReportedToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const integrationId = randomUUID();
	const integrationKey = randomUUID().replaceAll('-', '');

	const layoutFindings: Array<LayoutIssue & { screen: string; mode: string; viewport: string }> = [];
	const contrastFindings: Array<ContrastViolation & { screen: string; mode: string; viewport: string }> = [];
	const axeFindings: AxeFinding[] = [];
	const touchFindings: TouchTargetFinding[] = [];
	const fontFindings: FontFinding[] = [];
	const foldFindings: FoldFinding[] = [];
	const zoomFindings: Array<{ screen: string; overflow: number; clippedControls: number }> = [];
	const screensCovered: string[] = [];

	const takeShot = async (name: string) => {
		if (browserName !== 'chromium') return; // Capturas a ojo en Chromium; mediciones completas en los 3 motores
		await page.screenshot({
			path: info.outputPath(`${name}.jpg`),
			type: 'jpeg',
			quality: 55,
			fullPage: false
		});
	};

	try {
		f.sql(`begin;
			update private.deposit_automation set enabled = true where singleton;
			insert into public.deposit_policies(
				business_id, enabled, auto_cancel_enabled, amount_mode, fixed_amount,
				request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
				expiring_reminder_hours, deposit_credit_cutoff_hours, transfer_details, applies_to_manual
			) values (
				'${f.businessId}', true, true, 'fixed', 40000,
				7, 168, 24, 48, 24, 48, 'Alias ux.audit.prueba — Titular Consultorio', true
			) on conflict (business_id) do update set
				enabled = excluded.enabled, auto_cancel_enabled = excluded.auto_cancel_enabled,
				amount_mode = excluded.amount_mode, fixed_amount = excluded.fixed_amount,
				request_days = excluded.request_days, deadline_hours = excluded.deadline_hours,
				min_payment_hours = excluded.min_payment_hours, late_booking_payment_hours = excluded.late_booking_payment_hours,
				expiring_reminder_hours = excluded.expiring_reminder_hours, deposit_credit_cutoff_hours = excluded.deposit_credit_cutoff_hours,
				transfer_details = excluded.transfer_details, applies_to_manual = excluded.applies_to_manual;
			insert into public.booking_integrations(
				id, business_id, public_key, name, theme, is_active, is_default,
				allowed_origins, allowed_service_ids, allowed_professional_ids,
				allowed_modalities, video_instructions, intake_schema, modality_windows
			) values (
				'${integrationId}', '${f.businessId}', '${integrationKey}', 'Auditoría UX Natalia', 'natalia', true, false,
				array['https://ux-audit.example.test'], array['${link.service_id}'::uuid], array['${link.professional_id}'::uuid],
				array['in_person', 'video'], 'Enlace de videollamada: https://meet.google.com/abc-defg-hij', '[]'::jsonb, '[]'::jsonb
			);
			insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, email)
			values ('${patientId}', '${f.businessId}', '${owner.user_id}', 'Marta Lucía Benítez', '3415557700', '+5493415557700', 'marta.benitez@example.test');
			insert into public.appointments(
				id, business_id, patient_id, service_id, professional_id,
				starts_at, ends_at, blocking_starts_at, blocking_ends_at,
				status, source, confirmation_token,
				service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot, patient_name_at_booking
			) values
				('${aptPendingId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 now() + interval '10 days', now() + interval '10 days 1 hour', now() + interval '10 days', now() + interval '10 days 1 hour',
				 'reserved', 'manual', '${aptPendingToken}', '${service.name.replaceAll("'", "''")}', '${professional.name.replaceAll("'", "''")}', ${service.duration_minutes}, 'Marta Lucía Benítez'),
				('${aptReportedId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 now() + interval '12 days', now() + interval '12 days 1 hour', now() + interval '12 days', now() + interval '12 days 1 hour',
				 'reserved', 'manual', '${aptReportedToken}', '${service.name.replaceAll("'", "''")}', '${professional.name.replaceAll("'", "''")}', ${service.duration_minutes}, 'Marta Lucía Benítez');
			update public.appointment_deposits
			set patient_payment_notice_at = now() - interval '25 minutes',
				auto_cancel = false,
				auto_cancel_suppressed_by_payment_notice = true
			where appointment_id = '${aptReportedId}';
			commit;`);

		// 1. Pantallas de PACIENTE (P1) — incluye tema de Natalia, modo claro y modo oscuro
		const patientScreens: Array<{ name: string; url: string; modes: Array<'light' | 'dark'>; full26?: boolean; isEmbed?: boolean }> = [
			{ name: 'p1-embed-natalia-inicio', url: `${origin}/embed/v1/${integrationKey}`, modes: ['light', 'dark'], full26: true, isEmbed: true },
			{ name: 'p2-reservar-directo', url: `${origin}/reservar/${biz.slug}`, modes: ['light', 'dark'], full26: false },
			{ name: 'p3-turno-sena-pendiente', url: `${origin}/turno/${aptPendingToken}`, modes: ['light', 'dark'], full26: true },
			{ name: 'p3-turno-ya-transferi', url: `${origin}/turno/${aptReportedToken}`, modes: ['light', 'dark'], full26: false },
			{ name: 'p3-embed-turno-natalia', url: `${origin}/embed/v1/${integrationKey}/turno/${aptPendingToken}`, modes: ['light', 'dark'], full26: true, isEmbed: true },
			{ name: 'p3-gestion-turno', url: `${origin}/gestion/${aptPendingToken}`, modes: ['light', 'dark'], full26: true },
			{ name: 'p3-turno-informacion', url: `${origin}/turno/${aptPendingToken}/informacion`, modes: ['light', 'dark'], full26: true },
			{ name: 'p4-reprogramar', url: `${origin}/turno/${aptPendingToken}?accion=reprogramar`, modes: ['light', 'dark'], full26: true },
			{ name: 'p4-cancelar', url: `${origin}/turno/${aptPendingToken}?accion=cancelar`, modes: ['light', 'dark'], full26: true },
			{ name: 'p6-baja-invalida', url: `${origin}/correo/baja/token-invalido-auditoria-ux`, modes: ['light', 'dark'], full26: true },
			{ name: 'p8-error-404', url: `${origin}/pagina-que-no-existe-auditoria`, modes: ['light', 'dark'], full26: true }
		];

		for (const item of patientScreens) {
			screensCovered.push(item.name);
			for (const mode of item.modes) {
				const targetUrl = item.isEmbed
					? `${item.url}${item.url.includes('?') ? '&' : '?'}color_mode=${mode}`
					: item.url;
				if (!item.isEmbed) await chooseTheme(page, mode);
				await page.setViewportSize({ width: 390, height: 844 });
				await page.goto(targetUrl, { waitUntil: 'networkidle' });

				// Full WCAG 2.2 AA axe + worst-case contrast at 390px
				axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
				const cv = await contrastViolations(page);
				contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));

				// §5.7 Touch targets & patient font sizes at 390px
				touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', true)));
				if (mode === 'light') {
					fontFindings.push(...(await measurePatientFonts(page, item.name)));
					if (item.name.includes('turno-sena-pendiente') || item.name.includes('turno-ya-transferi')) {
						foldFindings.push(await measureAboveFold(page, item.name));
					}
				}

				// Capturas clave (320, 390, 1280 en claro; 390 en oscuro)
				if (mode === 'light') {
					await takeShot(`${item.name}-light-390`);
					await page.setViewportSize({ width: 320, height: 568 });
					await takeShot(`${item.name}-light-320`);
					touchFindings.push(...(await measureTouchTargets(page, item.name, '320x568', true)));
					await page.setViewportSize({ width: 1280, height: 800 });
					await takeShot(`${item.name}-light-1280`);
				} else {
					await takeShot(`${item.name}-dark-390`);
				}

				// 200% zoom reflow check (640x400 effective width in light mode)
				if (mode === 'light') {
					await page.setViewportSize({ width: 640, height: 400 });
					const z = await page.evaluate(() => {
						const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
						let clipped = 0;
						for (const el of document.querySelectorAll('main a, main button')) {
							if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
							const r = el.getBoundingClientRect();
							if (r.right > window.innerWidth + 2 || r.left < -2) clipped++;
						}
						return { overflow, clippedControls: clipped };
					});
					if (z.overflow > 2 || z.clippedControls > 0) {
						zoomFindings.push({ screen: item.name, ...z });
					}
				}

				// All 26 resolutions layoutIssues sweep on screens not already covered in resolutions.spec.ts
				const widthsToRun = item.full26 && mode === 'light' ? ALL_26_RESOLUTIONS : ([[320, 568], [390, 844], [768, 1024], [1366, 768]] as const);
				for (const [w, h] of widthsToRun) {
					await page.setViewportSize({ width: w, height: h });
					const found = await layoutIssues(page, CONTROLS, 'main');
					layoutFindings.push(...found.map((issue) => ({ ...issue, screen: item.name, mode, viewport: `${w}x${h}` })));
				}
			}
		}

		// 2. Pantallas de SECRETARIA / PROFESIONAL (P1 + P2)
		await chooseTheme(page, 'light');
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		await page.waitForURL(/\/odonto\//, { timeout: 15_000 }).catch(() => {});
		await page.waitForLoadState('networkidle').catch(() => {});
		const staffScreens: Array<{ name: string; url: string; full26?: boolean; capture?: boolean }> = [
			{ name: 's1-agenda-dia', url: `${origin}/odonto/agenda`, capture: true },
			{ name: 's1-agenda-semana', url: `${origin}/odonto/agenda/semana`, capture: true },
			{ name: 's2-turno-detalle', url: `${origin}/odonto/turnos/${aptPendingId}`, capture: true },
			{ name: 's3-senas-lista', url: `${origin}/odonto/senas`, capture: true },
			{ name: 's4-recordatorios', url: `${origin}/odonto/recordatorios`, capture: true },
			{ name: 's5-pacientes-lista', url: `${origin}/odonto/pacientes`, capture: true },
			{ name: 's5-paciente-ficha', url: `${origin}/odonto/pacientes/${patientId}`, capture: true },
			{ name: 's5-paciente-datos', url: `${origin}/odonto/pacientes/${patientId}?tab=datos`, capture: true },
			{ name: 's6-seguimientos', url: `${origin}/odonto/seguimientos`, capture: true },
			{ name: 'n2-config-senas', url: `${origin}/odonto/configuracion/senas`, capture: true },
			{ name: 'n2-config-correo', url: `${origin}/odonto/configuracion/correo`, capture: false },
			{ name: 'n2-config-reserva-online', url: `${origin}/odonto/configuracion/reserva-online`, capture: false },
			{ name: 'n2-disponibilidad', url: `${origin}/odonto/disponibilidad`, full26: true, capture: false },
			{ name: 'n2-profesionales', url: `${origin}/odonto/profesionales`, full26: true, capture: false },
			{ name: 'n2-servicios', url: `${origin}/odonto/servicios`, full26: true, capture: false },
			{ name: 'n2-mensajes', url: `${origin}/odonto/mensajes`, full26: true, capture: false },
			{ name: 'n2-config-comunicacion', url: `${origin}/odonto/configuracion/comunicacion`, full26: true, capture: false },
			{ name: 'n2-config-consultorio-publico', url: `${origin}/odonto/configuracion/consultorio-publico`, full26: true, capture: false },
			{ name: 'n2-config-whatsapp', url: `${origin}/odonto/configuracion/whatsapp`, full26: true, capture: false },
			{ name: 'p8-odonto-error', url: `${origin}/odonto/pagina-que-no-existe`, full26: true, capture: false }
		];

		for (const item of staffScreens) {
			screensCovered.push(item.name);
			for (const mode of ['light', 'dark'] as const) {
				await chooseTheme(page, mode);
				await page.setViewportSize({ width: 390, height: 844 });
				await page.goto(item.url, { waitUntil: 'networkidle' });

				axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
				const cv = await contrastViolations(page);
				contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));

				if (mode === 'light') {
					touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', false)));
					if (item.capture) {
						await takeShot(`${item.name}-light-390`);
						await page.setViewportSize({ width: 1280, height: 800 });
						await takeShot(`${item.name}-light-1280`);
					}
					if (item.full26) {
						for (const [w, h] of ALL_26_RESOLUTIONS) {
							await page.setViewportSize({ width: w, height: h });
							const found = await layoutIssues(page, CONTROLS, 'main');
							layoutFindings.push(...found.map((issue) => ({ ...issue, screen: item.name, mode, viewport: `${w}x${h}` })));
						}
					} else {
						for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1366, 768]] as const) {
							await page.setViewportSize({ width: w, height: h });
							const found = await layoutIssues(page, CONTROLS, 'main');
							layoutFindings.push(...found.map((issue) => ({ ...issue, screen: item.name, mode, viewport: `${w}x${h}` })));
						}
					}
				} else if (item.capture) {
					await takeShot(`${item.name}-dark-390`);
				}
			}
		}

		// Pantalla pública /login (cerrando sesión en contexto limpio o visitando /login directamente)
		await chooseTheme(page, 'light');
		await page.context().clearCookies();
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(`${origin}/login`, { waitUntil: 'networkidle' });
		screensCovered.push('n3-login');
		axeFindings.push(...(await runFullAxe(page, 'n3-login', 'light-390')));
		touchFindings.push(...(await measureTouchTargets(page, 'n3-login', '390x844', false)));
		for (const [w, h] of ALL_26_RESOLUTIONS) {
			await page.setViewportSize({ width: w, height: h });
			const found = await layoutIssues(page, CONTROLS, 'main');
			layoutFindings.push(...found.map((issue) => ({ ...issue, screen: 'n3-login', mode: 'light', viewport: `${w}x${h}` })));
		}

		const summary = {
			browser: browserName,
			screensCoveredCount: screensCovered.length,
			screensCovered,
			counts: {
				layoutFindings: layoutFindings.length,
				contrastFindings: contrastFindings.length,
				axeFindings: axeFindings.length,
				touchFindings: touchFindings.length,
				fontFindings: fontFindings.length,
				zoomFindings: zoomFindings.length
			},
			foldFindings,
			layoutFindings,
			contrastFindings,
			axeFindings,
			touchFindings,
			fontFindings,
			zoomFindings
		};

		await info.attach(`ux-audit-fase-a-${browserName}`, {
			body: JSON.stringify(summary, null, 2),
			contentType: 'application/json'
		});
		console.log(`UX_AUDIT_FASE_A_SUMMARY_${browserName.toUpperCase()}:`, JSON.stringify(summary.counts));
	} finally {
		const prevDp = prevDepositPolicy === 'null' ? null : JSON.parse(prevDepositPolicy);
		const esc = (v: string | null | undefined) => (v === null || v === undefined ? 'null' : `'${String(v).replaceAll("'", "''")}'`);
		const restoreDpSql = prevDp
			? `insert into public.deposit_policies(business_id, enabled, auto_cancel_enabled, amount_mode, fixed_amount, percentage, request_days, deadline_hours, min_payment_hours, late_booking_payment_hours, expiring_reminder_hours, deposit_credit_cutoff_hours, transfer_details, applies_to_manual)
			   values ('${f.businessId}', ${prevDp.enabled}, ${prevDp.auto_cancel_enabled}, ${esc(prevDp.amount_mode)}, ${prevDp.fixed_amount ?? 'null'}, ${prevDp.percentage ?? 'null'}, ${prevDp.request_days}, ${prevDp.deadline_hours}, ${prevDp.min_payment_hours}, ${prevDp.late_booking_payment_hours ?? 'null'}, ${prevDp.expiring_reminder_hours ?? 'null'}, ${prevDp.deposit_credit_cutoff_hours ?? 'null'}, ${esc(prevDp.transfer_details)}, ${prevDp.applies_to_manual})
			   on conflict (business_id) do update set
			     enabled = excluded.enabled, auto_cancel_enabled = excluded.auto_cancel_enabled, amount_mode = excluded.amount_mode,
			     fixed_amount = excluded.fixed_amount, percentage = excluded.percentage, request_days = excluded.request_days,
			     deadline_hours = excluded.deadline_hours, min_payment_hours = excluded.min_payment_hours,
			     late_booking_payment_hours = excluded.late_booking_payment_hours, expiring_reminder_hours = excluded.expiring_reminder_hours,
			     deposit_credit_cutoff_hours = excluded.deposit_credit_cutoff_hours, transfer_details = excluded.transfer_details,
			     applies_to_manual = excluded.applies_to_manual;`
			: `delete from public.deposit_policies where business_id = '${f.businessId}';`;

		f.sql(`begin;
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${patientId}' or entity_id in ('${aptPendingId}', '${aptReportedId}'));
			delete from public.appointment_deposit_events where appointment_id in ('${aptPendingId}', '${aptReportedId}');
			delete from public.appointment_deposit_requirements where appointment_id in ('${aptPendingId}', '${aptReportedId}');
			delete from public.appointment_deposits where appointment_id in ('${aptPendingId}', '${aptReportedId}');
			delete from public.appointments where id in ('${aptPendingId}', '${aptReportedId}');
			delete from public.patients where id = '${patientId}';
			delete from public.booking_integrations where id = '${integrationId}';
			${restoreDpSql}
			update private.deposit_automation set enabled = ${prevAutomation} where singleton;
			commit;`);
	}
});
