import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { APPOINTMENT_SOURCE_LABELS, APPOINTMENT_SOURCES } from './appointments';
import { buildPatientExportWorkbook } from '$lib/patient-export/workbook';
import { makePatientExportWorkbookInput } from '$lib/patient-export/test-fixtures';
import { readPatientExportPage } from '$lib/server/patients/public/patient-exports';

describe('origen importación (source = import)', () => {
	it('reconoce import dentro de APPOINTMENT_SOURCES y su etiqueta visible en español', () => {
		expect(APPOINTMENT_SOURCES as readonly string[]).toContain('import');
		expect((APPOINTMENT_SOURCE_LABELS as Record<string, string>).import).toBe('Importación');
	});

	it('exporta los turnos importados con origen «Importación» en la hoja Turnos', () => {
		const input = makePatientExportWorkbookInput();
		input.datasets.appointments[0] = {
			...input.datasets.appointments[0],
			source: 'import' as typeof input.datasets.appointments[0]['source']
		};
		const workbook = buildPatientExportWorkbook(input);
		const turnsSheet = workbook.sheets.find((sheet) => sheet.name === 'Turnos');
		expect(turnsSheet).toBeDefined();
		const sourceColIndex = turnsSheet!.headers.indexOf('Origen');
		expect(sourceColIndex).toBeGreaterThanOrEqual(0);
		expect(turnsSheet!.rows[0][sourceColIndex]?.value).toBe('Importación');
	});

	it('acepta filas de exportación de turnos con source = import en readPatientExportPage', async () => {
		const exportId = '11111111-1111-4111-8111-111111111111';
		const rpc = vi.fn().mockResolvedValue({
			data: {
				ok: true,
				export_id: exportId,
				dataset: 'appointments',
				row_count: 1,
				done: true,
				expires_at: '2026-11-29T13:00:00.000Z',
				rows: [
					{
						appointment_id: '55555555-5555-4555-8555-555555555555',
						patient_id: '66666666-6666-4666-8666-666666666666',
						starts_at: '2026-12-07T11:00:00.000Z',
						ends_at: '2026-12-07T12:00:00.000Z',
						status: 'reserved',
						source: 'import',
						service_name_snapshot: 'Primera consulta',
						quoted_particular_amount: null,
						quoted_insurance_amount: null,
						internal_note: 'Importado desde planilla',
						professional_name_snapshot: 'Dra. Prueba',
						confirmed_at: null,
						cancelled_at: null,
						reschedule_requested_at: null,
						cancelled_reason: null,
						created_at: '2026-11-29T12:00:00.000Z',
						updated_at: '2026-11-29T12:00:00.000Z'
					}
				],
				next_cursor: null
			},
			error: null
		});
		const supabase = { rpc } as unknown as SupabaseClient;
		const page = await readPatientExportPage({
			supabase,
			actorUserId: '22222222-2222-4222-8222-222222222222',
			exportId,
			dataset: 'appointments',
			cursor: null
		});
		expect(page.rows).toHaveLength(1);
		expect((page.rows[0] as { source: string }).source).toBe('import');
	});
});
