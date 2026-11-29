<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import Icon from '$lib/components/Icon.svelte';
	import { page } from '$app/state';
	import { classifyUserAgent, refineDeviceClass, type DeviceClass } from '$lib/device';
	import { describeCreditDifference, formatDepositAmount, formatElapsed } from '$lib/scheduling/deposits';
	import { onMount } from 'svelte';
	import type { PageData } from './$types';

	let { data, form }: {
		data: PageData;
		form?: { success?: boolean; message?: string; appointmentId?: string };
	} = $props();

	type Row = PageData['sections'][number]['rows'][number];

	let whatsappDevice = $state<DeviceClass | null>(null);
	let busyRowId = $state<string | null>(null);
	let busyAction = $state<string | null>(null);

	const onDepositSubmit = (appointmentId: string, actionKey: string): SubmitFunction => ({ cancel }) => {
		if (data.demo || busyRowId === appointmentId) {
			cancel();
			return;
		}
		busyRowId = appointmentId;
		busyAction = actionKey;
		return async ({ update }) => {
			try {
				await update();
			} finally {
				if (busyRowId === appointmentId) {
					busyRowId = null;
					busyAction = null;
				}
			}
		};
	};

	const isRowBusy = (appointmentId: string) => busyRowId === appointmentId;
	const isActionBusy = (appointmentId: string, actionKey: string) =>
		busyRowId === appointmentId && busyAction === actionKey;

	onMount(() => {
		whatsappDevice = refineDeviceClass(classifyUserAgent(navigator.userAgent), navigator);
	});
	const now = new Date();

	const openHref = (row: Row, confirm = false) => {
		const params = new URLSearchParams();
		if (confirm) params.set('confirmar', '1');
		// Without JavaScript the server classifies the browser; with it, the refined class is sent so
		// that an iPad announcing itself as a Mac is not taken for a computer.
		if (whatsappDevice) params.set('dispositivo', whatsappDevice);
		const query = params.toString();
		return `/odonto/senas/abrir/${row.appointmentId}${query ? `?${query}` : ''}`;
	};

	// Why the list came back instead of WhatsApp (abrir/[appointmentId]).
	const OPEN_NOTICES: Record<string, string> = {
		ya_abierto: 'Ya se abrió el WhatsApp para pedir esa seña. Si querés mandarlo otra vez, tocá «Abrir de todos modos».',
		no_pendiente: 'Esa seña ya no está pendiente: otra persona la registró o la exceptuó, o el turno se canceló. La lista ya está actualizada.',
		sin_telefono: 'Esa persona no tiene un teléfono válido para WhatsApp. Corregilo en su ficha.',
		no_encontrado: 'No encontramos ese turno en este consultorio.',
		actualizar: 'Revisá la seña actualizada y volvé a preparar el mensaje desde su botón.',
  cambio: 'El turno o tu permiso cambiaron. Revisá la información actualizada antes de seguir.',
  error: 'No pudimos confirmar la apertura del mensaje. Revisá lo registrado antes de volver a abrirlo.'
	};
	const openNotice = $derived(Object.hasOwn(OPEN_NOTICES, page.url.searchParams.get('aviso') ?? '') ? OPEN_NOTICES[page.url.searchParams.get('aviso') ?? ''] : null);
	const totalRows = $derived(data.sections.reduce((count, section) => count + section.rows.length, 0));
</script>

{#snippet openDeposit(row: Row, reopen = false)}
 <form method="POST" action={openHref(row, reopen)} target="_blank" rel="noopener">
  <input type="hidden" name="expected_revision" value={row.managementRevision} />
  <button class={reopen ? 'ux-btn-secondary w-full sm:w-auto' : 'ux-btn-primary w-full px-3 sm:w-auto sm:px-5'}>{reopen ? 'Abrir de todos modos' : 'Pedir seña por WhatsApp'}</button>
 </form>
{/snippet}

{#snippet depositActions(row: Row)}
	<div class="flex shrink-0 flex-col gap-2 sm:items-end">
		{#if row.section === 'payment_reported'}
			<form method="POST" action="?/deposit" use:enhance={onDepositSubmit(row.appointmentId, 'paid')}>
				<input type="hidden" name="appointment_id" value={row.appointmentId} />
				<input type="hidden" name="deposit_action" value="paid" />
				<input type="hidden" name="expected_revision" value={row.revision} />
				<button class="ux-btn-primary w-full" disabled={data.demo || isRowBusy(row.appointmentId)}>
					{isActionBusy(row.appointmentId, 'paid') ? 'Registrando…' : 'Registrar pago'}
				</button>
			</form>
			<details class="w-full sm:w-auto">
				<summary class="ux-btn-secondary w-full cursor-pointer list-none sm:w-auto">No llegó el pago</summary>
				<form method="POST" action="?/clear_payment_notice" use:enhance={onDepositSubmit(row.appointmentId, 'clear_notice')} class="mt-2 flex flex-col gap-2 sm:items-end">
					<p class="max-w-60 text-xs text-fg-55 sm:text-right">
						Se quita el aviso y el turno vuelve al circuito normal (decidir o cancelación automática si todavía corresponde).
					</p>
					<input type="hidden" name="appointment_id" value={row.appointmentId} />
					<input type="hidden" name="expected_revision" value={row.revision} />
					<button class="ux-btn-secondary w-full" disabled={data.demo || isRowBusy(row.appointmentId)}>
						{isActionBusy(row.appointmentId, 'clear_notice') ? 'Guardando…' : 'Sí, no llegó el pago'}
					</button>
				</form>
			</details>
			{#if row.availableCredits && row.availableCredits.length > 0}
				<form method="POST" action="?/apply_credit" use:enhance={onDepositSubmit(row.appointmentId, 'apply_credit')}>
					<input type="hidden" name="appointment_id" value={row.appointmentId} />
					<input type="hidden" name="expected_revision" value={row.revision} />
					<input type="hidden" name="credit_id" value={row.availableCredits[0].id} />
					<button class="ux-btn-secondary w-full" disabled={data.demo || isRowBusy(row.appointmentId)}>
						{isActionBusy(row.appointmentId, 'apply_credit') ? 'Aplicando…' : 'Aplicar'}
					</button>
				</form>
			{/if}
		{:else}
			{#if row.availableCredits && row.availableCredits.length > 0}
				<form method="POST" action="?/apply_credit" use:enhance={onDepositSubmit(row.appointmentId, 'apply_credit')}>
					<input type="hidden" name="appointment_id" value={row.appointmentId} />
					<input type="hidden" name="expected_revision" value={row.revision} />
					<input type="hidden" name="credit_id" value={row.availableCredits[0].id} />
					<button class="ux-btn-primary w-full" disabled={data.demo || isRowBusy(row.appointmentId)}>
						{isActionBusy(row.appointmentId, 'apply_credit') ? 'Aplicando…' : 'Aplicar'}
					</button>
				</form>
			{/if}
			{#if data.demo}
				<button class="ux-btn-primary px-3 sm:px-5" disabled>Pedir seña por WhatsApp</button>
  {:else if !row.canPrepareDelivery}
   <span class="ux-badge ux-badge-warning">Revisar ficha</span>
   <a href={`/odonto/pacientes/${row.patientId}`} class="ux-btn-secondary">Ver ficha del paciente</a>
			{:else if !row.hasPhone}
				<span class="ux-badge ux-badge-warning">Revisar teléfono</span>
				<p class="max-w-60 text-xs leading-relaxed text-fg-50 sm:text-right">
					Falta un número argentino completo con código de área.
				</p>
				<a href={`/odonto/pacientes/${row.patientId}`} class="ux-btn-secondary">Corregir número</a>
			{:else if row.reminder}
				<p class="max-w-60 text-xs text-copy-subtle sm:text-right">Ya se pidió por WhatsApp. ¿Abrirlo otra vez?</p>
				{@render openDeposit(row, true)}
			{:else}
				{@render openDeposit(row)}
			{/if}
			<form method="POST" action="?/deposit" use:enhance={onDepositSubmit(row.appointmentId, 'paid')}>
				<input type="hidden" name="appointment_id" value={row.appointmentId} />
				<input type="hidden" name="deposit_action" value="paid" />
				<input type="hidden" name="expected_revision" value={row.revision} />
				<button class="ux-btn-primary w-full" disabled={data.demo || isRowBusy(row.appointmentId)}>
					{isActionBusy(row.appointmentId, 'paid') ? 'Confirmando…' : 'Confirmar seña'}
				</button>
			</form>
		{/if}
		<details class="w-full sm:w-auto">
			<summary class="ux-btn-secondary w-full cursor-pointer list-none sm:w-auto">Exceptuar</summary>
			<form method="POST" action="?/deposit" use:enhance={onDepositSubmit(row.appointmentId, 'waived')} class="mt-2 flex flex-col gap-2 sm:items-end">
				<p class="max-w-60 text-xs text-fg-55 sm:text-right">
					El turno queda Confirmado sin seña. Queda registrado como decisión del consultorio.
				</p>
				<input type="hidden" name="appointment_id" value={row.appointmentId} />
				<input type="hidden" name="deposit_action" value="waived" />
				<input type="hidden" name="expected_revision" value={row.revision} />
				<button class="ux-btn-secondary w-full" disabled={data.demo || isRowBusy(row.appointmentId)}>
					{isActionBusy(row.appointmentId, 'waived') ? 'Exceptuando…' : 'Sí, exceptuar la seña'}
				</button>
			</form>
		</details>
		<a href={`/odonto/turnos/${row.appointmentId}`} class="ux-btn-secondary">Ver turno</a>
	</div>
{/snippet}

{#snippet cancelledActions(row: Row)}
	<div class="flex shrink-0 flex-col gap-2 sm:items-end">
		{#if data.demo}
			<button class="ux-btn-primary" disabled>Avisar a la persona</button>
  {:else if !row.canPrepareDelivery}
   <span class="ux-badge ux-badge-warning">Revisar ficha</span>
   <a href={`/odonto/pacientes/${row.patientId}`} class="ux-btn-secondary">Ver ficha del paciente</a>
		{:else if row.cancellation?.canNotify}
   <form method="POST" action={`/odonto/senas/avisar/${row.appointmentId}`} target="_blank" rel="noopener">
    <input type="hidden" name="expected_revision" value={row.managementRevision} />
    <input type="hidden" name="device" value={whatsappDevice ?? 'unknown'} />
    <button class="ux-btn-primary">Avisar a la persona</button>
   </form>
		{:else}
			<span class="ux-badge ux-badge-warning">Revisar teléfono</span>
			<a href={`/odonto/pacientes/${row.patientId}`} class="ux-btn-secondary">Corregir número</a>
		{/if}
		{#if row.cancellation}
			<a href={row.cancellation.rebookHref} class="ux-btn-secondary">Volver a dar este horario</a>
		{/if}
	</div>
{/snippet}

{#snippet depositRow(row: Row)}
	<div class="ux-soft-card p-5" data-deposit-row={row.appointmentId}>
		<div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
			<div class="min-w-0">
				<p class="break-words text-lg font-bold text-fg">{row.patientName}</p>
				<p class="mt-1 text-sm text-fg-65">Turno: {row.turnLabel}</p>
				{#if row.section === 'cancelled'}
					<p class="mt-2 text-sm font-bold text-warning-300">
						Se canceló porque no se registró la seña de {row.amountLabel} antes del {row.dueLabel}.
					</p>
					{#if row.hasEmail === false}
						<span class="ux-badge ux-badge-warning mt-2 inline-block">Sin correo: avisar por WhatsApp</span>
					{/if}
				{:else}
					<p class="mt-2 text-sm font-bold text-fg">Seña de {row.amountLabel}, vence el {row.dueLabel}</p>
					{#if row.section === 'payment_reported' && row.paymentNoticeAt}
						<p class="mt-2 text-sm font-semibold text-warning-300" data-payment-notice-elapsed>
							Avisó que pagó {formatElapsed(row.paymentNoticeAt, now)}. La cancelación automática está pausada hasta verificar.
						</p>
					{/if}
					{#if row.appointmentStatus === 'reschedule_requested'}
						<p class="mt-1 text-sm text-warning-300">Pidió reprogramar: resolver a mano.</p>
					{/if}
					{#if row.availableCredits && row.availableCredits.length > 0}
						{@const credit = row.availableCredits[0]}
						{@const diffNote = describeCreditDifference(credit.amount, row.amount, 'preview')}
						<div class="mt-3 rounded-xl border border-accent-300-30 bg-accent-400-10 p-3 text-sm" data-available-credit={credit.id}>
							<p class="font-semibold text-fg">
								Tiene {row.availableCredits.length === 1 ? '1 seña a cuenta' : `${row.availableCredits.length} señas a cuenta`} disponible{row.availableCredits.length === 1 ? '' : 's'} ({formatDepositAmount(credit.amount)}).
							</p>
							{#if diffNote}
								<p class="mt-1 text-fg-75">{diffNote}</p>
							{/if}
						</div>
					{/if}
				{/if}
				{#if row.reminder}
					<p class="mt-2 text-sm text-fg-55">
						WhatsApp abierto {formatElapsed(row.reminder.openedAt, now)} por {row.reminder.openedBy}
					</p>
				{/if}
				{#if form?.message && form.appointmentId === row.appointmentId}
					<p class={form.success ? 'ux-alert ux-alert-success mt-3' : 'ux-alert mt-3'} role="status">{form.message}</p>
				{/if}
			</div>
			{#if row.section === 'cancelled'}
				{@render cancelledActions(row)}
			{:else}
				{@render depositActions(row)}
			{/if}
		</div>
	</div>
{/snippet}

<section class="ux-page">
	<div class="ux-hero">
		<h1 class="ux-title">Señas</h1>
		<p class="ux-subtitle">
			Las señas para pedir y las que vencen, con el mensaje de WhatsApp ya escrito. «Confirmar seña» deja
			el turno Confirmado.
		</p>
	</div>

	{#if openNotice}
		<p class="ux-alert" role="status">{openNotice}</p>
	{/if}
	{#if form?.message && !form.appointmentId}
		<p class="ux-alert" role="status">{form.message}</p>
	{/if}

	{#if data.restricted}
		<div class="ux-card">
			<p class="ux-empty">
				El acceso comercial del consultorio está restringido: las señas no se pueden registrar ni pedir.
			</p>
		</div>
	{:else}
		{#if data.automation}
			<p
				class={data.automation.tone === 'warning'
					? 'ux-alert'
					: data.automation.tone === 'ok'
						? 'flex items-center gap-2 text-sm font-bold text-success-300'
						: 'ux-soft-card p-4 text-sm text-fg-70'}
				role={data.automation.tone === 'warning' ? 'alert' : undefined}
			>
				{#if data.automation.tone === 'ok'}<Icon name="check" class="h-4 w-4 shrink-0" />{/if}{data.automation.text}
			</p>
		{/if}

		{#if !data.policyEnabled}
			<div class="ux-card">
				<p class="ux-empty">
					El consultorio no pide señas en este momento: las reservas nuevas no generan ninguna.
					{#if data.canConfigure}<a href="/odonto/configuracion/senas" class="underline">Configurar las señas</a>{/if}
				</p>
			</div>
		{/if}

		{#if data.truncated}
			<p class="ux-alert" role="alert">
			Hay más señas de las que entran en esta página. Usá «Página siguiente» para verlas.
			</p>
		{/if}

		{#if totalRows === 0}
			<div class="ux-card">
				<p class="ux-empty">No hay señas para pedir ni turnos cancelados por la seña en los últimos 7 días.</p>
			</div>
		{/if}

		{#each data.sections as section (section.id)}
			{#if section.rows.length > 0}
				{#if section.folded}
					<details>
						<summary class="ux-section-title cursor-pointer">{section.title} ({section.rows.length})</summary>
						<div class="mt-5 grid gap-3">
							{#each section.rows as row (row.appointmentId)}
								{@render depositRow(row)}
							{/each}
						</div>
					</details>
				{:else}
					<section class="grid gap-4">
						<h2 class="ux-section-title">{section.title} ({section.rows.length})</h2>
						<div class="grid gap-3">
							{#each section.rows as row (row.appointmentId)}
								{@render depositRow(row)}
							{/each}
						</div>
					</section>
				{/if}
			{/if}
		{/each}
		{#if data.page > 1 || data.truncated}
			<nav aria-label="Páginas de señas" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				{#if data.page > 1}<a href={`?pagina=${data.page - 1}`} class="ux-btn-secondary">Página anterior</a>{/if}
				<p class="text-sm text-fg-65">Página {data.page ?? 1}</p>
				{#if data.truncated}<a href={`?pagina=${(data.page ?? 1) + 1}`} class="ux-btn-secondary">Página siguiente</a>{/if}
			</nav>
		{/if}
	{/if}

	{#if data.demo}
		<p class="ux-empty">Modo demo: los botones no abren WhatsApp real ni registran señas.</p>
	{/if}
</section>
