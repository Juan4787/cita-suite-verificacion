/**
 * El único movimiento de llamada de atención de la app (decisión de Juan del 1 de diciembre de 2026,
 * docs/plans/diseno-seccion-recordatorios.md, sección 7): un pulso breve del botón principal cuando su
 * tarjeta queda visible, repetido como máximo una vez más a los 6 segundos, y nunca después de que la
 * persona toque algo en la tarjeta. Sin movimiento con `prefers-reduced-motion` (además de la regla
 * global de `app.css`) ni cuando la condición no lo habilita, por ejemplo con una seña pendiente.
 */
export const ATTENTION_PULSE_CLASS = 'ux-attention-pulse';

const FIRST_DELAY_MS = 800;
const SECOND_DELAY_MS = 6_000;
const MAX_PULSES = 2;
const VISIBLE_RATIO = 0.6;

export const attentionPulse = (node: HTMLElement, params: { enabled: boolean }) => {
	let enabled = params.enabled;
	let count = 0;
	let stopped = false;
	let timer: ReturnType<typeof setTimeout> | null = null;
	let observer: IntersectionObserver | null = null;
	const card = node.closest<HTMLElement>('[data-reminder-card]') ?? node;

	const reducedMotion = () =>
		typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const clear = () => {
		if (timer !== null) clearTimeout(timer);
		timer = null;
	};
	const stop = () => {
		stopped = true;
		clear();
		observer?.disconnect();
		observer = null;
		node.classList.remove(ATTENTION_PULSE_CLASS);
		card.removeEventListener('pointerdown', stop);
		card.removeEventListener('keydown', stop);
	};
	const onAnimationEnd = () => node.classList.remove(ATTENTION_PULSE_CLASS);
	const pulse = () => {
		if (stopped || !enabled || count >= MAX_PULSES || reducedMotion()) return;
		count += 1;
		node.classList.remove(ATTENTION_PULSE_CLASS);
		// Reinicia la animación si la clase quedó de un pulso anterior.
		void node.offsetWidth;
		node.classList.add(ATTENTION_PULSE_CLASS);
	};

	if (typeof IntersectionObserver === 'function') {
		observer = new IntersectionObserver(
			(entries) => {
				if (stopped || !enabled) return;
				if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= VISIBLE_RATIO)) return;
				observer?.disconnect();
				observer = null;
				timer = setTimeout(() => {
					pulse();
					timer = setTimeout(pulse, SECOND_DELAY_MS);
				}, FIRST_DELAY_MS);
			},
			{ threshold: [VISIBLE_RATIO] }
		);
		observer.observe(card);
	}
	card.addEventListener('pointerdown', stop);
	card.addEventListener('keydown', stop);
	node.addEventListener('animationend', onAnimationEnd);

	return {
		update(next: { enabled: boolean }) {
			enabled = next.enabled;
			if (!enabled) stop();
		},
		destroy() {
			stop();
			node.removeEventListener('animationend', onAnimationEnd);
		}
	};
};
