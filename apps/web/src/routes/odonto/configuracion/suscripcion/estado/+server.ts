import { env } from '$env/dynamic/private';
import { resolveActiveBusiness } from '$lib/server/access/public/business';
import { logServerFailure } from '$lib/server/platform/logging';
import { createSupabaseAdminClient, createSupabaseServerClient } from '$lib/server/platform/supabase';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// El panel de pago pregunta acá, cada pocos segundos, si la solicitud que muestra sigue pendiente (decisión de
// Juan del 3-dic-2026): si se paga desde un celular, la computadora se entera sola. Lee sólo la base, que el aviso
// de Mercado Pago actualiza al momento; «Ya pagué» confirma directamente con Mercado Pago.
const PREAPPROVAL_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const NO_STORE = { 'cache-control': 'no-store' };

export const GET: RequestHandler = async ({ locals, fetch, cookies, url }) => {
	if (!locals.auth) return json({ message: 'Sin sesión.' }, { status: 401, headers: NO_STORE });
	if (env.DEMO_MODE === 'true') return json({ status: null }, { headers: NO_STORE });
	const preapprovalId = url.searchParams.get('preapproval_id') ?? '';
	if (!PREAPPROVAL_ID_PATTERN.test(preapprovalId)) {
		return json({ message: 'Solicitud inválida.' }, { status: 400, headers: NO_STORE });
	}

	try {
		const supabase = await createSupabaseServerClient('odonto', locals.auth, fetch);
		const context = await resolveActiveBusiness({ supabase, accessToken: locals.auth.access_token, cookies });
		// Los mismos permisos que la página de suscripción.
		if (!context || (context.role !== 'owner' && context.role !== 'admin') || context.assistance) {
			return json({ message: 'Sin permiso.' }, { status: 403, headers: NO_STORE });
		}
		const admin = await createSupabaseAdminClient('odonto', fetch);
		const { data, error } = await admin
			.from('mp_subscriptions')
			.select('status')
			.eq('business_id', context.business.id)
			.eq('preapproval_id', preapprovalId)
			.maybeSingle();
		if (error) throw error;
		return json({ status: data?.status ?? null }, { headers: NO_STORE });
	} catch (error) {
		logServerFailure('No se pudo leer el estado de la solicitud de pago', error);
		return json({ message: 'No disponible.' }, { status: 503, headers: NO_STORE });
	}
};
