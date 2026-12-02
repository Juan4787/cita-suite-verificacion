import { logServerFailure } from '$lib/server/platform/logging';
import type { CitaSupabaseClient } from '$lib/types/database';

export type InsuranceInstructions = { insurance: string | null; notes: string[] };

const NOTE_MAX = 1000;
const NOTES_MAX = 48;

/**
 * Las indicaciones de la obra social ACTUAL del paciente para este turno (decisión de Juan del 1 de
 * diciembre de 2026; migración 20261202010000). Se llama sólo después de comprobar el acceso al turno.
 * Devuelve null si no hay indicaciones o si la lectura falla: la página sigue sin ese bloque.
 */
export const loadInsuranceInstructions = async (
	supabase: CitaSupabaseClient,
	appointmentId: string
): Promise<InsuranceInstructions | null> => {
	try {
		const { data, error } = await supabase.rpc('appointment_insurance_instructions', { p_appointment_id: appointmentId });
		if (error) throw error;
		if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
		const { insurance, notes } = data as Record<string, unknown>;
		if ((insurance !== null && typeof insurance !== 'string') || !Array.isArray(notes) || notes.length > NOTES_MAX ||
			notes.some((note) => typeof note !== 'string' || !note.trim() || note.length > NOTE_MAX)) {
			return null;
		}
		if (notes.length === 0) return null;
		return { insurance: insurance === null ? null : insurance.trim() || null, notes: notes as string[] };
	} catch (cause) {
		logServerFailure('Error leyendo las indicaciones por obra social', cause);
		return null;
	}
};
