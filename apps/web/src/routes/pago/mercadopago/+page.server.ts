import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// Adonde vuelve Mercado Pago al terminar el pago de una suscripción, desde el 3-dic-2026. Con la sesión de Cita
// Suite abierta sigue a la confirmación de siempre. Sin sesión, quien pagó desde su celular ve que ya terminó, en
// lugar de la pantalla de ingreso. No lee lo que Mercado Pago agrega a la dirección: el pago lo confirman el aviso,
// «Ya pagué» y la conciliación, contra Mercado Pago.
export const load: PageServerLoad = ({ locals }) => {
	if (locals.auth) throw redirect(303, '/odonto/pago/procesando?mp=retorno');
	return {};
};
