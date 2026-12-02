import { normalizeArgentineWhatsAppPhone } from '$lib/utils/phone';
import { buildWaMeUrl } from '$lib/utils/whatsapp';

type PracticeRow = { name: unknown; whatsapp_contact_enabled: unknown; whatsapp_phone: unknown } | null | undefined;

/**
 * Los datos públicos del consultorio para la página de error del paciente (UX-024): su nombre, volver
 * a su reserva y su WhatsApp, sólo si lo habilitó y el número se puede abrir.
 */
export const practiceForErrorPage = (business: PracticeRow, publicKey: string): App.Error['practice'] => {
	const name = typeof business?.name === 'string' ? business.name.trim() : '';
	if (!business || !name) return undefined;
	const phone =
		business.whatsapp_contact_enabled === true && typeof business.whatsapp_phone === 'string'
			? normalizeArgentineWhatsAppPhone(business.whatsapp_phone)
			: null;
	return {
		name,
		bookingUrl: `/embed/v1/${publicKey}`,
		whatsappUrl: phone ? buildWaMeUrl(phone, '') : null
	};
};
