import { describe, expect, it, vi } from 'vitest';

vi.mock('$lib/server/platform/logging', () => ({ logServerFailure: vi.fn() }));
import { loadInsuranceInstructions } from './insurance-instructions';

const client = (result: { data: unknown; error: unknown }) => ({ rpc: vi.fn().mockResolvedValue(result) });

// Indicaciones de la obra social del paciente (decisión de Juan del 1 de diciembre de 2026): la página
// las muestra si existen y, si la lectura falla o trae algo inesperado, sigue sin ellas.
describe('loadInsuranceInstructions', () => {
	it('pide las del turno y devuelve la obra social y sus indicaciones', async () => {
		const db = client({ data: { insurance: 'Sancor', notes: ['Credencial y número de afiliado.', 'Requiere además token.'] }, error: null });
		await expect(loadInsuranceInstructions(db as never, 'apt-1')).resolves.toEqual({
			insurance: 'Sancor',
			notes: ['Credencial y número de afiliado.', 'Requiere además token.']
		});
		expect(db.rpc).toHaveBeenCalledExactlyOnceWith('appointment_insurance_instructions', { p_appointment_id: 'apt-1' });
	});

	it('sin indicaciones devuelve null, para no mostrar un bloque vacío', async () => {
		await expect(loadInsuranceInstructions(client({ data: { insurance: 'Particular', notes: [] }, error: null }) as never, 'a')).resolves.toBeNull();
		await expect(loadInsuranceInstructions(client({ data: { insurance: null, notes: [] }, error: null }) as never, 'a')).resolves.toBeNull();
	});

	it('si la base falla o responde algo inesperado, la página sigue sin indicaciones', async () => {
		await expect(loadInsuranceInstructions(client({ data: null, error: new Error('caída') }) as never, 'a')).resolves.toBeNull();
		for (const data of [null, 'x', { insurance: 3, notes: [] }, { insurance: 'IAPOS', notes: 'x' }, { insurance: 'IAPOS', notes: [4] }, { insurance: 'IAPOS', notes: ['a'.repeat(1001)] }]) {
			await expect(loadInsuranceInstructions(client({ data, error: null }) as never, 'a')).resolves.toBeNull();
		}
		const throwing = { rpc: vi.fn().mockRejectedValue(new Error('red')) };
		await expect(loadInsuranceInstructions(throwing as never, 'a')).resolves.toBeNull();
	});
});
