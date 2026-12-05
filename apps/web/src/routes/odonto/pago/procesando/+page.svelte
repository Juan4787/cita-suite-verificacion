<script lang="ts">
	import type { PageProps } from './$types';

	import { invalidateAll } from '$app/navigation';
	import Icon from '$lib/components/Icon.svelte';

	let { data }: PageProps = $props();

	let rechecking = $state(false);

	const confirmedByReturn = $derived(
		Boolean(
			data.mpReturn &&
				!data.provisionalUntil &&
				(data.mpReturn.creditedNow ||
					(!data.provisionalUnknown && data.mpReturn.subscriptionStatus === 'authorized' && data.activated))
		)
	);
	const provisionalDeadline = $derived(
		data.provisionalUntil
			? new Date(data.provisionalUntil).toLocaleString('es-AR', {
					timeZone: data.context.business.timezone || 'America/Argentina/Buenos_Aires',
					dateStyle: 'short',
					timeStyle: 'short'
				})
			: null
	);
	const refreshHref = $derived(
		data.mpReturnRequested ? '/odonto/pago/procesando?mp=retorno' : '/odonto/pago/procesando'
	);
	// Un consultorio con tiempo vigente que vuelve de Mercado Pago sin haber autorizado no está suscripto:
	// el título depende del estado de la suscripción, no de si puede usar la app (hallazgo M5).
	const subscribed = $derived(
		Boolean(data.mpReturn && (data.mpReturn.creditedNow || data.mpReturn.subscriptionStatus === 'authorized'))
	);
	const returnedWithoutSubscription = $derived(
		data.activated && data.mpReturnRequested && !subscribed && !data.mpReturnFailed
	);
	const mpStatus = $derived(data.mpReturn?.subscriptionStatus ?? null);
	const paymentInterrupted = $derived(mpStatus === 'cancelled' || mpStatus === 'paused');

	const recheck = async (event: MouseEvent) => {
		event.preventDefault();
		if (rechecking) return;
		rechecking = true;
		try {
			await invalidateAll();
		} finally {
			rechecking = false;
		}
	};
</script>

<section class="ux-page mx-auto w-full max-w-lg py-2 sm:py-8">
	<div class="ux-card p-6 text-center sm:p-8" aria-busy={rechecking}>
		{#if returnedWithoutSubscription}
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-warning-soft text-warning" aria-hidden="true">
				<Icon name={paymentInterrupted ? 'alert' : 'refresh'} class="h-6 w-6" />
			</div>
			<h1 class="mt-4 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
				{paymentInterrupted ? 'El pago no se completó' : 'El pago todavía no se confirmó'}
			</h1>
			<p class="mx-auto mt-2.5 max-w-md text-sm leading-6 text-copy-subtle">
				{#if paymentInterrupted}
					Tu acceso sigue vigente, pero esa solicitud no está activa en Mercado Pago. Podés generar un pago nuevo cuando quieras.
				{:else}
					Tu acceso sigue vigente, pero Mercado Pago todavía no registra la suscripción. Si cerraste sin confirmar, podés retomarlo ahora.
				{/if}
			</p>
			<div class="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
				<a href="/odonto/configuracion/suscripcion" class="ux-btn-primary text-center">
					Ir a mi suscripción
				</a>
				<a
					href={refreshHref}
					onclick={recheck}
					aria-disabled={rechecking || undefined}
					class="ux-btn-secondary text-center"
				>
					{rechecking ? 'Comprobando…' : 'Comprobar de nuevo'}
				</a>
			</div>
		{:else if data.activated && provisionalDeadline}
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-success-soft text-success" aria-hidden="true">
				<Icon name="check" class="h-6 w-6" />
			</div>
			<h1 class="mt-4 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
				Suscripción autorizada
			</h1>
			<p class="mx-auto mt-2.5 max-w-md text-sm leading-6 text-copy-subtle">
				Ya podés usar Cita Suite. Tenés acceso provisorio hasta el {provisionalDeadline} mientras Mercado Pago acredita el primer cobro.
			</p>
			<div class="mt-6 flex flex-col items-center gap-2">
				<a href="/odonto/agenda" class="ux-btn-primary w-full justify-center text-center sm:w-auto">
					Ir a mi agenda
				</a>
				<a href="/odonto/configuracion/suscripcion" class="ux-link inline-flex min-h-11 items-center text-sm">
					Ver mi suscripción
				</a>
			</div>
		{:else if data.activated}
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-success-soft text-success" aria-hidden="true">
				<Icon name="check" class="h-6 w-6" />
			</div>
			<h1 class="mt-4 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
				Suscripción activada
			</h1>
			<p class="mx-auto mt-2.5 max-w-md text-sm leading-6 text-copy-subtle">
				{confirmedByReturn
					? 'Confirmamos tu pago con Mercado Pago. Tu consultorio ya está activo.'
					: 'Tu consultorio ya está activo y listo para usar.'}
			</p>
			<div class="mt-6 flex flex-col items-center gap-2">
				<a href="/odonto/agenda" class="ux-btn-primary w-full justify-center text-center sm:w-auto">
					Ir a mi agenda
				</a>
				<a href="/odonto/configuracion/suscripcion" class="ux-link inline-flex min-h-11 items-center text-sm">
					Ver mi suscripción
				</a>
			</div>
		{:else if data.manualBlock}
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-warning-soft text-warning" aria-hidden="true">
				<Icon name="alert" class="h-6 w-6" />
			</div>
			<h1 class="mt-4 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
				Tu cuenta requiere soporte
			</h1>
			<p class="mx-auto mt-2.5 max-w-md text-sm leading-6 text-copy-subtle">
				El acceso fue pausado por el administrador del sistema. Un pago no lo reactiva automáticamente.
			</p>
			<div class="mt-6 flex justify-center">
				<a href="/odonto/configuracion/suscripcion" class="ux-btn-secondary w-full justify-center text-center sm:w-auto">
					Ver mi suscripción
				</a>
			</div>
		{:else}
			<div
				class={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${
					paymentInterrupted || data.mpReturnFailed
						? 'bg-warning-soft text-warning'
						: 'bg-accent-soft text-accent'
				}`}
				aria-hidden="true"
			>
				<Icon name={paymentInterrupted || data.mpReturnFailed ? 'alert' : 'refresh'} class="h-6 w-6" />
			</div>
			<h1 class="mt-4 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
				{paymentInterrupted ? 'El pago no se completó' : 'Confirmando tu pago'}
			</h1>
			<p class="mx-auto mt-2.5 max-w-md text-sm leading-6 text-copy-subtle">
				{#if data.mpReturnFailed}
					No pudimos consultar con Mercado Pago en este momento. Si ya aprobaste la suscripción, se acredita sola; no hace falta pagar de nuevo.
				{:else if mpStatus === 'pending'}
					La suscripción todavía figura pendiente en Mercado Pago. Si acabás de aprobarla, comprobá de nuevo en unos segundos.
				{:else if mpStatus === 'cancelled'}
					La solicitud figura cancelada en Mercado Pago. Podés volver e iniciar un pago nuevo.
				{:else if mpStatus === 'paused'}
					La suscripción figura pausada en Mercado Pago. Podés revisarla o generar una nueva.
				{:else}
					Mercado Pago puede tardar hasta una hora en acreditar el primer cobro. Tus datos siguen guardados; no hace falta pagar de nuevo.
				{/if}
			</p>
			<div class="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
				{#if paymentInterrupted}
					<a href="/odonto/configuracion/suscripcion" class="ux-btn-primary text-center">
						Volver a pagar
					</a>
					<a
						href={refreshHref}
						onclick={recheck}
						aria-disabled={rechecking || undefined}
						class="ux-btn-secondary text-center"
					>
						{rechecking ? 'Comprobando…' : 'Comprobar de nuevo'}
					</a>
				{:else}
					<a
						href={refreshHref}
						onclick={recheck}
						aria-disabled={rechecking || undefined}
						class="ux-btn-primary text-center"
					>
						{rechecking ? 'Comprobando…' : 'Comprobar de nuevo'}
					</a>
					<a href="/odonto/configuracion/suscripcion" class="ux-btn-secondary text-center">
						Ir a mi suscripción
					</a>
				{/if}
			</div>
		{/if}
	</div>
</section>
