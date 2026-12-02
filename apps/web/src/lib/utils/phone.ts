export { normalizeArgentineWhatsAppPhone } from '$lib/utils/communication-phone';

export const normalizePhoneE164 = (value?: string | null) => {
	const digits = String(value ?? '').replace(/\D/g, '');
	if (!digits) return null;
	if (digits.startsWith('00')) return `+${digits.slice(2)}`;
	if (digits.startsWith('549')) return `+${digits}`;
	if (digits.startsWith('54')) return `+549${digits.slice(2)}`;
	if (digits.length === 10) return `+549${digits}`;
	return `+${digits}`;
};

export const normalizePhoneRaw = (value?: string | null) => {
	const trimmed = String(value ?? '').trim();
	return trimmed || null;
};

export const isLikelyPhoneE164 = (value?: string | null) => {
	const normalized = normalizePhoneE164(value);
	if (!normalized) return false;
	const digits = normalized.replace(/\D/g, '');
	return digits.length >= 8 && digits.length <= 15;
};

// Características argentinas de tres cifras (ENACOM). La de Buenos Aires (11) tiene dos y el
// resto, cuatro: con eso alcanza para separar característica y número sin una base pesada.
const THREE_DIGIT_AREA_CODES = new Set([
	'220', '221', '223', '230', '236', '237', '249', '260', '261', '263', '264', '266', '280',
	'291', '294', '297', '298', '299', '336', '341', '342', '343', '345', '348', '351', '353',
	'358', '362', '364', '370', '376', '379', '380', '381', '383', '385', '387', '388'
]);

const groupLocalNumber = (local: string) =>
	local.length === 8 ? `${local.slice(0, 4)}-${local.slice(4)}`
		: local.length === 7 ? `${local.slice(0, 3)}-${local.slice(3)}`
			: `${local.slice(0, 2)}-${local.slice(2)}`;

const formatNationalNumber = (national: string) => {
	const areaLength = national.startsWith('11') ? 2 : THREE_DIGIT_AREA_CODES.has(national.slice(0, 3)) ? 3 : 4;
	return `${national.slice(0, areaLength)} ${groupLocalNumber(national.slice(areaLength))}`;
};

/**
 * El teléfono del consultorio como lo lee una persona: «+54 9 342 504-8209» (UX-016). Sólo
 * reconoce números argentinos completos; cualquier otro valor se devuelve igual, sin espacios
 * sobrantes, para no perder ni inventar dígitos.
 */
export const formatPhoneForDisplay = (value?: string | null) => {
	const trimmed = String(value ?? '').trim();
	if (!/^\+?[\d\s().-]+$/.test(trimmed)) return trimmed;
	const digits = trimmed.replace(/\D/g, '');
	const international = trimmed.startsWith('+') || (digits.startsWith('54') && digits.length >= 12);
	if (!international) return digits.length === 10 ? formatNationalNumber(digits) : trimmed;
	if (!digits.startsWith('54')) return trimmed;
	const rest = digits.slice(2);
	const mobile = rest.startsWith('9') && rest.length === 11;
	const national = mobile ? rest.slice(1) : rest;
	if (national.length !== 10) return trimmed;
	return `+54 ${mobile ? '9 ' : ''}${formatNationalNumber(national)}`;
};
