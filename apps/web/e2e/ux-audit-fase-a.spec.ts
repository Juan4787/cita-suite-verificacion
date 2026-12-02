import { test, type APIRequestContext, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { must } from './helpers/fixture-db';
import { layoutIssues, type LayoutIssue } from './helpers/layout-usability';
import { syntheticMasterId } from './helpers/master-identity';
import { freeAppointmentStartSql, ownedAppointmentFixture, seededHour } from './helpers/owned-appointment-fixture';
import { loginWithSharedSession, signInWithPassword } from './helpers/shared-auth';
import { chooseTheme, contrastViolations, type ContrastViolation } from './helpers/theme';

/**
 * Fase A — Medición informativa completa de auditoría UX (plan docs/plans/auditoria-experiencia-de-uso.md §6 paso 6).
 *
 * IMPORTANTE: en la Fase A esta suite INFORMA y NO APRUEBA (nunca falla una publicación).
 * Queda excluida de la verificación completa mediante `INFORMATIVE_MEASUREMENT_TAG` (`@ux-audit-fase-a`)
 * y sólo corre cuando se la solicita explícitamente con `browser_grep=@ux-audit-fase-a`.
 * Adjunta mediciones en JSON y capturas JPEG acotadas para revisión visual a ojo.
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
	spacingExemptionOk?: boolean;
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

type KeyboardFinding = {
	screen: string;
	tabSteps: number;
	uniqueFocused: number;
	trapped: boolean;
	invisibleFocus: Array<{ tag: string; text: string }>;
	liveRegions: number;
};

type ReducedMotionFinding = {
	screen: string;
	animatedCount: number;
	samples: Array<{ tag: string; text: string; anim: string; trans: string }>;
};

type ArtifactCheck = {
	name: string;
	url: string;
	status: number;
	contentType: string;
	length: number;
	notes: Record<string, unknown>;
};

async function safeGoto(page: Page, url: string) {
	for (let attempt = 0; attempt < 2; attempt++) {
		try {
			await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
			break;
		} catch (err) {
			if (attempt === 0 && String(err).includes('interrupted by another navigation')) {
				await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
				await page.waitForTimeout(300);
				continue;
			}
			throw err;
		}
	}
	await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
}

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
			const selector =
				'main a, main button, main summary, main input:not([type="hidden"]):not(.sr-only):not(.ux-native-source), main [role="button"], nav a, nav button, [role="dialog"] a, [role="dialog"] button, [role="dialog"] input:not([type="hidden"]):not(.sr-only)';
			const els = Array.from(document.querySelectorAll(selector)).filter((el) => {
				if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
				const r = el.getBoundingClientRect();
				return r.width > 1 && r.height > 1;
			});
			const rects = els.map((el) => ({ el, rect: el.getBoundingClientRect() }));

			for (const { el, rect } of rects) {
				const tag = el.tagName.toLowerCase();
				const style = getComputedStyle(el);
				const isInlineLink = tag === 'a' && style.display === 'inline' && Boolean(el.closest('p, li, dd'));
				if (isInlineLink) continue;
				const w = Math.round(rect.width);
				const h = Math.round(rect.height);
				const text = (el.textContent?.trim() || el.getAttribute('aria-label') || el.getAttribute('name') || '').slice(0, 60);
				const isPrimary = el.classList.contains('ux-btn-primary') || (tag === 'button' && (el as HTMLButtonElement).type === 'submit');

				if (w < 24 || h < 24) {
					// WCAG 2.5.8 spacing exemption: a 24px diameter circle centered on this target must not intersect another target or its 24px circle
					const cx = rect.left + rect.width / 2;
					const cy = rect.top + rect.height / 2;
					let spacingExemptionOk = true;
					for (const other of rects) {
						if (other.el === el || other.el.contains(el) || el.contains(other.el)) continue;
						const ocx = other.rect.left + other.rect.width / 2;
						const ocy = other.rect.top + other.rect.height / 2;
						const dist = Math.hypot(cx - ocx, cy - ocy);
						const otherSmall = other.rect.width < 24 || other.rect.height < 24;
						// Distance from circle center to other bounding box
						const dx = Math.max(other.rect.left - cx, 0, cx - other.rect.right);
						const dy = Math.max(other.rect.top - cy, 0, cy - other.rect.bottom);
						const distToBox = Math.hypot(dx, dy);
						if (distToBox < 12 || (otherSmall && dist < 24)) {
							spacingExemptionOk = false;
							break;
						}
					}
					findings.push({ screen, viewport, tag, text, width: w, height: h, kind: 'below-24-any', spacingExemptionOk });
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

async function measureCutNavLabels(page: Page, screen: string, viewport: string): Promise<string[]> {
	const cut = await page.locator('nav[aria-label="Navegación principal"] span').evaluateAll((labels) =>
		labels
			.filter((label) => {
				const rect = label.getBoundingClientRect();
				return rect.width > 1 && rect.height > 1 && label.scrollWidth > label.clientWidth + 1;
			})
			.map((label) => label.textContent?.trim() ?? '')
			.filter(Boolean)
	);
	return cut.map((l) => `${screen} ${viewport}: ${l}`);
}

async function measureAboveFold(page: Page, screen: string): Promise<FoldFinding> {
	return page.evaluate((screen) => {
		const vh = window.innerHeight;
		const dateEl = document.querySelector('main dd, main [data-appointment-date], main time, main h1, main p');
		const depositEl = document.querySelector('[data-deposit-card], [data-deposit-notice], #sena-del-turno');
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

async function measureKeyboardAndFocus(page: Page, screen: string): Promise<KeyboardFinding> {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.evaluate(() => {
		if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
		document.body.focus();
	});
	const seen = new Set<string>();
	const sequence: string[] = [];
	const invisibleFocus: Array<{ tag: string; text: string }> = [];
	const tabSteps = 14;
	for (let i = 0; i < tabSteps; i++) {
		await page.keyboard.press('Tab');
		const info = await page.evaluate(() => {
			const el = document.activeElement;
			if (!el || el === document.body || el === document.documentElement) return null;
			const st = getComputedStyle(el);
			const outlineVisible = st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) > 0 && st.outlineColor !== 'rgba(0, 0, 0, 0)';
			const shadowVisible = st.boxShadow !== 'none' && st.boxShadow.length > 4;
			const tag = el.tagName.toLowerCase();
			const text = (el.textContent?.trim() || el.getAttribute('aria-label') || el.getAttribute('name') || el.id || '').slice(0, 45);
			const rect = el.getBoundingClientRect();
			const key = `${tag}:${text}:${Math.round(rect.left)}:${Math.round(rect.top)}`;
			return { key, tag, text, hasVisibleFocus: outlineVisible || shadowVisible };
		});
		if (!info) continue;
		seen.add(info.key);
		sequence.push(info.key);
		if (!info.hasVisibleFocus && invisibleFocus.length < 8) {
			invisibleFocus.push({ tag: info.tag, text: info.text });
		}
	}
	const trapped = sequence.length >= 6 && seen.size <= 1;
	const liveRegions = await page.locator('[role="status"], [role="alert"], [aria-live]').count();
	return { screen, tabSteps, uniqueFocused: seen.size, trapped, invisibleFocus, liveRegions };
}

async function measureReducedMotion(page: Page, screen: string): Promise<ReducedMotionFinding> {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const res = await page.evaluate(() => {
		const samples: Array<{ tag: string; text: string; anim: string; trans: string }> = [];
		let animatedCount = 0;
		const els = document.querySelectorAll('main *, header *, nav *');
		for (const el of els) {
			if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
			const st = getComputedStyle(el);
			const animDur = parseFloat(st.animationDuration) || 0;
			const hasAnim = st.animationName !== 'none' && animDur > 0.05;
			if (hasAnim) {
				animatedCount++;
				if (samples.length < 5) {
					samples.push({
						tag: el.tagName.toLowerCase(),
						text: (el.textContent?.trim() || el.className?.toString() || '').slice(0, 40),
						anim: `${st.animationName} ${st.animationDuration}`,
						trans: st.transitionDuration
					});
				}
			}
		}
		return { animatedCount, samples };
	});
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	return { screen, ...res };
}

async function measureZoom200(page: Page, screen: string) {
	await page.setViewportSize({ width: 640, height: 400 });
	return page.evaluate((screen) => {
		const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
		let clippedControls = 0;
		for (const el of document.querySelectorAll('main a, main button')) {
			if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
			const r = el.getBoundingClientRect();
			if (r.right > window.innerWidth + 2 || r.left < -2) clippedControls++;
		}
		return overflow > 2 || clippedControls > 0 ? { screen, overflow, clippedControls } : null;
	}, screen);
}

async function sweepAll26(page: Page, screen: string, mode: string, includeNav = false) {
	const layout: Array<LayoutIssue & { screen: string; mode: string; viewport: string }> = [];
	const cutNav: string[] = [];
	for (const [w, h] of ALL_26_RESOLUTIONS) {
		await page.setViewportSize({ width: w, height: h });
		const found = await layoutIssues(page, CONTROLS, 'main');
		layout.push(...found.map((issue) => ({ ...issue, screen, mode, viewport: `${w}x${h}` })));
		if (includeNav && w <= 768) {
			cutNav.push(...(await measureCutNavLabels(page, screen, `${w}x${h}`)));
		}
	}
	return { layout, cutNav };
}

async function checkBinaryArtifact(request: APIRequestContext, name: string, url: string, kind: 'pdf' | 'ics' | 'redirect'): Promise<ArtifactCheck> {
	const resp = await request.get(url, { maxRedirects: 0 });
	const status = resp.status();
	const contentType = resp.headers()['content-type'] ?? '';
	const buf = await resp.body();
	const notes: Record<string, unknown> = {};
	if (kind === 'ics') {
		const text = buf.toString('utf8');
		notes.hasVEvent = text.includes('BEGIN:VEVENT');
		notes.hasAddressInstructions = text.includes('Indicaciones:');
		notes.hasPhysicalAddress = text.includes('Av. Prueba UX 1234');
		notes.hasVideoModality = text.includes('Modalidad: Virtual');
		notes.preview = text.slice(0, 600);
	} else if (kind === 'pdf') {
		const latin = buf.toString('latin1');
		notes.isPdfHeader = latin.startsWith('%PDF-');
		notes.hasPhysicalAddress = latin.includes('Av. Prueba UX 1234');
		notes.hasAddressInstructions = latin.includes('Timbre 4B');
		notes.hasModalidadVirtual = latin.includes('Virtual');
		notes.hasWeekday = /(lunes|martes|mi|jueves|viernes|s|domingo)/i.test(latin);
		notes.hasDepositMention = /se.a|40\.000|40000/i.test(latin);
	} else {
		notes.location = resp.headers()['location'] ?? null;
		notes.bodyPreview = buf.toString('utf8').slice(0, 200);
	}
	return { name, url, status, contentType, length: buf.length, notes };
}

test('@ux-audit-fase-a (1/4) paciente P-1 a P-8, pasos de reserva, estados, PDF, ICS, teclado y movimiento reducido', async ({ page, request, browserName }, info) => {
	test.setTimeout(1_200_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
	const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
	const biz = await must(f.admin.from('businesses').select('slug, timezone, address, address_instructions, public_contact_enabled, patient_documents_enabled').eq('id', f.businessId).single());

	const prevDepositPolicy = f.sql(`select coalesce((select row_to_json(dp)::text from public.deposit_policies dp where dp.business_id='${f.businessId}'), 'null');`);
	const prevEmailPolicy = f.sql(`select coalesce((select row_to_json(ep)::text from public.appointment_email_policies ep where ep.business_id='${f.businessId}'), 'null');`);
	const prevAutomation = f.sql('select enabled::text from private.deposit_automation where singleton;');

	const patientId = randomUUID();
	const aptPendingId = randomUUID();
	const aptPendingToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const aptReportedId = randomUUID();
	const aptReportedToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const aptVideoId = randomUUID();
	const aptVideoToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const aptPaidId = randomUUID();
	const aptPaidToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const aptCutoffId = randomUUID();
	const aptCutoffToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const aptPastId = randomUUID();
	const aptPastToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const integrationId = randomUUID();
	const integrationKey = randomUUID().replaceAll('-', '');
	const unsubActiveToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const unsubExpiredToken = (randomUUID() + randomUUID()).replaceAll('-', '');

	const layoutFindings: Array<LayoutIssue & { screen: string; mode: string; viewport: string }> = [];
	const contrastFindings: Array<ContrastViolation & { screen: string; mode: string; viewport: string }> = [];
	const axeFindings: AxeFinding[] = [];
	const touchFindings: TouchTargetFinding[] = [];
	const fontFindings: FontFinding[] = [];
	const foldFindings: FoldFinding[] = [];
	const zoomFindings: Array<{ screen: string; overflow: number; clippedControls: number }> = [];
	const keyboardFindings: KeyboardFinding[] = [];
	const reducedMotionFindings: ReducedMotionFinding[] = [];
	const artifactChecks: ArtifactCheck[] = [];
	const screensCovered: string[] = [];
	const notes: Record<string, unknown> = {};

	const takeShot = async (name: string) => {
		if (browserName !== 'chromium') return;
		await page.screenshot({ path: info.outputPath(`${name}.jpg`), type: 'jpeg', quality: 55, fullPage: false });
	};

	const esc = (v: string | null | undefined) => (v === null || v === undefined ? 'null' : `'${String(v).replaceAll("'", "''")}'`);
	const svcEsc = service.name.replaceAll("'", "''");
	const profEsc = professional.name.replaceAll("'", "''");

	// El turno pasado cae en el mes actual: el arancel de la preparación de pruebas rechaza meses anteriores. Cada turno
	// sembrado busca su primera franja libre (freeAppointmentStartSql): los futuros hasta 12 horas más tarde, el de
	// 20 horas hasta 6 horas antes (sigue dentro de las 24 horas de la seña y de las 48 del límite), y el pasado hacia
	// atrás sin salir del mes.
	try {
		f.sql(`begin;
			update public.businesses
			set address = 'Av. Prueba UX 1234, Rosario',
				address_instructions = 'Timbre 4B, primer piso',
				public_contact_enabled = true,
				patient_documents_enabled = true
			where id = '${f.businessId}';
			insert into public.appointment_email_policies(business_id, self_management_cutoff_hours)
			values ('${f.businessId}', 48)
			on conflict (business_id) do update set self_management_cutoff_hours = 48;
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
				array['in_person', 'video'], 'Conectate 5 min antes en https://meet.google.com/abc-defg-hij', '[]'::jsonb, '[]'::jsonb
			);
			insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, email)
			values ('${patientId}', '${f.businessId}', '${owner.user_id}', 'Marta Lucía Benítez', '3415557700', '+5493415557700', 'marta.benitez@example.test');
			${freeAppointmentStartSql(f.businessId, link.service_id, link.professional_id)}
			create temporary table seeded_starts on commit drop as select
				pg_temp.free_appointment_start(now() + interval '10 days', interval '30 minutes', 24, now()) as pending,
				pg_temp.free_appointment_start(now() + interval '12 days', interval '30 minutes', 24, now()) as reported,
				pg_temp.free_appointment_start(now() + interval '11 days', interval '30 minutes', 24, now()) as video,
				pg_temp.free_appointment_start(now() + interval '14 days', interval '30 minutes', 24, now()) as paid,
				pg_temp.free_appointment_start(now() + interval '20 hours', interval '-30 minutes', 12, now()) as cutoff,
				pg_temp.free_appointment_start((case when date_trunc('month', (now() - interval '2 days') at time zone 'America/Argentina/Buenos_Aires') = date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires') then now() - interval '2 days' else now() - interval '10 minutes' end), interval '-30 minutes', 96, date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires') at time zone 'America/Argentina/Buenos_Aires') as past;
			insert into public.appointments(
				id, business_id, patient_id, service_id, professional_id,
				starts_at, ends_at, blocking_starts_at, blocking_ends_at,
				status, source, confirmation_token,
				service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot, patient_name_at_booking
			) values
				('${aptPendingId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'pending')},
				 'reserved', 'manual', '${aptPendingToken}', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Marta Lucía Benítez'),
				('${aptReportedId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'reported')},
				 'reserved', 'manual', '${aptReportedToken}', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Marta Lucía Benítez'),
				('${aptVideoId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'video')},
				 'reserved', 'manual', '${aptVideoToken}', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Marta Lucía Benítez'),
				('${aptPaidId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'paid')},
				 'confirmed', 'manual', '${aptPaidToken}', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Marta Lucía Benítez'),
				('${aptCutoffId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'cutoff')},
				 'reserved', 'manual', '${aptCutoffToken}', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Marta Lucía Benítez'),
				('${aptPastId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'past')},
				 'confirmed', 'manual', '${aptPastToken}', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Marta Lucía Benítez');
			insert into public.appointment_booking_contexts(
				appointment_id, business_id, integration_id, integration_revision, contract_version,
				theme_snapshot, entry_point, modality, video_instructions_snapshot, context_fingerprint
			) values
				('${aptPendingId}', '${f.businessId}', '${integrationId}', 1, 1, 'natalia', 'embedded', 'in_person', null, repeat('a', 64)),
				('${aptVideoId}', '${f.businessId}', '${integrationId}', 1, 1, 'natalia', 'embedded', 'video', 'Conectate 5 min antes en https://meet.google.com/abc-defg-hij', repeat('b', 64));
			insert into public.appointment_patient_information_contexts(business_id, appointment_id, patient_id_snapshot, schema_snapshot)
			values ('${f.businessId}', '${aptPendingId}', '${patientId}', '[{"id":"coverage","label":"Obra social","kind":"text","required":false,"maxLength":100,"patientField":"insurance"}]');
			update public.appointment_deposits
			set patient_payment_notice_at = now() - interval '25 minutes',
				auto_cancel = false,
				auto_cancel_suppressed_by_payment_notice = true
			where appointment_id = '${aptReportedId}';
			update public.appointment_deposits
			set status = 'paid', recorded_at = now() - interval '2 hours', auto_cancel = false
			where appointment_id = '${aptPaidId}';
			insert into private.email_unsubscribe_tokens(token_hash, business_id, email_normalized, expires_at)
			values
				(encode(extensions.digest('${unsubActiveToken}', 'sha256'), 'hex'), '${f.businessId}', 'marta.benitez@example.test', now() + interval '1 day'),
				(encode(extensions.digest('${unsubExpiredToken}', 'sha256'), 'hex'), '${f.businessId}', 'marta.benitez@example.test', now() - interval '1 day');
			commit;`);

		const capToken = f.sql(
			`select public.issue_appointment_management_capability('${f.businessId}'::uuid, '${aptPendingId}'::uuid, coalesce((select generation from public.appointment_management_states where appointment_id = '${aptPendingId}'::uuid), 1));`
		);

		// 1A. Pasos interactivos de reserva P-1 (embed Natalia) y P-2 (directo) + «¿No tenés correo?» + error vacío + online
		const auditCurrentBookingState = async (name: string, run26 = false, capture = false) => {
			screensCovered.push(name);
			axeFindings.push(...(await runFullAxe(page, name, 'light-390')));
			const cv = await contrastViolations(page);
			contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: name, mode: 'light', viewport: '390x844' })));
			touchFindings.push(...(await measureTouchTargets(page, name, '390x844', true)));
			fontFindings.push(...(await measurePatientFonts(page, name)));
			if (capture) await takeShot(`${name}-light-390`);
			if (run26) {
				const sw = await sweepAll26(page, name, 'light', false);
				layoutFindings.push(...sw.layout);
				await page.setViewportSize({ width: 390, height: 844 });
			}
		};

		// P-1 Embed Natalia: caminar pasos 1 -> 5 (presencial + seña), desplegar «¿No tenés correo?», provocar error vacío
		await page.setViewportSize({ width: 390, height: 844 });
		await safeGoto(page, `${origin}/embed/v1/${integrationKey}?color_mode=light`);
		await auditCurrentBookingState('p1-embed-paso1', true, true);
		const step1Link = page.locator('main a').filter({ hasText: service.name }).first();
		if (await step1Link.isVisible().catch(() => false)) {
			await step1Link.click();
			await page.waitForLoadState('networkidle').catch(() => {});
			await auditCurrentBookingState('p1-embed-paso2', false, true);
		}
		// Si pide modalidad (presencial / online), medimos online primero y seguimos con presencial
		const onlineLink = page.locator('main a, main button').filter({ hasText: /online|virtual/i }).first();
		if (await onlineLink.isVisible().catch(() => false)) {
			const beforeModalityUrl = page.url();
			await onlineLink.click();
			await page.waitForLoadState('networkidle').catch(() => {});
			await auditCurrentBookingState('p1-embed-online-dia', false, true);
			await safeGoto(page, beforeModalityUrl);
			const inPersonLink = page.locator('main a, main button').filter({ hasText: /presencial/i }).first();
			if (await inPersonLink.isVisible().catch(() => false)) {
				await inPersonLink.click();
				await page.waitForLoadState('networkidle').catch(() => {});
			}
		}
		// Paso profesional si existe
		const profLink = page.locator('main a').filter({ hasText: professional.name }).first();
		if (await profLink.isVisible().catch(() => false)) {
			await profLink.click();
			await page.waitForLoadState('networkidle').catch(() => {});
			await auditCurrentBookingState('p1-embed-paso3-dia', false, false);
		}
		// Elegir un día futuro disponible
		const dayLink = page.locator('main a').filter({ hasText: /disponible|horarios/i }).nth(1).or(page.locator('main a[href*="date="]').first());
		if (await dayLink.first().isVisible().catch(() => false)) {
			await dayLink.first().click();
			await page.waitForLoadState('networkidle').catch(() => {});
			await auditCurrentBookingState('p1-embed-paso4-horario', false, true);
		}
		const slotLink = page.locator('main a').filter({ hasText: /^\d{2}:\d{2}$/ }).first();
		if (await slotLink.isVisible().catch(() => false)) {
			await slotLink.click();
			await page.waitForLoadState('networkidle').catch(() => {});
			await auditCurrentBookingState('p1-embed-paso5-datos', true, true);
			foldFindings.push(await measureAboveFold(page, 'p1-embed-paso5-datos'));
			keyboardFindings.push(await measureKeyboardAndFocus(page, 'p1-embed-paso5-datos'));
			reducedMotionFindings.push(await measureReducedMotion(page, 'p1-embed-paso5-datos'));
			await page.setViewportSize({ width: 390, height: 844 });
			const noEmailToggle = page.locator('main summary, main button').filter({ hasText: /no ten[eé]s correo/i }).first();
			if (await noEmailToggle.isVisible().catch(() => false)) {
				await noEmailToggle.click();
				await auditCurrentBookingState('p1-embed-no-email', false, true);
			}
			// Estado de error del formulario (enviar vacío desactivando validación nativa)
			await page.evaluate(() => {
				for (const form of document.querySelectorAll('main form')) form.setAttribute('novalidate', 'true');
			});
			const submitBtn = page.locator('main button[type="submit"]').first();
			if (await submitBtn.isVisible().catch(() => false)) {
				await submitBtn.click();
				await page.waitForTimeout(400);
				await auditCurrentBookingState('p1-embed-paso5-error', false, true);
			}
		}

		// P-2 Reserva directa: caminar hasta paso 5 y provocar error vacío
		await chooseTheme(page, 'light');
		await page.setViewportSize({ width: 390, height: 844 });
		await safeGoto(page, `${origin}/reservar/${biz.slug}`);
		await auditCurrentBookingState('p2-reservar-paso1', true, false);
		for (let hops = 0; hops < 4; hops++) {
			const hasForm = await page.locator('main button[type="submit"]').isVisible().catch(() => false);
			if (hasForm) break;
			const nextTarget = page.locator('main a[href*="slot="], main a[href*="date="], main a[href*="professional_id="], main a[href*="service_id="]').first();
			if (!(await nextTarget.isVisible().catch(() => false))) break;
			await nextTarget.click();
			await page.waitForLoadState('networkidle').catch(() => {});
		}
		await auditCurrentBookingState('p2-reservar-paso5', true, true);

		// 1B. Pantallas restantes de paciente (P-3 a P-8) — TODAS en los 26 anchos
		const patientScreens: Array<{ name: string; url: string; modes: Array<'light' | 'dark'>; isEmbed?: boolean; capture?: boolean; checkKeyboard?: boolean }> = [
			{ name: 'p3-turno-sena-pendiente', url: `${origin}/turno/${aptPendingToken}`, modes: ['light', 'dark'], capture: true, checkKeyboard: true },
			{ name: 'p3-turno-ya-transferi', url: `${origin}/turno/${aptReportedToken}`, modes: ['light', 'dark'], capture: false },
			{ name: 'p3-turno-virtual', url: `${origin}/turno/${aptVideoToken}`, modes: ['light', 'dark'], capture: true },
			{ name: 'p3-embed-turno-natalia', url: `${origin}/embed/v1/${integrationKey}/turno/${aptPendingToken}`, modes: ['light', 'dark'], isEmbed: true, capture: true },
			{ name: 'p3-gestion-turno', url: `${origin}/gestion/${capToken}`, modes: ['light', 'dark'], capture: false },
			{ name: 'p3-turno-informacion', url: `${origin}/turno/${aptPendingToken}/informacion`, modes: ['light', 'dark'], capture: true },
			{ name: 'p3-gestion-informacion', url: `${origin}/gestion/${capToken}/informacion`, modes: ['light'], capture: false },
			{ name: 'p4-reprogramar-pendiente', url: `${origin}/turno/${aptPendingToken}?accion=reprogramar`, modes: ['light', 'dark'], capture: false },
			{ name: 'p4-cancelar-pendiente', url: `${origin}/turno/${aptPendingToken}?accion=cancelar`, modes: ['light', 'dark'], capture: false },
			{ name: 'p4-reprogramar-sena-pagada', url: `${origin}/turno/${aptPaidToken}?accion=reprogramar`, modes: ['light'], capture: true },
			{ name: 'p4-cancelar-sena-pagada', url: `${origin}/turno/${aptPaidToken}?accion=cancelar`, modes: ['light'], capture: true },
			{ name: 'p4-cancelar-dentro-48h', url: `${origin}/turno/${aptCutoffToken}?accion=cancelar`, modes: ['light'], capture: true },
			{ name: 'p4-cancelar-pasado', url: `${origin}/turno/${aptPastToken}?accion=cancelar`, modes: ['light'], capture: true },
			{ name: 'p4-turno-reprogramado-virtual', url: `${origin}/turno/${aptVideoToken}/reprogramado`, modes: ['light', 'dark'], capture: true },
			{ name: 'p4-gestion-reprogramado', url: `${origin}/gestion/${capToken}/reprogramado`, modes: ['light'], capture: false },
			{ name: 'p3-confirmar-invalido', url: `${origin}/confirmar/token-invalido-auditoria-ux`, modes: ['light'], capture: false },
			{ name: 'p4-cancelar-invalido', url: `${origin}/cancelar/token-invalido-auditoria-ux`, modes: ['light'], capture: false },
			{ name: 'p4-reprogramar-invalido', url: `${origin}/reprogramar/token-invalido-auditoria-ux`, modes: ['light'], capture: false },
			{ name: 'p6-baja-vigente', url: `${origin}/correo/baja/${unsubActiveToken}`, modes: ['light', 'dark'], capture: true },
			{ name: 'p6-baja-vencida', url: `${origin}/correo/baja/${unsubExpiredToken}`, modes: ['light'], capture: true },
			{ name: 'p6-baja-invalida', url: `${origin}/correo/baja/token-invalido-auditoria-ux`, modes: ['light'], capture: false },
			{ name: 'p8-error-404', url: `${origin}/pagina-que-no-existe-auditoria`, modes: ['light', 'dark'], capture: false }
		];

		for (const item of patientScreens) {
			screensCovered.push(item.name);
			for (const mode of item.modes) {
				const targetUrl = item.isEmbed ? `${item.url}${item.url.includes('?') ? '&' : '?'}color_mode=${mode}` : item.url;
				if (!item.isEmbed) await chooseTheme(page, mode);
				await page.setViewportSize({ width: 390, height: 844 });
				await safeGoto(page, targetUrl);

				axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
				const cv = await contrastViolations(page);
				contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));
				touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', true)));

				if (mode === 'light') {
					fontFindings.push(...(await measurePatientFonts(page, item.name)));
					if (item.name.startsWith('p3-turno-')) foldFindings.push(await measureAboveFold(page, item.name));
					if (item.capture) await takeShot(`${item.name}-light-390`);
					if (item.checkKeyboard) {
						keyboardFindings.push(await measureKeyboardAndFocus(page, item.name));
						reducedMotionFindings.push(await measureReducedMotion(page, item.name));
					}
					const z = await measureZoom200(page, item.name);
					if (z) zoomFindings.push(z);
					const sw = await sweepAll26(page, item.name, mode, false);
					layoutFindings.push(...sw.layout);
				} else if (item.capture) {
					await takeShot(`${item.name}-dark-390`);
				}
			}
		}

		// Confirmar que abrir GET /correo/baja/[vigente] NO creó ninguna supresión
		const supAfterGet = Number(
			f.sql(`select count(*) from private.email_suppressions where business_id = '${f.businessId}' and email_normalized = 'marta.benitez@example.test' and lifted_at is null;`)
		);
		notes.suppressionsAfterGetActiveBaja = supAfterGet;

		// Verificar texto de «Copiar detalles» en turno virtual (D1 parity)
		await chooseTheme(page, 'light');
		await safeGoto(page, `${origin}/turno/${aptVideoToken}`);
		const videoPageHasPhysicalAddress = await page.locator('main').innerText().then((t) => t.includes('Av. Prueba UX 1234'));
		notes.videoTurnoDomHasPhysicalAddress = videoPageHasPhysicalAddress;

		// Verificar P-3 comprobante.pdf, calendario.ics (presencial y virtual) y P-7 /r/[token] + redirecciones válidas
		artifactChecks.push(await checkBinaryArtifact(request, 'pdf-presencial', `${origin}/turno/${aptPendingToken}/comprobante.pdf`, 'pdf'));
		artifactChecks.push(await checkBinaryArtifact(request, 'pdf-virtual', `${origin}/turno/${aptVideoToken}/comprobante.pdf`, 'pdf'));
		artifactChecks.push(await checkBinaryArtifact(request, 'ics-presencial', `${origin}/turno/${aptPendingToken}/calendario.ics`, 'ics'));
		artifactChecks.push(await checkBinaryArtifact(request, 'ics-virtual', `${origin}/turno/${aptVideoToken}/calendario.ics`, 'ics'));
		artifactChecks.push(await checkBinaryArtifact(request, 'p7-short-link-invalid', `${origin}/r/token-invalido-auditoria-ux`, 'redirect'));
		artifactChecks.push(await checkBinaryArtifact(request, 'p3-confirmar-redirect', `${origin}/confirmar/${aptPendingToken}`, 'redirect'));
		artifactChecks.push(await checkBinaryArtifact(request, 'p4-cancelar-redirect', `${origin}/cancelar/${aptPendingToken}`, 'redirect'));
		artifactChecks.push(await checkBinaryArtifact(request, 'p4-reprogramar-redirect', `${origin}/reprogramar/${aptPendingToken}`, 'redirect'));

		const summary = {
			part: '1/4-patient',
			browser: browserName,
			screensCoveredCount: screensCovered.length,
			screensCovered,
			notes,
			counts: {
				layoutFindings: layoutFindings.length,
				contrastFindings: contrastFindings.length,
				axeFindings: axeFindings.length,
				touchFindings: touchFindings.length,
				fontFindings: fontFindings.length,
				zoomFindings: zoomFindings.length,
				keyboardChecks: keyboardFindings.length,
				reducedMotionChecks: reducedMotionFindings.length,
				artifactChecks: artifactChecks.length
			},
			foldFindings,
			keyboardFindings,
			reducedMotionFindings,
			artifactChecks,
			layoutFindings,
			contrastFindings,
			axeFindings,
			touchFindings,
			fontFindings,
			zoomFindings
		};

		await info.attach(`ux-audit-fase-a-part1-${browserName}`, {
			body: JSON.stringify(summary, null, 2),
			contentType: 'application/json'
		});
		console.log(`UX_AUDIT_FASE_A_P1_${browserName.toUpperCase()}:`, JSON.stringify(summary.counts));
	} finally {
		const prevDp = prevDepositPolicy === 'null' ? null : JSON.parse(prevDepositPolicy);
		const prevEp = prevEmailPolicy === 'null' ? null : JSON.parse(prevEmailPolicy);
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
		const restoreEpSql = prevEp
			? `update public.appointment_email_policies set self_management_cutoff_hours = ${prevEp.self_management_cutoff_hours ?? 'null'} where business_id = '${f.businessId}';`
			: `delete from public.appointment_email_policies where business_id = '${f.businessId}';`;
		const appts = `'${aptPendingId}','${aptReportedId}','${aptVideoId}','${aptPaidId}','${aptCutoffId}','${aptPastId}'`;
		f.sql(`begin;
			delete from private.email_unsubscribe_tokens where business_id='${f.businessId}' and email_normalized='marta.benitez@example.test';
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${patientId}' or entity_id in (${appts}));
			delete from public.appointment_patient_information_contexts where appointment_id in (${appts});
			delete from public.appointment_booking_contexts where appointment_id in (${appts});
			delete from public.appointment_deposit_events where appointment_id in (${appts});
			delete from public.appointment_deposit_requirements where appointment_id in (${appts});
			delete from public.appointment_deposits where appointment_id in (${appts});
			delete from public.appointments where id in (${appts});
			delete from public.patients where id = '${patientId}';
			delete from public.booking_integrations where id = '${integrationId}';
			update public.businesses
			set address = ${esc(biz.address)},
				address_instructions = ${esc(biz.address_instructions)},
				public_contact_enabled = ${Boolean(biz.public_contact_enabled)},
				patient_documents_enabled = ${Boolean(biz.patient_documents_enabled)}
			where id = '${f.businessId}';
			${restoreDpSql}
			${restoreEpSql}
			update private.deposit_automation set enabled = ${prevAutomation} where singleton;
			commit;`);
	}
});

test('@ux-audit-fase-a (2/4) secretaria S-1 a S-6, señas completas (4 secciones + crédito), diálogo cambio, vacíos y teclado', async ({ page, browserName }, info) => {
	test.setTimeout(1_200_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
	const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());

	const prevDepositPolicy = f.sql(`select coalesce((select row_to_json(dp)::text from public.deposit_policies dp where dp.business_id='${f.businessId}'), 'null');`);
	const prevEmailPolicy = f.sql(`select coalesce((select row_to_json(ep)::text from public.appointment_email_policies ep where ep.business_id='${f.businessId}'), 'null');`);
	const prevAutomation = f.sql('select enabled::text from private.deposit_automation where singleton;');

	const patientId = randomUUID();
	const aptReportedId = randomUUID();
	const aptExpiringId = randomUUID();
	const aptExpiredId = randomUUID();
	const aptLaterId = randomUUID();
	const aptCreditSrcId = randomUUID();
	const aptCutoffPaidId = randomUUID();

	const layoutFindings: Array<LayoutIssue & { screen: string; mode: string; viewport: string }> = [];
	const cutNavFindings: string[] = [];
	const contrastFindings: Array<ContrastViolation & { screen: string; mode: string; viewport: string }> = [];
	const axeFindings: AxeFinding[] = [];
	const touchFindings: TouchTargetFinding[] = [];
	const keyboardFindings: KeyboardFinding[] = [];
	const reducedMotionFindings: ReducedMotionFinding[] = [];
	const screensCovered: string[] = [];
	const senasSectionsSeen: Record<string, boolean> = {};

	const takeShot = async (name: string) => {
		if (browserName !== 'chromium') return;
		await page.screenshot({ path: info.outputPath(`${name}.jpg`), type: 'jpeg', quality: 55, fullPage: false });
	};
	const esc = (v: string | null | undefined) => (v === null || v === undefined ? 'null' : `'${String(v).replaceAll("'", "''")}'`);
	const svcEsc = service.name.replaceAll("'", "''");
	const profEsc = professional.name.replaceAll("'", "''");

	try {
		f.sql(`begin;
			insert into public.appointment_email_policies(business_id, self_management_cutoff_hours)
			values ('${f.businessId}', 48)
			on conflict (business_id) do update set self_management_cutoff_hours = 48;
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
			insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, email)
			values ('${patientId}', '${f.businessId}', '${owner.user_id}', 'Carlos Alberto Gómez', '3415558800', '+5493415558800', 'carlos.gomez@example.test');
			-- Como en 1/4, cada turno busca su primera franja libre; el de 18 horas, hasta 6 horas antes.
			${freeAppointmentStartSql(f.businessId, link.service_id, link.professional_id)}
			create temporary table seeded_starts on commit drop as select
				pg_temp.free_appointment_start(now() + interval '5 days', interval '30 minutes', 24, now()) as reported,
				pg_temp.free_appointment_start(now() + interval '6 days', interval '30 minutes', 24, now()) as expiring,
				pg_temp.free_appointment_start(now() + interval '7 days', interval '30 minutes', 24, now()) as expired,
				pg_temp.free_appointment_start(now() + interval '9 days', interval '30 minutes', 24, now()) as later,
				pg_temp.free_appointment_start(now() + interval '15 days', interval '30 minutes', 24, now()) as credit,
				pg_temp.free_appointment_start(now() + interval '18 hours', interval '-30 minutes', 12, now()) as cutoff_paid;
			insert into public.appointments(
				id, business_id, patient_id, service_id, professional_id,
				starts_at, ends_at, blocking_starts_at, blocking_ends_at,
				status, source,
				service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot, patient_name_at_booking
			) values
				('${aptReportedId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'reported')},
				 'reserved', 'manual', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Carlos Alberto Gómez'),
				('${aptExpiringId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'expiring')},
				 'reserved', 'manual', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Carlos Alberto Gómez'),
				('${aptExpiredId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'expired')},
				 'reserved', 'manual', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Carlos Alberto Gómez'),
				('${aptLaterId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'later')},
				 'reserved', 'manual', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Carlos Alberto Gómez'),
				('${aptCreditSrcId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'credit')},
				 'reserved', 'manual', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Carlos Alberto Gómez'),
				('${aptCutoffPaidId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 ${seededHour('seeded_starts', 'cutoff_paid')},
				 'confirmed', 'manual', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Carlos Alberto Gómez');
			-- 1. Avisó que pagó
			update public.appointment_deposits
			set patient_payment_notice_at = now() - interval '20 minutes',
				request_from = now() - interval '2 hours',
				due_at = now() + interval '30 hours',
				auto_cancel = false,
				auto_cancel_suppressed_by_payment_notice = true
			where appointment_id = '${aptReportedId}';
			-- 2. Vencen en menos de 24 horas
			update public.appointment_deposits
			set request_from = now() - interval '2 hours',
				due_at = now() + interval '10 hours',
				auto_cancel = true
			where appointment_id = '${aptExpiringId}';
			-- 3. Vencidas sin cancelar
			update public.appointment_deposits
			set request_from = now() - interval '48 hours',
				due_at = now() - interval '2 hours',
				auto_cancel = false
			where appointment_id = '${aptExpiredId}';
			-- 4. Más adelante
			update public.appointment_deposits
			set request_from = now() - interval '1 hour',
				due_at = now() + interval '72 hours',
				auto_cancel = true
			where appointment_id = '${aptLaterId}';
			-- 5. Crédito disponible desde aptCreditSrcId
			update public.appointment_deposits
			set status = 'paid', recorded_at = now() - interval '3 hours', auto_cancel = false
			where appointment_id = '${aptCreditSrcId}';
			update public.appointments set status = 'cancelled' where id = '${aptCreditSrcId}';
			insert into public.patient_deposit_credits(business_id, patient_id, source_appointment_id, source_requirement_id, amount, status, reason)
			select '${f.businessId}', '${patientId}', '${aptCreditSrcId}', r.id, 40000, 'available', 'cancelled_in_time'
			from public.appointment_deposit_requirements r
			where r.appointment_id = '${aptCreditSrcId}' and r.is_current = true
			limit 1
			on conflict (source_requirement_id) do nothing;
			-- 6. Turno dentro de 48h con seña pagada (para abrir diálogo «¿Quién pidió el cambio?»)
			update public.appointment_deposits
			set status = 'paid', recorded_at = now() - interval '2 hours', auto_cancel = false
			where appointment_id = '${aptCutoffPaidId}';
			commit;`);

		await chooseTheme(page, 'light');
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		await page.waitForURL(/\/odonto\//, { timeout: 15_000 }).catch(() => {});

		const staffP1Screens: Array<{ name: string; url: string; modes: Array<'light' | 'dark'>; capture?: boolean; checkKeyboard?: boolean }> = [
			{ name: 's1-agenda-dia', url: `${origin}/odonto/agenda`, modes: ['light', 'dark'], capture: false, checkKeyboard: true },
			{ name: 's1-agenda-vacia', url: `${origin}/odonto/agenda?dia=2099-01-15`, modes: ['light'], capture: true },
			{ name: 's1-agenda-semana', url: `${origin}/odonto/agenda/semana`, modes: ['light', 'dark'], capture: false },
			{ name: 's2-turno-detalle', url: `${origin}/odonto/turnos/${aptLaterId}`, modes: ['light', 'dark'], capture: false, checkKeyboard: true },
			{ name: 's3-senas-4-secciones', url: `${origin}/odonto/senas`, modes: ['light', 'dark'], capture: true, checkKeyboard: true },
			{ name: 's4-recordatorios', url: `${origin}/odonto/recordatorios`, modes: ['light', 'dark'], capture: false },
			{ name: 's5-pacientes-lista', url: `${origin}/odonto/pacientes`, modes: ['light', 'dark'], capture: false },
			{ name: 's5-pacientes-vacio', url: `${origin}/odonto/pacientes?q=zzzznoexiste999`, modes: ['light'], capture: true },
			{ name: 's5-paciente-ficha', url: `${origin}/odonto/pacientes/${patientId}`, modes: ['light', 'dark'], capture: false },
			{ name: 's5-paciente-datos', url: `${origin}/odonto/pacientes/${patientId}?tab=datos`, modes: ['light', 'dark'], capture: false },
			{ name: 's5-paciente-info-previa', url: `${origin}/odonto/pacientes/${patientId}/informacion-previa`, modes: ['light', 'dark'], capture: true },
			{ name: 's5-pacientes-papelera', url: `${origin}/odonto/pacientes/papelera`, modes: ['light', 'dark'], capture: true },
			{ name: 's6-seguimientos', url: `${origin}/odonto/seguimientos`, modes: ['light', 'dark'], capture: false },
			{ name: 's6-seguimientos-importantes', url: `${origin}/odonto/seguimientos/importantes`, modes: ['light', 'dark'], capture: true },
			{ name: 'p8-odonto-error', url: `${origin}/odonto/pagina-que-no-existe`, modes: ['light', 'dark'], capture: false }
		];

		for (const item of staffP1Screens) {
			screensCovered.push(item.name);
			for (const mode of item.modes) {
				await chooseTheme(page, mode);
				await page.setViewportSize({ width: 390, height: 844 });
				await safeGoto(page, item.url);

				axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
				const cv = await contrastViolations(page);
				contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));

				if (mode === 'light') {
					touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', false)));
					if (item.name === 's3-senas-4-secciones') {
						const bodyText = await page.locator('main').innerText();
						senasSectionsSeen.avisoQuePago = /avis[oó] que pag[oó]/i.test(bodyText);
						senasSectionsSeen.vencenEn24h = /vencen en menos de 24/i.test(bodyText);
						senasSectionsSeen.vencidasSinCancelar = /vencidas sin cancelar/i.test(bodyText);
						senasSectionsSeen.masAdelante = /m[aá]s adelante/i.test(bodyText);
						senasSectionsSeen.creditoAplicar = /aplicar/i.test(bodyText);
					}
					if (item.capture) {
						await takeShot(`${item.name}-light-390`);
						await page.setViewportSize({ width: 1280, height: 800 });
						await takeShot(`${item.name}-light-1280`);
					}
					if (item.checkKeyboard) {
						keyboardFindings.push(await measureKeyboardAndFocus(page, item.name));
						reducedMotionFindings.push(await measureReducedMotion(page, item.name));
					}
					const sw = await sweepAll26(page, item.name, mode, true);
					layoutFindings.push(...sw.layout);
					cutNavFindings.push(...sw.cutNav);
				} else if (item.capture) {
					await takeShot(`${item.name}-dark-390`);
				}
			}
		}

		// Probar Aplicar / Deshacer crédito en /odonto/senas
		await chooseTheme(page, 'light');
		await page.setViewportSize({ width: 390, height: 844 });
		await safeGoto(page, `${origin}/odonto/senas`);
		const applyBtn = page.getByRole('button', { name: /aplicar/i }).first();
		if (await applyBtn.isVisible().catch(() => false)) {
			await applyBtn.click();
			await page.waitForLoadState('networkidle').catch(() => {});
			screensCovered.push('s3-senas-credito-aplicado');
			senasSectionsSeen.creditoDeshacerVisible = await page.getByRole('button', { name: /deshacer/i }).first().isVisible().catch(() => false);
			await takeShot('s3-senas-credito-aplicado-light-390');
			touchFindings.push(...(await measureTouchTargets(page, 's3-senas-credito-aplicado', '390x844', false)));
			const undoBtn = page.getByRole('button', { name: /deshacer/i }).first();
			if (await undoBtn.isVisible().catch(() => false)) {
				await undoBtn.click();
				await page.waitForLoadState('networkidle').catch(() => {});
			}
		}

		// Probar diálogo «¿Quién pidió el cambio?» en /odonto/turnos/[aptCutoffPaidId]
		await safeGoto(page, `${origin}/odonto/turnos/${aptCutoffPaidId}`);
		const cancelTrigger = page.getByRole('button', { name: /cancelar turno/i }).first();
		if (await cancelTrigger.isVisible().catch(() => false)) {
			await cancelTrigger.click();
			await page.waitForTimeout(300);
			screensCovered.push('s2-dialogo-quien-pidio-cambio');
			axeFindings.push(...(await runFullAxe(page, 's2-dialogo-quien-pidio-cambio', 'light-390')));
			touchFindings.push(...(await measureTouchTargets(page, 's2-dialogo-quien-pidio-cambio', '390x844', false)));
			await takeShot('s2-dialogo-quien-pidio-cambio-light-390');
		}

		const summary = {
			part: '2/4-staff-p1',
			browser: browserName,
			screensCoveredCount: screensCovered.length,
			screensCovered,
			senasSectionsSeen,
			counts: {
				layoutFindings: layoutFindings.length,
				cutNavFindings: cutNavFindings.length,
				contrastFindings: contrastFindings.length,
				axeFindings: axeFindings.length,
				touchFindings: touchFindings.length,
				keyboardChecks: keyboardFindings.length,
				reducedMotionChecks: reducedMotionFindings.length
			},
			cutNavFindings: [...new Set(cutNavFindings)],
			keyboardFindings,
			reducedMotionFindings,
			layoutFindings,
			contrastFindings,
			axeFindings,
			touchFindings
		};

		await info.attach(`ux-audit-fase-a-part2-${browserName}`, {
			body: JSON.stringify(summary, null, 2),
			contentType: 'application/json'
		});
		console.log(`UX_AUDIT_FASE_A_P2_${browserName.toUpperCase()}:`, JSON.stringify(summary.counts));
	} finally {
		const prevDp = prevDepositPolicy === 'null' ? null : JSON.parse(prevDepositPolicy);
		const prevEp = prevEmailPolicy === 'null' ? null : JSON.parse(prevEmailPolicy);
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
		const restoreEpSql = prevEp
			? `update public.appointment_email_policies set self_management_cutoff_hours = ${prevEp.self_management_cutoff_hours ?? 'null'} where business_id = '${f.businessId}';`
			: `delete from public.appointment_email_policies where business_id = '${f.businessId}';`;
		const appts = `'${aptReportedId}','${aptExpiringId}','${aptExpiredId}','${aptLaterId}','${aptCreditSrcId}','${aptCutoffPaidId}'`;
		f.sql(`begin;
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${patientId}' or entity_id in (${appts}));
			delete from public.patient_deposit_credits where business_id='${f.businessId}' and patient_id='${patientId}';
			delete from public.appointment_deposit_events where appointment_id in (${appts});
			delete from public.appointment_deposit_requirements where appointment_id in (${appts});
			delete from public.appointment_deposits where appointment_id in (${appts});
			delete from public.appointments where id in (${appts});
			delete from public.patients where id = '${patientId}';
			${restoreDpSql}
			${restoreEpSql}
			update private.deposit_automation set enabled = ${prevAutomation} where singleton;
			commit;`);
	}
});

test('@ux-audit-fase-a (3/4) profesional y configuración N-1 a N-3 (todas las rutas pendientes y 26 anchos)', async ({ page, browserName }, info) => {
	test.setTimeout(1_200_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());

	const layoutFindings: Array<LayoutIssue & { screen: string; mode: string; viewport: string }> = [];
	const cutNavFindings: string[] = [];
	const contrastFindings: Array<ContrastViolation & { screen: string; mode: string; viewport: string }> = [];
	const axeFindings: AxeFinding[] = [];
	const touchFindings: TouchTargetFinding[] = [];
	const keyboardFindings: KeyboardFinding[] = [];
	const screensCovered: string[] = [];

	const takeShot = async (name: string) => {
		if (browserName !== 'chromium') return;
		await page.screenshot({ path: info.outputPath(`${name}.jpg`), type: 'jpeg', quality: 55, fullPage: false });
	};

	let profUserId: string | null = null;
	let tempProfId: string | null = null;
	let tempPatId: string | null = null;
	let tempSvcId: string | null = null;

	try {
		await chooseTheme(page, 'light');
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		await page.waitForURL(/\/odonto\//, { timeout: 15_000 }).catch(() => {});

		const ownerP2Screens: Array<{ name: string; url: string; capture?: boolean }> = [
			{ name: 'n2-profesionales', url: `${origin}/odonto/profesionales` },
			{ name: 'n2-profesional-detalle', url: `${origin}/odonto/profesionales/${link.professional_id}`, capture: true },
			{ name: 'n2-profesional-aranceles', url: `${origin}/odonto/profesionales/${link.professional_id}/aranceles`, capture: true },
			{ name: 'n2-profesional-historial', url: `${origin}/odonto/profesionales/${link.professional_id}/historial`, capture: true },
			{ name: 'n2-profesional-preguntas', url: `${origin}/odonto/profesionales/${link.professional_id}/preguntas`, capture: true },
			{ name: 'n2-disponibilidad', url: `${origin}/odonto/disponibilidad` },
			{ name: 'n2-servicios', url: `${origin}/odonto/servicios` },
			{ name: 'n2-mensajes', url: `${origin}/odonto/mensajes` },
			{ name: 'n2-config-hub', url: `${origin}/odonto/configuracion`, capture: true },
			{ name: 'n2-config-ayuda', url: `${origin}/odonto/configuracion/ayuda`, capture: true },
			{ name: 'n2-config-comunicacion', url: `${origin}/odonto/configuracion/comunicacion` },
			{ name: 'n2-config-consultorio-publico', url: `${origin}/odonto/configuracion/consultorio-publico` },
			{ name: 'n2-config-correo', url: `${origin}/odonto/configuracion/correo` },
			{ name: 'n2-config-documentos', url: `${origin}/odonto/configuracion/documentos`, capture: true },
			{ name: 'n2-config-negocio', url: `${origin}/odonto/configuracion/negocio`, capture: true },
			{ name: 'n2-config-negocio-contacto', url: `${origin}/odonto/configuracion/negocio/contacto`, capture: true },
			{ name: 'n2-config-resena-google', url: `${origin}/odonto/configuracion/resena-google`, capture: true },
			{ name: 'n2-config-reserva-online', url: `${origin}/odonto/configuracion/reserva-online` },
			{ name: 'n2-config-reserva-webs', url: `${origin}/odonto/configuracion/reserva-online/webs`, capture: true },
			{ name: 'n2-config-senas', url: `${origin}/odonto/configuracion/senas` },
			{ name: 'n2-config-usuarios', url: `${origin}/odonto/configuracion/usuarios`, capture: true },
			{ name: 'n2-config-whatsapp', url: `${origin}/odonto/configuracion/whatsapp` }
		];

		for (const item of ownerP2Screens) {
			screensCovered.push(item.name);
			for (const mode of ['light', 'dark'] as const) {
				await chooseTheme(page, mode);
				await page.setViewportSize({ width: 390, height: 844 });
				await safeGoto(page, item.url);

				axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
				const cv = await contrastViolations(page);
				contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));
				if (mode === 'light') {
					touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', false)));
					if (item.capture) await takeShot(`${item.name}-light-390`);
					const sw = await sweepAll26(page, item.name, mode, true);
					layoutFindings.push(...sw.layout);
					cutNavFindings.push(...sw.cutNav);
				}
			}
		}

		// Rol profesional N-1: /odonto/mis-turnos y /odonto/mis-preguntas
		const profEmail = `ux-prof-${randomUUID()}@example.test`;
		const profPass = `UxAuditProf-${randomUUID()}`;
		const created = await f.admin.auth.admin.createUser({ email: profEmail, password: profPass, email_confirm: true });
		if (created.error || !created.data.user?.id) throw new Error('Could not create professional user for Phase A audit.');
		profUserId = created.data.user.id;
		tempProfId = (await must(f.admin.from('professionals').insert({ business_id: f.businessId, name: 'Dra. Laura Méndez' }).select('id').single())).id;
		await must(f.admin.from('business_users').insert({ business_id: f.businessId, user_id: profUserId, role: 'professional', status: 'active', accepted_at: new Date().toISOString() }).select('user_id').single());
		await must(f.admin.from('professional_users').insert({ business_id: f.businessId, professional_id: tempProfId, user_id: profUserId }).select('user_id').single());
		tempSvcId = (await must(f.admin.from('services').insert({ business_id: f.businessId, name: 'Control profesional', duration_minutes: 30 }).select('id').single())).id;
		await must(f.admin.from('professional_services').insert({ business_id: f.businessId, professional_id: tempProfId, service_id: tempSvcId }).select('service_id').single());
		tempPatId = (await must(f.admin.from('patients').insert({ business_id: f.businessId, owner_id: owner.user_id, full_name: 'Elena Morales', phone: '3415551122', phone_e164: '+5493415551122' }).select('id').single())).id;
		const starts = new Date(Date.now() + 30 * 60_000).toISOString();
		const ends = new Date(Date.now() + 60 * 60_000).toISOString();
		await must(f.admin.from('appointments').insert({
			business_id: f.businessId, patient_id: tempPatId, service_id: tempSvcId, professional_id: tempProfId,
			starts_at: starts, ends_at: ends, blocking_starts_at: starts, blocking_ends_at: ends,
			status: 'reserved', source: 'manual', service_name_snapshot: 'Control profesional', professional_name_snapshot: 'Dra. Laura Méndez',
			duration_minutes_snapshot: 30, patient_name_at_booking: 'Elena Morales'
		}).select('id').single());

		await page.context().clearCookies();
		await signInWithPassword(page, profEmail, profPass);
		for (const item of [
			{ name: 'n1-mis-turnos', url: `${origin}/odonto/mis-turnos` },
			{ name: 'n1-mis-preguntas', url: `${origin}/odonto/mis-preguntas` }
		]) {
			screensCovered.push(item.name);
			for (const mode of ['light', 'dark'] as const) {
				await chooseTheme(page, mode);
				await page.setViewportSize({ width: 390, height: 844 });
				await safeGoto(page, item.url);
				axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
				const cv = await contrastViolations(page);
				contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));
				if (mode === 'light') {
					touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', false)));
					await takeShot(`${item.name}-light-390`);
					const sw = await sweepAll26(page, item.name, mode, true);
					layoutFindings.push(...sw.layout);
					cutNavFindings.push(...sw.cutNav);
				}
			}
		}

		// Pantallas públicas de acceso N-3: /login (+ error), /reset, /reset/callback, /confirmar-correo
		await page.context().clearCookies();
		for (const item of [
			{ name: 'n3-login', url: `${origin}/login`, checkKeyboard: true },
			{ name: 'n3-reset', url: `${origin}/reset`, checkKeyboard: false },
			{ name: 'n3-reset-callback', url: `${origin}/reset/callback`, checkKeyboard: false },
			{ name: 'n3-confirmar-correo', url: `${origin}/confirmar-correo`, checkKeyboard: false }
		]) {
			screensCovered.push(item.name);
			for (const mode of ['light', 'dark'] as const) {
				await chooseTheme(page, mode);
				await page.setViewportSize({ width: 390, height: 844 });
				await safeGoto(page, item.url);
				axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
				const cv = await contrastViolations(page);
				contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));
				if (mode === 'light') {
					touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', false)));
					await takeShot(`${item.name}-light-390`);
					if (item.checkKeyboard) keyboardFindings.push(await measureKeyboardAndFocus(page, item.name));
					const sw = await sweepAll26(page, item.name, mode, false);
					layoutFindings.push(...sw.layout);
				}
			}
		}

		// Estado de error en /login
		await chooseTheme(page, 'light');
		await page.setViewportSize({ width: 390, height: 844 });
		await safeGoto(page, `${origin}/login`);
		await page.locator('input[type="email"]').fill('no-existe-ux@example.test').catch(() => {});
		await page.locator('input[type="password"]').fill('ClaveIncorrecta123!').catch(() => {});
		await page.locator('button[type="submit"]').first().click().catch(() => {});
		await page.waitForTimeout(800);
		screensCovered.push('n3-login-error');
		axeFindings.push(...(await runFullAxe(page, 'n3-login-error', 'light-390')));
		await takeShot('n3-login-error-light-390');

		const summary = {
			part: '3/4-prof-config-auth',
			browser: browserName,
			screensCoveredCount: screensCovered.length,
			screensCovered,
			counts: {
				layoutFindings: layoutFindings.length,
				cutNavFindings: cutNavFindings.length,
				contrastFindings: contrastFindings.length,
				axeFindings: axeFindings.length,
				touchFindings: touchFindings.length,
				keyboardChecks: keyboardFindings.length
			},
			cutNavFindings: [...new Set(cutNavFindings)],
			keyboardFindings,
			layoutFindings,
			contrastFindings,
			axeFindings,
			touchFindings
		};

		await info.attach(`ux-audit-fase-a-part3-${browserName}`, {
			body: JSON.stringify(summary, null, 2),
			contentType: 'application/json'
		});
		console.log(`UX_AUDIT_FASE_A_P3_${browserName.toUpperCase()}:`, JSON.stringify(summary.counts));
	} finally {
		const none = '00000000-0000-0000-0000-000000000000';
		f.sql(`begin;
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${tempPatId ?? none}' or entity_id in (select id from public.appointments where business_id='${f.businessId}' and patient_id='${tempPatId ?? none}'));
			delete from public.appointments where business_id='${f.businessId}' and patient_id='${tempPatId ?? none}';
			delete from public.patients where business_id='${f.businessId}' and id='${tempPatId ?? none}';
			delete from public.professional_users where business_id='${f.businessId}' and professional_id='${tempProfId ?? none}';
			delete from public.professional_services where business_id='${f.businessId}' and professional_id='${tempProfId ?? none}';
			delete from public.services where business_id='${f.businessId}' and id='${tempSvcId ?? none}';
			delete from public.professionals where business_id='${f.businessId}' and id='${tempProfId ?? none}';
			delete from public.business_users where business_id='${f.businessId}' and user_id='${profUserId ?? none}';
			commit;`);
		if (profUserId) await f.admin.auth.admin.deleteUser(profUserId).catch(() => {});
	}
});

test('@ux-audit-fase-a (4/4) prioridad 3, maestro, suscripción, legales y 26 anchos', async ({ page, browserName }, info) => {
	test.setTimeout(900_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;

	const layoutFindings: Array<LayoutIssue & { screen: string; mode: string; viewport: string }> = [];
	const cutNavFindings: string[] = [];
	const contrastFindings: Array<ContrastViolation & { screen: string; mode: string; viewport: string }> = [];
	const axeFindings: AxeFinding[] = [];
	const touchFindings: TouchTargetFinding[] = [];
	const screensCovered: string[] = [];

	const takeShot = async (name: string) => {
		if (browserName !== 'chromium') return;
		await page.screenshot({ path: info.outputPath(`${name}.jpg`), type: 'jpeg', quality: 55, fullPage: false });
	};

	// 4A. Pantallas de prioridad 3 con sesión owner
	await chooseTheme(page, 'light');
	await loginWithSharedSession(page, { email: f.email, password: f.password });
	await page.waitForURL(/\/odonto\//, { timeout: 15_000 }).catch(() => {});

	for (const item of [
		{ name: 'p3-suscripcion', url: `${origin}/odonto/configuracion/suscripcion`, capture: true },
		{ name: 'p3-pago-procesando', url: `${origin}/odonto/pago/procesando`, capture: false },
		{ name: 'p3-pendiente', url: `${origin}/odonto/pendiente`, capture: false },
		{ name: 'p3-exportar-datos', url: `${origin}/odonto/exportar-datos`, capture: true }
	]) {
		screensCovered.push(item.name);
		for (const mode of ['light', 'dark'] as const) {
			await chooseTheme(page, mode);
			await page.setViewportSize({ width: 390, height: 844 });
			await safeGoto(page, item.url);
			axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
			const cv = await contrastViolations(page);
			contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));
			if (mode === 'light') {
				touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', false)));
				if (item.capture) await takeShot(`${item.name}-light-390`);
				const sw = await sweepAll26(page, item.name, mode, true);
				layoutFindings.push(...sw.layout);
				cutNavFindings.push(...sw.cutNav);
			}
		}
	}

	// 4B. Panel maestro (operador)
	const masterEmail = process.env.MASTER_EMAIL;
	const masterPassword = process.env.E2E_MASTER_PASSWORD;
	if (masterEmail && masterPassword) {
		await syntheticMasterId(f.admin.auth.admin, masterEmail, masterPassword);
		await page.context().clearCookies();
		await signInWithPassword(page, masterEmail, masterPassword);
		for (const item of [
			{ name: 'op-maestro', url: `${origin}/odonto/maestro`, capture: true },
			{ name: 'op-maestro-almacenamiento', url: `${origin}/odonto/maestro/almacenamiento`, capture: true },
			{ name: 'op-maestro-correo', url: `${origin}/odonto/maestro/correo`, capture: true }
		]) {
			screensCovered.push(item.name);
			for (const mode of ['light', 'dark'] as const) {
				await chooseTheme(page, mode);
				await page.setViewportSize({ width: 390, height: 844 });
				await safeGoto(page, item.url);
				axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
				const cv = await contrastViolations(page);
				contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));
				if (mode === 'light') {
					touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', false)));
					if (item.capture) await takeShot(`${item.name}-light-390`);
					const sw = await sweepAll26(page, item.name, mode, true);
					layoutFindings.push(...sw.layout);
					cutNavFindings.push(...sw.cutNav);
				}
			}
		}
	}

	// 4C. Legales y portada pública
	await page.context().clearCookies();
	for (const item of [
		{ name: 'p3-inicio', url: `${origin}/`, capture: false },
		{ name: 'p3-privacidad', url: `${origin}/privacidad`, capture: true },
		{ name: 'p3-terminos', url: `${origin}/terminos`, capture: true }
	]) {
		screensCovered.push(item.name);
		for (const mode of ['light', 'dark'] as const) {
			await chooseTheme(page, mode);
			await page.setViewportSize({ width: 390, height: 844 });
			await safeGoto(page, item.url);
			axeFindings.push(...(await runFullAxe(page, item.name, `${mode}-390`)));
			const cv = await contrastViolations(page);
			contrastFindings.push(...cv.violations.map((v) => ({ ...v, screen: item.name, mode, viewport: '390x844' })));
			if (mode === 'light') {
				touchFindings.push(...(await measureTouchTargets(page, item.name, '390x844', false)));
				if (item.capture) await takeShot(`${item.name}-light-390`);
				const sw = await sweepAll26(page, item.name, mode, false);
				layoutFindings.push(...sw.layout);
			}
		}
	}

	const summary = {
		part: '4/4-p3-master-legal',
		browser: browserName,
		screensCoveredCount: screensCovered.length,
		screensCovered,
		counts: {
			layoutFindings: layoutFindings.length,
			cutNavFindings: cutNavFindings.length,
			contrastFindings: contrastFindings.length,
			axeFindings: axeFindings.length,
			touchFindings: touchFindings.length
		},
		cutNavFindings: [...new Set(cutNavFindings)],
		layoutFindings,
		contrastFindings,
		axeFindings,
		touchFindings
	};

	await info.attach(`ux-audit-fase-a-part4-${browserName}`, {
		body: JSON.stringify(summary, null, 2),
		contentType: 'application/json'
	});
	console.log(`UX_AUDIT_FASE_A_P4_${browserName.toUpperCase()}:`, JSON.stringify(summary.counts));
});
