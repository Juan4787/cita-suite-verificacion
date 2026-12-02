/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { attentionPulse, ATTENTION_PULSE_CLASS } from './attention-pulse';

// Reglas aprobadas por Juan el 1 de diciembre de 2026 (docs/plans/diseno-seccion-recordatorios.md, sección 7):
// un pulso 0,8 s después de que la tarjeta queda visible, a lo sumo otro a los 6 s, nunca después de un toque,
// nunca con movimiento reducido y nunca mientras la condición no lo habilita.

type Observed = { callback: IntersectionObserverCallback; disconnected: boolean };
let observers: Observed[] = [];
let reducedMotion = false;

const show = (ratio = 1) => {
	for (const observer of observers) {
		if (observer.disconnected) continue;
		observer.callback([{ isIntersecting: ratio > 0, intersectionRatio: ratio } as IntersectionObserverEntry], {} as IntersectionObserver);
	}
};

const setup = (enabled = true) => {
	const card = document.createElement('section');
	card.dataset.reminderCard = '';
	const button = document.createElement('button');
	card.append(button);
	document.body.append(card);
	const action = attentionPulse(button, { enabled });
	return { card, button, action };
};

const pulses = (button: HTMLElement, added: string[]) => added.filter((name) => name === ATTENTION_PULSE_CLASS).length;

beforeEach(() => {
	vi.useFakeTimers();
	observers = [];
	reducedMotion = false;
	vi.stubGlobal(
		'IntersectionObserver',
		class {
			private entry: Observed;
			constructor(callback: IntersectionObserverCallback) {
				this.entry = { callback, disconnected: false };
				observers.push(this.entry);
			}
			observe() {}
			disconnect() {
				this.entry.disconnected = true;
			}
		}
	);
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') && reducedMotion }));
});

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	document.body.replaceChildren();
});

const track = (button: HTMLElement) => {
	const added: string[] = [];
	const original = button.classList.add.bind(button.classList);
	button.classList.add = (...names: string[]) => {
		added.push(...names);
		original(...names);
	};
	return added;
};

describe('attentionPulse', () => {
	it('pulsa una vez al quedar visible y otra a los 6 segundos, nunca más', () => {
		const { button } = setup();
		const added = track(button);
		vi.advanceTimersByTime(5_000);
		expect(pulses(button, added)).toBe(0);
		show(0.6);
		vi.advanceTimersByTime(799);
		expect(pulses(button, added)).toBe(0);
		vi.advanceTimersByTime(1);
		expect(pulses(button, added)).toBe(1);
		vi.advanceTimersByTime(6_000);
		expect(pulses(button, added)).toBe(2);
		show(1);
		vi.advanceTimersByTime(60_000);
		expect(pulses(button, added)).toBe(2);
	});

	it('no pulsa si la tarjeta se ve menos que el 60 %', () => {
		const { button } = setup();
		const added = track(button);
		show(0.3);
		vi.advanceTimersByTime(10_000);
		expect(pulses(button, added)).toBe(0);
	});

	it('un toque en la tarjeta detiene el segundo pulso y quita el halo', () => {
		const { card, button } = setup();
		const added = track(button);
		show(1);
		vi.advanceTimersByTime(800);
		expect(pulses(button, added)).toBe(1);
		card.dispatchEvent(new Event('pointerdown'));
		expect(button.classList.contains(ATTENTION_PULSE_CLASS)).toBe(false);
		vi.advanceTimersByTime(10_000);
		expect(pulses(button, added)).toBe(1);
	});

	it('con movimiento reducido no pulsa nunca', () => {
		reducedMotion = true;
		const { button } = setup();
		const added = track(button);
		show(1);
		vi.advanceTimersByTime(10_000);
		expect(pulses(button, added)).toBe(0);
	});

	it('deshabilitado no pulsa, y deshabilitarlo después corta lo pendiente', () => {
		const disabled = setup(false);
		const addedDisabled = track(disabled.button);
		show(1);
		vi.advanceTimersByTime(10_000);
		expect(pulses(disabled.button, addedDisabled)).toBe(0);

		document.body.replaceChildren();
		observers = [];
		const later = setup(true);
		const added = track(later.button);
		show(1);
		later.action.update({ enabled: false });
		vi.advanceTimersByTime(10_000);
		expect(pulses(later.button, added)).toBe(0);
	});

	it('sin IntersectionObserver no hace nada ni falla', () => {
		vi.stubGlobal('IntersectionObserver', undefined);
		const { button } = setup();
		const added = track(button);
		vi.advanceTimersByTime(10_000);
		expect(pulses(button, added)).toBe(0);
	});
});
