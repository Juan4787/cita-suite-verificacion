# Catálogo único de correos al paciente

**Fuente única de verdad** sobre los correos automáticos que Cita Suite envía a pacientes en nombre de cada consultorio (creado el 27 de noviembre de 2026, Lote 0 del [plan de implementación](../../docs/plans/entrega-natalia-implementacion.md#64-documentación-al-día-obligatoria-y-parte-de-la-aprobación-de-cada-lote)). Los demás documentos remiten aquí en lugar de repetir la lista.

---

## 1. Principios de identidad, privacidad y entrega

- **Identidad del consultorio:** nombre, logo (si existe y empieza con `https://`), remitente verificado `turnos@<subdominio>.cita-suite.com.ar` y pie con datos del consultorio. Nunca nombra a Cita Suite en el asunto, el preencabezado ni el cuerpo.
- **Privacidad clínica:** nunca incluye la prestación, el profesional ni datos de salud en asunto, preencabezado, cuerpo ni adjuntos. Un solo destinatario por correo, sin copias.
- **Sin dirección de respuesta:** los correos no llevan cabecera `Reply-To` y su pie aclara «Este correo es automático y no recibe respuestas.». Ningún texto de la aplicación pide al paciente responder un correo.
- **Modalidad estricta (D1) y enlace de videollamada (P7):**
  - En turnos **presenciales** (`modality !== 'video'`): se muestran dirección física, indicaciones para llegar (`business.address_instructions`), enlace «Cómo llegar» (`business.maps_url`) y dirección en el pie. Nunca se muestran indicaciones online.
  - En turnos **virtuales** (`modality === 'video'`): se muestran «Modalidad: virtual» y las indicaciones vigentes de la consulta online (`private.appointment_management_snapshot` resuelve primero `booking_integrations.video_instructions` vigente y usa `appointment_booking_contexts.video_instructions_snapshot` sólo como respaldo histórico si aquél está vacío, migración #172). Nunca se muestran dirección física, indicaciones para llegar ni enlace «Cómo llegar».
  - Cuando esas indicaciones contienen direcciones `https://` válidas, `appointment-email-content.ts` (mediante `splitTextWithHttpsLinks` en `apps/web/src/lib/utils/safe-links.ts`) las convierte en enlaces clicables escapando todo HTML y descartando esquemas inseguros (`http://`, `javascript:`, `data:`), y agrega la aclaración: «Si cambia el enlace de conexión, el enlace vigente está siempre en la página de tu turno.» (únicamente en correos virtuales no cancelados con indicaciones cargadas).
- **Enlace de baja (D2):** cada correo lleva cabecera `List-Unsubscribe` / `List-Unsubscribe-Post: List-Unsubscribe=One-Click` y un enlace al pie hacia `/correo/baja/[token]`. Abrir la página por `GET` nunca da de baja (protección ante escáneres); sólo el `POST` registra la supresión en `private.email_suppressions`.
  - Si el enlace está vencido y todavía identifica a un consultorio activo (`public.get_email_unsubscribe_state`), la página indica pedir la baja por WhatsApp o por teléfono y muestra únicamente los datos de contacto públicos habilitados de ese consultorio (`public_contact_enabled` / `whatsapp_contact_enabled`).
  - Si el enlace es inválido o el consultorio no está activo, muestra un texto general sin revelar ningún consultorio ni datos de contacto.

---

## 2. Tipos de correo, condiciones de disparo y contenido

Todos los correos se construyen en `apps/web/src/lib/server/integrations/public/appointment-email-content.ts` a partir del snapshot leído al reclamar el trabajo (`private.appointment_management_snapshot` vía `public.claim_appointment_email_batch`), y se planifican en `private.plan_appointment_email_work`.

| Propósito (`purpose`) | Cuándo se genera y sale | Cuándo NO sale / se descarta | Bloques mostrados | Botones y enlaces |
|---|---|---|---|---|
| `booking_receipt` (comprobante de reserva) | Al crear un turno activo (`reserved`, `confirmed`, `reschedule_requested`) con remitente listo e interruptor global encendido; o al agregar/corregir el correo de un paciente con turnos futuros sin comprobante vigente (`patient_email_contact_events`). Vence a las 24 h o al comenzar el turno. | Interruptor global o del consultorio apagado; remitente no listo; turno cancelado, iniciado o con `schedule_revision` reemplazada; sin correo, correo inválido o suprimido. | Estado del turno, fecha y hora local, modalidad/ubicación según D1, bloque de seña pendiente (si `deposit.status = 'pending'`, con monto, fecha límite y datos de transferencia). | «Ver mi turno», «Reprogramar» (si `can_reschedule` y `show_reschedule`), «Cancelar» (si `can_cancel` y `show_cancel`), «Agregar a mi calendario» (`.ics`), «Cómo llegar» (sólo presencial con mapa) y enlace de baja. |
| `reschedule_receipt` (comprobante de cambio) | Al cambiar `starts_at`/`ends_at` de un turno activo con remitente listo e interruptor global encendido. Sube `schedule_revision` y actualiza `schedule_changed_at`. Vence a las 24 h o al comenzar el turno. | Mismas exclusiones que `booking_receipt`. | Igual que `booking_receipt`, más aviso de actualizar el archivo `.ics` si se guardó manualmente (Google Calendar conectado se actualiza solo). | Igual que `booking_receipt`, con `?desde=<schedule_revision>`. |
| `cancellation_receipt` (comprobante de cancelación) | Al pasar un turno activo a `cancelled` con remitente listo e interruptor global encendido. Vence a las 24 h. | Interruptor global o del consultorio apagado; remitente no listo; turno dejó de estar `cancelled`; sin correo, inválido o suprimido. | Aviso de turno cancelado con fecha y hora original, y aviso de quitar el evento del calendario. Nunca muestra detalles de lugar/indicaciones ni bloque de seña. | Sólo «Reservar otro turno» si `new_booking_allowed = true`, más enlace de baja. Nunca lleva enlace de gestión, «Cancelar», «Reprogramar», `.ics` ni «Cómo llegar». |
| `deposit_request` (pedido de seña) | Si existe un requisito de seña vigente `pending` creado tras activar `email_producer_enabled`, la seña sigue `pending` sin vencer y no hubo un `booking_receipt`/`reschedule_receipt` no descartado para esa `schedule_revision`. Vence al vencer la seña o empezar el turno. | Si la seña ya fue pagada, eximida o vencida; si ya existía comprobante de esa revisión; o por cualquiera de los cortes generales. | Igual que `booking_receipt` con bloque de seña pendiente. | Igual que `booking_receipt`. |
| `reminder_72h` (recordatorio de 72 h) | Al abrirse su ventana de 30 minutos (`starts_at - 72 h <= now < starts_at - 72 h + 30 min`), si `schedule_changed_at < starts_at - 72 h` y se cumple `private.appointment_email_reminder_eligible`. | Si el turno se creó o movió dentro de las 72 h; si venció la ventana de 30 min; si un comprobante de la misma revisión y contacto fue aceptado en los 30 min previos (`covered_by_receipt`); o por cortes generales. | Igual que `booking_receipt` (incluyendo seña si sigue pendiente). | Igual que `booking_receipt`. |
| `reminder_24h` (recordatorio de 24 h) | Al abrirse su ventana de 30 minutos (`starts_at - 24 h <= now < starts_at - 24 h + 30 min`), si `schedule_changed_at < starts_at - 24 h` y se cumple `private.appointment_email_reminder_eligible`. | Mismas condiciones que `reminder_72h` con anticipación de 24 h. | Igual que `booking_receipt` (incluyendo seña si sigue pendiente). | Igual que `booking_receipt`. |

---

## 3. Cómo se corta el envío

Un correo no sale si se cumple cualquiera de estas condiciones (evaluadas en base de datos antes de reclamar y/o planificar):

1. **Interruptor global apagado:** `private.appointment_management_runtime.email_producer_enabled = false`, o pausa operativa vigente (`email_paused_until > now`), o cupo diario agotado (`email_daily_limit - email_daily_reserve`).
2. **Remitente no listo:** `private.email_sender_ready(business_id) = false` (requiere fila en `private.business_email_senders` con `domain_state = 'verified'` y `sending_domain is not null`). Sin remitente listo no se exigen correos al reservar ni se crean eventos/entregas muertas.
3. **Preferencia del consultorio apagada:** `public.appointment_email_policies.email_enabled = false`.
4. **Contacto ausente o inválido:** `private.appointment_email_contact(business_id, appointment_id)` devuelve correo vacío o fuera de formato.
5. **Supresión activa (`private.email_suppressions` con `lifted_at is null`):** baja voluntaria (`unsubscribe`), rebote permanente (`hard_bounce`) o queja de spam (`complaint`), siempre acotada al par `(business_id, email_normalized)`.

---

## 4. Cobertura del recordatorio por correo en «Recordatorios» y Agenda (D3)

La lista «Turnos para recordar» (`/odonto/recordatorios`) y el aviso de turnos de mañana de `/odonto/agenda` comparten una única definición en la base de datos con el planificador de correos:

- **`private.appointment_email_channel_ready(business_id, appointment_id)`:** interruptor global encendido, `email_enabled = true`, remitente verificado, contacto con correo válido y sin supresión activa.
- **`private.appointment_email_reminder_eligible(business_id, appointment_id, lead, now)`:** usada tanto por `private.plan_appointment_email_work` como por la lista de recordatorios. Exige turno activo futuro, `schedule_changed_at < starts_at - lead`, `now < least(starts_at - lead + 30 min, starts_at)` y canal listo.
- **`private.appointment_email_receipt_covers_due(...)`:** usada tanto por `public.claim_appointment_email_batch` (`covered_by_receipt`) como por la lista de recordatorios. Comprueba si un `booking_receipt` o `reschedule_receipt` de la misma `schedule_revision`, paciente y `contact_revision` quedó `accepted`/`delivered` desde `due_at - 30 min` en adelante.
- **`private.appointment_email_reminder_24h_covered(business_id, appointment_id, now)`:** considera cubierto un turno activo futuro sólo si:
  1. ya existe `reminder_24h` de la `schedule_revision` vigente en `accepted`/`delivered` (mismo paciente y `contact_revision`), o `sending` con lease vigente, o `pending`/`retry` sin vencer con canal listo; **o**
  2. todavía no existe `reminder_24h` para esa revisión y `appointment_email_reminder_eligible(..., '24 hours', now)` es verdadero; **o**
  3. un comprobante reciente cumple `appointment_email_receipt_covers_due(..., starts_at - 24 h)`.
- Si la entrega falla (`failed`), rebota (`bounced`), recibe queja (`complained`), queda en comprobación (`uncertain`) o vence sin salir (`discarded:expired` o `expires_at <= now` o ventana de 30 min superada sin fila), **deja de contar** y el turno vuelve a la lista manual y al contador de la agenda.
- **Acceso autenticado:** la app consulta `public.list_appointment_email_reminder_coverage(p_business_id, p_appointment_ids, p_now)` con la sesión del usuario (`authenticated`), que exige rol `owner`, `admin` o `reception` con operación comercial vigente y aísla por `p_business_id`. Si falla la consulta, la app falla en cerrado (no oculta ni duplica).

---

## 5. Pruebas que cubren este catálogo

- **Unitarias de contenido y despacho:** `apps/web/src/lib/server/integrations/public/appointment-email-content.test.ts` (incluye D1 en los 6 tipos y ambas modalidades, y P7 con enlace Meet `https://` clicable, escape HTML y aclaración de enlace vigente), `apps/web/src/lib/utils/safe-links.test.ts`, `appointment-email.test.ts`, `zoho-email.test.ts`, `patient-action-context.test.ts`.
- **Página de baja (D2):** `apps/web/src/routes/correo/baja/[token]/unsubscribe.server.test.ts` y `page.client.test.ts`; E2E `apps/web/e2e/email-public-routes.spec.ts`.
- **Cobertura en Recordatorios y Agenda (D3):** `apps/web/src/lib/server/scheduling/public/reminders.test.ts`, `apps/web/src/routes/odonto/recordatorios/recordatorios.server.test.ts`, `apps/web/src/routes/odonto/recordatorios/page.client.test.ts`, `apps/web/src/routes/odonto/agenda/agenda-day.server.test.ts`; E2E `apps/web/e2e/reminder-email-coverage.spec.ts`.
- **Enlace virtual en correos y `/turno/[token]` (P7):** `apps/web/src/lib/components/appointments/PublicAppointmentPage.client.test.ts`, `apps/web/e2e/entrega-natalia-lote1.spec.ts`.
- **Base de datos (pgTAP y concurrencia):** `supabase/tests/appointment_email_delivery.sql`, `supabase/tests/appointment_email_operations.sql`, `supabase/tests/entrega_natalia_lote0.sql` (D1, D2, D3, roles y paridad planificador/lista), `supabase/tests/entrega_natalia_lote1.sql` (P6 horizonte 1–365, P7 enlace vigente en `appointment_management_snapshot`, P9 correo en contacto público), `supabase/tests/run_appointment_email_concurrency.sh`.
