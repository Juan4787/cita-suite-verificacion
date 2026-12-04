import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { randomInt, randomUUID } from 'node:crypto';
import { must } from './helpers/fixture-db';
import { ownedAppointmentFixture } from './helpers/owned-appointment-fixture';
import { loginWithSharedSession, signInWithPassword } from './helpers/shared-auth';
import { syntheticMasterId } from './helpers/master-identity';
import { layoutIssues, type LayoutIssue } from './helpers/layout-usability';
import { mobileOptions } from './helpers/engine';
import { chooseTheme, contrastViolations, expectRenderedTheme, type ContrastViolation, type ThemeChoice, type UndecidedContrast } from './helpers/theme';
import { tokens as PALETTE_TOKENS } from '../src/lib/theme/palette.js';

// Light mode plan (docs/plans/modo-claro-20261102.md), acceptance criteria C1 to C4: light by
// default, the chosen mode rendered by the server, the selector, and WCAG contrast everywhere.

type Finding = { route: string; theme: ThemeChoice; viewport: number };
/**
 * A route, or a state of it that is not a route of its own (a menu, a dialog, an emptied field). `open`
 * prepares the state and returns the element to measure when an overlay covers the page on purpose.
 */
type Screen = string | { route: string; state: string; viewports?: number[]; open: (page: Page, viewport: number) => Promise<string | undefined> };
const VIEWPORTS = [390, 1280];
const PALETTE_BACKGROUND = { light: 'rgb(246, 245, 243)', dark: 'rgb(11, 22, 38)' };
// Native sources behind the styled calendars and selects (`.ux-native-source`) and file inputs opened
// by a button (`.sr-only`) measure 1 px on purpose: the visible control is their trigger.
const CONTROLS = ['a', 'button', 'input:not(.ux-native-source):not(.sr-only):not([type="hidden"])', 'select:not(.ux-native-source):not(.sr-only)', 'textarea', '.ux-control-trigger']
	.map((control) => `main ${control}:visible`)
	.join(', ');

/** Controls drawn by the browser that are really on screen: the styled ones keep a 1 px native source. */
const nativeControls = (page: Page) => page.evaluate(() =>
	[...document.querySelectorAll('select, input[type="date"], input[type="month"], input[type="week"], input[type="time"], input[type="datetime-local"], input[type="file"]')]
		.filter((control) => {
			const box = control.getBoundingClientRect();
			return box.width > 2 && box.height > 2 && control.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
		})
		.map((control) => control.outerHTML.slice(0, 120)));

async function sweep(page: Page, info: TestInfo, screens: Screen[], label: string) {
	const contrast: (ContrastViolation & Finding)[] = [];
	const layout: (LayoutIssue & Finding)[] = [];
	const native: ({ control: string } & Finding)[] = [];
	const coverage: (Finding & { finalPath: string; passes: number; incomplete: number; worstCase: number })[] = [];
	const undecided: (UndecidedContrast & Finding)[] = [];
	for (const theme of ['light', 'dark'] as const) {
		await chooseTheme(page, theme);
		for (const screen of screens)
			for (const viewport of typeof screen === 'string' ? VIEWPORTS : (screen.viewports ?? VIEWPORTS)) {
				const path = typeof screen === 'string' ? screen : screen.route;
				const route = typeof screen === 'string' ? screen : `${screen.route} (${screen.state})`;
				await page.setViewportSize({ width: viewport, height: 900 });
				await page.goto(path);
				await page.waitForLoadState('networkidle');
				await expect(page.locator('body')).toBeVisible();
				// Natalia's appearance follows only her site's color_mode (light without one), never the app mode.
				if (await page.locator('[data-booking-theme="natalia"]').count())
					await expect
						.poll(() => page.evaluate(() => ({ canvas: document.documentElement.dataset.bookingCanvas, scheme: getComputedStyle(document.documentElement).colorScheme })))
						.toEqual({ canvas: 'natalia', scheme: 'light' });
				else await expectRenderedTheme(page, theme);
				const scope = typeof screen === 'string' ? undefined : await screen.open(page, viewport);
				const result = await contrastViolations(page, scope);
				contrast.push(...result.violations.map((violation) => ({ ...violation, route, theme, viewport })));
				undecided.push(...result.undecided.map((node) => ({ ...node, route, theme, viewport })));
				layout.push(...(await layoutIssues(page, CONTROLS, 'main')).map((issue) => ({ ...issue, route, theme, viewport })));
				native.push(...(await nativeControls(page)).map((control) => ({ control, route, theme, viewport })));
				const name = `${label}-${route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 60)}-${theme}-${viewport}.jpg`;
				// Firefox and WebKit refuse a capture beyond 32767 px, which a legal text reaches on a phone.
				const fullPage = (await page.evaluate(() => document.documentElement.scrollHeight)) <= 32_000;
				await page.screenshot({ path: info.outputPath(name), type: 'jpeg', quality: 42, fullPage, animations: 'disabled' });
				coverage.push({ route, theme, viewport, finalPath: new URL(page.url()).pathname, passes: result.passes, incomplete: result.incomplete, worstCase: result.worstCase });
			}
	}
	await info.attach(`${label}-coverage`, { body: JSON.stringify({ coverage, contrast, layout, native, undecided }, null, 2), contentType: 'application/json' });
	const expected = screens.reduce((total, screen) => total + 2 * (typeof screen === 'string' ? VIEWPORTS : (screen.viewports ?? VIEWPORTS)).length, 0);
	expect(coverage.length).toBe(expected);
	// A sweep that measured nothing would prove nothing.
	expect(coverage.every((entry) => entry.passes > 0)).toBe(true);
	expect(contrast).toEqual([]);
	expect(layout).toEqual([]);
	expect(native).toEqual([]);
	// Every text is decided, by axe or by its worst case; an empty field has no text to read.
	expect(undecided.filter((node) => node.reason !== 'emptyValue')).toEqual([]);
}

// The account menu: a menu under the avatar on a computer, a sheet over a backdrop on a phone.
async function openAccountMenu(page: Page, viewport: number) {
	if (viewport < 1024) {
		await page.getByRole('button', { name: 'Abrir menú' }).last().click();
		await expect(page.getByRole('dialog', { name: 'Menú de navegación' }).getByRole('group', { name: 'Modo de color' })).toBeVisible();
		return '[role="dialog"][aria-label="Menú de navegación"]';
	}
	await page.locator('header button[aria-expanded]').last().click();
	await expect(page.locator('header [role="menu"]').getByRole('group', { name: 'Modo de color' })).toBeVisible();
	return 'header [role="menu"]';
}

// Moves the keyboard focus forward until it reaches the wanted option of the selector.
async function tabTo(page: Page, wanted: { role?: string; text?: string; radio?: string }) {
	for (let step = 0; step < 40; step++) {
		await page.keyboard.press('Tab');
		const focused = await page.evaluate(() => {
			const element = document.activeElement as HTMLInputElement | null;
			return element ? { role: element.getAttribute('role'), text: (element.textContent ?? '').trim(), type: element.type, value: element.value } : null;
		});
		if (wanted.role && focused?.role === wanted.role && focused.text === wanted.text) return;
		if (wanted.radio && focused?.type === 'radio' && focused.value === wanted.radio) return;
	}
	throw new Error(`The keyboard never reached ${JSON.stringify(wanted)}.`);
}

// The Configuración menu of the computer header (on a phone, its links live in the sheet above).
async function openConfigurationMenu(page: Page) {
	await page.locator('header button[aria-haspopup="menu"]').filter({ hasText: 'Configuración' }).click();
	await expect(page.locator('header [role="menu"]')).toBeVisible();
	return 'header [role="menu"]';
}

test.describe('color modes', () => {
	test('the contrast measure reports what axe leaves undecided and keeps what it cannot read', async ({ page }) => {
		// A one pixel image: text over it has no knowable background.
		const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
		await page.setContent(`<!doctype html><html lang="es"><body style="margin:0;background:#ffffff;font:16px sans-serif">
			<div style="background:linear-gradient(#ffffff,#777777);padding:8px"><p id="gris" style="color:#6b6b6b">Texto gris sobre la parte oscura</p></div>
			<div style="background:linear-gradient(#ffffff,#f2f2f2);padding:8px"><p id="legible" style="color:#1a1a1a">Texto legible</p></div>
			<div style="background:linear-gradient(#ffffff,#ffffff);opacity:0.3;padding:8px"><p id="tenue" style="color:#000000">Texto dentro de un contenedor tenue</p></div>
			<label>Tipo <select id="desplegable" style="background:#ffffff url(${image}) no-repeat right center;color:#1a1a1a"><option>Consulta</option></select></label>
			<div style="background-image:url(${image});padding:8px"><p id="imagen" style="color:#1a1a1a">Texto sobre una imagen</p></div>
		</body></html>`);
		const result = await contrastViolations(page);
		const targets = result.violations.map((violation) => violation.target).sort();
		expect(targets).toEqual(['#gris', '#tenue']);
		const gray = result.violations.find((violation) => violation.target === '#gris');
		expect(gray).toMatchObject({ measure: 'worst-case', expected: 4.5, background: '#777777' });
		expect(gray!.ratio).toBeLessThan(1.5);
		expect(result.undecided.map(({ target, reason }) => ({ target, reason }))).toEqual([{ target: '#imagen', reason: 'image' }]);
		expect(result.worstCase).toBeGreaterThanOrEqual(2);
	});

	test('light is the default, the server renders the chosen mode and automatic follows the device', async ({ browser }, info) => {
		test.setTimeout(240_000);
		const cases = [
			{ cookie: null, device: 'dark', serverClass: '', scheme: 'light' },
			{ cookie: 'dark', device: 'light', serverClass: 'dark', scheme: 'dark' },
			{ cookie: 'system', device: 'dark', serverClass: 'theme-system', scheme: 'dark' },
			{ cookie: 'system', device: 'light', serverClass: 'theme-system', scheme: 'light' },
			{ cookie: 'oscuro', device: 'dark', serverClass: '', scheme: 'light' }
		] as const;
		for (const entry of cases) {
			const context = await browser.newContext({ colorScheme: entry.device, viewport: { width: 390, height: 844 } });
			const page = await context.newPage();
			if (entry.cookie) await chooseTheme(page, entry.cookie as ThemeChoice);
			// The first document, before any script runs: no flash of the other mode.
			const html = await (await page.request.get('/login')).text();
			expect(html).toContain(`<html lang="es" class="${entry.serverClass}">`);
			expect(html).not.toContain('%cita.theme');
			const meta = html.match(/<meta name="theme-color"[^>]*>/g) ?? [];
			expect(meta).toHaveLength(entry.cookie === 'system' ? 2 : 1);
			await page.goto('/login');
			expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(entry.scheme);
			expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(PALETTE_BACKGROUND[entry.scheme]);
			await context.close();
		}
		// Public pages without a session, in both modes.
		const context = await browser.newContext();
		const page = await context.newPage();
		await page.goto('/login');
		await sweep(page, info, ['/login', '/reset', '/reset/callback', '/confirmar-correo', '/pago/mercadopago', '/privacidad', '/terminos', '/pagina-que-no-existe'], 'publicas');
		await context.close();
	});

	test('the account menus switch the mode at once by keyboard and remember it on this device', async ({ page }) => {
		test.setTimeout(180_000);
		const f = ownedAppointmentFixture();
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		await page.setViewportSize({ width: 1280, height: 900 });
		await page.goto('/odonto/agenda');
		// A key pressed or a click made before the page hydrates is lost and the menu does not open
		// (run 42921870091, 10 November 2026): the page loads before anything is pressed.
		await page.waitForLoadState('networkidle');
		await expectRenderedTheme(page, 'light');
		// The fixed bars keep the exact opacity they had: content passes behind them (plan, 12.4).
		const header = page.locator('header').first();
		await expect(header).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.95)');
		// Computer: the account menu opens with Enter and Tab reaches each option, with a visible focus.
		await page.locator('header button[aria-expanded]').last().focus();
		await page.keyboard.press('Enter');
		const menu = page.getByRole('group', { name: 'Modo de color' });
		await expect(menu.getByRole('menuitemradio', { name: 'Claro' })).toHaveAttribute('aria-checked', 'true');
		await tabTo(page, { role: 'menuitemradio', text: 'Oscuro' });
		await expect(page.locator(':focus')).toHaveCSS('outline-style', 'solid');
		await page.keyboard.press('Enter');
		await expectRenderedTheme(page, 'dark');
		await expect(menu.getByRole('menuitemradio', { name: 'Oscuro' })).toHaveAttribute('aria-checked', 'true');
		await expect(header).toHaveCSS('background-color', 'rgba(15, 31, 54, 0.95)');
		await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0b1626');
		await page.keyboard.press('Escape');
		await expect(menu).toBeHidden();
		await expect(page.locator('header button[aria-expanded]').last()).toBeFocused();
		await page.reload();
		await expectRenderedTheme(page, 'dark');
		expect((await page.context().cookies()).find((cookie) => cookie.name === 'cita-theme')).toMatchObject({ value: 'dark', sameSite: 'Lax' });

		// Phone: the sheet opens with Enter; the options are native radio buttons moved with the arrows.
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/odonto/agenda');
		await page.waitForLoadState('networkidle');
		const bottomNavigation = page.getByRole('navigation', { name: 'Navegación principal' });
		await expect(bottomNavigation).toHaveCSS('background-color', 'rgba(11, 29, 50, 0.95)');
		await page.getByRole('button', { name: 'Abrir menú' }).last().focus();
		await page.keyboard.press('Enter');
		const dialog = page.getByRole('dialog', { name: 'Menú de navegación' });
		const sheet = dialog.getByRole('group', { name: 'Modo de color' });
		await expect(sheet.getByRole('radio', { name: 'Oscuro' })).toBeChecked();
		// A modal takes the keyboard: the focus enters it and Tab does not reach what stays behind.
		await expect(dialog.getByRole('button', { name: 'Cerrar menú' })).toBeFocused();
		await page.emulateMedia({ colorScheme: 'light' });
		await tabTo(page, { radio: 'dark' });
		expect(await page.evaluate(() => getComputedStyle(document.activeElement!.closest('label')!).outlineStyle)).toBe('solid');
		await page.keyboard.press('ArrowDown');
		await expect(sheet.getByRole('radio', { name: 'Automático' })).toBeChecked();
		expect(await page.evaluate(() => document.documentElement.className.split(' ').includes('theme-system'))).toBe(true);
		expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('light');
		// Automatic follows the device live, without reloading.
		await page.emulateMedia({ colorScheme: 'dark' });
		expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('dark');
		await page.keyboard.press('ArrowUp');
		await expectRenderedTheme(page, 'dark');
		await page.keyboard.press('ArrowUp');
		await expect(sheet.getByRole('radio', { name: 'Claro' })).toBeChecked();
		await expectRenderedTheme(page, 'light');
		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		await expect(page.getByRole('button', { name: 'Abrir menú' }).last()).toBeFocused();
		await page.reload();
		await expectRenderedTheme(page, 'light');
		await expect(bottomNavigation).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.95)');
	});

	// Reported by Juan on 7 November 2026: a dark page with «Claro» checked in the account menu. Each menu
	// creates its selector when it opens, and the mode it was given was the one of the last full load: the
	// root layout does not load again on a navigation, nor when the mode changes.
	test('the selector always shows the mode the page is in, without reloading', async ({ page }) => {
		test.setTimeout(180_000);
		const f = ownedAppointmentFixture();
		await loginWithSharedSession(page, { email: f.email, password: f.password });
		await page.setViewportSize({ width: 1280, height: 900 });
		await page.goto('/odonto/agenda');
		// A key pressed or a click made before the page hydrates is lost and the menu does not open
		// (run 42921870091, 10 November 2026): the page loads before anything is pressed.
		await page.waitForLoadState('networkidle');
		await expectRenderedTheme(page, 'light');
		// Nothing below may load the page again: a full load would hide the defect.
		await page.evaluate(() => Object.assign(window, { citaSinRecarga: true }));

		const accountButton = page.locator('header button[aria-expanded]').last();
		const accountMenu = page.locator('header [role="menu"]');
		const checkedInMenu = accountMenu.locator('[role="menuitemradio"][aria-checked="true"]');
		const openAccountMenu = async () => {
			await accountButton.click();
			await expect(accountMenu.getByRole('group', { name: 'Modo de color' })).toBeVisible();
		};
		const closeAccountMenu = async () => {
			await page.keyboard.press('Escape');
			await expect(accountMenu).toBeHidden();
		};
		const sheet = page.getByRole('dialog', { name: 'Menú de navegación' });
		const checkedInSheet = sheet.locator('input[type="radio"]:checked');
		const openSheet = async () => {
			await page.getByRole('button', { name: 'Abrir menú' }).last().click();
			await expect(sheet.getByRole('group', { name: 'Modo de color' })).toBeVisible();
		};
		const closeSheet = async () => {
			await sheet.getByRole('button', { name: 'Cerrar menú' }).click();
			await expect(sheet).toBeHidden();
		};

		// The account menu, closed and opened again after a choice.
		await openAccountMenu();
		await expect(checkedInMenu).toHaveText('Claro');
		await accountMenu.getByRole('menuitemradio', { name: 'Oscuro' }).click();
		await expectRenderedTheme(page, 'dark');
		await expect(checkedInMenu).toHaveText('Oscuro');
		await closeAccountMenu();
		await openAccountMenu();
		await expect(checkedInMenu).toHaveText('Oscuro');
		await closeAccountMenu();

		// After a navigation inside the app.
		await page.locator('header').getByRole('link', { name: 'Pacientes', exact: true }).click();
		await expect(page).toHaveURL(/\/odonto\/pacientes$/);
		await expectRenderedTheme(page, 'dark');
		await openAccountMenu();
		await expect(checkedInMenu).toHaveText('Oscuro');
		await closeAccountMenu();

		// The phone sheet, at every phone width, opens with the mode in use and keeps its own choice.
		for (const [width, height] of [[320, 568], [390, 844], [740, 360]]) {
			await page.setViewportSize({ width, height });
			await openSheet();
			await expect(checkedInSheet, `${width}x${height}`).toHaveValue('dark');
			await closeSheet();
		}
		await openSheet();
		await sheet.locator('label').filter({ hasText: 'Automático' }).click();
		await expect(checkedInSheet).toHaveValue('system');
		expect(await page.evaluate(() => document.documentElement.classList.contains('theme-system'))).toBe(true);
		await closeSheet();
		await openSheet();
		await expect(checkedInSheet).toHaveValue('system');
		await closeSheet();

		// The account menu, at every computer width, follows the choice made on the sheet.
		for (const [width, height] of [[768, 1024], [1024, 768], [1366, 768], [1920, 1080], [2560, 1440]]) {
			await page.setViewportSize({ width, height });
			await openAccountMenu();
			await expect(checkedInMenu, `${width}x${height}`).toHaveText('Automático');
			await closeAccountMenu();
		}
		expect(await page.evaluate(() => 'citaSinRecarga' in window)).toBe(true);

		// A full load paints the same mode from the cookie, and the selector agrees with it.
		await page.reload();
		await page.waitForLoadState('networkidle');
		expect(await page.evaluate(() => document.documentElement.classList.contains('theme-system'))).toBe(true);
		await openAccountMenu();
		await expect(checkedInMenu).toHaveText('Automático');
	});

	test('every screen of the app and of the patient meets WCAG contrast in both modes', async ({ page }, info) => {
		test.setTimeout(900_000);
		const f = ownedAppointmentFixture();
		const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
		const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
		const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
		const business = await must(f.admin.from('businesses').select('timezone').eq('id', f.businessId).single());
		const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
		const date = new Intl.DateTimeFormat('sv-SE', { timeZone: business.timezone }).format(new Date(Date.now() + 6 * 86_400_000));
		const startsAt = new Date(f.sql("select (:'date'||' 10:00')::timestamp at time zone (select timezone from public.businesses where id=:'business'::uuid);", { date })).toISOString();
		const endsAt = new Date(Date.parse(startsAt) + service.duration_minutes * 60_000).toISOString();
		const suffix = [...randomUUID().slice(0, 8)].map((char) => String.fromCharCode(97 + parseInt(char, 16))).join('');
		const patientName = `Paciente de modos ${suffix}`;
		let patientId: string | null = null;
		try {
			const patient = await must(f.admin.from('patients').insert({ business_id: f.businessId, owner_id: owner.user_id, full_name: patientName }).select('id').single());
			patientId = patient.id;
			const appointment = await must(f.admin.from('appointments').insert({ business_id: f.businessId, patient_id: patient.id,
				service_id: link.service_id, professional_id: link.professional_id, starts_at: startsAt, ends_at: endsAt,
				blocking_starts_at: startsAt, blocking_ends_at: endsAt, status: 'reserved', source: 'manual',
				service_name_snapshot: service.name, professional_name_snapshot: professional.name, duration_minutes_snapshot: service.duration_minutes,
				patient_name_at_booking: patientName }).select('id, confirmation_token').single());
			await loginWithSharedSession(page, { email: f.email, password: f.password });
			const p = `/odonto/pacientes/${patient.id}`;
			const pro = `/odonto/profesionales/${link.professional_id}`;
			const agenda = `/odonto/agenda?date=${date}`;
			await sweep(page, info, [
				agenda, { route: agenda, state: 'menú de cuenta', open: openAccountMenu },
				{ route: agenda, state: 'menú de configuración', viewports: [1280], open: openConfigurationMenu },
				{ route: agenda, state: 'turno nuevo', open: async () => {
					// The control is enabled once hydrated, so its first click opens the wizard, inside the page.
					await page.getByRole('button', { name: '+ Nuevo turno', exact: true }).click();
					await expect(page.locator('form').filter({ has: page.locator('input[name="booking_mode"]') })).toBeVisible({ timeout: 15_000 });
					return undefined;
				} },
				'/odonto/agenda/semana', '/odonto/pacientes',
				{ route: '/odonto/pacientes', state: 'alta de paciente', open: async () => {
					await page.getByRole('button', { name: '+ Nuevo paciente', exact: true }).click();
					await expect(page.getByRole('dialog', { name: 'Alta rápida de paciente' })).toBeVisible();
					return '[role="dialog"][aria-label="Alta rápida de paciente"]';
				} },
				p, `${p}?tab=datos`, `${p}?tab=radiografias`,
				`${p}/informacion-previa`, '/odonto/pacientes/papelera', `/odonto/turnos/${appointment.id}`,
				'/odonto/configuracion', '/odonto/configuracion/negocio',
				// A practice without an address shows the hint of the field, which must fit at 390 px.
				{ route: '/odonto/configuracion/negocio', state: 'dirección vacía', open: async () => {
					const address = page.locator('input[name="address"]');
					await expect(address).toBeEditable();
					await address.fill('');
					return undefined;
				} },
				'/odonto/configuracion/negocio/contacto', '/odonto/configuracion/consultorio-publico',
				'/odonto/configuracion/reserva-online', '/odonto/configuracion/reserva-online/webs', '/odonto/configuracion/senas',
				'/odonto/configuracion/comunicacion', '/odonto/configuracion/documentos', '/odonto/configuracion/whatsapp', '/odonto/configuracion/resena-google',
				'/odonto/configuracion/usuarios', '/odonto/configuracion/suscripcion', '/odonto/configuracion/ayuda',
				'/odonto/profesionales', pro, `${pro}/aranceles`, `${pro}/historial`, `${pro}/preguntas`, '/odonto/servicios', '/odonto/seguimientos', '/odonto/seguimientos/importantes',
				'/odonto/mis-turnos', '/odonto/mis-preguntas', '/odonto/recordatorios', '/odonto/mensajes', '/odonto/senas', '/odonto/disponibilidad',
				'/odonto/exportar-datos', '/odonto/pago/procesando', '/odonto/pendiente', '/odonto/pagina-que-no-existe',
				`/reservar/${f.businessId}`, `/turno/${appointment.confirmation_token}`, `/turno/${appointment.confirmation_token}/informacion`,
				`/turno/${appointment.confirmation_token}/reprogramado`, `/embed/v1/${f.integrationKey}`, `/embed/v1/${f.integrationKey}/turno/${appointment.confirmation_token}`
			], 'app');
		} finally {
			f.sql(`begin;
				delete from public.audit_logs where business_id=:'business'::uuid and (entity_id=:'patient'::uuid or entity_id in (select id from public.appointments where business_id=:'business'::uuid and patient_id=:'patient'::uuid));
				delete from public.appointments where business_id=:'business'::uuid and patient_id=:'patient'::uuid;
				delete from public.patients where business_id=:'business'::uuid and id=:'patient'::uuid;
				commit;`, { patient: patientId ?? '00000000-0000-0000-0000-000000000000' });
			if (patientId) {
				expect(await must(f.admin.from('patients').select('id').eq('business_id', f.businessId).eq('id', patientId))).toHaveLength(0);
				expect(await must(f.admin.from('appointments').select('id').eq('business_id', f.businessId).eq('patient_id', patientId))).toHaveLength(0);
			}
		}
	});

	// The patient's reminder card on an Android phone. This fixture has no Web Push keys, so the page is
	// in the state where the phone cannot warn: the way out must still be visible, readable and work.
	// The permission states themselves are covered by the client tests and on physical phones.
	test('the Android reminder card offers a working calendar in both modes', async ({ browser, browserName }, info) => {
		test.setTimeout(300_000);
		const f = ownedAppointmentFixture();
		const link = await must(f.admin.from('professional_services').select('professional_id, service_id').eq('business_id', f.businessId).limit(1).single());
		const service = await must(f.admin.from('services').select('name, duration_minutes').eq('id', link.service_id).eq('business_id', f.businessId).single());
		const professional = await must(f.admin.from('professionals').select('name').eq('business_id', f.businessId).eq('id', link.professional_id).single());
		const owner = await must(f.admin.from('business_users').select('user_id').eq('business_id', f.businessId).eq('role', 'owner').single());
		// A half hour of its own, nine to ten days ahead, so no other spec's appointment overlaps it.
		const startsAt = new Date(Math.ceil((Date.now() + 9 * 86_400_000) / 3_600_000) * 3_600_000 + randomInt(0, 48) * 1_800_000).toISOString();
		const endsAt = new Date(Date.parse(startsAt) + service.duration_minutes * 60_000).toISOString();
		const patientName = `Paciente Android ${randomUUID().slice(0, 8)}`;
		const context = await browser.newContext({
			userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-A715F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36',
			...mobileOptions(browserName), hasTouch: true, viewport: { width: 390, height: 900 }
		});
		let patientId: string | null = null;
		try {
			const patient = await must(f.admin.from('patients').insert({ business_id: f.businessId, owner_id: owner.user_id, full_name: patientName }).select('id').single());
			patientId = patient.id;
			const appointment = await must(f.admin.from('appointments').insert({ business_id: f.businessId, patient_id: patient.id,
				service_id: link.service_id, professional_id: link.professional_id, starts_at: startsAt, ends_at: endsAt,
				blocking_starts_at: startsAt, blocking_ends_at: endsAt, status: 'reserved', source: 'manual',
				service_name_snapshot: service.name, professional_name_snapshot: professional.name, duration_minutes_snapshot: service.duration_minutes,
				patient_name_at_booking: patientName }).select('id, confirmation_token').single());
			const page = await context.newPage();
			const route = `/turno/${appointment.confirmation_token}`;
			await sweep(page, info, [{ route, state: 'Android sin avisos del navegador', viewports: [320, 390], open: async () => {
				await expect(page.getByText('Este navegador no puede avisarte en el teléfono. Con el calendario, el aviso te llega igual.')).toBeVisible();
				// Never the same dead button as the only option.
				await expect(page.getByRole('button', { name: 'Activar recordatorio' })).toHaveCount(0);
				await expect(page.getByRole('link', { name: 'Guardar en mi calendario' })).toBeVisible();
				return undefined;
			} }], 'android');
			const href = await page.getByRole('link', { name: 'Guardar en mi calendario' }).getAttribute('href');
			expect(href).toBe(`${route}/calendario.ics?p=phone`);
			const ics = await page.request.get(href!);
			expect(ics.status()).toBe(200);
			expect(ics.headers()['content-type']).toContain('text/calendar');
			const body = await ics.text();
			expect(body).toContain('BEGIN:VEVENT');
			expect(body).toContain('BEGIN:VALARM');
			expect(body).not.toContain(patientName);
		} finally {
			await context.close();
			f.sql(`begin;
				delete from public.audit_logs where business_id=:'business'::uuid and (entity_id=:'patient'::uuid or entity_id in (select id from public.appointments where business_id=:'business'::uuid and patient_id=:'patient'::uuid));
				delete from public.appointments where business_id=:'business'::uuid and patient_id=:'patient'::uuid;
				delete from public.patients where business_id=:'business'::uuid and id=:'patient'::uuid;
				commit;`, { patient: patientId ?? '00000000-0000-0000-0000-000000000000' });
		}
	});

	test('the master panel meets WCAG contrast in both modes', async ({ page }, info) => {
		test.setTimeout(240_000);
		const f = ownedAppointmentFixture();
		const masterEmail = process.env.MASTER_EMAIL;
		const masterPassword = process.env.E2E_MASTER_PASSWORD;
		if (!masterEmail || !masterPassword) throw new Error('Explicit synthetic master identity is required.');
		await syntheticMasterId(f.admin.auth.admin, masterEmail, masterPassword);
		await signInWithPassword(page, masterEmail, masterPassword);
		await sweep(page, info, ['/odonto/maestro', '/odonto/maestro/almacenamiento', '/odonto/maestro/correo'], 'maestro');
	});

	// UX-034: Natalia's theme follows her own color_mode in every browser color scheme and app cookie.
	// Neither mode leaks dark palette tokens into light mode, and resolved autofill text-on-background
	// contrast stays above WCAG AAA in all four combinations (Natalia light/dark x browser light/dark).
	test('Natalia theme keeps light palette tokens and readable autofill across browser color schemes', async ({ browser }) => {
		test.setTimeout(120_000);
		const f = ownedAppointmentFixture();
		const paletteDiff = PALETTE_TOKENS.filter(([, light, dark]) => light !== dark).map(([name, light, dark]) => ({ name, light, dark }));
		for (const browserScheme of ['light', 'dark'] as const) {
			const context = await browser.newContext({ colorScheme: browserScheme, viewport: { width: 412, height: 900 } });
			const page = await context.newPage();
			try {
				await chooseTheme(page, browserScheme);
				for (const nataliaMode of ['light', 'dark'] as const) {
					await page.goto(`/embed/v1/${f.integrationKey}?color_mode=${nataliaMode}`, { waitUntil: 'networkidle' });
					const result = await page.evaluate((diffTokens) => {
						const scope = document.querySelector('.booking-natalia');
						if (!scope) return { error: 'missing .booking-natalia' };
						const toRgb = (value: string) => {
							const probe = document.createElement('span');
							probe.style.color = value;
							scope.appendChild(probe);
							const rgb = getComputedStyle(probe).color;
							probe.remove();
							return rgb;
						};
						const parseRgb = (rgb: string) => {
							const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
							return m ? [+m[1], +m[2], +m[3]] : null;
						};
						const lum = ([r, g, b]: number[]) => {
							const ch = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
							return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
						};
						const cs = getComputedStyle(scope);
						const textRgb = toRgb(cs.getPropertyValue('--text').trim());
						const fillRgb = toRgb(cs.getPropertyValue('--surface-2').trim());
						const t = parseRgb(textRgb);
						const bg = parseRgb(fillRgb);
						const contrast = t && bg ? (() => {
							const [hi, lo] = [lum(t), lum(bg)].sort((a, b) => b - a);
							return (hi + 0.05) / (lo + 0.05);
						})() : 0;
						const leakedDark: string[] = [];
						for (const token of diffTokens) {
							if (token.name.startsWith('--shadow')) continue;
							const actual = toRgb(cs.getPropertyValue(token.name).trim());
							const darkRgb = toRgb(token.dark);
							const lightRgb = toRgb(token.light);
							if (lightRgb !== darkRgb && actual === darkRgb) leakedDark.push(`${token.name}=${actual}`);
						}
						return { textRgb, fillRgb, contrast, leakedDark };
					}, paletteDiff);
					expect(result.error).toBeUndefined();
					expect(result.contrast, `browser=${browserScheme} natalia=${nataliaMode} (${result.textRgb} on ${result.fillRgb})`).toBeGreaterThanOrEqual(7);
					if (nataliaMode === 'light') {
						expect(result.leakedDark, `browser=${browserScheme} leaked dark palette variables`).toEqual([]);
					}
				}
			} finally {
				await context.close();
			}
		}
	});
});
