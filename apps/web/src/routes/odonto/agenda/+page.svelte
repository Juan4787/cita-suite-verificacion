<script lang="ts">
	import SlotReleaseAlerts from '$lib/components/agenda/SlotReleaseAlerts.svelte';
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { page } from '$app/state';
	import type { SlotReleaseListView } from '$lib/scheduling/slot-releases';
	import { parseAvailabilitySnapshot } from '$lib/availability/http';
	import { readRecord } from '$lib/contracts/json';
	import { parseManualBookingReschedulePolicy, type ManualBookingReschedulePolicy } from '$lib/scheduling/email-policy';
	import { afterNavigate } from '$app/navigation';
	import DayFilterPicker from '$lib/components/agenda/DayFilterPicker.svelte';
	import ManualAppointmentWizard from '$lib/components/agenda/ManualAppointmentWizard.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import {
		snapshotContainsRange,
		type AvailabilitySnapshot
	} from '$lib/availability/snapshot';
	import { filterAgendaAppointmentsByQuery } from '$lib/utils/agenda-search';
	import { agendaDateOf, agendaShortDayLabel, agendaTime, agendaToday } from '$lib/utils/agenda-dates';
	import { onDestroy, tick } from 'svelte';
	import { clippedSlide } from '$lib/ui/clipped-slide';
	import { styledSelect } from '$lib/ui/styled-controls';
	import {
		ACTIVE_APPOINTMENT_STATUSES,
		hasAppointmentStarted,
		isUpcomingActiveAppointment,
		splitActiveAppointmentGroups
	} from '$lib/utils/appointment-visibility';

	type Appointment = {
		id: string;
		patient_id: string;
		service_id: string;
		professional_id: string;
		starts_at: string;
		ends_at: string;
		status: string;
		source: string;
		service_name_snapshot: string;
		professional_name_snapshot: string;
		internal_note?: string | null;
		patients?: { full_name: string; phone_e164: string | null; dni?: string | null; email?: string | null } | null;
		appointment_deposits?: { status: string; revision: number; waived_reason: string | null } | null;
	};
	type AppointmentGroups = { upcoming: Appointment[]; past: Appointment[] };
	type Professional = { id: string; name: string; specialty?: string | null; is_active: boolean };
	type Service = { id: string; name: string; duration_minutes: number };
	type Patient = {
		id: string;
		full_name: string;
		phone: string | null;
		phone_raw: string | null;
		phone_e164: string | null;
		dni: string | null;
		birth_date: string | null;
		activity_at: string;
		blocked: boolean;
	};
	type Stat = { status: string; count: number };

	let { data, form }: {
		data: {
			context: { canOperate: boolean; business?: { id?: string; timezone?: string } };
			date: string;
			anyDay: boolean;
			anyDayLimited: boolean;
			selectedProfessionalId: string;
			selectedStatus: string;
			selectedServiceId: string;
			selectedPatientId: string;
			selectedTime: string;
			searchApplied: boolean;
			appointments: Appointment[];
			stats: Stat[];
			totalAppointments: number;
			professionals: Professional[];
			services: Service[];
			serviceProfessionalIds: Record<string, string[]>;
			availabilitySnapshot?: AvailabilitySnapshot | null;
			manualBookingPolicy?: ManualBookingReschedulePolicy | null;
			patients: Patient[];
			patientsLoaded?: boolean;
			referencesLoaded?: boolean;
			reminderCount?: number | null;
			depositAlerts?: { toRequest: number; dueSoon: number; cancelledToday: number; paymentReported?: number } | null;
			canRecordDeposit?: boolean;
			slotReleases?: SlotReleaseListView;
			appointmentRequestId: string;
			demo: boolean;
		};
			form?: {
				message?: string;
				slotReleaseMessage?: string;
				phoneWarning?: { kind: 'missing' | 'invalid' };
				emailWarning?: boolean;
				values?: Record<string, unknown>;
			};
	} = $props();

	const canOperate = $derived(data.context.canOperate && !data.demo);
	let showCreate = $state(false);
	let showSearch = $state(false);
	let initialized = $state(false);
	let createSection = $state<HTMLElement | null>(null);
	let searchSection = $state<HTMLElement | null>(null);
	// svelte-ignore state_referenced_locally
	let professionals = $state<Professional[]>(data.professionals ?? []);
	// svelte-ignore state_referenced_locally
	let services = $state<Service[]>(data.services ?? []);
	// svelte-ignore state_referenced_locally
	let patients = $state<Patient[]>(data.patients ?? []);
	// svelte-ignore state_referenced_locally
	let serviceProfessionalIds = $state<Record<string, string[]>>(data.serviceProfessionalIds ?? {});
	// svelte-ignore state_referenced_locally
	let availabilitySnapshot = $state<AvailabilitySnapshot | null>(data.availabilitySnapshot ?? null);
	// svelte-ignore state_referenced_locally
	let manualBookingPolicy = $state<ManualBookingReschedulePolicy | null>(data.manualBookingPolicy ?? null);
	// svelte-ignore state_referenced_locally
	let referencesLoaded = $state(Boolean(data.referencesLoaded));
	let referencesLoading = $state(false);
	let referencesError = $state('');
	// svelte-ignore state_referenced_locally
	let patientsLoaded = $state(Boolean(data.patientsLoaded));
	let patientsLoading = $state(false);
	let patientsError = $state('');
	// svelte-ignore state_referenced_locally
	let referencesBusinessId = $state(String(data.context.business?.id ?? ''));

	const statusLabels: Record<string, string> = {
		reserved: 'Reservado',
		confirmed: 'Confirmado',
		cancelled: 'Cancelado',
		reschedule_requested: 'Reprogramar'
	};

	const statusTone: Record<string, string> = {
		reserved: 'ux-badge',
		confirmed: 'ux-badge ux-badge-success',
		cancelled: 'ux-badge ux-badge-danger',
		reschedule_requested: 'ux-badge ux-badge-warning'
	};

	// Horas y días en la zona del consultorio, no en la del navegador.
	// La carga siempre entrega la zona; Córdoba es la de todo consultorio nuevo.
	const timeZone = $derived(data.context.business?.timezone ?? 'America/Argentina/Cordoba');
	const timeOnly = (value: string) => agendaTime(value, timeZone);

	const dayLabel = (value: string) => {
		const label = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(
			new Date(`${value}T12:00:00`)
		);
		return label.charAt(0).toUpperCase() + label.slice(1);
	};

	const statCount = (status: string) => data.stats.find((stat: Stat) => stat.status === status)?.count ?? 0;
	const statusFilterEntries = $derived(
		Object.entries(statusLabels).filter(
			([status]) =>
				!data.anyDay || (ACTIVE_APPOINTMENT_STATUSES as readonly string[]).includes(status)
		)
	);
	const hasActiveSearch = $derived(
		Boolean(data.selectedProfessionalId || data.selectedStatus || data.selectedServiceId || data.anyDay)
	);
	const searchSummary = $derived.by(() => {
		const parts: string[] = [];
		if (data.anyDay) parts.push('Cualquier día');
		const professional = professionals.find((item: Professional) => item.id === data.selectedProfessionalId);
		if (professional) parts.push(professional.name);
		const service = services.find((item: Service) => item.id === data.selectedServiceId);
		if (service) parts.push(service.name);
		if (data.selectedStatus) parts.push(statusLabels[data.selectedStatus] ?? data.selectedStatus);
		return parts.join(' · ');
	});

	// Navegación por día (preserva los filtros activos).
	const shiftDate = (value: string, days: number) => {
		const d = new Date(`${value}T12:00:00`);
		d.setDate(d.getDate() + days);
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
	};
	const todayStr = $derived(agendaToday(timeZone));
	const prevDate = $derived(shiftDate(data.date, -1));
	const nextDate = $derived(shiftDate(data.date, 1));
	const isToday = $derived(!data.anyDay && data.date === todayStr);
	const buildAgendaHref = (date: string) => {
		const params = new URLSearchParams();
		params.set('date', date);
		if (data.selectedProfessionalId) params.set('professional_id', data.selectedProfessionalId);
		if (data.selectedServiceId) params.set('service_id', data.selectedServiceId);
		if (data.selectedStatus) params.set('status', data.selectedStatus);
		return `/odonto/agenda?${params.toString()}`;
	};
	const weekHref = $derived(
		`/odonto/agenda/semana?date=${data.date}${data.selectedProfessionalId ? `&professional_id=${data.selectedProfessionalId}` : ''}`
	);

	const localDateOf = (value: string) => agendaDateOf(value, timeZone);
	const shortDayLabel = (value: string) => agendaShortDayLabel(value, timeZone);

	// Buscador en vivo: independiente de los filtros, busca turnos activos
	// por nombre o teléfono a medida que se escribe. Al entrar en Agenda
	// se carga en segundo plano una instantánea compacta que no se muestra hasta
	// que haya una consulta; la respuesta remota sigue siendo la fuente definitiva.
	const MAX_VISIBLE_LIVE_RESULTS = 60;
	let searchInput = $state('');
	let liveResults = $state<AppointmentGroups | null>(null);
	let liveResolvedQuery = $state('');
	let liveError = $state('');
	let liveRequest = 0;
	let liveController: AbortController | null = null;
	let liveSnapshot = $state<Appointment[] | null>(null);
	let liveSnapshotLoading = false;
	let liveSnapshotBusinessId = '';
	let liveSnapshotRequest = 0;
	let liveSnapshotController: AbortController | null = null;

	const liveQuery = $derived(searchInput.trim());
	const liveActive = $derived(liveQuery.length > 0);
	const splitLiveAppointmentGroups = (appointments: readonly Appointment[]): AppointmentGroups =>
		splitActiveAppointmentGroups(appointments);
	const liveKnownGroups = $derived.by((): AppointmentGroups | null => {
		if (!liveActive) return null;
		const knownAppointments = new Map<string, Appointment>();
		for (const appointment of liveSnapshot ?? []) {
			knownAppointments.set(appointment.id, appointment);
		}
		for (const appointment of [
			...(liveResults?.upcoming ?? []),
			...(liveResults?.past ?? [])
		]) {
			knownAppointments.set(appointment.id, appointment);
		}
		return splitLiveAppointmentGroups(
			filterAgendaAppointmentsByQuery(
				[...knownAppointments.values()],
				liveQuery,
				MAX_VISIBLE_LIVE_RESULTS
			)
		);
	});
	const clearLiveSearch = () => {
		liveRequest += 1;
		liveController?.abort();
		liveController = null;
		searchInput = '';
		liveResults = null;
		liveResolvedQuery = '';
		liveError = '';
	};

	const clearLiveSnapshot = () => {
		liveSnapshotRequest += 1;
		liveSnapshotController?.abort();
		liveSnapshotController = null;
		liveSnapshot = null;
		liveSnapshotLoading = false;
		liveSnapshotBusinessId = '';
	};

	const loadLiveSnapshot = async () => {
		const businessId = String(data.context.business?.id ?? '').trim();
		if (!businessId || data.demo) return;
		if (liveSnapshotBusinessId === businessId && liveSnapshot !== null) return;
		if (liveSnapshotLoading && liveSnapshotBusinessId === businessId) return;

		const request = ++liveSnapshotRequest;
		liveSnapshotController?.abort();
		const controller = new AbortController();
		liveSnapshotController = controller;
		liveSnapshotLoading = true;
		liveSnapshotBusinessId = businessId;
		liveSnapshot = null;
		try {
			const response = await fetch('/odonto/agenda/buscar/precarga', {
				headers: { accept: 'application/json' },
				cache: 'no-store',
				signal: controller.signal
			});
			const payload = await response.json().catch(() => ({}));
			if (
				request !== liveSnapshotRequest ||
				businessId !== String(data.context.business?.id ?? '').trim()
			) {
				return;
			}
			if (!response.ok) return;
			liveSnapshot = Array.isArray(payload?.appointments)
				? payload.appointments.filter((appointment: Appointment) =>
						isUpcomingActiveAppointment(appointment)
					)
				: [];
		} catch (error) {
			if ((error as Error)?.name !== 'AbortError' && request === liveSnapshotRequest) {
				// La precarga es oportunista: la búsqueda remota normal sigue activa.
				liveSnapshot = null;
			}
		} finally {
			if (request === liveSnapshotRequest) {
				liveSnapshotLoading = false;
				if (liveSnapshotController === controller) liveSnapshotController = null;
			}
		}
	};

	const loadLiveResults = async (query: string, request: number) => {
		const controller = new AbortController();
		liveController = controller;
		liveError = '';
		try {
			const response = await fetch(`/odonto/agenda/buscar?q=${encodeURIComponent(query)}`, {
				signal: controller.signal
			});
			const payload = await response.json();
			if (request !== liveRequest) return;
			if (!response.ok) {
				liveResults = { upcoming: [], past: [] };
				liveResolvedQuery = query;
				liveError = payload?.message ?? 'No pudimos buscar turnos ahora. Revisá tu conexión y volvé a intentar.';
				return;
			}
			const serverAppointments = [
				...(Array.isArray(payload?.upcoming) ? payload.upcoming : []),
				...(Array.isArray(payload?.past) ? payload.past : [])
			] as Appointment[];
			liveResults = splitLiveAppointmentGroups(serverAppointments);
			liveResolvedQuery = query;
		} catch (error) {
			if ((error as Error)?.name === 'AbortError') return;
			if (request !== liveRequest) return;
			liveResults = { upcoming: [], past: [] };
			liveResolvedQuery = query;
			liveError = 'No pudimos buscar turnos ahora. Revisá tu conexión y volvé a intentar.';
		} finally {
			if (request === liveRequest) {
				if (liveController === controller) liveController = null;
			}
		}
	};

	$effect(() => {
		const query = liveQuery;
		const request = ++liveRequest;
		liveController?.abort();
		liveController = null;
		liveError = '';
		if (!query) {
			liveResults = null;
			liveResolvedQuery = '';
			return;
		}
		const timeout = window.setTimeout(() => void loadLiveResults(query, request), 120);
		return () => {
			window.clearTimeout(timeout);
			if (request === liveRequest) liveController?.abort();
		};
	});

	// The deposit is part of the status (plan, section 4.2, point 5): the same label as the turn's page.
	const depositSuffix = (appointment: Pick<Appointment, 'status' | 'appointment_deposits'>) =>
		appointment.appointment_deposits?.status === 'pending' && appointment.status === 'reserved'
			? ', seña pendiente'
			: appointment.appointment_deposits?.status === 'paid' && appointment.status === 'confirmed'
				? ', seña recibida'
				: '';
	const appointmentStatusLabel = (appointment: Pick<Appointment, 'starts_at' | 'status' | 'appointment_deposits'>) =>
		hasAppointmentStarted(appointment)
			? 'Turno pasado'
			: `${statusLabels[appointment.status] ?? appointment.status}${depositSuffix(appointment)}`;
	const appointmentStatusTone = (appointment: Pick<Appointment, 'starts_at' | 'status' | 'appointment_deposits'>) =>
		hasAppointmentStarted(appointment) || depositSuffix(appointment) === ', seña pendiente'
			? 'ux-badge ux-badge-warning'
			: (statusTone[appointment.status] ?? 'ux-badge');
	// «3 señas para pedir, 1 vence en menos de 24 horas»: one line, only what has something to do.
	const depositAlertParts = $derived.by(() => {
		const alerts = data.depositAlerts;
		if (!alerts) return [];
		const parts: string[] = [];
		if ((alerts.paymentReported ?? 0) > 0) {
			const reported = alerts.paymentReported!;
			parts.push(`${reported} ${reported === 1 ? 'paciente avisó que pagó' : 'pacientes avisaron que pagaron'}`);
		}
		if (alerts.toRequest > 0) parts.push(`${alerts.toRequest} ${alerts.toRequest === 1 ? 'seña para pedir' : 'señas para pedir'}`);
		if (alerts.dueSoon > 0) parts.push(`${alerts.dueSoon} ${alerts.dueSoon === 1 ? 'vence' : 'vencen'} en menos de 24\u00a0horas`);
		if (alerts.cancelledToday > 0) {
			parts.push(`${alerts.cancelledToday} ${alerts.cancelledToday === 1 ? 'turno se canceló' : 'turnos se cancelaron'} por falta de seña`);
		}
		return parts;
	});

	// Al navegar (botón "Buscar", flechas de día, "Hoy") mandan los filtros:
	// se limpia el buscador y la lista vuelve a los resultados del servidor.
	afterNavigate(({ to }) => {
		clearLiveSearch();
		clearLiveSnapshot();
		if (to?.url.pathname === '/odonto/agenda') void loadLiveSnapshot();
	});

	const upcomingOnly = (list: Appointment[]): AppointmentGroups => ({
		upcoming: list.filter((appointment: Appointment) => isUpcomingActiveAppointment(appointment)),
		past: []
	});
	const livePending = $derived(liveActive && liveResolvedQuery !== liveQuery);
	const displayGroups = $derived.by((): AppointmentGroups | null => {
		if (liveActive) {
			if (liveResolvedQuery === liveQuery && liveResults) return liveResults;
			return liveKnownGroups ?? { upcoming: [], past: [] };
		}
		if (data.anyDay) return upcomingOnly(data.appointments);
		return null;
	});
	const visibleCount = $derived(
		displayGroups ? displayGroups.upcoming.length + displayGroups.past.length : data.appointments.length
	);
	const resultLabel = $derived(
		liveActive && livePending && visibleCount === 0
			? '…'
			: `${visibleCount} ${visibleCount === 1 ? 'turno' : 'turnos'}`
	);

	const needsSetup = $derived(
		referencesLoaded && (professionals.length === 0 || services.length === 0)
	);

	const loadReferences = async () => {
		if (data.demo) return;
		const snapshotCoversAgendaDate = Boolean(
			availabilitySnapshot &&
				snapshotContainsRange(availabilitySnapshot, data.date, data.date)
		);
		const snapshotIsFresh = Boolean(
			availabilitySnapshot &&
				Date.parse(availabilitySnapshot.valid_until) > Date.now()
		);
		if ((referencesLoaded && snapshotCoversAgendaDate && snapshotIsFresh) || referencesLoading) return;
		referencesLoading = true;
		referencesError = '';
		try {
			const response = await fetch(
				'/odonto/agenda/referencias?from=' + encodeURIComponent(data.date)
			);
			const payload = readRecord(await response.json(), 'availability.http.references');
			if (!response.ok) throw new Error(typeof payload.message === 'string' ? payload.message : 'No se pudieron cargar profesionales y servicios.');
            const snapshot = parseAvailabilitySnapshot(payload.availability_snapshot, {
                businessId: String(data.context.business?.id ?? ''), date: data.date
            });
            const bookingPolicy = parseManualBookingReschedulePolicy(payload.manual_booking_policy ?? null);
            // Publish all references together only after the whole snapshot passes.
            professionals = snapshot.professionals;
            services = snapshot.services;
            serviceProfessionalIds = snapshot.assignments.reduce<Record<string, string[]>>((mapping, row) => {
                (mapping[row.service_id] ??= []).push(row.professional_id); return mapping;
            }, {});
            availabilitySnapshot = snapshot;
            manualBookingPolicy = bookingPolicy;
			referencesLoaded = true;
		} catch (error) {
			referencesError =
				error instanceof Error
					? error.message
					: 'No se pudieron cargar profesionales y servicios.';
		} finally {
			referencesLoading = false;
		}
	};

	const loadPatientReferences = async () => {
		if (patientsLoaded || patientsLoading) return;
		patientsLoading = true;
		patientsError = '';
		try {
			const response = await fetch('/odonto/agenda/referencias?scope=patients');
			const payload = await response.json().catch(() => ({}));
			if (!response.ok) {
				throw new Error(payload?.message ?? 'No se pudieron cargar los pacientes.');
			}
			const fetchedPatients = Array.isArray(payload?.patients) ? payload.patients : [];
			const knownPatients = new Map<string, Patient>();
			for (const patient of [...fetchedPatients, ...patients]) {
				knownPatients.set(patient.id, patient);
			}
			patients = [...knownPatients.values()];
			patientsLoaded = true;
		} catch (error) {
			patientsError =
				error instanceof Error ? error.message : 'No se pudieron cargar los pacientes.';
		} finally {
			patientsLoading = false;
		}
	};

	const scrollToElement = async (element: HTMLElement | null) => {
		await tick();
		if (!element) return;
		requestAnimationFrame(() => element.scrollIntoView({ behavior: 'smooth', block: 'start' }));
	};

	const toggleCreate = async () => {
		showCreate = !showCreate;
		if (showCreate) {
			void loadReferences();
			await scrollToElement(createSection);
		}
	};

	const toggleSearch = async () => {
		showSearch = !showSearch;
		if (showSearch) {
			void loadLiveSnapshot();
			void loadReferences();
			await scrollToElement(searchSection);
		} else {
			clearLiveSnapshot();
		}
	};

	$effect(() => {
		const businessId = String(data.context.business?.id ?? '');
		if (businessId && referencesBusinessId && businessId !== referencesBusinessId) {
			clearLiveSearch();
			clearLiveSnapshot();
			professionals = [];
			services = [];
			patients = [];
			serviceProfessionalIds = {};
			availabilitySnapshot = null;
			manualBookingPolicy = null;
			referencesLoaded = false;
			referencesError = '';
			patientsLoaded = false;
			patientsLoading = false;
			patientsError = '';
		}
		referencesBusinessId = businessId;
		if (data.referencesLoaded) {
			professionals = data.professionals ?? [];
			services = data.services ?? [];
			patients = data.patients ?? [];
			serviceProfessionalIds = data.serviceProfessionalIds ?? {};
			availabilitySnapshot = data.availabilitySnapshot ?? null;
			manualBookingPolicy = data.manualBookingPolicy ?? null;
			referencesLoaded = true;
			patientsLoaded = Boolean(data.patientsLoaded);
			patientsLoading = false;
			patientsError = '';
		}
	});

	$effect(() => {
		if (initialized) return;
		showCreate = Boolean(form?.message || form?.phoneWarning || form?.emailWarning || data.selectedPatientId || data.selectedTime);
		showSearch = Boolean(hasActiveSearch);
		// Recepción usa esta pantalla para operar: empezamos el snapshot en
		// background apenas abre /agenda, antes de que elija el primer servicio.
		if (canOperate || showCreate || showSearch) void loadReferences();
		initialized = true;
	});

	onDestroy(() => {
		liveController?.abort();
		liveSnapshotController?.abort();
	});
	let pendingDepositKey = $state<string | null>(null);
	const enhanceInlineDeposit = (key: string): SubmitFunction => {
		return ({ cancel }) => {
			if (pendingDepositKey) {
				cancel();
				return;
			}
			pendingDepositKey = key;
			return async ({ update }) => {
				try {
					await update();
				} finally {
					pendingDepositKey = null;
				}
			};
		};
	};
</script>

{#snippet appointmentRow(appointment: Appointment, showDate: boolean)}
	<a
		href={`/odonto/turnos/${appointment.id}?from_date=${showDate ? localDateOf(appointment.starts_at) : data.date}`}
		class="ux-choice grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-4 sm:p-4"
	>
		<!-- Ancho mínimo, no fijo: «09:00» en negrita no entra en 56 px y se partía en dos líneas. -->
		<div class={`flex flex-wrap items-baseline gap-2 sm:row-span-2 sm:block sm:text-center ${showDate ? 'min-w-16 sm:min-w-24' : 'min-w-14 sm:min-w-20'}`}>
			{#if showDate}
				<p class="text-micro font-bold uppercase tracking-wide text-accent">{shortDayLabel(appointment.starts_at)}</p>
			{/if}
			<p class="whitespace-nowrap text-xl font-bold tabular-nums text-fg sm:text-2xl">{timeOnly(appointment.starts_at)}</p>
			<p class="mt-0.5 whitespace-nowrap text-xs tabular-nums text-copy-subtle">{timeOnly(appointment.ends_at)}</p>
		</div>
		<div class="col-span-2 min-w-0 sm:col-span-1">
			<p class="break-words text-base font-bold text-fg sm:text-lg">{appointment.patients?.full_name ?? 'Paciente'}</p>
			<p class="mt-0.5 break-words text-sm text-fg-55">
				{appointment.service_name_snapshot} ·&nbsp;{appointment.professional_name_snapshot}
			</p>
		</div>
		<svg class="col-start-2 row-start-1 h-5 w-5 shrink-0 text-fg-30 sm:col-start-3" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6" /></svg>
		<div class="col-span-2 flex flex-wrap gap-2 sm:col-start-2">
			<span class={appointmentStatusTone(appointment)}>{appointmentStatusLabel(appointment)}</span>
			{#if appointment.source === 'public_booking'}<span class="ux-badge">Online</span>{/if}
		</div>
	</a>
	{#if data.canRecordDeposit && canOperate && isUpcomingActiveAppointment(appointment) && appointment.appointment_deposits && appointment.appointment_deposits.waived_reason !== 'policy_disabled'}
		{@const rowBusy = pendingDepositKey !== null && pendingDepositKey.startsWith(`${appointment.id}:`)}
		<div class="flex flex-col gap-2 px-3 pb-2 sm:flex-row sm:flex-wrap sm:px-4" data-agenda-deposit={appointment.id}>
			{#if appointment.appointment_deposits.status === 'pending'}
				<form method="POST" action={`/odonto/turnos/${appointment.id}?/deposit`} use:enhance={enhanceInlineDeposit(`${appointment.id}:paid`)}>
					<input type="hidden" name="deposit_action" value="paid" />
					<input type="hidden" name="expected_revision" value={appointment.appointment_deposits.revision} />
					<button class="ux-btn-primary w-full" disabled={rowBusy}>{pendingDepositKey === `${appointment.id}:paid` ? 'Confirmando…' : 'Confirmar seña'}</button>
				</form>
				<details>
					<summary class="ux-btn-secondary cursor-pointer list-none">Exceptuar</summary>
					<form method="POST" action={`/odonto/turnos/${appointment.id}?/deposit`} use:enhance={enhanceInlineDeposit(`${appointment.id}:waived`)} class="mt-2 grid gap-2">
						<p class="max-w-sm text-sm text-fg-65">El turno queda Confirmado sin seña. Queda registrado como decisión del consultorio.</p>
						<input type="hidden" name="deposit_action" value="waived" />
						<input type="hidden" name="expected_revision" value={appointment.appointment_deposits.revision} />
						<button class="ux-btn-secondary" disabled={rowBusy}>{pendingDepositKey === `${appointment.id}:waived` ? 'Exceptuando…' : 'Sí, exceptuar la seña'}</button>
					</form>
				</details>
			{:else if ['paid', 'waived'].includes(appointment.appointment_deposits.status)}
				<details>
					<summary class="ux-btn-secondary cursor-pointer list-none">Deshacer</summary>
					<form method="POST" action={`/odonto/turnos/${appointment.id}?/deposit`} use:enhance={enhanceInlineDeposit(`${appointment.id}:pending`)} class="mt-2 grid gap-2">
						<p class="max-w-sm text-sm text-fg-65">La seña vuelve a pendiente. Si el turno estaba Confirmado, vuelve a Reservado.</p>
						<input type="hidden" name="deposit_action" value="pending" />
						<input type="hidden" name="expected_revision" value={appointment.appointment_deposits.revision} />
						<button class="ux-btn-secondary" disabled={rowBusy}>{pendingDepositKey === `${appointment.id}:pending` ? 'Deshaciendo…' : 'Sí, deshacer el registro'}</button>
					</form>
				</details>
			{/if}
		</div>
	{/if}
{/snippet}

<section class="ux-page gap-6 sm:gap-5">
	<div class="ux-hero">
		<div class="flex items-center gap-2">
			{#if !data.anyDay}
				<a
					href={buildAgendaHref(prevDate)}
					class="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-fill-04 text-fg-80 transition hover:bg-fill-10 sm:h-11 sm:w-11"
					aria-label="Día anterior"
				>
					<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6" /></svg>
				</a>
			{/if}
			<div class="min-w-0 flex-1 text-center">
				<h1 class="text-lg font-bold leading-tight tracking-tight text-fg sm:text-2xl lg:text-4xl">
					{data.anyDay ? 'Cualquier día' : dayLabel(data.date)}
				</h1>
			</div>
			{#if !data.anyDay}
				<a
					href={buildAgendaHref(nextDate)}
					class="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-fill-04 text-fg-80 transition hover:bg-fill-10 sm:h-11 sm:w-11"
					aria-label="Día siguiente"
				>
					<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m10 6 6 6-6 6" /></svg>
				</a>
			{/if}
		</div>

		<div class="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-3 sm:mt-5 sm:gap-2 sm:justify-start">
			{#if canOperate}
				<button
					type="button"
					class="ux-btn-primary w-full sm:w-auto"
					onclick={toggleCreate}
					disabled={!initialized}
					onpointerenter={() => void loadReferences()}
					onfocus={() => void loadReferences()}
				>
					{showCreate ? 'Cerrar' : '+ Nuevo turno'}
				</button>
			{/if}
			{#if !isToday}
				<a href={buildAgendaHref(todayStr)} class="ux-btn-secondary flex-auto px-3 sm:flex-none sm:px-5">Hoy</a>
			{/if}
			<button
				type="button"
				class="ux-btn-secondary flex-auto px-3 sm:flex-none sm:px-5"
				onclick={toggleSearch}
				disabled={!initialized}
				onpointerenter={() => void loadLiveSnapshot()}
				onfocus={() => void loadLiveSnapshot()}
			>
				{showSearch ? 'Ocultar búsqueda' : 'Buscar'}
			</button>
			<a href={weekHref} class="ux-btn-secondary flex-auto px-3 sm:flex-none sm:px-5">Ver semana</a>
		</div>
	</div>

	{#if form?.message}
		<p class="ux-alert" role="status">{form.message}</p>
	{/if}

	{#if statCount('reschedule_requested') > 0}
		<div class="ux-alert ux-alert-warning">
			{statCount('reschedule_requested')} {statCount('reschedule_requested') === 1 ? 'turno pidió' : 'turnos pidieron'} reprogramación.
		</div>
	{/if}

	{#if data.reminderCount === null}
		<div class="ux-alert ux-alert-warning">
			No pudimos comprobar los recordatorios de mañana.
			<a href="/odonto/recordatorios" class="inline-flex min-h-7 items-center py-0.5 font-bold underline">Ver turnos para recordar</a>
		</div>
	{:else if (data.reminderCount ?? 0) > 0}
		<div class="ux-alert ux-alert-warning">
			{data.reminderCount}{' '}
			{data.reminderCount === 1
				? 'turno de mañana sin recordatorio automático'
				: 'turnos de mañana sin recordatorio automático'}.
			<a href="/odonto/recordatorios" class="inline-flex min-h-7 items-center py-0.5 font-bold underline">Ver turnos para recordar</a>
		</div>
	{/if}

	{#if data.depositAlerts === null}
		<div class="ux-alert ux-alert-warning" data-deposit-alert>
			No pudimos comprobar las señas.
			<a href="/odonto/senas" class="inline-flex min-h-7 items-center py-0.5 font-bold underline">Ver señas</a>
		</div>
	{:else if depositAlertParts.length > 0}
		<div class="ux-alert ux-alert-warning" data-deposit-alert>
			{depositAlertParts.join(', ')}.
			<a href="/odonto/senas" class="inline-flex min-h-7 items-center py-0.5 font-bold underline">Ver señas</a>
		</div>
	{/if}

	{#if form?.slotReleaseMessage}<p class="ux-alert" role="status">{form.slotReleaseMessage}</p>{/if}
	{#if data.slotReleases}
		<SlotReleaseAlerts list={data.slotReleases} timezone={timeZone} {canOperate} demo={data.demo} query={page.url.search} />
	{/if}

	{#if needsSetup}
		<div class="ux-card">
			<h2 class="ux-section-title">Antes de tomar turnos</h2>
			<p class="mt-1 text-sm text-fg-55">Completá lo básico para poder agendar.</p>
			<div class="mt-4 flex flex-wrap gap-2">
				{#if professionals.length === 0}
					<a href="/odonto/configuracion/usuarios" class="ux-btn-primary">Agregar profesional</a>
				{:else if services.length === 0}
					<a href="/odonto/configuracion/usuarios" class="ux-btn-secondary">Cargar servicio</a>
				{/if}
			</div>
		</div>
	{/if}

	{#if showSearch}
		<div transition:clippedSlide={{ duration: 180 }} class="ux-card scroll-mt-5" bind:this={searchSection}>
			<label>
				<span class="ux-label">Paciente o teléfono</span>
				<input
					type="search"
					bind:value={searchInput}
					placeholder="Ej: Juan Carlos"
					autocomplete="off"
					class="ux-input"
					onfocus={() => void loadLiveSnapshot()}
				/>
			</label>
			<p class="mt-2 text-xs font-semibold text-copy-subtle">Busca turnos activos mientras escribís.</p>
			{#if referencesError}
				<div class="ux-alert mt-3">
					{referencesError}
					<button type="button" class="ml-2 font-bold underline" onclick={loadReferences}>Reintentar</button>
				</div>
			{/if}

			<div class="my-5 flex items-center gap-3" aria-hidden="true">
				<span class="h-px flex-1 bg-fill-10"></span>
				<span class="text-xs font-bold uppercase tracking-wide text-copy-subtle">O buscá con filtros</span>
				<span class="h-px flex-1 bg-fill-10"></span>
			</div>

			<form method="GET" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.15fr_1fr_1fr_1fr_auto]">
				<div>
					<span class="ux-label">Día</span>
					<DayFilterPicker value={data.anyDay ? 'any' : data.date} />
				</div>
				<label>
					<span class="ux-label">Profesional</span>
					<select use:styledSelect={data.selectedProfessionalId} name="professional_id" class="ux-select" disabled={referencesLoading}>
						<option value="">Todos</option>
						{#each professionals as professional}
							<option value={professional.id} selected={professional.id === data.selectedProfessionalId}>{professional.name}</option>
						{/each}
					</select>
				</label>
				<label>
					<span class="ux-label">Servicio</span>
					<select use:styledSelect={data.selectedServiceId} name="service_id" class="ux-select" disabled={referencesLoading}>
						<option value="">Todos</option>
						{#each services as service}
							<option value={service.id} selected={service.id === data.selectedServiceId}>{service.name}</option>
						{/each}
					</select>
				</label>
				<label>
					<span class="ux-label">Estado</span>
					<select use:styledSelect={data.selectedStatus} name="status" class="ux-select">
						<option value="">Todos</option>
						{#each statusFilterEntries as [value, label]}
							<option value={value} selected={value === data.selectedStatus}>{label}</option>
						{/each}
					</select>
				</label>
				<button class="ux-btn-primary self-end">Buscar</button>
			</form>
			{#if hasActiveSearch}
				<a href={`/odonto/agenda?date=${data.date}`} class="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
					Limpiar filtros
				</a>
			{/if}
		</div>
	{/if}

	{#if showCreate}
		<div transition:clippedSlide={{ duration: 180 }} class="scroll-mt-5" bind:this={createSection}>
			{#if referencesLoading && !referencesLoaded}
				<div class="ux-card text-sm font-semibold text-fg-60" aria-live="polite">
					Cargando profesionales y servicios…
				</div>
			{:else if referencesError && !referencesLoaded}
				<div class="ux-card">
					<p class="ux-alert">{referencesError}</p>
					<button type="button" class="ux-btn-secondary mt-4" onclick={loadReferences}>Reintentar</button>
				</div>
			{:else if referencesLoaded}
				<ManualAppointmentWizard
					{services}
					{professionals}
					{serviceProfessionalIds}
					{availabilitySnapshot}
					{manualBookingPolicy}
					{patients}
					{patientsLoaded}
					{patientsLoading}
					{patientsError}
					onNeedPatients={loadPatientReferences}
					initialDate={data.date}
					initialPatientId={data.selectedPatientId}
					initialValues={data.selectedTime
						? {
								service_id: data.selectedServiceId,
								professional_id: data.selectedProfessionalId,
								date: data.date,
								time: data.selectedTime,
								patient_id: data.selectedPatientId
							}
						: {}}
					appointmentRequestId={data.appointmentRequestId}
					{canOperate}
					{form}
				/>
			{/if}
		</div>
	{/if}

	<div class="ux-card p-4 sm:p-6">
		<div class="flex items-center justify-between gap-3">
			<div class="min-w-0">
				<h2 class="ux-section-title">
					{liveActive ? 'Resultado del buscador' : hasActiveSearch ? 'Resultado de búsqueda' : 'Turnos del día'}
				</h2>
				{#if liveActive}
					<p class="mt-1 break-words text-sm font-semibold text-fg-50">“{liveQuery}”</p>
				{:else if searchSummary}
					<p class="mt-1 break-words text-sm font-semibold text-fg-50">{searchSummary}</p>
				{/if}
			</div>
			<span class="ux-badge shrink-0">{resultLabel}</span>
		</div>

		{#if liveActive && liveError}
			<p class="ux-alert mt-4">{liveError}</p>
		{/if}

		{#if displayGroups}
			{#if visibleCount > 0}
				<div class="mt-5 grid gap-5">
					{#if displayGroups.upcoming.length > 0}
						<div>
							<p class="text-xs font-bold uppercase tracking-wide text-copy-subtle">Próximos</p>
							<div class="mt-2 grid gap-3">
								{#each displayGroups.upcoming as appointment (appointment.id)}
									{@render appointmentRow(appointment, true)}
								{/each}
							</div>
						</div>
					{/if}
					{#if displayGroups.past.length > 0}
						<div>
							<p class="text-xs font-bold uppercase tracking-wide text-copy-subtle">Turnos pasados</p>
							<div class="mt-2 grid gap-3">
								{#each displayGroups.past as appointment (appointment.id)}
									{@render appointmentRow(appointment, true)}
								{/each}
							</div>
						</div>
					{/if}
				</div>
				{#if !liveActive && data.anyDayLimited}
					<p class="mt-4 text-sm font-semibold text-copy-subtle">
						Mostramos los turnos más cercanos a hoy. Refiná los filtros para acotar la búsqueda.
					</p>
				{/if}
			{:else if liveActive && livePending}
				<!-- Esperando la primera respuesta del buscador. -->
			{:else if liveActive}
				<div class="mt-5">
					<EmptyState
						title="Sin resultados"
						description={`No encontramos pacientes con nombre o teléfono que coincidan con “${liveQuery}”.`}
					/>
				</div>
			{:else}
				<div class="mt-5">
					<EmptyState
						title="Sin resultados"
						description="No encontramos turnos con esa búsqueda. Probá con otros filtros."
					/>
				</div>
			{/if}
		{:else if data.appointments.length === 0}
			<div class="mt-5">
				{#if hasActiveSearch}
					<EmptyState
						title="Sin resultados"
						description="No encontramos turnos con esa búsqueda. Probá con otros filtros."
					/>
				{:else}
					<EmptyState
						title="No hay turnos para este día"
						description={canOperate ? 'Agendá el primero o revisá otro día.' : 'Revisá otro día.'}
					>
						{#snippet actions()}
							<a href={buildAgendaHref(nextDate)} class="ux-btn-secondary">Día siguiente</a>
						{/snippet}
					</EmptyState>
				{/if}
			</div>
		{:else}
			<div class="mt-5 grid gap-3">
				{#each data.appointments as appointment (appointment.id)}
					{@render appointmentRow(appointment, false)}
				{/each}
			</div>
		{/if}
	</div>
</section>
