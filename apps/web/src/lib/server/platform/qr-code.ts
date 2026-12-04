import { encode } from 'uqr';

// Zona de silencio del estándar QR: cuatro módulos claros alrededor del código. Sin ella, la cámara puede no
// encontrarlo cuando la tarjeta que lo rodea tiene otro color, como en el modo oscuro.
export const QR_QUIET_ZONE_MODULES = 4;

export type QrCodeSvg = {
	// Lado del dibujo en módulos, zona de silencio incluida: el viewBox del SVG.
	size: number;
	// Un único trazado con todos los módulos oscuros.
	path: string;
};

// El código QR de un texto como un trazado SVG: cada tramo horizontal de módulos oscuros es un rectángulo. Se arma
// en el servidor, así el navegador no descarga la biblioteca. Corrección de errores media: recupera hasta un 15 %
// del código, que alcanza para una pantalla con reflejos sin agrandar mucho el dibujo.
export const qrCodeSvg = (text: string): QrCodeSvg => {
	const { data, size } = encode(text, { ecc: 'M', border: 0 });
	const parts: string[] = [];
	for (let y = 0; y < size; y += 1) {
		let x = 0;
		while (x < size) {
			if (!data[y][x]) {
				x += 1;
				continue;
			}
			let run = 1;
			while (x + run < size && data[y][x + run]) run += 1;
			parts.push(`M${x + QR_QUIET_ZONE_MODULES} ${y + QR_QUIET_ZONE_MODULES}h${run}v1h-${run}z`);
			x += run;
		}
	}
	return { size: size + 2 * QR_QUIET_ZONE_MODULES, path: parts.join('') };
};
