// Títulos que no forman parte del nombre: «Dra. Natalia Frutos» es «NF», nunca «DR» (UX-016).
const TITLES = new Set([
	'dr', 'dra', 'dres', 'lic', 'lica', 'licda', 'od', 'odont', 'prof', 'profa', 'mg', 'mgter',
	'ing', 'klgo', 'klga', 'kinesiol', 'psic', 'nutr', 'tec', 'sr', 'sra', 'srta'
]);

/** Hasta dos iniciales de un nombre de consultorio o de profesional, sin títulos ni signos. */
export const initialsFor = (name?: string | null) => {
	const words = String(name ?? '')
		.replace(/\([^)]*\)/g, ' ')
		.split(/\s+/)
		.map((word) => word.replace(/[^\p{L}\p{N}]/gu, ''))
		.filter(Boolean);
	const named = words.filter((word) => !TITLES.has(word.toLowerCase()));
	const source = named.length ? named : words;
	return source
		.slice(0, 2)
		.map((word) => word.charAt(0).toLocaleUpperCase('es-AR'))
		.join('');
};
