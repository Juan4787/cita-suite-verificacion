<script lang="ts">
	import Icon from '$lib/components/Icon.svelte';
	import { formatInTimeZone } from '$lib/utils/format';
	import type { PublicAppointmentView } from '$lib/scheduling/public-appointment';
	import { BOOKING_MODALITY_LABELS } from '@cita-suite/shared/booking-integration';

	let { data }: {
		data: {
			appointment: PublicAppointmentView | null;
			active: boolean;
			demo: boolean;
		};
	} = $props();

	const appointment = $derived(data.appointment);
	const timezone = $derived(appointment?.business?.timezone ?? 'America/Argentina/Cordoba');
	const isVirtual = $derived(appointment?.booking_context?.modality === 'video');
</script>

<svelte:head>
	<title>{appointment && data.active ? (appointment.business?.name ? `Tu turno actualizado · ${appointment.business.name}` : 'Tu turno actualizado') : 'Enlace no disponible'}</title>
</svelte:head>

<main class="min-h-screen bg-fill-06111f px-4 py-6 text-fg sm:py-10 bk-text">
	<div class="mx-auto flex w-full max-w-2xl flex-col gap-5">
		{#if appointment && data.active}
			<section class="ux-hero">
				{#if appointment.business?.logo_url}
					<img
						src={appointment.business.logo_url}
						alt={appointment.business.name}
						class="mb-5 h-16 w-16 rounded-2xl object-cover"
					/>
				{/if}
				<h1 class="ux-title">Tu turno actualizado</h1>
				<p class="ux-subtitle">Este es el detalle actualizado de tu turno.</p>
			</section>

			<section class="ux-card">
				<h2 class="ux-section-title">Detalle actual</h2>
				<div class="mt-5 grid gap-4 sm:grid-cols-2">
					<div class="ux-soft-card p-5">
						<p class="text-sm font-bold text-fg-55 bk-muted">Servicio</p>
						<p class="mt-2 text-lg font-bold text-fg bk-text">{appointment.service_name_snapshot}</p>
					</div>
					<div class="ux-soft-card p-5">
						<p class="text-sm font-bold text-fg-55 bk-muted">
							{appointment.is_joint ? 'Equipo profesional' : 'Profesional'}
						</p>
						<p class="mt-2 text-lg font-bold text-fg bk-text">{appointment.professional_name_snapshot}</p>
					</div>
					<div class="ux-soft-card p-5 sm:col-span-2">
						<p class="text-sm font-bold text-fg-55 bk-muted">Fecha y hora</p>
						<p class="mt-2 text-lg font-bold text-fg bk-text">
							{formatInTimeZone(appointment.starts_at, timezone).full}
						</p>
					</div>
					{#if isVirtual}
						<div class="ux-soft-card p-5 sm:col-span-2">
							<p class="text-sm font-bold text-fg-55 bk-muted">Modalidad</p>
							<p class="mt-2 text-lg font-bold text-fg bk-text">{BOOKING_MODALITY_LABELS.video}</p>
							{#if appointment.booking_context?.videoInstructions}
								<p class="mt-2 text-base text-fg-70 bk-muted">{appointment.booking_context.videoInstructions}</p>
							{/if}
						</div>
					{:else if appointment.business?.address}
						<div class="ux-soft-card p-5 sm:col-span-2">
							<p class="text-sm font-bold text-fg-55 bk-muted">Ubicación</p>
							<p class="mt-2 text-lg font-bold text-fg bk-text">{appointment.business.address}</p>
							{#if appointment.business.address_instructions}
								<p class="mt-2 text-base text-fg-70 bk-muted">{appointment.business.address_instructions}</p>
							{/if}
						</div>
					{/if}
				</div>
			</section>

			<section class="ux-card">
				<ul class="flex flex-col gap-3 text-base text-fg-80 bk-muted">
					<li class="flex gap-2">
						<Icon name="bell" class="mt-0.5 h-4 w-4 shrink-0" />
						<span>
							Podés revisar los recordatorios en la página de gestión del turno.
						</span>
					</li>
					<li class="flex gap-2">
						<Icon name="calendar" class="mt-0.5 h-4 w-4 shrink-0" />
						<span>
							Si usás un calendario, comprobá que muestre esta fecha y horario.
						</span>
					</li>
				</ul>
			</section>
		{:else}
			<section class="ux-card">
				<h2 class="ux-section-title">Enlace no disponible</h2>
				<p class="mt-3 text-sm text-fg-70 bk-muted">
					Este enlace no es válido o el turno ya no está activo. Si tenés dudas, comunicate con el
					consultorio.
				</p>
			</section>
		{/if}
	</div>
</main>
