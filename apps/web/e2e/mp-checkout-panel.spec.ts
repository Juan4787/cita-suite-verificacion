import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { must, write, type FixtureClient } from './helpers/fixture-db';
import { layoutIssues, type LayoutIssue } from './helpers/layout-usability';
import { ownedAppointmentFixture } from './helpers/owned-appointment-fixture';
import { observeRenderHealth } from './helpers/render-health';
import { signInWithPassword } from './helpers/shared-auth';
import { alignTaskForCapture } from './helpers/task-capture';
import { chooseTheme, contrastViolations, expectRenderedTheme, type ContrastViolation } from './helpers/theme';

/**
 * Pago de la suscripción desde el celular (decisión de Juan del 3-dic-2026, docs/plans/cobros-mercadopago-20261118.md,
 * sección 11): la página de suscripción muestra un panel con «Ir a Mercado Pago», el código QR del mismo enlace,
 * «Copiar enlace» y «Enviar por WhatsApp», y se entera sola cuando el aviso de Mercado Pago marca la solicitud
 * autorizada. Mercado Pago vuelve a una página pública, que en el celular de quien pagó no pide ingresar.
 *
 * El consultorio es propio de esta prueba, con el acceso pendiente de activar, el precio simbólico de 15 pesos y
 * una solicitud pendiente guardada como la guarda la app. El entorno no tiene credenciales de Mercado Pago: la
 * creación de la solicitud la prueban las unidades, y acá no se sale nunca hacia Mercado Pago.
 */

const CONTROLS = ['a', 'button', 'input:not(.ux-native-source):not(.sr-only):not([type="hidden"])', 'textarea', '.ux-control-trigger']
	.map((control) => `main ${control}:visible`)
	.join(', ');
// 640 es el ancho más angosto con dos columnas: el código y los botones tienen ahí su columna más chica.
const WIDTHS = [320, 360, 390, 430, 600, 640, 768, 1024, 1280, 1440];
const PANEL_TITLE = 'Pagá con Mercado Pago';
const PASSWORD = 'E2ePagoCelular!2026';
const PAYER = 'pagador.celular@example.test';

type Fixture = { email: string; userId: string; businessId: string; preapprovalId: string; checkoutUrl: string };
type PanelIssue = { check: 'qr-small' | 'qr-overflow' | 'title-covered' | 'email-split'; theme: string; width: number; detail: string };

const createFixture = async (admin: FixtureClient): Promise<Fixture> => {
	const suffix = randomUUID().slice(0, 12);
	const email = `e2e-pago-celular-${suffix}@example.com`;
	const created = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
	if (created.error || !created.data.user?.id) throw new Error('The owned checkout panel account was not created.');
	const userId = created.data.user.id;
	const business = await must(
		admin
			.from('businesses')
			.insert({
				name: `E2E Pago celular ${suffix}`,
				slug: `e2e-pago-celular-${suffix}`,
				industry: 'odontology',
				timezone: 'America/Argentina/Buenos_Aires',
				public_booking_enabled: false,
				is_active: true
			})
			.select('id')
			.single()
	);
	await write(admin.from('allowed_emails').upsert({ email, enabled: true }, { onConflict: 'email' }));
	await write(
		admin.from('business_users').insert({
			business_id: business.id,
			user_id: userId,
			role: 'owner',
			status: 'active',
			accepted_at: new Date().toISOString()
		})
	);
	await write(
		admin.from('business_subscriptions').upsert(
			{
				business_id: business.id,
				commercial_access_enabled: true,
				is_permanent: false,
				subscription_status: 'restricted',
				paid_until: null,
				grace_until: null,
				restricted_until: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
				archived_at: null,
				last_payment_at: null,
				mp_price_ars: 15
			},
			{ onConflict: 'business_id' }
		)
	);
	const preapprovalId = `e2e${suffix.replaceAll('-', '')}`;
	const checkoutUrl = `https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_id=${preapprovalId}`;
	// Como la guarda la acción de suscribir: el enlace va dentro del dato crudo de Mercado Pago.
	await write(
		admin.from('mp_subscriptions').insert({
			business_id: business.id,
			preapproval_id: preapprovalId,
			status: 'pending',
			payer_email: PAYER,
			transaction_amount: 15,
			currency_id: 'ARS',
			raw: { id: preapprovalId, status: 'pending', external_reference: business.id, payer_email: PAYER, init_point: checkoutUrl, auto_recurring: { transaction_amount: 15, currency_id: 'ARS' } }
		})
	);
	return { email, userId, businessId: business.id, preapprovalId, checkoutUrl };
};

const removeFixture = async (admin: FixtureClient, fixture: Fixture | null) => {
	if (!fixture) return;
	await write(admin.from('mp_subscriptions').delete().eq('business_id', fixture.businessId));
	await write(admin.from('businesses').delete().eq('id', fixture.businessId));
	await write(admin.from('allowed_emails').delete().eq('email', fixture.email));
	const { error } = await admin.auth.admin.deleteUser(fixture.userId);
	if (error) throw new Error('The owned checkout panel account was not removed.');
};

const box = async (page: Page, locator: ReturnType<Page['locator']>) => {
	const measured = await locator.boundingBox();
	if (!measured) throw new Error('A panel element has no box.');
	return measured;
};

test.describe('panel de pago de la suscripción (3-dic-2026)', () => {
	let fixture: Fixture | null = null;
	const admin = () => ownedAppointmentFixture().admin;

	test.beforeAll(async () => {
		fixture = await createFixture(admin());
	});

	test.afterAll(async () => {
		await removeFixture(admin(), fixture);
		if (fixture) expect(await must(admin().from('businesses').select('id').eq('id', fixture.businessId))).toHaveLength(0);
	});

	test('@candidate-behavior se paga acá o desde un celular, en claro y oscuro y en cada ancho, y se entera sola del pago', async ({ page }, info) => {
		test.setTimeout(420_000);
		const own = fixture!;
		const health = await observeRenderHealth(page);
		await signInWithPassword(page, own.email, PASSWORD);

		const layout: (LayoutIssue & { theme: string; width: number })[] = [];
		const contrast: (ContrastViolation & { theme: string; width: number })[] = [];
		const panelIssues: PanelIssue[] = [];
		for (const theme of ['light', 'dark'] as const) {
			await chooseTheme(page, theme);
			for (const width of WIDTHS) {
				await page.setViewportSize({ width, height: 900 });
				// Con el ancla #pagar sobre la misma URL, Chromium y Firefox resuelven la navegación dentro del mismo
				// documento sin volver a pedir la página al servidor con la cookie del tema nuevo; recargar fuerza el
				// documento nuevo en los tres motores.
				const current = new URL(page.url());
				if (current.pathname === '/odonto/configuracion/suscripcion' && current.searchParams.get('paso') === 'pagar') {
					await page.reload();
				} else {
					await page.goto('/odonto/configuracion/suscripcion?paso=pagar#pagar');
				}
				await expectRenderedTheme(page, theme);
				const panel = page.locator('#pagar');
				await expect(panel.getByRole('heading', { name: PANEL_TITLE })).toBeVisible();
				await expect(page.getByRole('heading', { name: 'Historial' })).toHaveCount(0);
				await expect(panel.getByText(/Plan Cita Suite:/)).toHaveCount(0);
				await expect(panel.getByText(/Mercado Pago te va a pedir entrar/)).toHaveCount(0);

				const go = panel.getByRole('link', { name: 'Pagar desde esta computadora' });
				await expect(go).toHaveAttribute('href', own.checkoutUrl);
				await expect(go).not.toHaveClass(/ux-btn-primary/);
				const qr = panel.getByRole('img', { name: 'Código QR del enlace de pago' });
				await expect(qr).toBeVisible();
				const qrBox = await box(page, qr);
				const goBox = await box(page, go);
				// Un código cómodo de escanear desde una pantalla, y cuadrado. Desde 640 px mide 272 px (10/10 en zbar).
				const minimum = width >= 640 ? 250 : 180;
				if (qrBox.width < minimum) panelIssues.push({ check: 'qr-small', theme, width, detail: `${Math.round(qrBox.width)} px, mínimo ${minimum}` });
				expect(Math.abs(qrBox.width - qrBox.height)).toBeLessThanOrEqual(1);
				// El recuadro blanco del código no se sale de su columna y está centrado simétricamente.
				const qrAlignment = await qr.evaluate((svg) => {
					const paper = (svg.parentElement as HTMLElement).getBoundingClientRect();
					const column = (svg.parentElement!.parentElement as HTMLElement).getBoundingClientRect();
					return {
						overflow: Math.round(paper.right - column.right),
						asymmetry: Math.round(Math.abs((paper.left - column.left) - (column.right - paper.right)))
					};
				});
				if (qrAlignment.overflow > 0) panelIssues.push({ check: 'qr-overflow', theme, width, detail: `${qrAlignment.overflow} px fuera de la columna` });
				expect(qrAlignment.asymmetry).toBeLessThanOrEqual(2);
				// Así llega quien tocó «Activar»: el navegador salta a #pagar. La barra fija de arriba no tapa el título.
				const arrival = await page.evaluate(() => {
					document.getElementById('pagar')!.scrollIntoView({ block: 'start', behavior: 'instant' });
					const inset = [...document.querySelectorAll('header')].reduce((maximum, header) => {
						const position = getComputedStyle(header).position;
						const headerBox = header.getBoundingClientRect();
						return (position === 'sticky' || position === 'fixed') && headerBox.top <= 1 && headerBox.bottom > 0
							? Math.max(maximum, headerBox.bottom)
							: maximum;
					}, 0);
					return { title: Math.round(document.getElementById('pagar-titulo')!.getBoundingClientRect().top), inset: Math.round(inset) };
				});
				if (arrival.title < arrival.inset)
					panelIssues.push({ check: 'title-covered', theme, width, detail: `título en ${arrival.title} px, barra hasta ${arrival.inset} px` });
				// Jerarquía minimalista (decisión de Juan del 4-dic-2026): el QR es protagonista arriba y «Pagar desde esta computadora» queda abajo.
				expect(qrBox.y + qrBox.height).toBeLessThanOrEqual(goBox.y);
				// Negro sobre blanco en los dos modos: las cámaras leen mal un código invertido.
				expect(
					await qr.evaluate((svg) => ({
						paper: getComputedStyle(svg.parentElement as HTMLElement).backgroundColor,
						ink: getComputedStyle(svg.querySelector('path') as SVGPathElement).fill
					}))
				).toEqual({ paper: 'rgb(255, 255, 255)', ink: 'rgb(10, 10, 10)' });

				const whatsapp = panel.getByRole('link', { name: 'Enviar por WhatsApp' });
				const message = new URL((await whatsapp.getAttribute('href'))!).searchParams.get('text') ?? '';
				expect(message).toContain(own.checkoutUrl);
				expect(message).toContain(PAYER);
				await expect(panel.getByRole('link', { name: 'Ya pagué' })).toHaveAttribute('href', '/odonto/pago/procesando?mp=retorno');

				layout.push(...(await layoutIssues(page, CONTROLS, 'main')).map((issue) => ({ ...issue, theme, width })));
				contrast.push(...(await contrastViolations(page, '#pagar')).violations.map((violation) => ({ ...violation, theme, width })));
				if (width === 390 || width === 1280) {
					// Alto suficiente para que el panel entero quede debajo de la barra fija: si no entra, Playwright
					// lo captura desplazado y la barra le tapa el título en la imagen, aunque en la pantalla no lo tape.
					await page.setViewportSize({ width, height: 1400 });
					await alignTaskForCapture(panel);
					// La captura de un elemento pasa por la salud de render, que no cuenta el estilo que agrega Playwright.
					await health.duringCapture(() => panel.screenshot({ path: info.outputPath(`panel-de-pago-${theme}-${width}.png`) }));
				}
			}
		}
		await info.attach('panel-de-pago', {
			body: JSON.stringify({ widths: WIDTHS, layout, contrast, panel: panelIssues }, null, 2),
			contentType: 'application/json'
		});
		// Una sola comparación: si algo falla, el mensaje muestra todos los problemas de todos los anchos juntos.
		expect({ layout, contrast, panel: panelIssues }).toEqual({ layout: [], contrast: [], panel: [] });

		// «Usar otra cuenta» abre el formulario del correo, vacío.
		const panel = page.locator('#pagar');
		const other = panel.getByRole('button', { name: 'Usar otra cuenta' });
		await other.click();
		await expect(other).toHaveAttribute('aria-expanded', 'true');
		await expect(page.getByLabel('Correo de tu cuenta de Mercado Pago')).toHaveValue('');

		// Transición sin parpadeo: «Volver» y «Continuar pago» alternan sin disparar esqueleto de carga.
		await page.evaluate(() => {
			(window as unknown as { __sawSkeleton?: boolean }).__sawSkeleton = false;
			const main = document.querySelector('main');
			if (!main) return;
			const obs = new MutationObserver(() => {
				if (main.getAttribute('aria-busy') === 'true' || main.querySelector('.skeleton-base')) {
					(window as unknown as { __sawSkeleton?: boolean }).__sawSkeleton = true;
				}
			});
			obs.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'] });
		});
		await panel.getByRole('link', { name: 'Volver' }).click();
		await expect(page.getByRole('heading', { name: 'Historial' })).toBeVisible();
		await expect(page.getByText('Pago pendiente con Mercado Pago')).toBeVisible();
		await expect(page.getByText(/Límite antes de suspensión/)).toHaveCount(0);
		await page.getByRole('link', { name: 'Continuar pago' }).click();
		await expect(panel.getByRole('heading', { name: PANEL_TITLE })).toBeVisible();
		await page.waitForTimeout(300);
		expect(await page.evaluate(() => (window as unknown as { __sawSkeleton?: boolean }).__sawSkeleton)).toBe(false);

		// El aviso de Mercado Pago marca la solicitud autorizada: la página sigue sola a la confirmación.
		await write(admin().from('mp_subscriptions').update({ status: 'authorized' }).eq('preapproval_id', own.preapprovalId));
		await page.waitForURL((url) => url.pathname === '/odonto/pago/procesando' && url.searchParams.get('mp') === 'retorno', { timeout: 30_000 });
		await expect(page.getByText('¿Querés que te ayudemos con tu cuenta?')).toHaveCount(0);
		await expect(page.getByText(/estado:\s*pending/i)).toHaveCount(0);
		await health.assertAndAttach(info, 'panel-de-pago-salud');
	});

	test('@candidate-behavior el formulario de suscripción valida en vivo sin recargar y conserva el correo al enviar (4-dic-2026)', async ({ page }, info) => {
		const own = fixture!;
		await write(admin().from('mp_subscriptions').update({ status: 'cancelled' }).eq('preapproval_id', own.preapprovalId));
		const health = await observeRenderHealth(page);
		await signInWithPassword(page, own.email, PASSWORD);
		await page.goto('/odonto/configuracion/suscripcion');
		await expect(page.locator('main section[data-ready="true"]')).toBeVisible();

		// Marca en window para demostrar que validar y mostrar errores en vivo NO recarga la página.
		await page.evaluate(() => {
			(window as unknown as { __sinRecarga?: boolean }).__sinRecarga = true;
		});
		const input = page.getByLabel('Correo de tu cuenta de Mercado Pago');
		const submit = page.getByRole('button', { name: 'Activar suscripción con Mercado Pago' });
		await expect(input).toHaveValue('');

		await submit.click();
		await expect(input).toHaveAttribute('aria-invalid', 'true');
		await expect(input).toBeFocused();
		await expect(page.getByRole('alert')).toHaveText('Escribí el correo de tu cuenta de Mercado Pago.');
		expect(await page.evaluate(() => (window as unknown as { __sinRecarga?: boolean }).__sinRecarga)).toBe(true);

		await input.fill('pagador+prueba@example.test');
		await expect(page.getByRole('alert')).toHaveCount(0);
		await submit.click();
		await expect(input).toHaveAttribute('aria-invalid', 'true');
		await expect(page.getByRole('alert')).toContainText(/no acepta correos con «\+»/);
		await expect(input).toHaveValue('pagador+prueba@example.test');
		expect(await page.evaluate(() => (window as unknown as { __sinRecarga?: boolean }).__sinRecarga)).toBe(true);
		await health.assertAndAttach(info, 'formulario-suscripcion-salud');
	});

	test('@candidate-behavior el celular de quien pagó vuelve a una página propia, sin pedir ingresar', async ({ browser }, info) => {
		test.setTimeout(240_000);
		const layout: (LayoutIssue & { theme: string; width: number })[] = [];
		const contrast: (ContrastViolation & { theme: string; width: number })[] = [];
		for (const theme of ['light', 'dark'] as const) {
			const context = await browser.newContext();
			const page = await context.newPage();
			await page.goto('/login');
			await chooseTheme(page, theme);
			for (const width of WIDTHS) {
				await page.setViewportSize({ width, height: 800 });
				// Como vuelve Mercado Pago: con su identificador agregado a la dirección.
				await page.goto('/pago/mercadopago?preapproval_id=e2e-retorno');
				expect(new URL(page.url()).pathname).toBe('/pago/mercadopago');
				await expectRenderedTheme(page, theme);
				await expect(page.getByRole('heading', { name: 'Volvé a Cita Suite' })).toBeVisible();
				await expect(page.getByText(/el pago aparece\s+solo en unos segundos/)).toBeVisible();
				await expect(page.getByRole('link', { name: 'Ingresar a Cita Suite desde acá' })).toHaveAttribute('href', '/login');
				expect(await page.locator('meta[name="robots"]').getAttribute('content')).toBe('noindex, nofollow');
				layout.push(...(await layoutIssues(page, CONTROLS, 'main')).map((issue) => ({ ...issue, theme, width })));
				contrast.push(...(await contrastViolations(page)).violations.map((violation) => ({ ...violation, theme, width })));
				if (width === 390) await page.screenshot({ path: info.outputPath(`retorno-publico-${theme}-${width}.png`) });
			}
			await context.close();
		}
		await info.attach('retorno-publico', { body: JSON.stringify({ widths: WIDTHS, layout, contrast }, null, 2), contentType: 'application/json' });
		expect(layout).toEqual([]);
		expect(contrast).toEqual([]);
	});
});
