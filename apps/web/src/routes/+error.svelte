<script lang="ts">
	import { page } from '$app/stores';

	// Las direcciones que abre un paciente (UX-024, decisión de Juan del 1 de diciembre de 2026): el
	// paciente no sabe qué es Cita Suite, así que ahí no hay logo de la marca, ni «Ir al inicio» (lleva
	// al ingreso del personal), ni «contactá a soporte»: se le dice qué hacer y, si se conoce, con quién.
	const PATIENT_PREFIXES = ['/turno/', '/gestion/', '/confirmar/', '/cancelar/', '/reprogramar/', '/reservar/', '/embed/', '/r/', '/correo/'];
	const TURN_PREFIXES = ['/turno/', '/gestion/', '/confirmar/', '/cancelar/', '/reprogramar/'];

	const status = $derived($page.status);
	const path = $derived($page.url?.pathname ?? '/');
	const isNotFound = $derived(status === 404);
	const isServerError = $derived(status >= 500);
	const patient = $derived(PATIENT_PREFIXES.some((prefix) => path.startsWith(prefix)));
	const aboutTurn = $derived(
		TURN_PREFIXES.some((prefix) => path.startsWith(prefix)) || /^\/embed\/v1\/[^/]+\/turno\//.test(path)
	);
	const practice = $derived($page.error?.practice ?? null);

	const title = $derived.by(() => {
		if (isServerError || (!isNotFound && !patient)) return 'No se pudo cargar la página';
		if (!patient) return 'Página no encontrada';
		if (!isNotFound) return 'No se pudo cargar la página';
		return aboutTurn ? 'No encontramos este turno' : 'No encontramos esta página de reservas';
	});
	const detail = $derived.by(() => {
		const message = $page.error?.message ?? '';
		if (patient) {
			if (isServerError || !isNotFound) return 'Volvé a intentar en unos segundos. Si sigue pasando, escribile al consultorio.';
			return aboutTurn
				? 'Puede que el enlace esté incompleto: abrilo de nuevo desde el último correo o mensaje del consultorio.'
				: 'Revisá el enlace que te pasaron o pedíselo de nuevo al consultorio.';
		}
		// Errores de servidor (5xx): nunca exponer detalles internos al usuario.
		if (isServerError) {
			return 'Ocurrió un problema al cargar esta página. Volvé a intentarlo. Si continúa, contactá a soporte.';
		}
		// 404 / otros 4xx: mostramos el mensaje propio si es claro (ej. enlaces inválidos).
		if (message && message !== 'Internal Error' && message !== 'Not Found') {
			return message;
		}
		return isNotFound
			? 'El enlace no existe o ya no está disponible.'
			: 'No se pudo cargar la página. Reintentá en unos segundos.';
	});
</script>

<svelte:head>
	<title>{patient ? (practice ? `${title} · ${practice.name}` : title) : `${title} — Cita Suite`}</title>
</svelte:head>

<!-- `main`: el contenido principal, para lectores de pantalla y para las mediciones de diseño. -->
<main class="flex min-h-screen items-center justify-center px-4">
	<section class="ux-hero w-full max-w-lg text-center">
		{#if patient}
			{#if practice}
				<p class="text-sm font-bold uppercase tracking-wider text-fg-70">{practice.name}</p>
			{/if}
			<h1 class="ux-title mt-2">{title}</h1>
			<p class="ux-subtitle mx-auto">{detail}</p>
			<div class="mt-6 flex flex-col gap-3">
				{#if !isNotFound}
					<button type="button" class="ux-btn-primary w-full" onclick={() => window.location.reload()}>
						Volver a intentar
					</button>
				{/if}
				{#if practice?.bookingUrl}
					<a href={practice.bookingUrl} class={isNotFound ? 'ux-btn-primary w-full' : 'ux-btn-secondary w-full'}>Reservar un turno</a>
				{/if}
				{#if practice?.whatsappUrl}
					<a href={practice.whatsappUrl} target="_blank" rel="noreferrer" class="ux-btn-secondary w-full">
						Escribir al consultorio por WhatsApp
					</a>
				{/if}
			</div>
		{:else}
			<picture>
				<img
					src="/logo-cita-suite.png"
					alt="Cita Suite"
					class="mx-auto h-14 w-14 rounded-2xl"
					width="56"
					height="56"
				/>
			</picture>
			<h1 class="ux-title mt-5">{title}</h1>
			<p class="ux-subtitle mx-auto">{detail}</p>
			<div class="mt-6 flex flex-wrap justify-center gap-3">
				{#if isNotFound}
					<a href="/" class="ux-btn-primary">Ir al inicio</a>
				{:else}
					<button type="button" class="ux-btn-primary" onclick={() => window.location.reload()}>
						Volver a intentar
					</button>
					<a href="/" class="ux-btn-secondary">Ir al inicio</a>
				{/if}
			</div>
		{/if}
	</section>
</main>
