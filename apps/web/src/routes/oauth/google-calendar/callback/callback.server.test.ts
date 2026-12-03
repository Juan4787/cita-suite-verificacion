import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
	env: { DEMO_MODE: 'false' } as Record<string, string>,
	createSupabaseAdminClient: vi.fn(),
	consumeGoogleCalendarOAuthAttempt: vi.fn(),
	authorizeGoogleCalendarAppointment: vi.fn(),
	processGoogleCalendarEvent: vi.fn(),
	recordCalendarMetric: vi.fn(),
	logServerFailure: vi.fn()
}));
vi.mock('$env/dynamic/private', () => ({ env: mocks.env }));
vi.mock('$lib/server/platform/supabase', () => ({
	createSupabaseAdminClient: mocks.createSupabaseAdminClient
}));
vi.mock('$lib/server/platform/logging', () => ({
	logServerFailure: mocks.logServerFailure
}));
vi.mock('$lib/server/integrations/public/calendar-tracking', () => ({
	recordCalendarMetric: mocks.recordCalendarMetric
}));
vi.mock('$lib/server/integrations/public/google-calendar', () => ({
	consumeGoogleCalendarOAuthAttempt: mocks.consumeGoogleCalendarOAuthAttempt,
	authorizeGoogleCalendarAppointment: mocks.authorizeGoogleCalendarAppointment,
	processGoogleCalendarEvent: mocks.processGoogleCalendarEvent
}));

const { GET } = await import('./+server');

const token='a'.repeat(64);
const access={token,legacy:false};
const supabase={from:vi.fn(()=>{throw new Error('Calendar identity lookup must not recreate management access');})};

const callGet = (query: string) =>
	GET({
		url: new URL(`https://app.test/oauth/google-calendar/callback?${query}`),
		fetch: vi.fn()
	} as unknown as Parameters<typeof GET>[0]);

beforeEach(() => {
	vi.clearAllMocks();
	mocks.env.DEMO_MODE = 'false';
	mocks.createSupabaseAdminClient.mockResolvedValue(supabase);
	mocks.recordCalendarMetric.mockResolvedValue(undefined);
	mocks.consumeGoogleCalendarOAuthAttempt.mockResolvedValue({
		attemptId: 'attempt', access,
		businessId: 'business',
		appointmentId: 'appointment',
		codeVerifier: 'verifier',
		forceConsent: false
	});
	mocks.authorizeGoogleCalendarAppointment.mockResolvedValue({
		appointmentId: 'appointment',
		eventRowId: 'event-row',
		accessToken: 'access-token'
	});
	mocks.processGoogleCalendarEvent.mockResolvedValue({ status: 'active' });
});

describe('callback OAuth Google Calendar', () => {
	it('pide el consentimiento si Google no entrega el permiso duradero: elegir la cuenta otra vez daría lo mismo', async () => {
		mocks.authorizeGoogleCalendarAppointment.mockRejectedValue({ message: 'GOOGLE_CALENDAR_REAUTH_REQUIRED' });

		const response = await callGet('state=opaque-state&code=authorization-code');

		expect(response.status).toBe(303);
		expect(response.headers.get('location')).toBe(`/gestion/${token}/google-calendar/connect?reauthorize=1`);
	});

	it('no entra en un bucle si ni con el consentimiento Google entrega el permiso duradero', async () => {
		mocks.consumeGoogleCalendarOAuthAttempt.mockResolvedValue({
			attemptId: 'attempt', access, businessId: 'business', appointmentId: 'appointment', codeVerifier: 'verifier', forceConsent: true
		});
		mocks.authorizeGoogleCalendarAppointment.mockRejectedValue({ message: 'GOOGLE_CALENDAR_REAUTH_REQUIRED' });

		const response = await callGet('state=opaque-state&code=authorization-code');

		expect(response.headers.get('location')).toBe(`/gestion/${token}?calendar=reconnect`);
	});

	it('consume state antes de intercambiar el código y vuelve sin credenciales en la URL', async () => {
		const response = await callGet('state=opaque-state&code=authorization-code');
		expect(response.status).toBe(303);
  expect(supabase.from).not.toHaveBeenCalled();
		expect(response.headers.get('location')).toBe(
			`/gestion/${token}?calendar=connected`
		);
		expect(response.headers.get('location')).not.toContain('authorization-code');
		expect(response.headers.get('location')).not.toContain('opaque-state');
		expect(mocks.consumeGoogleCalendarOAuthAttempt).toHaveBeenCalledWith(
			supabase,
			'opaque-state'
		);
		expect(mocks.authorizeGoogleCalendarAppointment).toHaveBeenCalledWith(
			supabase,
			expect.objectContaining({ appointmentId: 'appointment' }),
			'authorization-code',
			expect.any(Function)
		);
		expect(mocks.processGoogleCalendarEvent).toHaveBeenCalledWith(
			supabase,
			'event-row',
			expect.any(Function),
			{ accessToken: 'access-token' }
		);
	});

	it('una negativa del usuario no crea ni modifica eventos', async () => {
		const response = await callGet('state=opaque-state&error=access_denied');
		expect(response.headers.get('location')).toBe(
			`/gestion/${token}?calendar=cancelled`
		);
		expect(mocks.authorizeGoogleCalendarAppointment).not.toHaveBeenCalled();
		expect(mocks.processGoogleCalendarEvent).not.toHaveBeenCalled();
	});

	it('presenta un estado sereno cuando la creación quedó en reintento', async () => {
		mocks.processGoogleCalendarEvent.mockResolvedValue({ status: 'pending_create' });
		const response = await callGet('state=opaque-state&code=authorization-code');
		expect(response.headers.get('location')).toBe(
			`/gestion/${token}?calendar=preparing`
		);
	});

	it('rechaza state inválido sin revelar datos del turno', async () => {
		mocks.consumeGoogleCalendarOAuthAttempt.mockRejectedValue(
			new Error('GOOGLE_CALENDAR_OAUTH_STATE_INVALID')
		);
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
		try {
			const response = await callGet('state=invalido&code=no-importa');
			expect(response.status).toBe(400);
			await expect(response.text()).resolves.toBe('Este enlace ya no está disponible.');
			expect(mocks.authorizeGoogleCalendarAppointment).not.toHaveBeenCalled();
		} finally {
			consoleError.mockRestore();
		}
	});
 it('returns to the original legacy channel only for an originally legacy attempt',async()=>{
  mocks.consumeGoogleCalendarOAuthAttempt.mockResolvedValueOnce({access:{token,legacy:true},appointmentId:'appointment'});
  const response=await callGet('state=opaque-state&error=access_denied');
  expect(response.headers.get('location')).toBe(`/turno/${token}?calendar=cancelled`);
  expect(supabase.from).not.toHaveBeenCalled();
 });
 it('does not send an external event when SQL revokes authority during the code exchange',async()=>{
  mocks.authorizeGoogleCalendarAppointment.mockRejectedValueOnce({message:'APPOINTMENT_LINK_UNAVAILABLE'});
  const response=await callGet('state=opaque-state&code=authorization-code');
  expect(response.headers.get('location')).toBe(`/gestion/${token}?calendar=unavailable`);
  expect(mocks.processGoogleCalendarEvent).not.toHaveBeenCalled();
 });

 it('registra google_permission_missing (not_forced) y redirige a permission_missing cuando faltó tildar la casilla', async () => {
  mocks.authorizeGoogleCalendarAppointment.mockRejectedValueOnce(new Error('calendar_scope_missing'));
  const response = await callGet('state=opaque-state&code=authorization-code');
  expect(response.status).toBe(303);
  expect(response.headers.get('location')).toBe(`/gestion/${token}?calendar=permission_missing`);
  expect(mocks.recordCalendarMetric).toHaveBeenCalledExactlyOnceWith(
   supabase,
   access,
   'google_permission_missing',
   'not_forced'
  );
  expect(mocks.processGoogleCalendarEvent).not.toHaveBeenCalled();
 });

 it('registra variante forced cuando faltó tildar la casilla en un intento con consentimiento forzado', async () => {
  mocks.consumeGoogleCalendarOAuthAttempt.mockResolvedValueOnce({
   attemptId: 'attempt', access, businessId: 'business', appointmentId: 'appointment', codeVerifier: 'verifier', forceConsent: true
  });
  mocks.authorizeGoogleCalendarAppointment.mockRejectedValueOnce(new Error('calendar_scope_missing'));
  const response = await callGet('state=opaque-state&code=authorization-code');
  expect(response.headers.get('location')).toBe(`/gestion/${token}?calendar=permission_missing`);
  expect(mocks.recordCalendarMetric).toHaveBeenCalledExactlyOnceWith(
   supabase,
   access,
   'google_permission_missing',
   'forced'
  );
 });

 it('si el registro de la métrica falla, registra el error con logServerFailure y nunca frena al paciente', async () => {
  mocks.authorizeGoogleCalendarAppointment.mockRejectedValueOnce(new Error('calendar_scope_missing'));
  mocks.recordCalendarMetric.mockRejectedValueOnce(new Error('db_timeout'));
  const response = await callGet('state=opaque-state&code=authorization-code');
  expect(response.status).toBe(303);
  expect(response.headers.get('location')).toBe(`/gestion/${token}?calendar=permission_missing`);
  expect(mocks.logServerFailure).toHaveBeenCalledWith(
   'No se pudo registrar métrica de permiso faltante de Google Calendar',
   expect.objectContaining({ appointmentId: 'appointment', code: 'db_timeout' })
  );
 });

 it('en DEMO_MODE no registra la métrica de permiso faltante pero redirige igual', async () => {
  mocks.env.DEMO_MODE = 'true';
  mocks.authorizeGoogleCalendarAppointment.mockRejectedValueOnce(new Error('calendar_scope_missing'));
  const response = await callGet('state=opaque-state&code=authorization-code');
  expect(response.status).toBe(303);
  expect(response.headers.get('location')).toBe(`/gestion/${token}?calendar=permission_missing`);
  expect(mocks.recordCalendarMetric).not.toHaveBeenCalled();
 });

});
