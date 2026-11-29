import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { must } from './helpers/fixture-db';
import { layoutIssues, type LayoutIssue } from './helpers/layout-usability';
import { ownedAppointmentFixture } from './helpers/owned-appointment-fixture';
import { observeRenderHealth } from './helpers/render-health';
import { loginWithSharedSession } from './helpers/shared-auth';
import { alignTaskForCapture } from './helpers/task-capture';
import { chooseTheme, contrastViolations, expectRenderedTheme } from './helpers/theme';

const addMonthsDay = (baseMonthIso: string, monthsAhead: number, day: number) => {
	const [year, month] = baseMonthIso.split('-').map(Number);
	const value = new Date(Date.UTC(year, month - 1 + monthsAhead, day, 12, 0, 0));
	return value.toISOString().slice(0, 10);
};

test('@candidate-behavior Lote 3 (P8): arancel con obra social y particular en editor, señas, reserva pública, turno y reprogramación', async ({ page }, info) => {
	test.setTimeout(300_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const assignment = await must(
		f.admin
			.from('professional_services')
			.select('service_id,professional_id')
			.eq('business_id', f.businessId)
			.limit(1)
			.single()
	);

	const bizSnapshot = f.sql(
		`select jsonb_build_object(
			'slug', slug, 'timezone', timezone, 'phone', phone, 'address', address,
			'public_booking_enabled', public_booking_enabled, 'allow_same_day_booking', allow_same_day_booking,
			'public_contact_enabled', public_contact_enabled, 'whatsapp_contact_enabled', whatsapp_contact_enabled,
			'whatsapp_phone', whatsapp_phone, 'max_booking_days_ahead', max_booking_days_ahead,
			'min_booking_notice_minutes', min_booking_notice_minutes
		)::text from public.businesses where id='${f.businessId}';`
	);
	const prevEmailPolicy = f.sql(
		`select jsonb_build_object(
			'email_enabled', email_enabled, 'require_email', require_email,
			'show_cancel', show_cancel, 'show_reschedule', show_reschedule,
			'self_management_cutoff_hours', self_management_cutoff_hours
		)::text from public.appointment_email_policies where business_id='${f.businessId}';`
	);
	const prevDefaultIntegrations = f.sql(
		`select coalesce((select jsonb_agg(id) from public.booking_integrations where business_id='${f.businessId}' and is_default), '[]'::jsonb)::text;`
	);
	const prevRulesSnapshot = f.sql(
		`select coalesce((select jsonb_agg(jsonb_build_object(
			'id', id, 'weekday', weekday, 'start_time', start_time::text, 'end_time', end_time::text,
			'slot_interval_minutes', slot_interval_minutes, 'break_minutes', break_minutes,
			'is_active', is_active, 'service_scope', service_scope
		)) from public.availability_rules where business_id='${f.businessId}' and professional_id='${assignment.professional_id}'), '[]'::jsonb)::text;`
	);
	const prevPricePoliciesSnapshot = f.sql(
		`select coalesce((select jsonb_agg(jsonb_build_object(
			'id', id, 'professional_id', professional_id, 'base_amount', base_amount,
			'insurance_base_amount', insurance_base_amount, 'currency', currency,
			'base_month', base_month::text, 'first_adjustment_month', first_adjustment_month::text,
			'monthly_percentage', monthly_percentage, 'rounding_unit', rounding_unit
		)) from public.service_price_policies where business_id='${f.businessId}' and service_id='${assignment.service_id}'), '[]'::jsonb)::text;`
	);
	const prevServiceSnapshot = f.sql(
		`select jsonb_build_object('is_active', is_active, 'is_public', is_public, 'duration_minutes', duration_minutes)::text
		 from public.services where id='${assignment.service_id}';`
	);
	const prevProfSnapshot = f.sql(
		`select jsonb_build_object('is_active', is_active, 'is_public', is_public)::text
		 from public.professionals where id='${assignment.professional_id}';`
	);

	const integrationId = randomUUID();
	const integrationKey = randomUUID().replaceAll('-', '');
	const ruleIds = Array.from({ length: 7 }, () => randomUUID());
	const startedAt = new Date().toISOString();
	let bookedAptId: string | null = null;
	let bookedPatientId: string | null = null;

	const health = await observeRenderHealth(page);
	const issues: LayoutIssue[] = [];

	const cleanGetUrl = (rawUrl: string) => {
		const u = new URL(rawUrl);
		for (const key of [...u.searchParams.keys()]) {
			if (key.startsWith('/')) u.searchParams.delete(key);
		}
		return u.toString();
	};

	const auditAndCapture = async (
		name: string,
		widths: number[],
		modes: Array<'light' | 'dark'>,
		options?: {
			pageUrl?: string;
			anchor?: () => ReturnType<typeof page.locator>;
			afterLoad?: () => Promise<void>;
		}
	) => {
		const targetGetUrl = cleanGetUrl(options?.pageUrl ?? page.url());
		for (const mode of modes) {
			await chooseTheme(page, mode);
			await page.goto(targetGetUrl, { waitUntil: 'networkidle' });
			await expectRenderedTheme(page, mode);
			if (options?.afterLoad) await options.afterLoad();
			for (const width of widths) {
				await page.setViewportSize({ width, height: 860 });
				expect((await contrastViolations(page)).violations, `${name} ${mode} ${width}px contrast`).toEqual([]);
				const found = await layoutIssues(page, 'main a:visible, main button:visible', 'main');
				issues.push(...found);
				if (width === 320 || width === 1280) {
					if (options?.anchor) await alignTaskForCapture(options.anchor());
					await health.duringCapture(async () => {
						await page.screenshot({
							path: info.outputPath(`${name}-${mode}-${width}.jpg`),
							type: 'jpeg',
							quality: 65
						});
					});
				}
			}
		}
		await chooseTheme(page, 'light');
		await page.setViewportSize({ width: 1280, height: 860 });
	};

	try {
		const prevBiz = JSON.parse(bizSnapshot) as {
			slug: string;
			timezone: string;
			phone: string | null;
			address: string | null;
			public_booking_enabled: boolean;
			allow_same_day_booking: boolean;
			public_contact_enabled: boolean;
			whatsapp_contact_enabled: boolean;
			whatsapp_phone: string | null;
			max_booking_days_ahead: number;
			min_booking_notice_minutes: number;
		};
		const todayLocal = f.sql(`select (now() at time zone '${prevBiz.timezone}')::date::text;`);
		const baseMonthYm = todayLocal.slice(0, 7);
		const firstAdjYm = addMonthsDay(baseMonthYm, 1, 1).slice(0, 7);
		const monthPlus1Date = addMonthsDay(baseMonthYm, 1, 10);
		const monthPlus2Date = addMonthsDay(baseMonthYm, 2, 10);
		const monthPlus3Date = addMonthsDay(baseMonthYm, 3, 10);

		const ruleRowsSql = ruleIds
			.map(
				(id, weekday) =>
					`('${id}', '${f.businessId}', '${assignment.professional_id}', ${weekday}, '09:00', '12:00', 60, 0, true, 'all')`
			)
			.join(', ');

		f.sql(`begin;
			update public.businesses
			set public_booking_enabled = true,
				allow_same_day_booking = true,
				public_contact_enabled = true,
				whatsapp_contact_enabled = true,
				whatsapp_phone = '+5493415550199',
				phone = '+54 341 555-0199',
				address = coalesce(address, 'Av. Prueba 123'),
				max_booking_days_ahead = 365,
				min_booking_notice_minutes = 0
			where id = '${f.businessId}';
			update public.appointment_email_policies
			set show_cancel = true, show_reschedule = true, require_email = false, self_management_cutoff_hours = null
			where business_id = '${f.businessId}';
			update public.services set is_active = true, is_public = true, duration_minutes = 60 where id = '${assignment.service_id}';
			update public.professionals set is_active = true, is_public = true where id = '${assignment.professional_id}';
			delete from public.availability_rules where business_id = '${f.businessId}' and professional_id = '${assignment.professional_id}';
			insert into public.availability_rules(id, business_id, professional_id, weekday, start_time, end_time, slot_interval_minutes, break_minutes, is_active, service_scope)
			values ${ruleRowsSql};
			update public.booking_integrations set is_default = false where business_id = '${f.businessId}' and is_default;
			insert into public.booking_integrations(
				id, business_id, public_key, name, theme, is_active, is_default,
				allowed_origins, allowed_service_ids, allowed_professional_ids,
				allowed_modalities, video_instructions, intake_schema, modality_windows
			) values (
				'${integrationId}', '${f.businessId}', '${integrationKey}', 'Web Natalia Lote 3', 'natalia', true, true,
				array['https://natalia-lote3.example.test'], array['${assignment.service_id}'::uuid], array['${assignment.professional_id}'::uuid],
				array['in_person'], null, '[]'::jsonb, '[]'::jsonb
			);
			delete from public.service_price_policies where business_id = '${f.businessId}' and service_id = '${assignment.service_id}';
			commit;`);

		// 1. Configurar arancel dual en /odonto/profesionales/[id]/aranceles (40.000 particular, 15.000 obra social, 10% mensual, redondeo $1.000)
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		const pricesUrl = `${origin}/odonto/profesionales/${assignment.professional_id}/aranceles`;
		await page.goto(pricesUrl, { waitUntil: 'networkidle' });
		const editor = page.locator('form.price-policy');
		await expect(editor).toBeVisible();
		await editor.locator('select[name="price_service_id"]').selectOption(assignment.service_id, { force: true });
		await editor.getByLabel(/Arancel de referencia en pesos enteros \(particular\)/i).fill('40000');
		await editor.getByLabel(/Arancel con obra social en pesos enteros/i).fill('15000');
		await expect(editor.locator('label', { hasText: /Mes de referencia/i }).locator('input[type="month"]')).toHaveValue(baseMonthYm);
		await expect(editor.locator('label', { hasText: /Primer mes con ajuste/i }).locator('input[type="month"]')).toHaveValue(firstAdjYm);
		await editor.getByLabel(/^Aumento mensual desde el primer ajuste/i).fill('10');
		await editor.locator('label', { hasText: /Redondeo/i }).locator('select').selectOption('1000', { force: true });

		await expect(page.getByRole('columnheader', { name: 'Particular' })).toBeVisible();
		await expect(page.getByRole('columnheader', { name: 'Con obra social' })).toBeVisible();
		await expect(page.locator('table.price-preview')).toContainText(/orden \+ \$[\s\u00a0]*15\.000/);
		await expect(page.locator('table.price-preview')).toContainText(/orden \+ \$[\s\u00a0]*17\.000/);

		await Promise.all([
			page.waitForResponse((res) => res.request().method() === 'POST' && res.url().includes('/save_price_policy')),
			page.waitForResponse((res) => res.request().method() === 'GET' && res.url().includes('__data.json')),
			page.getByRole('button', { name: /Guardar aranceles/i }).click()
		]);
		await page.waitForLoadState('networkidle');
		await expect(page.getByText('Los aranceles y ajustes mensuales quedaron guardados.')).toBeVisible();

		expect(
			f.sql(
				`select base_amount::text || '|' || coalesce(insurance_base_amount::text, 'null')
				 from public.service_price_policies
				 where business_id='${f.businessId}' and service_id='${assignment.service_id}' and professional_id='${assignment.professional_id}';`
			)
		).toBe('40000|15000');

		await auditAndCapture('p8-editor-aranceles', [320, 1280], ['light', 'dark'], {
			pageUrl: pricesUrl,
			afterLoad: async () => {
				await page.locator('select[name="price_service_id"]').selectOption(assignment.service_id, { force: true });
				await expect(page.getByRole('columnheader', { name: 'Con obra social' })).toBeVisible();
			},
			anchor: () => page.locator('table.price-preview')
		});

		// 2. Aclaración en /odonto/configuracion/senas cuando se elige seña por porcentaje
		const senasUrl = `${origin}/odonto/configuracion/senas`;
		await auditAndCapture('p8-senas-porcentaje', [320, 1280], ['light', 'dark'], {
			pageUrl: senasUrl,
			afterLoad: async () => {
				await page.locator('input[name="amount_mode"][value="percentage"]').check();
				await expect(page.getByText(/se calcula sobre el arancel particular/i)).toBeVisible();
			},
			anchor: () => page.getByText(/se calcula sobre el arancel particular/i)
		});

		// 3. Reserva pública: Paso 1 con etiqueta dual + Paso 4/5 con ambos aranceles y leyenda P6 plural
		await page.goto(`${origin}/reservar/${prevBiz.slug}`, { waitUntil: 'networkidle' });
		await expect(page.locator('main')).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*15\.000 · Particular: \$[\s\u00a0]*40\.000/);

		const bookingDayUrl = `${origin}/reservar/${prevBiz.slug}?service_id=${assignment.service_id}&professional_id=${assignment.professional_id}&date=${monthPlus1Date}`;
		await page.goto(bookingDayUrl, { waitUntil: 'networkidle' });
		await expect(page.locator('main')).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*17\.000/);
		await expect(page.locator('main')).toContainText(/Particular: \$[\s\u00a0]*44\.000/);
		await expect(page.locator('main')).toContainText(/Estos aranceles incluyen los ajustes/i);

		const slotLink = page.locator('main a').filter({ hasText: /^09:00/ }).first();
		await expect(slotLink).toBeVisible();
		await Promise.all([
			page.waitForURL(/slot=/),
			slotLink.click()
		]);
		await page.waitForLoadState('networkidle');
		await expect(page.getByRole('button', { name: /Confirmar reserva/i })).toBeVisible();
		const bookingConfirmUrl = page.url();

		await auditAndCapture('p8-reserva-publica-dual', [320, 1280], ['light', 'dark'], {
			pageUrl: bookingConfirmUrl,
			anchor: () => page.locator('[data-dual-price-summary]')
		});

		// Confirmar la reserva real para probar /turno/[token], /embed/.../turno/[token], reprogramación paciente y panel de personal
		await page.goto(bookingConfirmUrl, { waitUntil: 'networkidle' });
		await page.locator('input[name="patient_name"]').fill('Lucía Arancel Dual');
		await page.locator('input[name="patient_phone"]').fill('3415550888');
		const emailField = page.locator('input[name="patient_email"]');
		if (await emailField.isVisible()) {
			await emailField.fill('lucia-p8@example.test');
		}
		// Completar cualquier campo obligatorio propio del fixture compartido (inputs, textareas y selects)
		const requiredControls = page.locator(
			'fieldset.patient-required-fields input[name^="intake_"], fieldset.patient-required-fields textarea[name^="intake_"], fieldset.patient-required-fields select[name^="intake_"]'
		);
		const requiredCount = await requiredControls.count();
		for (let i = 0; i < requiredCount; i++) {
			const control = requiredControls.nth(i);
			const tag = await control.evaluate((el) => el.tagName.toLowerCase());
			if (tag === 'select') {
				const firstVal = await control.evaluate((el) => {
					const opt = Array.from((el as HTMLSelectElement).options).find((o) => o.value && !o.disabled);
					return opt?.value ?? '';
				});
				if (firstVal) await control.selectOption(firstVal, { force: true });
				continue;
			}
			if (!(await control.isVisible())) continue;
			if (tag === 'textarea') {
				await control.fill('Sin antecedentes');
				continue;
			}
			const inputType = (await control.getAttribute('type')) ?? 'text';
			if (inputType === 'checkbox' || inputType === 'radio') {
				await control.check();
			} else if (inputType === 'number') {
				await control.fill('34');
			} else if (inputType === 'date') {
				await control.fill('1990-05-10');
			} else {
				await control.fill('OSDE 310');
			}
		}
		await Promise.all([
			page.waitForURL(/\/turno\/[a-f0-9]+/i, { timeout: 30_000 }),
			page.getByRole('button', { name: /Confirmar reserva/i }).click()
		]);
		await page.waitForLoadState('networkidle');
		const turnUrl = page.url();
		const turnToken = new URL(turnUrl).pathname.split('/').pop()!;

		bookedAptId = f.sql(`select id::text from public.appointments where confirmation_token='${turnToken}';`);
		bookedPatientId = f.sql(`select patient_id::text from public.appointments where id='${bookedAptId}';`);
		expect(bookedAptId).toMatch(/^[0-9a-f-]{36}$/i);

		await expect(page.locator('main')).toContainText('Arancel registrado al reservar');
		await expect(page.locator('main')).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*17\.000/);
		await expect(page.locator('main')).toContainText(/Particular: \$[\s\u00a0]*44\.000/);
		await expect(page.locator('main')).toContainText(/Son valores estimados según los ajustes/i);

		await auditAndCapture('p8-turno-publico-dual', [320, 1280], ['light', 'dark'], {
			pageUrl: turnUrl,
			anchor: () => page.getByRole('heading', { name: 'Arancel registrado al reservar' })
		});

		// Vista embebida del turno también muestra ambos aranceles
		await page.goto(`${origin}/embed/v1/${integrationKey}/turno/${turnToken}`, { waitUntil: 'networkidle' });
		await expect(page.locator('main')).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*17\.000/);
		await expect(page.locator('main')).toContainText(/Particular: \$[\s\u00a0]*44\.000/);

		// 4. Reprogramación del paciente (/gestion/[token]?accion=reprogramar) comparando mes +1 vs mes +2
		const capToken = f.sql(
			`select public.issue_appointment_management_capability('${f.businessId}'::uuid, '${bookedAptId}'::uuid, 1);`
		);
		const rescheduleDayUrl = `${origin}/gestion/${capToken}?accion=reprogramar&fecha=${monthPlus2Date}`;
		await page.goto(rescheduleDayUrl, { waitUntil: 'networkidle' });
		const firstRescheduleSlot = page.locator('[aria-label="Horarios disponibles"] a').first();
		await expect(firstRescheduleSlot).toBeVisible();
		await Promise.all([
			page.waitForURL(/horario=/),
			firstRescheduleSlot.click()
		]);
		await page.waitForLoadState('networkidle');
		const rescheduleConfirmUrl = page.url();

		const patientComparison = page.locator('[data-reschedule-price-comparison]');
		await expect(patientComparison).toBeVisible();
		await expect(patientComparison).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*17\.000/);
		await expect(patientComparison).toContainText(/Particular: \$[\s\u00a0]*44\.000/);
		await expect(patientComparison).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*18\.000/);
		await expect(patientComparison).toContainText(/Particular: \$[\s\u00a0]*48\.000/);
		await expect(page.locator('input[name="reschedule_price_quote_hash"]')).toHaveValue(/^[0-9a-f]{64}$/i);

		await auditAndCapture('p8-reprogramar-paciente', [320, 1280], ['light', 'dark'], {
			pageUrl: rescheduleConfirmUrl,
			anchor: () => page.locator('[data-reschedule-price-comparison]')
		});

		await page.goto(rescheduleConfirmUrl, { waitUntil: 'networkidle' });
		await Promise.all([
			page.waitForResponse((res) => res.request().method() === 'POST' && res.url().includes('/reschedule')),
			page.waitForResponse((res) => res.request().method() === 'GET' && res.url().includes('__data.json')),
			page.getByRole('button', { name: 'Confirmar reprogramación' }).click()
		]);
		await page.waitForLoadState('networkidle');
		await expect(page.getByText('La reprogramación quedó registrada.')).toBeVisible();

		expect(
			f.sql(
				`select (price_quote_snapshot->>'amount') || '|' || (price_quote_snapshot->>'insurance_amount')
				 from public.appointments where id='${bookedAptId}';`
			)
		).toBe('48000|18000');

		// 5. Detalle del turno del personal (/odonto/turnos/[id]): muestra nuevos aranceles y compara al elegir mes +3
		const staffTurnUrl = `${origin}/odonto/turnos/${bookedAptId}`;
		await auditAndCapture('p8-turno-personal-comparacion', [320, 1280], ['light', 'dark'], {
			pageUrl: staffTurnUrl,
			afterLoad: async () => {
				await expect(page.locator('[data-appointment-summary]')).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*18\.000/);
				await expect(page.locator('[data-appointment-summary]')).toContainText(/Particular: \$[\s\u00a0]*48\.000/);
				await Promise.all([
					page.waitForResponse((res) => res.url().includes(`/odonto/turnos/${bookedAptId}/slots`)),
					page.locator('#reprogramar > summary').click()
				]);
				// Avanzar 1 mes desde mes +2 hacia mes +3 y elegir el día 10
				await page.getByRole('button', { name: 'Mes siguiente' }).click();
				await Promise.all([
					page.waitForResponse((res) => res.url().includes(`/odonto/turnos/${bookedAptId}/slots`) && res.url().includes(`date=${monthPlus3Date}`)),
					page.locator('#reprogramar button').filter({ hasText: /^10$/ }).first().click()
				]);
				const staffComp = page.locator('[data-staff-reschedule-price-comparison]');
				await expect(staffComp).toBeVisible();
				await expect(staffComp).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*18\.000/);
				await expect(staffComp).toContainText(/Particular: \$[\s\u00a0]*48\.000/);
				await expect(staffComp).toContainText(/Con obra social: orden \+ \$[\s\u00a0]*20\.000/);
				await expect(staffComp).toContainText(/Particular: \$[\s\u00a0]*53\.000/);
			},
			anchor: () => page.locator('[data-staff-reschedule-price-comparison]')
		});

		expect(issues, 'layout usability issues').toEqual([]);
		await health.assertAndAttach(info, 'lote3-e2e-health');
	} finally {
		const prevBiz = JSON.parse(bizSnapshot);
		const prevEp = JSON.parse(prevEmailPolicy);
		const prevSvc = JSON.parse(prevServiceSnapshot);
		const prevProf = JSON.parse(prevProfSnapshot);
		const prevDefaultIds = JSON.parse(prevDefaultIntegrations) as string[];
		const prevRules = JSON.parse(prevRulesSnapshot) as Array<{
			id: string;
			weekday: number;
			start_time: string;
			end_time: string;
			slot_interval_minutes: number;
			break_minutes: number;
			is_active: boolean;
			service_scope: string;
		}>;
		const prevPrices = JSON.parse(prevPricePoliciesSnapshot) as Array<{
			id: string;
			professional_id: string | null;
			base_amount: number;
			insurance_base_amount: number | null;
			currency: string;
			base_month: string;
			first_adjustment_month: string;
			monthly_percentage: number;
			rounding_unit: number;
		}>;
		const esc = (v: string | null) => (v === null ? 'null' : `'${v.replaceAll("'", "''")}'`);
		const restoreRulesSql = prevRules.length
			? `insert into public.availability_rules(id, business_id, professional_id, weekday, start_time, end_time, slot_interval_minutes, break_minutes, is_active, service_scope)
			   values ${prevRules.map((r) => `('${r.id}', '${f.businessId}', '${assignment.professional_id}', ${r.weekday}, '${r.start_time}', '${r.end_time}', ${r.slot_interval_minutes}, ${r.break_minutes}, ${r.is_active}, '${r.service_scope}')`).join(', ')};`
			: '';
		const restorePricesSql = prevPrices.length
			? `insert into public.service_price_policies(id, business_id, service_id, professional_id, base_amount, insurance_base_amount, currency, base_month, first_adjustment_month, monthly_percentage, rounding_unit)
			   values ${prevPrices.map((p) => `('${p.id}', '${f.businessId}', '${assignment.service_id}', ${esc(p.professional_id)}, ${p.base_amount}, ${p.insurance_base_amount ?? 'null'}, '${p.currency}', '${p.base_month}'::date, '${p.first_adjustment_month}'::date, ${p.monthly_percentage}, ${p.rounding_unit})`).join(', ')};`
			: '';
		const restoreDefaultIntSql = prevDefaultIds.length
			? `update public.booking_integrations set is_default = true where id in (${prevDefaultIds.map((id) => `'${id}'`).join(', ')});`
			: '';

		f.sql(`begin;
			${bookedAptId ? `delete from public.audit_logs where business_id='${f.businessId}' and entity_id='${bookedAptId}';` : ''}
			${bookedPatientId ? `delete from public.audit_logs where business_id='${f.businessId}' and entity_id='${bookedPatientId}';` : ''}
			delete from public.audit_logs where business_id='${f.businessId}' and action='service_price_policy.saved' and created_at>='${startedAt}'::timestamptz;
			${bookedAptId ? `delete from public.appointments where id='${bookedAptId}';` : ''}
			${bookedPatientId ? `delete from public.patient_profile_change_events where patient_id='${bookedPatientId}'; delete from public.patients where id='${bookedPatientId}';` : ''}
			delete from public.service_price_policies where business_id='${f.businessId}' and service_id='${assignment.service_id}';
			${restorePricesSql}
			delete from public.booking_integrations where id='${integrationId}';
			${restoreDefaultIntSql}
			delete from public.availability_rules where business_id='${f.businessId}' and professional_id='${assignment.professional_id}';
			${restoreRulesSql}
			update public.services set is_active=${prevSvc.is_active}, is_public=${prevSvc.is_public}, duration_minutes=${prevSvc.duration_minutes} where id='${assignment.service_id}';
			update public.professionals set is_active=${prevProf.is_active}, is_public=${prevProf.is_public} where id='${assignment.professional_id}';
			update public.appointment_email_policies
			set email_enabled=${prevEp.email_enabled}, require_email=${prevEp.require_email},
				show_cancel=${prevEp.show_cancel}, show_reschedule=${prevEp.show_reschedule},
				self_management_cutoff_hours=${prevEp.self_management_cutoff_hours ?? 'null'}
			where business_id='${f.businessId}';
			update public.businesses
			set public_booking_enabled=${prevBiz.public_booking_enabled},
				allow_same_day_booking=${prevBiz.allow_same_day_booking},
				public_contact_enabled=${prevBiz.public_contact_enabled},
				whatsapp_contact_enabled=${prevBiz.whatsapp_contact_enabled},
				whatsapp_phone=${esc(prevBiz.whatsapp_phone)},
				phone=${esc(prevBiz.phone)},
				address=${esc(prevBiz.address)},
				max_booking_days_ahead=${prevBiz.max_booking_days_ahead},
				min_booking_notice_minutes=${prevBiz.min_booking_notice_minutes}
			where id='${f.businessId}';
			commit;`);
	}
});
