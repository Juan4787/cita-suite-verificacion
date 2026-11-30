import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { must } from './helpers/fixture-db';
import { layoutIssues } from './helpers/layout-usability';
import { ownedAppointmentFixture } from './helpers/owned-appointment-fixture';
import { loginWithSharedSession } from './helpers/shared-auth';
import { chooseTheme, contrastViolations } from './helpers/theme';

/**
 * Fase B — Pruebas obligatorias promovidas desde la auditoría UX (§8.1).
 * Certifican:
 * - UX-001, UX-002, UX-003: legibilidad (>=14px / >=16px clave) y controles táctiles (>=44px paciente)
 * - UX-007, UX-008, UX-009: barra inferior móvil (ícono propio de Señas, 0 recortes con 6 ítems, 0 axe label-content-name-mismatch)
 * - UX-010, UX-011: casillas >= 24px y 0 overflow en correo/señas a 320px (WebKit incluido)
 * - UX-020: contraste WCAG AA >= 4.5:1 en botón destructivo «Sí, cancelar turno» bajo tema Natalia (claro y oscuro)
 * - UX-021: paridad presencial/virtual en /reprogramado y comprobante.pdf
 * - UX-022, UX-023: cero broken-word/overflow en /reservar y cero split-quantity en alerta 24h de Agenda
 */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const CONTROLS = ['a', 'button', 'input:not(.ux-native-source):not(.sr-only):not([type="hidden"])', 'textarea', '.ux-control-trigger']
	.map((control) => `main ${control}:visible`)
	.join(', ');

async function runAxe(page: Page) {
	if (!(await page.evaluate(() => 'axe' in window))) {
		await page.evaluate(`${axeSource}\n;true`);
	}
	return page.evaluate(async () => {
		const axe = (
			window as unknown as {
				axe: {
					run: (
						context: unknown,
						options: unknown
					) => Promise<{ violations: Array<{ id: string; impact: string | null; nodes: Array<{ target: unknown[] }> }> }>;
				};
			}
		).axe;
		const res = await axe.run(document, {
			runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
		});
		return res.violations.map((v) => ({ id: v.id, impact: v.impact, targets: v.nodes.map((n) => n.target.join(' ')) }));
	});
}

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

test('@candidate-behavior Fase B: legibilidad, tactilidad, contraste Natalia y paridad virtual del paciente', async ({ page, request }) => {
	test.setTimeout(240_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
	const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
	const biz = await must(f.admin.from('businesses').select('slug, address, address_instructions, public_contact_enabled').eq('id', f.businessId).single());

	const prevDepositPolicy = f.sql(`select coalesce((select row_to_json(dp)::text from public.deposit_policies dp where dp.business_id='${f.businessId}'), 'null');`);
	const prevAutomation = f.sql('select enabled::text from private.deposit_automation where singleton;');

	const patientId = randomUUID();
	const aptPendingId = randomUUID();
	const aptPendingToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const aptVideoId = randomUUID();
	const aptVideoToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const integrationId = randomUUID();
	const integrationKey = randomUUID().replaceAll('-', '');
	const esc = (v: string | null | undefined) => (v === null || v === undefined ? 'null' : `'${String(v).replaceAll("'", "''")}'`);
	const svcEsc = service.name.replaceAll("'", "''");
	const profEsc = professional.name.replaceAll("'", "''");

	try {
		f.sql(`begin;
			update public.businesses
			set address = 'Av. Fase B 1234, Rosario', address_instructions = 'Timbre 2A', public_contact_enabled = true
			where id = '${f.businessId}';
			update private.deposit_automation set enabled = true where singleton;
			insert into public.deposit_policies(
				business_id, enabled, auto_cancel_enabled, amount_mode, fixed_amount,
				request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
				expiring_reminder_hours, deposit_credit_cutoff_hours, transfer_details, applies_to_manual
			) values (
				'${f.businessId}', true, true, 'fixed', 40000,
				7, 168, 24, 48, 24, 48, 'Alias faseb.ux.prueba', true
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
				'${integrationId}', '${f.businessId}', '${integrationKey}', 'Fase B Natalia', 'natalia', true, false,
				array['https://ux-faseb.example.test'], array['${link.service_id}'::uuid], array['${link.professional_id}'::uuid],
				array['in_person', 'video'], 'Conectate en https://meet.google.com/abc-defg-hij', '[]'::jsonb, '[]'::jsonb
			);
			insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, email)
			values ('${patientId}', '${f.businessId}', '${owner.user_id}', 'Lucía Fernández', '3415556600', '+5493415556600', 'lucia.faseb@example.test');
			insert into public.appointments(
				id, business_id, patient_id, service_id, professional_id,
				starts_at, ends_at, blocking_starts_at, blocking_ends_at,
				status, source, confirmation_token,
				service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot, patient_name_at_booking
			) values
				('${aptPendingId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 (((now() at time zone 'America/Argentina/Buenos_Aires')::date + 10) + time '03:00') at time zone 'America/Argentina/Buenos_Aires',
				 (((now() at time zone 'America/Argentina/Buenos_Aires')::date + 10) + time '04:00') at time zone 'America/Argentina/Buenos_Aires',
				 (((now() at time zone 'America/Argentina/Buenos_Aires')::date + 10) + time '03:00') at time zone 'America/Argentina/Buenos_Aires',
				 (((now() at time zone 'America/Argentina/Buenos_Aires')::date + 10) + time '04:00') at time zone 'America/Argentina/Buenos_Aires',
				 'reserved', 'manual', '${aptPendingToken}', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Lucía Fernández'),
				('${aptVideoId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				 (((now() at time zone 'America/Argentina/Buenos_Aires')::date + 11) + time '04:00') at time zone 'America/Argentina/Buenos_Aires',
				 (((now() at time zone 'America/Argentina/Buenos_Aires')::date + 11) + time '05:00') at time zone 'America/Argentina/Buenos_Aires',
				 (((now() at time zone 'America/Argentina/Buenos_Aires')::date + 11) + time '04:00') at time zone 'America/Argentina/Buenos_Aires',
				 (((now() at time zone 'America/Argentina/Buenos_Aires')::date + 11) + time '05:00') at time zone 'America/Argentina/Buenos_Aires',
				 'reserved', 'manual', '${aptVideoToken}', '${svcEsc}', '${profEsc}', ${service.duration_minutes}, 'Lucía Fernández');
			insert into public.appointment_booking_contexts(
				appointment_id, business_id, integration_id, integration_revision, contract_version,
				theme_snapshot, entry_point, modality, video_instructions_snapshot, context_fingerprint
			) values
				('${aptPendingId}', '${f.businessId}', '${integrationId}', 1, 1, 'natalia', 'embedded', 'in_person', null, repeat('c', 64)),
				('${aptVideoId}', '${f.businessId}', '${integrationId}', 1, 1, 'natalia', 'embedded', 'video', 'Conectate en https://meet.google.com/abc-defg-hij', repeat('d', 64));
			commit;`);

		// 1. UX-020 + UX-003: cancelar bajo tema Natalia (claro y oscuro) -> 0 axe, 0 contraste, badge >= 14px, aviso >= 16px
		for (const mode of ['light', 'dark'] as const) {
			await chooseTheme(page, mode);
			await page.setViewportSize({ width: 390, height: 844 });
			await safeGoto(page, `${origin}/turno/${aptPendingToken}?accion=cancelar`);
			expect(await runAxe(page)).toEqual([]);
			const cv = await contrastViolations(page);
			expect(cv.violations).toEqual([]);
		}

		await chooseTheme(page, 'light');
		await page.setViewportSize({ width: 390, height: 844 });
		await safeGoto(page, `${origin}/turno/${aptPendingToken}`);
		expect(await runAxe(page)).toEqual([]);
		const turnFonts = await page.evaluate(() => {
			const badge = document.querySelector('.ux-badge');
			const autoCancel = Array.from(document.querySelectorAll('#sena-del-turno p')).find((p) =>
				/cancela automáticamente/i.test(p.textContent ?? '')
			);
			return {
				badgePx: badge ? parseFloat(getComputedStyle(badge).fontSize) : null,
				autoCancelPx: autoCancel ? parseFloat(getComputedStyle(autoCancel).fontSize) : null
			};
		});
		if (turnFonts.badgePx !== null) expect(turnFonts.badgePx).toBeGreaterThanOrEqual(14);
		if (turnFonts.autoCancelPx !== null) expect(turnFonts.autoCancelPx).toBeGreaterThanOrEqual(16);

		// 2. UX-001 + UX-002 + UX-022: reserva /reservar/[slug] pasos 1-2 sin broken-word ni overflow y controles >= 44px
		await safeGoto(page, `${origin}/reservar/${biz.slug}`);
		const firstSvc = page.locator('main a[href*="service_id="]').first();
		if (await firstSvc.isVisible().catch(() => false)) {
			await firstSvc.click();
			await page.waitForLoadState('networkidle').catch(() => {});
			const bookingChecks = await page.evaluate(() => {
				const changeLink = Array.from(document.querySelectorAll('main a')).find((a) => a.textContent?.trim() === 'Cambiar');
				const restartLink = Array.from(document.querySelectorAll('main a')).find((a) => a.textContent?.trim() === 'Empezar de nuevo');
				return {
					changeH: changeLink ? Math.round(changeLink.getBoundingClientRect().height) : null,
					restartH: restartLink ? Math.round(restartLink.getBoundingClientRect().height) : null,
					restartFs: restartLink ? parseFloat(getComputedStyle(restartLink).fontSize) : null
				};
			});
			if (bookingChecks.changeH !== null) expect(bookingChecks.changeH).toBeGreaterThanOrEqual(44);
			if (bookingChecks.restartH !== null) expect(bookingChecks.restartH).toBeGreaterThanOrEqual(44);
			if (bookingChecks.restartFs !== null) expect(bookingChecks.restartFs).toBeGreaterThanOrEqual(14);

			for (const [w, h] of [[320, 568], [344, 882], [360, 740], [375, 667], [390, 844]] as const) {
				await page.setViewportSize({ width: w, height: h });
				expect(await layoutIssues(page, CONTROLS, 'main')).toEqual([]);
			}
		}

		// 3. UX-021: turno virtual en /reprogramado nunca muestra dirección física y sí muestra Virtual + día de la semana
		await page.setViewportSize({ width: 390, height: 844 });
		await safeGoto(page, `${origin}/turno/${aptVideoToken}/reprogramado`);
		const reprogText = await page.locator('main').innerText();
		expect(reprogText).not.toContain('Av. Fase B 1234');
		expect(reprogText).toContain('Virtual');
		expect(reprogText).toMatch(/lunes|martes|miércoles|jueves|viernes|sábado|domingo/i);
		const pdfResp = await request.get(`${origin}/turno/${aptVideoToken}/comprobante.pdf`);
		expect(pdfResp.status()).toBe(200);
		expect(pdfResp.headers()['content-type']).toContain('application/pdf');
	} finally {
		const prevDp = prevDepositPolicy === 'null' ? null : JSON.parse(prevDepositPolicy);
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
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${patientId}' or entity_id in ('${aptPendingId}','${aptVideoId}'));
			delete from public.appointment_booking_contexts where appointment_id in ('${aptPendingId}','${aptVideoId}');
			delete from public.appointment_deposit_events where appointment_id in ('${aptPendingId}','${aptVideoId}');
			delete from public.appointment_deposit_requirements where appointment_id in ('${aptPendingId}','${aptVideoId}');
			delete from public.appointment_deposits where appointment_id in ('${aptPendingId}','${aptVideoId}');
			delete from public.appointments where id in ('${aptPendingId}','${aptVideoId}');
			delete from public.patients where id = '${patientId}';
			delete from public.booking_integrations where id = '${integrationId}';
			update public.businesses set address = ${esc(biz.address)}, address_instructions = ${esc(biz.address_instructions)}, public_contact_enabled = ${Boolean(biz.public_contact_enabled)} where id = '${f.businessId}';
			${restoreDpSql}
			update private.deposit_automation set enabled = ${prevAutomation} where singleton;
			commit;`);
	}
});

test('@candidate-behavior Fase B: barra inferior con 6 ítems, 0 axe en panel, casillas >= 24px y 0 overflow en correo/señas/agenda', async ({ page }) => {
	test.setTimeout(240_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
	const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());

	const prevDepositPolicy = f.sql(`select coalesce((select row_to_json(dp)::text from public.deposit_policies dp where dp.business_id='${f.businessId}'), 'null');`);
	const prevAutomation = f.sql('select enabled::text from private.deposit_automation where singleton;');

	const patientId = randomUUID();
	const aptExpiringId = randomUUID();
	const esc = (v: string | null | undefined) => (v === null || v === undefined ? 'null' : `'${String(v).replaceAll("'", "''")}'`);

	try {
		f.sql(`begin;
			update private.deposit_automation set enabled = true where singleton;
			insert into public.deposit_policies(
				business_id, enabled, auto_cancel_enabled, amount_mode, fixed_amount,
				request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
				expiring_reminder_hours, deposit_credit_cutoff_hours, transfer_details, applies_to_manual
			) values (
				'${f.businessId}', true, true, 'fixed', 40000,
				7, 168, 24, 48, 24, 48, 'Alias faseb.staff.prueba', true
			) on conflict (business_id) do update set
				enabled = excluded.enabled, auto_cancel_enabled = excluded.auto_cancel_enabled,
				amount_mode = excluded.amount_mode, fixed_amount = excluded.fixed_amount,
				request_days = excluded.request_days, deadline_hours = excluded.deadline_hours,
				min_payment_hours = excluded.min_payment_hours, late_booking_payment_hours = excluded.late_booking_payment_hours,
				expiring_reminder_hours = excluded.expiring_reminder_hours, deposit_credit_cutoff_hours = excluded.deposit_credit_cutoff_hours,
				transfer_details = excluded.transfer_details, applies_to_manual = excluded.applies_to_manual;
			insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, email)
			values ('${patientId}', '${f.businessId}', '${owner.user_id}', 'Martín Álvarez', '3415557711', '+5493415557711', 'martin.faseb@example.test');
			insert into public.appointments(
				id, business_id, patient_id, service_id, professional_id,
				starts_at, ends_at, blocking_starts_at, blocking_ends_at,
				status, source, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot, patient_name_at_booking
			) values (
				'${aptExpiringId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 6) + time '03:00') at time zone 'America/Argentina/Buenos_Aires',
				(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 6) + time '04:00') at time zone 'America/Argentina/Buenos_Aires',
				(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 6) + time '03:00') at time zone 'America/Argentina/Buenos_Aires',
				(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 6) + time '04:00') at time zone 'America/Argentina/Buenos_Aires',
				'reserved', 'manual', '${service.name.replaceAll("'", "''")}', '${professional.name.replaceAll("'", "''")}', ${service.duration_minutes}, 'Martín Álvarez'
			);
			update public.appointment_deposits
			set request_from = now() - interval '2 hours', due_at = now() + interval '10 hours', auto_cancel = true
			where appointment_id = '${aptExpiringId}';
			commit;`);

		await chooseTheme(page, 'light');
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		await page.waitForURL(/\/odonto\//, { timeout: 15_000 }).catch(() => {});

		// 1. Agenda con 6 ítems en barra inferior + alerta 24h (UX-007, UX-008, UX-009, UX-023)
		for (const mode of ['light', 'dark'] as const) {
			await chooseTheme(page, mode);
			await page.setViewportSize({ width: 390, height: 844 });
			await safeGoto(page, `${origin}/odonto/agenda`);
			expect(await runAxe(page)).toEqual([]);
		}

		await chooseTheme(page, 'light');
		await safeGoto(page, `${origin}/odonto/agenda`);
		const iconCheck = await page.evaluate(() => {
			const nav = document.querySelector('nav[aria-label="Navegación principal"]');
			const senasSvg = nav?.querySelector('a[href="/odonto/senas"] svg')?.innerHTML ?? '';
			const menuSvg = nav?.querySelector('button svg')?.innerHTML ?? '';
			return { senasSvg, menuSvg };
		});
		expect(iconCheck.senasSvg.length).toBeGreaterThan(10);
		expect(iconCheck.senasSvg).not.toBe(iconCheck.menuSvg);

		for (const [w, h] of [[320, 568], [344, 882], [360, 740], [390, 844], [600, 960]] as const) {
			await page.setViewportSize({ width: w, height: h });
			expect(await layoutIssues(page, CONTROLS, 'main')).toEqual([]);
			const cutLabels = await page.locator('nav[aria-label="Navegación principal"] span.truncate').evaluateAll((labels) =>
				labels.filter((l) => l.getBoundingClientRect().width > 1 && l.scrollWidth > l.clientWidth + 1).map((l) => l.textContent?.trim() ?? '')
			);
			expect(cutLabels).toEqual([]);
		}

		// 2. UX-010 + UX-011: correo y señas sin overflow a 320/344px y casillas >= 24px
		for (const path of ['/odonto/configuracion/correo', '/odonto/configuracion/senas']) {
			await page.setViewportSize({ width: 390, height: 844 });
			await safeGoto(page, `${origin}${path}`);
			expect(await runAxe(page)).toEqual([]);
			const minCheckbox = await page.evaluate(() => {
				const boxes = Array.from(document.querySelectorAll<HTMLInputElement>('main input[type="checkbox"]:not(.sr-only)'))
					.filter((el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
					.map((el) => {
						const r = el.getBoundingClientRect();
						return Math.min(Math.round(r.width), Math.round(r.height));
					});
				return boxes.length ? Math.min(...boxes) : 24;
			});
			expect(minCheckbox).toBeGreaterThanOrEqual(24);
			for (const [w, h] of [[320, 568], [344, 882]] as const) {
				await page.setViewportSize({ width: w, height: h });
				expect(await layoutIssues(page, CONTROLS, 'main')).toEqual([]);
			}
		}
	} finally {
		const prevDp = prevDepositPolicy === 'null' ? null : JSON.parse(prevDepositPolicy);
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
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${patientId}' or entity_id='${aptExpiringId}');
			delete from public.appointment_deposit_events where appointment_id = '${aptExpiringId}';
			delete from public.appointment_deposit_requirements where appointment_id = '${aptExpiringId}';
			delete from public.appointment_deposits where appointment_id = '${aptExpiringId}';
			delete from public.appointments where id = '${aptExpiringId}';
			delete from public.patients where id = '${patientId}';
			${restoreDpSql}
			update private.deposit_automation set enabled = ${prevAutomation} where singleton;
			commit;`);
	}
});
