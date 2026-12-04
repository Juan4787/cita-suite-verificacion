<!-- Adonde vuelve Mercado Pago al terminar el pago de una suscripción, para quien no tiene la sesión de Cita Suite
     abierta: el caso de quien paga desde su celular con el código QR (3-dic-2026). -->
<svelte:head>
	<title>Pago en Mercado Pago · Cita Suite</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="return-page">
	<section class="return-panel" aria-labelledby="return-title">
		<a class="return-brand" href="/login" aria-label="Cita Suite: ir al ingreso">
			<img src="/logo-cita-suite.png" alt="" width="48" height="48" />
			<span>Cita Suite</span>
		</a>
		<div class="return-symbol" aria-hidden="true">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
				<rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" />
			</svg>
		</div>
		<h1 id="return-title">Volvé a Cita Suite</h1>
		<p>
			Si terminaste de pagar en Mercado Pago, ya está. En la pantalla de Cita Suite donde empezaste, el pago aparece
			solo en unos segundos.
		</p>
		<p class="return-help">Si no llegaste a pagar, volvé a esa pantalla y probá de nuevo desde ahí.</p>
		<a class="return-login" href="/login">Ingresar a Cita Suite desde acá</a>
	</section>
</main>

<style>
	.return-page { min-height:100svh; display:grid; place-items:center; padding:2rem 1rem; background:var(--bg); color:var(--text); }
	.return-panel { width:100%; max-width:30rem; padding:2rem; border:1px solid var(--border); border-radius:1rem; background:var(--surface); }
	.return-brand { display:inline-flex; align-items:center; gap:.75rem; color:var(--text); font-weight:700; text-decoration:none; }
	.return-brand img { border-radius:.75rem; }
	.return-symbol { margin:2rem 0 1.25rem; width:3.5rem; height:3.5rem; padding:.8rem; border-radius:1rem; color:var(--accent-text); background:var(--accent-soft); }
	h1 { margin:0 0 1.25rem; font-size:clamp(1.65rem, 5vw, 2rem); line-height:1.15; font-weight:700; letter-spacing:-.02em; text-wrap:balance; }
	p { margin:0 0 1.25rem; font-size:1rem; line-height:1.6; color:var(--text-muted); }
	.return-help { font-size:.9rem; }
	.return-login { display:flex; justify-content:center; align-items:center; width:100%; min-height:3rem; margin-top:1.75rem; padding:.85rem 1rem; border:1px solid var(--border-strong); border-radius:.85rem; color:var(--accent-text); font-size:1rem; line-height:1.35; font-weight:700; text-align:center; text-decoration:none; }
	.return-login:hover { background:var(--accent-soft); }
	a:focus-visible { outline:2px solid var(--accent); outline-offset:4px; }
	@media(max-width:390px) { .return-panel { padding:1.5rem; } }
</style>
