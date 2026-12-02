<script lang="ts">
	import Icon from '$lib/components/Icon.svelte';
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { ReminderDay, ReminderListItem } from '$lib/scheduling/contracts';
	import { classifyUserAgent, refineDeviceClass, type DeviceClass } from '$lib/device';
	import { onMount } from 'svelte';

	let { data, form }: {
		data: {
			demo: boolean;
			day: ReminderDay;
			candidates: ReminderListItem[];
			restricted: boolean;
			remindersUnavailable: boolean;
			deliveryNotice: string | null;
		};
		form?: { success?: boolean; message?: string };
	} = $props();

	const pendingUpdate = $derived(
		data.candidates.filter((candidate: ReminderListItem) => candidate.coverage === 'pendiente_actualizar')
	);
	const uncovered = $derived(
		data.candidates.filter((candidate: ReminderListItem) => candidate.coverage === 'sin_calendario')
	);
	const automatic = $derived(
		data.candidates.filter((candidate: ReminderListItem) => candidate.coverage === 'aviso_automatico')
	);

	const dayLabel = $derived(data.day === 'hoy' ? 'hoy' : 'mañana');
	let whatsappDevice = $state<DeviceClass | null>(null);
	let markingSentId = $state<string | null>(null);
	const enhanceMarkSent = (appointmentId: string): SubmitFunction => {
		return ({ cancel }) => {
			if (markingSentId) {
				cancel();
				return;
			}
			markingSentId = appointmentId;
			return async ({ update }) => {
				try {
					await update();
				} finally {
					markingSentId = null;
				}
			};
		};
	};

	onMount(() => {
		whatsappDevice = refineDeviceClass(classifyUserAgent(navigator.userAgent), navigator);
	});

	const relativeTime = (iso: string) => {
		const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
		if (minutes < 1) return 'recién';
		if (minutes < 60) return `hace ${minutes} min`;
		const hours = Math.round(minutes / 60);
		return `hace ${hours} h`;
	};

	const openHref = (candidate: ReminderListItem, confirm = false) => {
		const params = new URLSearchParams({ dia: data.day });
		if (confirm) params.set('confirmar', '1');
		// Sin JavaScript el servidor clasifica el navegador. Con JavaScript mandamos
		// el dato refinado para no confundir un iPad que se anuncia como una Mac.
		if (whatsappDevice) params.set('dispositivo', whatsappDevice);
		return `/odonto/recordatorios/abrir/${candidate.appointment_id}?${params}`;
	};
</script>

{#snippet openButton(candidate: ReminderListItem, label: string, confirm = false, primary = false)}
 <form method="POST" action={openHref(candidate, confirm)} target="_blank" rel="noopener">
  <input type="hidden" name="expected_revision" value={candidate.management_revision} />
  <button class={primary ? 'ux-btn-primary w-full' : 'ux-btn-secondary w-full'} disabled={data.demo}>{label}</button>
 </form>
{/snippet}

{#snippet reminderRow(candidate: ReminderListItem)}
	<div class="ux-soft-card p-5">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
			<div class="min-w-0">
				<p class="text-lg font-bold text-fg">{candidate.time_label}&nbsp;·&nbsp;{candidate.patient_name}</p>
				<p class="mt-1 text-sm text-fg-55">{candidate.service_name}&nbsp;·&nbsp;{candidate.professional_name}</p>
				<p class="mt-2 flex items-center gap-2 text-sm font-bold {candidate.coverage === 'pendiente_actualizar' ? 'text-warning-300' : candidate.coverage === 'aviso_automatico' ? 'text-success-300' : 'text-fg-70'}">
					{#if candidate.coverage === 'pendiente_actualizar'}
						<Icon name="alert" class="h-4 w-4 shrink-0" />Calendario pendiente de actualizar
					{:else if candidate.coverage === 'aviso_automatico'}
						<Icon name="check" class="h-4 w-4 shrink-0" />Tiene aviso automático
					{:else}
						<Icon name="circle" class="h-4 w-4 shrink-0" />Sin recordatorio confirmado
					{/if}
				</p>
				{#if candidate.whatsapp_marked_sent_at}
					<p class="mt-2 flex items-center gap-2 text-sm font-bold text-success-300"><Icon name="check" class="h-4 w-4 shrink-0" />Enviado {relativeTime(candidate.whatsapp_marked_sent_at)}</p>
				{:else if candidate.whatsapp_opened_at}
					<p class="mt-2 text-sm text-fg-55">WhatsApp abierto {relativeTime(candidate.whatsapp_opened_at)}</p>
				{/if}
			</div>
			<div class="flex shrink-0 flex-col gap-2 sm:items-end">
				{#if !candidate.phone_e164}
					<span class="ux-badge ux-badge-warning">Revisar teléfono</span>
					<p class="max-w-60 text-xs leading-relaxed text-fg-50 sm:text-right">
						Falta un número argentino completo con código de área.
					</p>
					<a href={`/odonto/pacientes/${candidate.patient_id}`} class="ux-btn-secondary">
						Corregir número
					</a>
				{:else if candidate.whatsapp_marked_sent_at}
					{@render openButton(candidate, 'Abrir de nuevo', true)}
				{:else if candidate.whatsapp_opened_at}
					<p class="max-w-60 text-xs text-copy-subtle sm:text-right">
						Ya se abrió un recordatorio para este turno. ¿Abrirlo otra vez?
					</p>
					{@render openButton(candidate, 'Abrir de todos modos', true)}
					<form method="POST" action={`?/mark_sent&dia=${data.day}`} use:enhance={enhanceMarkSent(candidate.appointment_id)}>
						<input type="hidden" name="appointment_id" value={candidate.appointment_id} />
						<input type="hidden" name="expected_revision" value={candidate.management_revision} />
						<button class="ux-btn-primary w-full" disabled={data.demo || markingSentId === candidate.appointment_id}>
							{markingSentId === candidate.appointment_id ? 'Guardando…' : 'Marcar como enviado'}
						</button>
					</form>
				{:else}
					{@render openButton(candidate, 'Enviar WhatsApp', false, true)}
				{/if}
			</div>
		</div>
	</div>
{/snippet}

<section class="ux-page">
	<div class="ux-hero">
		<div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
			<div>
				<h1 class="ux-title">Turnos para recordar</h1>
				<p class="ux-subtitle">
					Pacientes con turno {dayLabel}. Primero, los que no tienen un aviso automático. El mensaje
					de WhatsApp ya sale escrito: solo revisás y enviás.
				</p>
			</div>
			<div class="flex shrink-0 gap-2">
				<a href="?dia=manana" class={data.day === 'manana' ? 'ux-btn-primary' : 'ux-btn-secondary'}>Mañana</a>
				<a href="?dia=hoy" class={data.day === 'hoy' ? 'ux-btn-primary' : 'ux-btn-secondary'}>Hoy</a>
			</div>
		</div>
	</div>

	{#if !data.restricted && !data.remindersUnavailable}
		<div class="ux-soft-card flex flex-wrap items-center gap-4 p-4">
			<div class="min-w-0 flex-[1_1_20rem]">
				<p class="text-sm font-bold text-fg">Criterio de la lista</p>
				<p class="mt-1 text-sm text-fg-55">
					Arriba, los turnos sin recordatorio por correo, calendario iniciado ni notificación confirmada.
					Al final, plegados, los que ya tienen aviso automático: podés mandarles el recordatorio igual.
				</p>
			</div>
			<div class="flex max-w-full shrink-0 flex-wrap gap-2 text-xs font-bold">
				<span class="ux-badge shrink-0">Sin aviso por correo</span>
				<span class="ux-badge shrink-0">Sin calendario iniciado</span>
				<span class="ux-badge shrink-0">Sin notificación confirmada</span>
			</div>
		</div>
	{/if}

	{#if form?.message}
		<p class="ux-alert" role="status">{form.message}</p>
	{/if}
	{#if data.deliveryNotice}<p class="ux-alert" role="status">{data.deliveryNotice}</p>{/if}

	{#if data.restricted}
		<div class="ux-card">
			<p class="ux-empty">
				El acceso comercial del consultorio está restringido: los recordatorios operativos
				están pausados.
			</p>
		</div>
	{:else if data.remindersUnavailable}
		<div class="ux-card">
			<p class="ux-empty">
				Ahora no pudimos comprobar qué pacientes ya tienen un recordatorio. Para evitar envíos
				duplicados, no mostramos turnos. Actualizá la página e intentá de nuevo.
			</p>
		</div>
	{:else if data.candidates.length === 0}
		<div class="ux-card">
			<p class="ux-empty">No hay turnos activos para {dayLabel}.</p>
		</div>
	{:else}
		{#if pendingUpdate.length > 0}
			<div class="ux-card">
				<h2 class="ux-section-title">Calendario pendiente de actualizar</h2>
				<p class="mt-2 text-sm text-fg-55">
					Estos turnos se reprogramaron después de que el paciente registró el calendario:
					puede tener guardada la fecha vieja.
				</p>
				<div class="mt-5 grid gap-3">
					{#each pendingUpdate as candidate (candidate.appointment_id)}
						{@render reminderRow(candidate)}
					{/each}
				</div>
			</div>
		{/if}

		{#if uncovered.length > 0}
			<div class="ux-card">
				<h2 class="ux-section-title">Sin recordatorio confirmado</h2>
				<div class="mt-5 grid gap-3">
					{#each uncovered as candidate (candidate.appointment_id)}
						{@render reminderRow(candidate)}
					{/each}
				</div>
			</div>
		{/if}

		{#if pendingUpdate.length === 0 && uncovered.length === 0}
			<div class="ux-card">
				<p class="ux-empty">
					Todos los turnos de {dayLabel} ya tienen un aviso automático. Igual podés mandarles el
					recordatorio desde la lista de abajo.
				</p>
			</div>
		{/if}

		{#if automatic.length > 0}
			<details class="ux-card">
				<summary class="ux-section-title cursor-pointer">
					Ya tienen aviso automático ({automatic.length})
				</summary>
				<p class="mt-2 text-sm text-fg-55">
					Reciben recordatorio por correo, iniciaron un calendario o confirmaron una notificación. El
					recordatorio por WhatsApp es opcional.
				</p>
				<div class="mt-5 grid gap-3">
					{#each automatic as candidate (candidate.appointment_id)}
						{@render reminderRow(candidate)}
					{/each}
				</div>
			</details>
		{/if}
	{/if}

	{#if data.demo}
		<p class="ux-empty">Modo demo: los botones no abren WhatsApp real.</p>
	{/if}
</section>
