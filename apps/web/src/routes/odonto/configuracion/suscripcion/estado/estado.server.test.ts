import { beforeEach, describe, expect, it, vi } from 'vitest';

// La consulta con que el panel de pago se entera solo de que se pagó desde un celular (3-dic-2026).
const envState = vi.hoisted(() => ({ privateEnv: {} as Record<string, string | undefined> }));
const mocks = vi.hoisted(() => ({
	createSupabaseServerClient: vi.fn(),
	createSupabaseAdminClient: vi.fn(),
	resolveActiveBusiness: vi.fn()
}));

vi.mock('$env/dynamic/private', () => ({ env: envState.privateEnv }));
vi.mock('$lib/server/platform/supabase', () => ({
	createSupabaseServerClient: mocks.createSupabaseServerClient,
	createSupabaseAdminClient: mocks.createSupabaseAdminClient
}));
vi.mock('$lib/server/access/public/business', () => ({ resolveActiveBusiness: mocks.resolveActiveBusiness }));

const { GET } = await import('./+server');

const BUSINESS_ID = '33333333-3333-4333-8333-333333333333';

const adminReturning = (result: { data: unknown; error: { message: string } | null }) => {
	const calls: Array<{ method: string; args: unknown[] }> = [];
	const query: Record<string, unknown> = {};
	for (const method of ['select', 'eq']) {
		query[method] = (...args: unknown[]) => {
			calls.push({ method, args });
			return query;
		};
	}
	query.maybeSingle = async () => result;
	return { client: { from: vi.fn(() => query) }, calls };
};

const call = (opts: { auth?: boolean; preapprovalId?: string | null } = {}) => {
	const url = new URL('https://app.test/odonto/configuracion/suscripcion/estado');
	if (opts.preapprovalId !== null) url.searchParams.set('preapproval_id', opts.preapprovalId ?? 'pre-1');
	return GET({
		locals: { auth: opts.auth === false ? null : { access_token: 'token', refresh_token: 'r' } },
		fetch: vi.fn(),
		cookies: {},
		url
	} as never);
};

const owner = (overrides: Record<string, unknown> = {}) => ({ business: { id: BUSINESS_ID }, role: 'owner', ...overrides });

beforeEach(() => {
	vi.clearAllMocks();
	for (const key of Object.keys(envState.privateEnv)) delete envState.privateEnv[key];
	mocks.createSupabaseServerClient.mockResolvedValue({});
});

describe('GET /odonto/configuracion/suscripcion/estado', () => {
	it('devuelve el estado de la solicitud del consultorio activo, sin guardarlo en ninguna caché', async () => {
		const admin = adminReturning({ data: { status: 'authorized' }, error: null });
		mocks.createSupabaseAdminClient.mockResolvedValue(admin.client);
		mocks.resolveActiveBusiness.mockResolvedValue(owner());

		const response = await call();

		expect(response.status).toBe(200);
		await expect(response.json()).resolves.toEqual({ status: 'authorized' });
		expect(response.headers.get('cache-control')).toBe('no-store');
		expect(admin.client.from).toHaveBeenCalledWith('mp_subscriptions');
		// Sólo una solicitud de este consultorio: el identificador solo no alcanza.
		expect(admin.calls).toEqual([
			{ method: 'select', args: ['status'] },
			{ method: 'eq', args: ['business_id', BUSINESS_ID] },
			{ method: 'eq', args: ['preapproval_id', 'pre-1'] }
		]);
	});

	it('una solicitud que no es del consultorio responde sin estado', async () => {
		mocks.createSupabaseAdminClient.mockResolvedValue(adminReturning({ data: null, error: null }).client);
		mocks.resolveActiveBusiness.mockResolvedValue(owner());

		await expect((await call()).json()).resolves.toEqual({ status: null });
	});

	it('sin sesión responde 401 sin tocar la base', async () => {
		const response = await call({ auth: false });

		expect(response.status).toBe(401);
		expect(mocks.createSupabaseServerClient).not.toHaveBeenCalled();
	});

	it('rechaza un identificador ausente o con caracteres raros antes de tocar la base', async () => {
		for (const preapprovalId of [null, '', 'pre 1', 'pre-1,status.eq.authorized', 'x'.repeat(65)]) {
			const response = await call({ preapprovalId });
			expect(response.status, String(preapprovalId)).toBe(400);
		}
		expect(mocks.createSupabaseServerClient).not.toHaveBeenCalled();
	});

	it('tiene los permisos de la página de suscripción: ni profesionales ni sesiones de ayuda', async () => {
		for (const context of [owner({ role: 'professional' }), owner({ role: 'reception' }), owner({ role: 'admin', assistance: { grantId: 'a' } }), null]) {
			mocks.resolveActiveBusiness.mockResolvedValueOnce(context);
			const response = await call();
			expect(response.status).toBe(403);
		}
		expect(mocks.createSupabaseAdminClient).not.toHaveBeenCalled();
	});

	it('si la base falla responde 503 y el panel vuelve a preguntar después', async () => {
		mocks.createSupabaseAdminClient.mockResolvedValue(adminReturning({ data: null, error: { message: 'caída' } }).client);
		mocks.resolveActiveBusiness.mockResolvedValue(owner({ role: 'admin' }));

		const response = await call();

		expect(response.status).toBe(503);
		expect(response.headers.get('cache-control')).toBe('no-store');
	});
});
