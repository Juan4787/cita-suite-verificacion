import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	// La confirmación de asistencia se quitó (decisión de Juan del 1 de diciembre de 2026): los
	// enlaces viejos siguen abriendo la página del turno.
	throw redirect(303, `/turno/${params.token}`);
};
