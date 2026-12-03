import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { mobileOptions } from './helpers/engine';
import { must } from './helpers/fixture-db';
import { layoutIssues } from './helpers/layout-usability';
import { ownedAppointmentFixture } from './helpers/owned-appointment-fixture';
import { observeRenderHealth } from './helpers/render-health';
import { loginWithSharedSession } from './helpers/shared-auth';
import { chooseTheme, contrastViolations } from './helpers/theme';

/**
 * Fase C — implementación de las decisiones de Juan del 1 de diciembre de 2026
 * (docs/plans/implementacion-decisiones-20261201.md). Cada comprobación es estricta: si el
 * elemento que se mide no aparece, la prueba falla; nunca se da por buena una ausencia.
 *
 * Lote 1:
 * - UX-013 y UX-014: fechas del paciente sin coma ni cero inicial («jueves 3 de diciembre»);
 * - UX-016: iniciales sin el título y teléfono con formato en la cabecera de la reserva, y su renglón de contacto
 *   sin un «·» al comienzo de un renglón ni datos partidos, en diez anchos (hallado en el Samsung real el 2-dic);
 * - UX-017: la seña con el monto en el título y una sola frase;
 * - UX-018: «Señas» sin el párrafo del encabezado;
 * - UX-019: pestañas de la ficha y «Ver opciones» de 44 px en el teléfono.
 *
 * Lote 2 (diseño aprobado de la sección de recordatorios y orden de la página del turno):
 * - con seña pendiente, la seña primero y los recordatorios segundos; sin seña, los recordatorios primero;
 * - la tarjeta nunca nombra el correo, tiene una sola acción principal y el pulso sólo donde corresponde;
 * - «Avisale al consultorio» ya no existe; el WhatsApp para dudas y «Copiar detalles» van al final.
 */

const CONTROLS = ['a', 'button', 'input:not(.ux-native-source):not(.sr-only):not([type="hidden"])', 'textarea', '.ux-control-trigger']
	.map((control) => `main ${control}:visible`)
	.join(', ');
const WEEKDAY_WITH_COMMA = /(lunes|martes|miércoles|jueves|viernes|sábado|domingo),/i;
const LEADING_ZERO_DAY = /\b0\d de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/i;

async function open(page: Page, url: string) {
	await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
	await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
}

/**
 * Lo que se ve mal en el renglón de contacto de la cabecera de la reserva, medido como lo ve la persona:
 * `elementFromPoint` respeta el recorte, así que dice si un «·» se ve o no. Un dato que abre renglón no
 * muestra su «·»; los demás sí. Ningún dato sale de la columna, y ninguno se parte en dos renglones salvo la
 * dirección o uno cuyo ancho natural (sin partir) supera la columna: un texto partido no informa ese ancho,
 * así que se mide con una copia oculta. Los renglones se cuentan con los rectángulos del texto, que también
 * sirven para el correo en el teléfono, que es un bloque propio.
 */
const contactLineIssues = (page: Page) =>
	page.locator('main header [data-booking-contact]').first().evaluate((line) => {
		const issues: string[] = [];
		const column = (line.parentElement as HTMLElement).getBoundingClientRect();
		const items = Array.from(line.querySelectorAll<HTMLElement>(':scope > [data-contact-item]'));
		if (items.length !== 4) issues.push(`se esperaban 4 datos y hay ${items.length}`);
		// Un dato abre renglón si empieza por debajo del anterior: en el mismo renglón los datos van centrados y se
		// superponen en altura (el correo del teléfono mide 44 px y los demás menos).
		let previousBottom = Number.NEGATIVE_INFINITY;
		for (const item of items) {
			const name = item.dataset.contactItem ?? '?';
			const value = item.querySelector<HTMLElement>('[data-contact-value]');
			const separator = item.querySelector<HTMLElement>('[data-contact-separator]');
			if (!value || !separator) { issues.push(`${name}: sin valor o sin separador`); continue; }
			const itemBox = item.getBoundingClientRect();
			const opensLine = itemBox.top >= previousBottom - 1;
			previousBottom = itemBox.bottom;
			const mark = separator.getBoundingClientRect();
			const hit = document.elementFromPoint(mark.left + mark.width / 2, mark.top + mark.height / 2);
			const markVisible = hit !== null && (hit === separator || separator.contains(hit));
			if (opensLine && markVisible) issues.push(`${name}: abre renglón con «·» visible`);
			if (!opensLine && !markVisible) issues.push(`${name}: le falta el «·» que lo separa del anterior`);
			const probe = value.cloneNode(true) as HTMLElement;
			probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:inline;min-height:0';
			line.appendChild(probe);
			const naturalWidth = probe.getBoundingClientRect().width;
			probe.remove();
			const text = document.createRange();
			text.selectNodeContents(value);
			const rows = new Set(Array.from(text.getClientRects()).filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top / 4)));
			// Sólo cuenta como partido sin necesidad si cabía con al menos 1 px de margen: con menos, partirlo es lo correcto.
			if (name !== 'direccion' && naturalWidth < column.width - 1 && rows.size > 1) issues.push(`${name}: partido en dos renglones`);
			const box = value.getBoundingClientRect();
			if (box.left < column.left - 1 || box.right > column.right + 1) issues.push(`${name}: fuera de la columna`);
		}
		return issues;
	});

const heightOf = (page: Page, name: string, role: 'button' | 'link') =>
	page.getByRole(role, { name, exact: true }).first().evaluate((element) => Math.round(element.getBoundingClientRect().height));

test('@candidate-behavior Fase C lote 1: fechas, cabecera, seña, «Señas» y controles del personal', async ({ page }, info) => {
	test.setTimeout(240_000);
	const f = ownedAppointmentFixture();
	// Sin avisos de la consola ni discrepancias de hidratación en ninguna pantalla que se abre.
	const health = await observeRenderHealth(page);
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
	const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
	const before = await must(f.admin.from('businesses').select('slug, name, phone, address, email, public_contact_enabled').eq('id', f.businessId).single());
	const prevDepositPolicy = f.sql(`select coalesce((select row_to_json(dp)::text from public.deposit_policies dp where dp.business_id='${f.businessId}'), 'null');`);
	const prevAutomation = f.sql('select enabled::text from private.deposit_automation where singleton;');

	const patientId = randomUUID();
	const appointmentId = randomUUID();
	const token = (randomUUID() + randomUUID()).replaceAll('-', '');
	const esc = (value: string | null) => (value === null ? 'null' : `'${value.replaceAll("'", "''")}'`);
	const day = (offset: number, time: string) =>
		`(((now() at time zone 'America/Argentina/Buenos_Aires')::date + ${offset}) + time '${time}') at time zone 'America/Argentina/Buenos_Aires'`;

	try {
		f.sql(`begin;
			update public.businesses set name = 'Dra. Ana Gómez — Fase C', phone = '+5493425048209',
				address = 'Calle Fase C 100, Santa Fe', email = 'consultorio.fasec@example.com', public_contact_enabled = true
			where id = '${f.businessId}';
			update private.deposit_automation set enabled = true where singleton;
			insert into public.deposit_policies(
				business_id, enabled, auto_cancel_enabled, amount_mode, fixed_amount,
				request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
				expiring_reminder_hours, deposit_credit_cutoff_hours, transfer_details, applies_to_manual
			) values ('${f.businessId}', true, true, 'fixed', 40000, 7, 168, 24, 48, 24, 48, 'Alias fasec.ux.prueba', true)
			on conflict (business_id) do update set
				enabled = excluded.enabled, auto_cancel_enabled = excluded.auto_cancel_enabled, amount_mode = excluded.amount_mode,
				fixed_amount = excluded.fixed_amount, request_days = excluded.request_days, deadline_hours = excluded.deadline_hours,
				min_payment_hours = excluded.min_payment_hours, late_booking_payment_hours = excluded.late_booking_payment_hours,
				expiring_reminder_hours = excluded.expiring_reminder_hours, deposit_credit_cutoff_hours = excluded.deposit_credit_cutoff_hours,
				transfer_details = excluded.transfer_details, applies_to_manual = excluded.applies_to_manual;
			insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, email)
			values ('${patientId}', '${f.businessId}', '${owner.user_id}', 'Carla Ruiz', '3415557700', '+5493415557700', 'carla.fasec@example.test');
			insert into public.appointments(
				id, business_id, patient_id, service_id, professional_id, starts_at, ends_at, blocking_starts_at, blocking_ends_at,
				status, source, confirmation_token, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot, patient_name_at_booking
			) values ('${appointmentId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				${day(10, '03:00')}, ${day(10, '04:00')}, ${day(10, '03:00')}, ${day(10, '04:00')},
				'reserved', 'manual', '${token}', ${esc(service.name)}, ${esc(professional.name)}, ${service.duration_minutes}, 'Carla Ruiz');
			commit;`);
		const deposit = f.sql(`select status || '|' || amount from public.appointment_deposits where appointment_id = '${appointmentId}';`);
		expect(deposit).toBe('pending|40000');

		// UX-017 y fechas: la tarjeta de la seña dice el monto en el título y una sola frase.
		await page.setViewportSize({ width: 412, height: 915 });
		await open(page, `${origin}/turno/${token}`);
		const depositCard = page.locator('#sena-del-turno');
		await expect(depositCard.getByRole('heading', { level: 2 })).toHaveText(/^Seña: \$\s*40\.000$/);
		await expect(depositCard).toContainText(/Transferila antes del (lunes|martes|miércoles|jueves|viernes|sábado|domingo) [1-9]\d? de [a-z]+ a las \d{2}:\d{2} para confirmar tu turno\./);
		await expect(depositCard).not.toContainText('Tu turno se confirma cuando el consultorio registra la seña');
		await expect(depositCard).not.toContainText('Para confirmar tu turno, transferí');
		const turnText = (await page.locator('main').innerText()).replaceAll(' ', ' ');
		expect(turnText).not.toMatch(WEEKDAY_WITH_COMMA);
		expect(turnText).not.toMatch(LEADING_ZERO_DAY);

		// UX-016: la cabecera de la reserva, con las iniciales del nombre y el teléfono legible.
		await open(page, `${origin}/reservar/${before.slug}`);
		const header = page.locator('main header').first();
		await expect(header.getByRole('heading', { level: 1 })).toHaveText('Dra. Ana Gómez — Fase C');
		await expect(header.locator('div.place-items-center').first()).toHaveText('AG');
		await expect(header).toContainText('+54 9 342 504-8209');
		await expect(header).not.toContainText('+5493425048209');
		for (const [width, height] of [[320, 568], [360, 740], [412, 915]] as const) {
			await page.setViewportSize({ width, height });
			expect(await layoutIssues(page, CONTROLS, 'main')).toEqual([]);
		}
		// El renglón de contacto (dirección, teléfono, «Cómo llegar» y correo) en diez anchos: el 2 de diciembre, en
		// el Samsung real, a 412 px «Cómo llegar» se partía en dos y otros anchos abrían renglones con «·».
		for (const width of [320, 360, 375, 390, 412, 430, 600, 768, 1024, 1280]) {
			await page.setViewportSize({ width, height: 900 });
			expect(await contactLineIssues(page), `renglón de contacto a ${width} px`).toEqual([]);
		}

		// UX-018 y UX-019: el personal, en un teléfono.
		await page.setViewportSize({ width: 390, height: 844 });
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		await open(page, `${origin}/odonto/senas`);
		// La barra superior del teléfono repite el nombre de la pantalla: se mide el título de la página.
		const title = page.getByRole('main').getByRole('heading', { level: 1, name: 'Señas' });
		await expect(title).toBeVisible();
		expect(await title.evaluate((element) => element.parentElement?.querySelector('p') === null)).toBe(true);
		await expect(page.getByRole('link', { name: 'Ver opciones', exact: true }).first()).toBeVisible();
		expect(await heightOf(page, 'Ver opciones', 'link')).toBeGreaterThanOrEqual(44);

		await open(page, `${origin}/odonto/pacientes/${patientId}`);
		for (const name of ['Historial', 'Datos', 'Estudios y documentos']) {
			await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
			expect(await heightOf(page, name, 'button')).toBeGreaterThanOrEqual(44);
		}
		expect(await layoutIssues(page, CONTROLS, 'main')).toEqual([]);
		await health.assertAndAttach(info, 'fase-c-lote1-health');
	} finally {
		// La misma restauración que la prueba de la fase B, que aprobó en los tres motores.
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
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${patientId}' or entity_id='${appointmentId}');
			delete from public.appointment_deposit_events where appointment_id = '${appointmentId}';
			delete from public.appointment_deposit_requirements where appointment_id = '${appointmentId}';
			delete from public.appointment_deposits where appointment_id = '${appointmentId}';
			delete from public.appointments where id = '${appointmentId}';
			delete from public.patients where id = '${patientId}';
			update public.businesses set name = ${esc(before.name)}, phone = ${esc(before.phone)}, address = ${esc(before.address)},
				email = ${esc(before.email)}, public_contact_enabled = ${Boolean(before.public_contact_enabled)}
			where id = '${f.businessId}';
			${restoreDpSql}
			update private.deposit_automation set enabled = ${prevAutomation} where singleton;
			commit;`);
	}
});

const ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 13; SM-A715F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

test('@candidate-behavior Fase C lote 2: orden de la página del turno y tarjeta de recordatorios', async ({ page, browser, browserName }, info) => {
	test.setTimeout(240_000);
	const f = ownedAppointmentFixture();
	const health = await observeRenderHealth(page);
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
	const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
	const prevDepositPolicy = f.sql(`select coalesce((select row_to_json(dp)::text from public.deposit_policies dp where dp.business_id='${f.businessId}'), 'null');`);
	const prevAutomation = f.sql('select enabled::text from private.deposit_automation where singleton;');
	const patientId = randomUUID();
	const plainId = randomUUID();
	const depositId = randomUUID();
	const plainToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const depositToken = (randomUUID() + randomUUID()).replaceAll('-', '');
	const esc = (value: string | null) => (value === null ? 'null' : `'${value.replaceAll("'", "''")}'`);
	const day = (offset: number, time: string) =>
		`(((now() at time zone 'America/Argentina/Buenos_Aires')::date + ${offset}) + time '${time}') at time zone 'America/Argentina/Buenos_Aires'`;
	const appointmentValues = (id: string, token: string, offset: number) =>
		`('${id}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
			${day(offset, '03:00')}, ${day(offset, '04:00')}, ${day(offset, '03:00')}, ${day(offset, '04:00')},
			'reserved', 'manual', '${token}', ${esc(service.name)}, ${esc(professional.name)}, ${service.duration_minutes}, 'Lola Vega')`;
	const columns = `(id, business_id, patient_id, service_id, professional_id, starts_at, ends_at, blocking_starts_at, blocking_ends_at,
		status, source, confirmation_token, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot, patient_name_at_booking)`;
	const card = (target: Page) => target.locator('[data-reminder-card]');
	const follows = (first: string, second: string, target: Page) =>
		target.evaluate(([a, b]) => {
			const one = document.querySelector(a);
			const two = document.querySelector(b);
			if (!one || !two) return null;
			return Boolean(one.compareDocumentPosition(two) & Node.DOCUMENT_POSITION_FOLLOWING);
		}, [first, second] as const);

	try {
		// Sin seña: el turno se crea antes de prender la política, así no genera ninguna.
		f.sql(`begin;
			delete from public.deposit_policies where business_id = '${f.businessId}';
			insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, email)
			values ('${patientId}', '${f.businessId}', '${owner.user_id}', 'Lola Vega', '3415558800', '+5493415558800', 'lola.fasec@example.test');
			insert into public.appointments${columns} values ${appointmentValues(plainId, plainToken, 12)};
			update private.deposit_automation set enabled = true where singleton;
			insert into public.deposit_policies(
				business_id, enabled, auto_cancel_enabled, amount_mode, fixed_amount,
				request_days, deadline_hours, min_payment_hours, late_booking_payment_hours,
				expiring_reminder_hours, deposit_credit_cutoff_hours, transfer_details, applies_to_manual
			) values ('${f.businessId}', true, true, 'fixed', 40000, 7, 168, 24, 48, 24, 48, 'Alias fasec.lote2', true);
			insert into public.appointments${columns} values ${appointmentValues(depositId, depositToken, 13)};
			commit;`);
		expect(f.sql(`select count(*) from public.appointment_deposits where appointment_id = '${plainId}';`)).toBe('0');
		expect(f.sql(`select status from public.appointment_deposits where appointment_id = '${depositId}';`)).toBe('pending');

		// Computadora: el calendario es la acción principal, con pulso; la tarjeta es lo primero y no nombra el correo.
		await page.setViewportSize({ width: 1280, height: 900 });
		await open(page, `${origin}/turno/${plainToken}?creado=1`);
		await expect(card(page)).toHaveAttribute('data-reminder-state', 'pending');
		await expect(card(page).getByRole('heading', { level: 2 })).toHaveText(/^Último paso:?\s*Guardá el turno en tu calendario$/);
		await expect(card(page)).not.toContainText(/correo/i);
		const primaryAction = card(page).locator('[data-reminder-primary-action]');
		await expect(primaryAction).toHaveText(/Guardar en Google Calendar/);
		await expect(primaryAction).toHaveAttribute('data-attention', 'on');
		await expect(card(page).locator('[data-reminder-calendar-options] summary')).toHaveText(/Otras opciones de calendario/);
		const summaryHeading = page.getByRole('heading', { name: 'Resumen de la reserva' });
		await expect(summaryHeading).toBeVisible();
		expect(await card(page).evaluate((element, heading) => Boolean(element.compareDocumentPosition(heading!) & Node.DOCUMENT_POSITION_FOLLOWING), await summaryHeading.elementHandle())).toBe(true);
		await expect(page.getByRole('link', { name: 'Avisar al consultorio por WhatsApp' })).toHaveCount(0);
		await expect(card(page).getByText('Copiar detalles del turno')).toHaveCount(0);
		await expect(page.locator('[data-copy-details]')).toBeVisible();
		expect(await follows('[data-reminder-card]', '[data-copy-details]', page)).toBe(true);
		for (const theme of ['light', 'dark'] as const) {
			await chooseTheme(page, theme);
			await open(page, `${origin}/turno/${plainToken}?creado=1`);
			expect((await contrastViolations(page)).violations).toEqual([]);
		}
		for (const [width, height] of [[320, 568], [360, 740], [412, 915], [768, 1024], [1280, 900]] as const) {
			await page.setViewportSize({ width, height });
			expect(await layoutIssues(page, CONTROLS, 'main')).toEqual([]);
		}

		// Android sin avisos del navegador (el entorno de prueba no tiene clave de notificaciones): el
		// calendario pasa a ser la acción principal y lo dice sin culpar a nadie.
		// Firefox no tiene `isMobile`: ahí el ancho, el toque y el agente de Android hacen de teléfono.
		const android = await browser.newContext({ userAgent: ANDROID_CHROME, viewport: { width: 412, height: 915 }, ...mobileOptions(browserName), hasTouch: true });
		try {
			const phone = await android.newPage();
			const phoneHealth = await observeRenderHealth(phone);
			await open(phone, `${origin}/turno/${plainToken}?creado=1`);
			await expect(card(phone)).toHaveAttribute('data-reminder-state', 'problem');
			await expect(card(phone)).toContainText('Con el calendario, el aviso te llega igual.');
			await expect(card(phone).getByRole('link', { name: 'Guardar en mi calendario' })).toBeVisible();
			await expect(card(phone)).not.toContainText(/correo/i);
			expect(await layoutIssues(phone, CONTROLS, 'main')).toEqual([]);

			// Con la seña pendiente: la seña primero, la tarjeta después, sin rótulo ni pulso.
			await open(phone, `${origin}/turno/${depositToken}?creado=1`);
			await expect(phone.locator('#sena-del-turno')).toBeVisible();
			expect(await follows('#sena-del-turno', '[data-reminder-card]', phone)).toBe(true);
			await expect(card(phone)).not.toContainText('Último paso');
			await expect(phone.locator('[data-reminder-card] [data-attention="on"]')).toHaveCount(0);
			expect(await layoutIssues(phone, CONTROLS, 'main')).toEqual([]);
			await phoneHealth.assertAndAttach(info, 'fase-c-lote2-android-health');
		} finally {
			await android.close();
		}
		await health.assertAndAttach(info, 'fase-c-lote2-health');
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
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${patientId}' or entity_id in ('${plainId}','${depositId}'));
			delete from public.appointment_deposit_events where appointment_id in ('${plainId}','${depositId}');
			delete from public.appointment_deposit_requirements where appointment_id in ('${plainId}','${depositId}');
			delete from public.appointment_deposits where appointment_id in ('${plainId}','${depositId}');
			delete from public.appointments where id in ('${plainId}','${depositId}');
			delete from public.patients where id = '${patientId}';
			${restoreDpSql}
			update private.deposit_automation set enabled = ${prevAutomation} where singleton;
			commit;`);
	}
});

test('@candidate-behavior Fase C lote 5: la página de error del paciente dice qué hacer y no lleva al ingreso del personal', async ({ page }, info) => {
	test.setTimeout(120_000);
	const f = ownedAppointmentFixture();
	const expected404 = (failure: { status: number; method: string; path: string }) =>
		failure.status === 404 && failure.method === 'GET' && /^\/(reservar|embed|odonto)\//.test(failure.path);
	const health = await observeRenderHealth(page, expected404, 3);
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const business = await must(f.admin.from('businesses').select('name').eq('id', f.businessId).single());
	const missingToken = 'f'.repeat(64);
	const expectPatientError = async (title: string, detail: string) => {
		await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
		await expect(page.getByText(detail)).toBeVisible();
		await expect(page.locator('main a[href="/"], body a[href="/"]')).toHaveCount(0);
		await expect(page.getByRole('img', { name: 'Cita Suite' })).toHaveCount(0);
		await expect(page.getByText(/soporte/i)).toHaveCount(0);
		for (const [width, height] of [[320, 568], [390, 844], [1280, 900]] as const) {
			await page.setViewportSize({ width, height });
			expect(await layoutIssues(page, 'a:visible, button:visible', 'body')).toEqual([]);
		}
	};

	// Un enlace de turno bien formado que no lleva a ningún turno lo resuelve la página del turno, con el
	// mismo texto; los demás llegan a la página de error.
	const turn = await page.goto(`${origin}/turno/${missingToken}`);
	expect(turn?.status()).toBe(200);
	await expectPatientError('No encontramos este turno', 'Puede que el enlace esté incompleto: abrilo de nuevo desde el último correo o mensaje del consultorio.');

	// La reserva de un consultorio que no existe también la resuelve su propia página, con el texto aprobado
	// y sin «Volver a empezar», que llevaría al mismo enlace roto.
	const booking = await page.goto(`${origin}/reservar/no-existe-${randomUUID().slice(0, 8)}`);
	expect(booking?.status()).toBe(200);
	await expect(page.getByText('No encontramos esta página de reservas. Revisá el enlace que te pasaron o pedíselo de nuevo al consultorio.')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Volver a empezar' })).toHaveCount(0);
	await expect(page.locator('a[href="/"]')).toHaveCount(0);
	await expect(page.getByText(/soporte/i)).toHaveCount(0);

	// Una reserva incrustada que no existe llega a la página de error del paciente, sin consultorio conocido.
	const unknownEmbed = await page.goto(`${origin}/embed/v1/${'0'.repeat(32)}/turno/${missingToken}`);
	expect(unknownEmbed?.status()).toBe(404);
	await expectPatientError('No encontramos este turno', 'Puede que el enlace esté incompleto: abrilo de nuevo desde el último correo o mensaje del consultorio.');

	// La reserva incrustada conoce al consultorio: lo nombra y ofrece volver a reservar.
	const embedded = await page.goto(`${origin}/embed/v1/${f.integrationKey}/turno/${missingToken}`);
	expect(embedded?.status()).toBe(404);
	await expect(page.getByRole('heading', { level: 1, name: 'No encontramos este turno' })).toBeVisible();
	await expect(page.getByText(business.name, { exact: true })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Reservar un turno' })).toHaveAttribute('href', `/embed/v1/${f.integrationKey}`);
	await expect(page.locator('a[href="/"]')).toHaveCount(0);

	// El personal conserva su página de error con la marca y el regreso al inicio.
	await loginWithSharedSession(page, { email: f.email, password: f.password });
	const staff = await page.goto(`${origin}/odonto/no-existe-${randomUUID().slice(0, 8)}`);
	expect(staff?.status()).toBe(404);
	await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
	await health.assertAndAttach(info, 'fase-c-lote5-health');
});

test('@candidate-behavior Fase C lote 4: indicaciones por obra social, del editor del profesional a la página del turno', async ({ page }, info) => {
	test.setTimeout(180_000);
	const f = ownedAppointmentFixture();
	const origin = new URL(process.env.E2E_BASE_URL!).origin;
	const health = await observeRenderHealth(page);
	const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
	const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
	const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
	const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
	const previousForm = f.sql(`select coalesce((select row_to_json(x)::text from (select fields, revision from public.professional_booking_forms where professional_id = '${link.professional_id}') x), 'null');`);
	const patientId = randomUUID();
	const appointmentId = randomUUID();
	const token = (randomUUID() + randomUUID()).replaceAll('-', '');
	const esc = (value: string | null) => (value === null ? 'null' : `'${value.replaceAll("'", "''")}'`);
	const day = (offset: number, time: string) =>
		`(((now() at time zone 'America/Argentina/Buenos_Aires')::date + ${offset}) + time '${time}') at time zone 'America/Argentina/Buenos_Aires'`;
	const field = {
		id: 'q_obra_social_fase_c', label: 'Obra social', kind: 'choice', required: false, patientField: 'insurance',
		options: ['Particular', 'IAPOS', 'Sancor', 'OSPAC']
	};

	try {
		f.sql(`begin;
			insert into public.professional_booking_forms(business_id, professional_id, fields)
			values ('${f.businessId}', '${link.professional_id}', ${esc(JSON.stringify([field]))}::jsonb)
			on conflict (professional_id) do update set fields = excluded.fields, revision = public.professional_booking_forms.revision + 1;
			insert into public.patients(id, business_id, owner_id, full_name, phone, phone_e164, insurance)
			values ('${patientId}', '${f.businessId}', '${owner.user_id}', 'Pía Sosa', '3415559900', '+5493415559900', 'Sancor');
			insert into public.appointments(
				id, business_id, patient_id, service_id, professional_id, starts_at, ends_at, blocking_starts_at, blocking_ends_at,
				status, source, confirmation_token, service_name_snapshot, professional_name_snapshot, duration_minutes_snapshot, patient_name_at_booking
			) values ('${appointmentId}', '${f.businessId}', '${patientId}', '${link.service_id}', '${link.professional_id}',
				${day(14, '03:00')}, ${day(14, '04:00')}, ${day(14, '03:00')}, ${day(14, '04:00')},
				'reserved', 'manual', '${token}', ${esc(service.name)}, ${esc(professional.name)}, ${service.duration_minutes}, 'Pía Sosa');
			commit;`);

		// El profesional carga dos indicaciones desde su editor y las guarda.
		await page.setViewportSize({ width: 1280, height: 900 });
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		await open(page, `${origin}/odonto/profesionales/${link.professional_id}/preguntas`);
		const row = page.locator(`[data-question-id="${field.id}"]`);
		await row.locator('summary', { hasText: 'Editar pregunta' }).click();
		const add = row.getByRole('button', { name: 'Agregar indicación' });
		for (const [text, options] of [
			['Credencial y número de afiliado.', ['Sancor', 'OSPAC']],
			['Orden digital, obtenida desde la app Mi IAPOS.', ['IAPOS']]
		] as const) {
			await add.click();
			const note = row.locator('[data-option-note]').last();
			await note.getByRole('textbox', { name: 'Texto' }).fill(text);
			for (const option of options) await note.getByRole('checkbox', { name: option, exact: true }).check();
		}
		await page.getByRole('button', { name: 'Guardar preguntas' }).click();
		await expect.poll(() => f.sql(`select fields->0->'optionNotes' from public.professional_booking_forms where professional_id = '${link.professional_id}';`))
			.toContain('Credencial y número de afiliado.');
		expect(JSON.parse(f.sql(`select fields->0->'optionNotes' from public.professional_booking_forms where professional_id = '${link.professional_id}';`))).toEqual([
			{ text: 'Credencial y número de afiliado.', options: ['Sancor', 'OSPAC'] },
			{ text: 'Orden digital, obtenida desde la app Mi IAPOS.', options: ['IAPOS'] }
		]);

		// El paciente con Sancor ve sólo lo suyo, en el teléfono, sin listas de otras obras sociales.
		await page.setViewportSize({ width: 390, height: 844 });
		await open(page, `${origin}/turno/${token}`);
		const instructions = page.locator('[data-turn-instructions]');
		await expect(instructions.getByRole('heading', { name: 'Qué traer por tu obra social (Sancor)' })).toBeVisible();
		await expect(instructions.locator('[data-insurance-instructions] li')).toHaveText(['Credencial y número de afiliado.']);
		await expect(instructions).not.toContainText('IAPOS');
		expect(await layoutIssues(page, CONTROLS, 'main')).toEqual([]);

		// Si el personal corrige la obra social en la ficha, el turno muestra la nueva.
		f.sql(`update public.patients set insurance = 'IAPOS' where id = '${patientId}';`);
		await open(page, `${origin}/turno/${token}`);
		await expect(instructions.locator('[data-insurance-instructions] li')).toHaveText(['Orden digital, obtenida desde la app Mi IAPOS.']);
		await health.assertAndAttach(info, 'fase-c-lote4-health');
	} finally {
		const previous = previousForm === 'null' ? null : (JSON.parse(previousForm) as { fields: unknown });
		f.sql(`begin;
			delete from public.audit_logs where business_id='${f.businessId}' and (entity_id='${patientId}' or entity_id='${appointmentId}');
			delete from public.appointments where id = '${appointmentId}';
			delete from public.patients where id = '${patientId}';
			${previous
				? `update public.professional_booking_forms set fields = ${esc(JSON.stringify(previous.fields))}::jsonb, revision = revision + 1 where professional_id = '${link.professional_id}';`
				: `delete from public.professional_booking_forms where professional_id = '${link.professional_id}';`}
			commit;`);
	}
});
