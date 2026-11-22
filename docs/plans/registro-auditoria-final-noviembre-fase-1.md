# Registro de la auditoría final de noviembre, fase 1

Acompaña al [plan de la fase 1](auditoria-final-noviembre-fase-1.md), que manda: su sección 0 tiene el punto exacto y el paso siguiente.

**Cómo se usa este registro:**
- **Bitácora:** sólo crece hacia abajo. Nunca se reescribe lo ocurrido; una corrección se agrega como entrada nueva.
- **Hallazgos, pendientes, cobertura y tablas de comparación:** se actualizan en su lugar.
- **Formatos:** los de la sección 8 del plan.
- **Repositorio público:** nunca se escriben datos personales, secretos ni el detalle explotable de una falla de seguridad (plan, sección 5.6). La evidencia queda en `.verification/auditoria-final-noviembre-fase-1/`, que es privada.

## Hallazgos críticos

Se anotan acá apenas aparecen, con su corrección propuesta, y se sigue trabajando.

Ninguno.

## Resumen para Juan

**Veredicto de la fase 1 (sección 9 del plan): `Listo con condiciones`.**

*(Este veredicto cubre **únicamente lo auditado en la fase 1** y **no cubre lo pendiente de fase 2**: remitente propio y correos reales de Natalia, lectura visual de la casilla `citasuite@gmail.com`, dispositivos físicos no probados, DNS `SPF`/`DMARC` de `cita-suite.com.ar`, límites/plantillas internas del panel de Supabase, restauración completa con clave privada de Drive ni definiciones comerciales pendientes de Natalia).*

Se ejecutaron de punta a punta los 12 bloques (`B0` a `B11`) entre las `03:01` y las `13:50` hora argentina del **19 de noviembre de 2026** (`06:01–16:50 UTC`), sin tocar código productivo, migraciones, secretos ni configuración real de `Dra Natalia Frutos`:

- **Estado final de producción:** `Dra Natalia Frutos` conserva exactamente su línea base inicial (`configSha256` `b8ed8cd6780bea7262024a2410ebf1e39fe4ca102c0b9d53fc05fd4501ffe1f5` idéntico antes, después de B7.2 y al cierre en `foto-natalia-final.json`, con `0` diferencias en `78` tablas y almacenamiento); los `3` turnos marcados en Ramírez fueron cancelados antes de empezar (`0` entregas pendientes y `0` supresiones para `citasuite@gmail.com`); y `Gemelo AF1 — no usar` quedó con su reserva pública apagada, `0` binarios en Storage, `0` datos sintéticos internos, sesiones revocadas y estado **Archivado** desde `/odonto/maestro`.
- **Hallazgos (`20` en total):** **`0` críticos**, **`1` alto** (`AF1-001`), **`6` medios** (`AF1-002`, `AF1-003`, `AF1-004`, `AF1-010`, `AF1-014`, `AF1-018`) y **`13` bajos** (`AF1-005`–`AF1-009`, `AF1-011`–`AF1-013`, `AF1-015`–`AF1-017`, `AF1-019`, `AF1-020`).
- **Pendientes externos (`6`):** `AF1-P01` a `AF1-P06`.

El detalle completo por bloque, cada corrección propuesta, la lista de las `5` cuentas sintéticas retenidas por llaves foráneas (`sin consultorio activo`), las decisiones para Juan y la propuesta ordenada de fase 2 están en el [informe final](#informe-final) abajo.

## Cobertura

Marcas posibles:
- `[ ]` sin hacer;
- `[~]` en curso;
- `[x]` hecho, con evidencia enlazada en la bitácora;
- `[!]` pendiente, con su identificador.

### B0. Preparación
- [x] B0.1 Sesión, orden de Juan copiada y datos comparados con el estado vigente
- [x] B0.2 Carpeta de evidencia
- [x] B0.3 Conexión a la base por el puerto 6543
- [x] B0.4 Inventario del esquema
- [x] B0.5 Herramientas de foto y limpieza, probadas en el gemelo (`foto-consultorio.mjs` probada en B0.8; `limpiar-pruebas.mjs` probada y verificada en gemelo al cerrar B6 antes de B7.2)
- [x] B0.6 Foto previa del consultorio de Natalia
- [x] B0.7 Gemelo creado, con dueña y plan pagado aparte
- [x] B0.8 Gemelo comprobado

### B1. Configuración real de Natalia
- [x] B1.1 Lectura completa de su configuración
- [x] B1.2 Comparación con lo acordado
- [x] B1.3 Turnero como paciente
- [x] B1.4 Restos de pruebas anteriores
- [x] B1.5 Vencimiento del plan y Mercado Pago oculto
- [x] B1.6 Qué pasa hoy con el correo de un turno suyo

### B2. Producción en su camino
- [x] B2.1 Cloudflare: versión, secretos, variables y cron
- [x] B2.2 Tareas programadas
- [x] B2.3 Zoho: cuenta, crédito, aviso de vencimiento y aviso de rebotes
- [x] B2.4 Supabase: confirmación obligatoria del correo
- [x] B2.5 Copias de seguridad (ensayo `44473588567` en `Juan4787/cita-suite-respaldos` completado en `success`)
- [x] B2.6 Dominio
- [x] B2.7 Encabezados y redirecciones
- [x] B2.8 Exposición de la base

### B3. Su web
- [x] B3.1 Árbol de GitHub exportado
- [x] B3.2 Archivos publicados contra GitHub
- [x] B3.3 Indexación
- [x] B3.4 Enlaces e integración
- [x] B3.5 Contenido contra el turnero

### B4. GitHub: Firefox y WebKit
- [x] B4.1 Sin corridas en espera
- [x] B4.2 Firefox lanzado (corrida: `44474284831`, `verify/pagador-f147d127`, `artifact_run=44442536738`)
- [x] B4.3 Firefox analizado (`83/83 passed`, `0` reintentos, `0` skipped)
- [x] B4.4 WebKit ejecutado y analizado (`44477462888`, `verify/pagador-f147d127`, `artifact_run=44442536738`: `81` passed, `2` skipped documentadas en Linux WebKit, `0` fallos/reintentos)

### B5. Lectura completa del código y de la base
- [x] Reserva pública
- [x] Página del turno y autogestión
- [x] Agenda y turnos
- [x] Pacientes e identidad
- [x] Historia clínica y archivos
- [x] Seguimientos y horarios liberados
- [x] Configuración
- [x] Equipo e invitaciones
- [x] Exportación
- [x] Acceso y plan
- [x] Correo
- [x] Ingreso y sesión
- [x] Tareas internas
- [x] Textos por rubro

### B6. El gemelo
- [x] B6.1 Configuración cargada como dueña
- [x] B6.2 Configuración comparada con la de Natalia
- [x] B6.3 Equipo e invitaciones, incluido el caso de las prestaciones genéricas
- [x] B6.4 Identificadores en escrituras vivas

### B7. Recorridos completos
- [x] B7.1 Matriz de pantallas: Chromium completo (`888 + 24` Paso-5, `0` desbordes/fallos en Cita Suite)
- [x] B7.1 Matriz de pantallas: Firefox (`222` combinac., `0` desbordes/contraste/JS en Cita Suite)
- [x] B7.1 Matriz de pantallas: WebKit (`222` combinac., `0` desbordes/contraste/JS en Cita Suite)
- [x] B7.2.1 Efectos secundarios revisados antes de reservar (`sender_verified=false`, GCal=0, WhatsApp=false, push staff=0)
- [x] B7.2.2 Reservas anotadas en escrituras vivas (`AF Uno` y `AF Dos`, fechas `>= 2026-12-07`, antes de crear)
- [x] B7.2.3 Recorrido del paciente desde su web (`https://natalia-frutos.vercel.app/` -> `AF Uno` presencial `.ics`/push/reprogramar/cancelar y `AF Dos` virtual)
- [x] B7.2.4 Limpieza: ensayo y aplicación (`limpiar-pruebas.mjs`, 1 transacción, `backToBaseline: true`)
- [x] B7.2.5 Foto posterior igual a la previa (`configSha256` `b8ed8cd6...` idéntico, `0` diffs en `78` tablas) y turnero idéntico (`24/24` respecto a `B1.3`)
- [x] B7.3 La dueña en el gemelo
- [x] B7.4 Cada rol en el gemelo
- [x] B7.5 Ingreso y sesión
- [x] B7.6 iPhone real con BrowserStack

### B8. Reglas que se tienen que cumplir siempre
- [x] R1 Aislamiento
- [x] R2 Un horario, un turno
- [x] R3 Cambios de estado válidos
- [x] R4 Correos exactos (bloqueo sin remitente, índices únicos y productor; envío vivo con remitente verificado se cierra en B9)
- [x] R5 Acceso coherente con el plan
- [x] R6 Horario de Buenos Aires
- [x] R7 Datos clínicos
- [x] R8 Gestión del paciente
- [x] R9 Exportación

### B9. Correos de punta a punta, en Ramírez
- [x] B9.1 Regla y remitente de Ramírez
- [x] B9.2 Comprobante
- [x] B9.3 Recordatorios de 72 y 24 horas
- [x] B9.4 Reprogramación, cancelación y baja
- [x] B9.5 Contenido con los datos de Natalia
- [x] B9.6 Limpieza
- [!] B9.7 Pendientes de la casilla y del remitente de Natalia (`AF1-P05`, `AF1-P06`)

### B10. Seguridad
- [x] B10.1 Matriz de permisos
- [x] B10.2 Formularios desde otro sitio
- [x] B10.3 Contenido malicioso
- [x] B10.4 Archivos clínicos
- [x] B10.5 Abuso de la reserva pública
- [x] B10.6 Secretos y datos personales en la historia de los repositorios
- [x] B10.7 Bibliotecas de terceros
- [x] B10.8 Registros sin datos personales

### B11. Cierre
- [x] B11.1 Limpieza y gemelo archivado
- [x] B11.2 Escrituras vivas limpias
- [x] B11.3 Informe final
- [x] B11.4 Documentos actualizados y sin contradicciones
- [x] B11.5 Commit, subida y comprobación de sincronización
- [x] B11.6 Mensaje final a Juan

## Configuración de Natalia contra lo acordado (B1.2)

| Punto | Acordado | En producción | Coincide |
|---|---|---|---|
| Nombre del consultorio | «Consultorio Natalia Frutos» (1-nov); la usuaria lo renombró | `Dra Natalia Frutos`; `slug_follows_name: false` (cambio propio del 4-nov) | Parcial (`AF1-006`) |
| Dirección de reserva (`slug`) | `natalia-frutos` sin redirecciones heredadas | `natalia-frutos`; `slugAliases: []` | Sí |
| Rubro (`industry`) | Medicina (`medicine`, completado el 1-nov) | `medicine` | Sí |
| Teléfono, dirección, mapa y WhatsApp | Faltaban en `pendientes-vigentes.md` §2; WhatsApp comercial cargado el 1-nov | `phone`, `address` (`addressInstructionsLength: 11`), `maps_url`, `whatsapp_phone` cargados; `whatsapp_contact_enabled: true`, `whatsapp_enabled: false`, `public_contact_enabled: false` (cargados por la usuaria el 4-nov) | Sí en prod; doc atrasada (`AF1-006`) |
| Profesional y especialidad | Dra. Natalia Frutos, perfil completo | `Dra. Natalia Frutos`, `profile_status: complete`, 1 usuario vinculado (`owner`, `isRealAccount: true`); especialidad `"Medica general y de familia. Especializada en medicina funcional, ortomolecular e integrativa."` | Parcial (`AF1-005`: falta tilde en «Médica») |
| Prestaciones | `Primera consulta` y `Consulta de seguimiento`, 60 min, sin precios ni buffers | Iguales nombres, 60 min, `buffer_before=0`, `buffer_after=0`, `price_label: null`, `service_price_policies: []`, `is_public: true`, `is_active: true` | Sí |
| Indicaciones al paciente y online | Detalle por obra social + instrucción provisoria online | `video_instructions` configurado; `patient_instructions` idéntico en ambos servicios empieza con «Qué traer a la consulta según tu obra social:» incluso en modalidad `video` | Parcial (`AF1-005`) |
| Horarios semanales y turnero | Presencial Lun/Mar 08:00/09:00/10:30/11:30; Mié 13:00/14:00/15:00; Jue 14:00/15:00/16:30/17:30; online Mié 16:30; Vie-Dom sin horarios | 8 reglas activas; `turnero-natalia.json` dio `24/24` controles `ok: true` para la semana del 30-nov y horizonte sólo en días `[1,2,3,4]` (`in_person`) y `[3]` (`video`) | Sí |
| Reglas de reserva (horizonte, anticipación, mismo día) | Doc (`pendientes-vigentes.md:39`) decía 60 días, sin anticipación y sin reservas el mismo día | `max_booking_days_ahead: 90`, `min_booking_notice_minutes: 60` (editados el 4-nov), `allow_same_day_booking: false`; sin embargo `/api/public/slots` ofreció hoy `firstDay: "2026-11-19"` (mismo día) | No (`AF1-001`, `AF1-006`) |
| Formulario por profesional | Pregunta obligatoria `Obra social` con 24 opciones y ayuda de token | 1 campo `choice` obligatorio (`Obra social`), 24 opciones (`Particular`..`Otra obra social`) y ayuda para token en `AMUR, Avalian, OSPAC, Sancor o Swiss Medical` | Sí |
| Integración web (`Web de Natalia Frutos`) | Integrada con `natalia-frutos.vercel.app`, tema `natalia`, presencial y Mié 16:30 online | `public_key` == `websiteKey` (`aa46a991730483b855ae11445c95b9bf`), `allowed_origins: ["https://natalia-frutos.vercel.app"]`, 9 `modality_windows` separando Mié 16:30–17:30 para `video`, `intake_schema: []` | Sí |
| Señas y precios | Apagados para Natalia | `deposit_policy: null`, `deposit_automation.enabled: false`, `service_price_policies: []` | Sí |
| Correo de turnos y remitente | Debe tener reglas listas pero sin enviar hasta configurar remitente propio en fase 2 | `email_enabled: true`, `require_email: true`, `sender_verified: false`, `emailSender: null`; 0 eventos/entregas hoy, pero al reservar exige correo sin avisar que no envía y encola entregas que caducan a las 24 h | Parcial (`AF1-002`) |
| Plan y acceso comercial | Pagado aparte por un año; Mercado Pago oculto | `access_source: "manual"`, `is_permanent: false`, `computedStatus: "active"`, `paid_until: 2027-11-02`, `mp_price_ars: null`, `mp_subscriptions: 0`; Mercado Pago oculto comprobado en UI del gemelo, pero sólo avisa 24 h antes | Parcial (`AF1-003`) |
| Equipo, archivos, calendario y avisos internos | Sólo ella como `owner`; archivos/calendario sin activar aún | 1 `owner` activo (`last_sign_in_at: 2026-11-04T11:44:15Z`), 0 invitaciones, `patient_documents_enabled: false`, 0 filas en `google_calendar_*`, `push_subscriptions` y `messaging_accounts`; `storageBudget.updated_at` al `2026-11-19T03:17:20Z` (a confirmar tarea automática en B2.2) | Sí |
| Excepciones, pacientes y turnos vs 1-nov | Limpio salvo uso propio real | 1 excepción bloqueada del 20-nov al 23-nov y 1 paciente + 1 turno `reserved` (`2026-11-04 16:30 AR`, `video`, `public_booking`, sin prefijo `PRUEBA`), todos creados en su sesión real del `2026-11-04 12:09–12:33Z`; 0 restos de pruebas | Sí |
| Título HTML inicial de `/reservar/` y `/embed/` | Mostrar el nombre del consultorio en la pestaña | SSR devuelve `<title>Cita Suite</title>` sin el nombre del consultorio | No (`AF1-004`) |

## Lectura completa del código y de la base (B5)

Revisión integral de `apps/web/src`, `packages/shared`, `apps/scheduler` y migraciones/funciones SQL (`87` archivos `pgTAP`, `293` pruebas unitarias/servidor/cliente y `42` especificaciones E2E inventariadas).

| Zona | Código y SQL inspeccionados | Reglas y supuestos clave | Cobertura automatizada y brechas | Hallazgos / estado |
|---|---|---|---|---|
| 1. Reserva pública | `reservar/[businessSlug]`, `embed/v1/[integrationKey]`, `PublicBookingFlow/Dates/Professionals/Confirmation`, `public-booking-page.ts`, `calculate.ts`, `/api/public/*`, `20261014030000` | Turnstile falla-cerrado si hay clave configurada; ventana de reserva por fechas + `minStartsAt`; `/embed/` quita `X-Frame-Options` sólo con `parent_origin`+`instance_id` válidos y corta con 403 ante origen ajeno. | `public-booking-page.server.test.ts`, `booking-embed.spec.ts`, `booking-color-mode.test.ts`, `booking_integration_foundation.sql`. Brecha: SSR `<title>`, `allow_same_day_booking` ignorado, asimetría de `public_contact_enabled` en `/catalogo`. | `AF1-001`, `AF1-004`, `AF1-010` confirmados en SQL/código; «procedimiento» entra en `AF1-011` |
| 2. Página del turno y autogestión | `turno/[token]`, `gestion/[token]`, `cancelar/`, `reprogramar/`, `confirmar/`, `correo/baja/`, `PublicAppointmentPage.svelte`, `patient-management*.ts`, `receipt-pdf-handler.ts`, `20261103050000`, `20261104030000` | Token hexadecimal de 64 caracteres con cabeceras `no-store` y `noindex`; mutaciones atómicas por RPC; documentos y Google Calendar atados al turno vigente y al límite de tasa por IP. | `patient_appointment_management_*.sql`, `patient-management*.spec.ts`, `email-public-routes.spec.ts`, `calendar-openings.server.test.ts`. Brecha: navegación cruzada real en WebKit y web de Natalia (`B4.4`, `B7.2`). | Conforme en lectura; se prueba en vivo en `B7.2`–`B7.3` |
| 3. Agenda y turnos | `agenda/+page.{server.ts,svelte}`, `mis-turnos/+page.server.ts`, `turnos/[appointmentId]/+page.server.ts`, `appointments.ts`, `staff-management.ts`, `staff-delivery.ts`, `deposits.ts`, `20261103090000` | Revalidación de membresía y acceso comercial en cada comando; `professional` limitado a sus propios turnos y enlaces; señas con registro/reversión auditada. | `agenda-*.test.ts`, `appointment-detail.server.test.ts`, `roles-agenda-regression.spec.ts`, `staff-management.spec.ts`. Brecha: uso de «procedimiento» en textos de error/agenda. | «procedimiento» consolidado en `AF1-011` |
| 4. Pacientes e identidad | `pacientes/[id]/+page.{server.ts,svelte}`, `patient-identity.ts`, `patient-permissions.ts`, `patient-list.ts`, `patient-archive.ts`, `20261018020000` | `set_patient_archive_state_safely`: para `professional` archiva sólo `professional_patient_links`, nunca el paciente global ni listas de otros profesionales; identidad normalizada antes de crear/editar. | `patient-identity.test.ts`, `patient-archive.test.ts`, `patient_archive_actor_scope.sql`, `patient-structure-ux.spec.ts`. | Sin desvíos lógicos; rótulo de exportación se anota en `AF1-011` |
| 5. Historia clínica y archivos | `clinical-entries.ts`, `clinical-files.ts`, `RadiographsPanel.svelte`, `ClinicalEntryDialog.svelte`, `PatientHistoryPanel.svelte`, `documentos/+page.svelte`, `papelera/+page.svelte`, `20260820020000`, `20261014020000`, `20261020010000` | Presupuesto de almacenamiento reservado en DB antes de subir, confirmación explícita y reconciliación periódica sin borrado automático de archivos confirmados; papelera con restauración por owner/admin. | `clinical-files.test.ts`, `clinical-files.server.test.ts`, `clinical_files_phase1.sql`, `clinical-files.spec.ts`. Brecha: `placeholder="Ej: 11-12"` y `placeholder="Ej: Panorámica inicial"` sin adaptar por `industry`, texto «restaurarla»/«Imagen restaurada». | `AF1-011` (por `industry: 'medicine'`) |
| 6. Seguimientos y horarios liberados | `seguimientos/+page.server.ts`, `recordatorios/+page.server.ts`, `follow-ups.ts`, `slot-releases.ts`, `20261021040000`, `20261030010000` | Seguimientos aislados por `business_id` y alcance de profesional con `FOR UPDATE` y guard de suscripción (`business_allows_operation`); `appointment_slot_releases` ocultable atómicamente. | `follow-ups.test.ts`, `follow-up-access.server.test.ts`, `follow_ups_database_rules.sql`, `appointment-slot-releases.spec.ts`, `seguimientos.spec.ts`. | Conforme en lectura |
| 7. Configuración | `configuracion/{+page,negocio,negocio/contacto,comunicacion,correo,senas,documentos,resena-google,ayuda,reserva-online,reserva-online/webs,whatsapp}`, `servicios/`, `profesionales/[id]/{aranceles,preguntas}`, `public-practice-settings.ts` | Concurrencia optimista (`settings_updated_at`, `revision`); asistencia activa revalidada con `user_has_active_account_assistance`; `contacto` controla `public_contact_enabled`. | `practice-settings.server.test.ts`, `email-settings.server.test.ts`, `senas-config.server.test.ts`, `google-review-settings.server.test.ts`, `assistance_business_settings.sql`. Brecha: `/catalogo` ignora `public_contact_enabled: false` (`AF1-010`) y `allow_same_day_booking` falta en UI (`AF1-001`). | `AF1-001`, `AF1-010` |
| 8. Equipo e invitaciones | `configuracion/usuarios/+page.server.ts`, `member-profile.ts`, `professional-editor.ts`, `service-editor.ts`, `professional-lifecycle.ts`, `default-services.ts`, `20260707060123`, `20260731235900`, `20261018050000` | Alta de profesional + horario + servicios + invitación en una transacción (`create_team_member_profile`); perfil pendiente queda oculto (`is_public = false`) hasta aceptar; aceptación asocia cuenta sin perder histórico. | `member-profile.test.ts`, `professional-editor.test.ts`, `professional-lifecycle.test.ts`, `default_professional_services_backfill.sql`. Brecha: `private.assign_team_default_services` crea/reactiva y publica siempre `Consulta` y `Otro servicio` (`30 min`). | `AF1-012` (a probar en gemelo en `B6.3`) |
| 9. Exportación | `exportar-datos/+page.server.ts`, `/api/odonto/exportaciones/**`, `patient-exports.ts`, `workbook.ts`, `20260827220000` | Bloqueo por `business_id` (`pg_advisory_xact_lock`), snapshot con huella digital (`dataset_fingerprint`), lectura paginada y validación de conteos en servidor; excluye archivos binarios/PDF. | `exportar-datos.server.test.ts`, `patient-exports.test.ts`, `patient_data_exports.sql`. Brecha: cabecera fija `Piezas` sin considerar `industry`. | Parte de `AF1-011` (`Piezas`) |
| 10. Acceso y plan | `commercial-access.ts`, `odonto-context.ts`, `configuracion/suscripcion/+page.{server.ts,svelte}`, `pago/procesando/+page.server.ts`, `20261103010000`, `20261118010000`, `20261118020000` | Única regla SQL (`appointment_business_allows_operation_at`); plan manual sin UI de Mercado Pago ni `expiration_notice` previa a 24 h (`AF1-003`); cobro automático fija `mp_price_ars`, suma `+1 month` y `+10d` de gracia; provisorio máx 1 día. | `suscripcion.server.test.ts`, `procesando.server.test.ts`, `mp_monthly_credit_rule.sql`, `mp_provisional_access_and_price.sql`, `commercial-lock.spec.ts`. | `AF1-003`; lógica MP 18-nov consistente |
| 11. Correo | `appointment-email.ts`, `appointment-email-content.ts`, `email-operations.ts`, `messaging.ts`, `zoho-email.ts`, `/api/zoho/webhook`, `20261106010000`, `20261109010000` | Un solo productor transaccional al crear/confirmar/reprogramar/cancelar; envío con cupo diario y firma webhook verificada; enlace de baja unificado. | `appointment-email*.test.ts`, `email-operations.test.ts`, `zoho-email.test.ts`, `appointment_email_delivery.sql`, `email-preferences.spec.ts`. Brechas: aviso 14 d Zoho (`AF1-007`) y entrega pendiente sin remitente (`AF1-002`). | `AF1-002`, `AF1-007` |
| 12. Ingreso y sesión | `login/+page.{server.ts,svelte}`, `auth/{google,callback}/+server.ts`, `confirmar-correo/+page.server.ts`, `reset/{+page.server.ts,callback/+page.svelte}`, `logout/+server.ts`, `business.ts`, `supabase/templates/recovery.html` | `logout` sólo `POST` con revocación global remota; `confirmar-correo` sin enumerar emails ni intercambiar sesión; `reset/callback` limpia el hash con `replaceState`. En `mode=login`, Google avisa aceptación tácita de términos al pie (`login/+page.svelte:256`); `/reset` delega el tope de envíos a Supabase Auth. | `login.server.test.ts`, `google.server.test.ts`, `callback.server.test.ts`, `logout.server.test.ts`, `reset.server.test.ts`, `login-register-ux.spec.ts`, `password-recovery.spec.ts`, `email-confirmation.spec.ts`. | Sin hallazgos nuevos; plantilla `recovery.html` pendiente de cotejo en panel (`AF1-P01`) |
| 13. Tareas internas | `apps/scheduler/src/*`, `internal/jobs/[kind=job]/+server.ts`, `internal/jobs/{reconcile-mercadopago,send-push-reminders,generate-reminder-dispatches,process-message-dispatches}/+server.ts`, `job-budget.ts`, `internal-jobs.ts`, `google-reviews.ts`, `google-calendar.ts`, `mercadopago.ts`, `clinical-files.ts` | El programador nuevo usa Service Binding + `INTERNAL_JOB_SECRET` en tiempo constante y presupuesto (`free: 40`/`paid: 300` llamadas externas, 20 s con 4 s de reserva y `.retry(false)`). Dos endpoints heredados (`reconcile-mercadopago` y `send-push-reminders`) cortan con 410 según `legacy_entrypoints_enabled: false`; los otros dos no. | `job.server.test.ts`, `job-budget.test.ts`, `scheduled-jobs.test.ts`, `reconcile.server.test.ts`, `send-push-reminders.server.test.ts`, `scheduled-jobs.spec.ts`. | `AF1-013` |
| 14. Textos por rubro | Barrido integral de `industry`, rutas `/odonto/**` y componentes públicos/internos | Natalia opera con `industry: 'medicine'`; sólo `ClinicalEntryDialog.svelte:206` consulta `industry` y el resto asume nomenclatura compartida u odontológica residual. | Sin pruebas dedicadas por rubro (`medicine` vs `odontology`). | `AF1-011` |

## Reglas que se tienen que cumplir siempre (B8)

| Regla | Quién escribe esos datos | Cómo la respeta | Prueba | Resultado |
|---|---|---|---|---|
| **R1. Aislamiento** | Pantallas `/odonto/**`, `/api/odonto/**`, panel maestro `/odonto/maestro`, RPCs `SECURITY DEFINER` (`create_public_booking_with_information`, `apply_staff_appointment_management`, `apply_patient_appointment_management`), trigger `enforce_appointment_role_update` y políticas RLS en `public.*` / `storage.objects`. | Toda consulta/mutación autentica `user_id` + `business_id` vía `getOdontoContext` y `business_operation_actor` / `user_can_manage_business`; `private.*` revocado a `anon`/`authenticated`/`service_role` salvo RPCs controladas; enlace `/turno/` limitado por token de 64 hex al turno único. | Ataques de lectura desde `session-duena` del gemelo hacia turno y paciente real de Natalia (`/odonto/turnos/`, `/odonto/pacientes/`, `/historial`, `/radiografias`), acceso anónimo a `/odonto/agenda`, y consultas PostgREST directas con JWT vigente del gemelo (`SELECT` a Natalia y `INSERT` cruzado hacia Ramírez) en `b8-resultado.json` y `b8-suplemento.json`. | **OK.** `/odonto/turnos/` y `/odonto/pacientes/` de Natalia devolvieron `404`; `/historial` y `/radiografias` `items: []`; anónimo `303 /login`; PostgREST con JWT vigente devolvió `0` filas para Natalia y bloqueó `INSERT` a Ramírez (`403 / 42501`). |
| **R2. Un horario, un turno** | Web pública (`/reservar/`, `/embed/v1/`, `create_public_booking_with_information`), agenda interna (`/odonto/agenda`, `create_appointment`), reprogramación personal/paciente (`apply_staff_appointment_management`, `apply_patient_appointment_management`) y exclusión física `appointments_no_overlapping_active`. | Toma bloqueos consultorios (`pg_advisory_xact_lock(business_id:professional_id)`) en orden determinístico y descansa en la restricción GiST `appointments_no_overlapping_active` (`EXCLUDE USING gist ... WHERE status IN ('reserved','confirmed','reschedule_requested')`). | Dos carreras simultáneas (`Promise.all`) sobre un mismo horario libre del gemelo (`2026-12-10 14:00` y `15:00` AR), mezclando `2` envíos de web pública + `2` de agenda manual a la vez (`b8-resultado.json`, `b8-suplemento.json`). | **OK.** En ambas carreras se creó exactamente `1` turno (`afa2f8d8...` y `54bdeebb...`); las `2` públicas perdedoras recibieron «Ese horario acaba de ser ocupado...» (`400`) y la manual perdedora «Ese horario dejó de estar disponible...» (`409`). |
| **R3. Cambios de estado válidos** | `/odonto/turnos/[id]?/{update_status,reschedule,deposit}` (`apply_staff_appointment_management`), `/turno/[token]?/{confirm,cancel,reschedule}` (`apply_patient_appointment_management`), trigger `enforce_appointment_role_update` y `appointments_deposit_confirmation`. | Revisa `a.status` bajo `FOR NO KEY UPDATE`, impide transiciones desde estados terminales (`APPOINTMENT_TERMINAL_STATUS`), veta `confirm`/`request_reschedule` inválidos (`APPOINTMENT_INVALID_TRANSITION`), prohíbe cancelar con `a.starts_at <= clock_timestamp()` (`APPOINTMENT_ALREADY_STARTED` para staff y `APPOINTMENT_CANNOT_CANCEL` para paciente). | Envío directo de `POST ?/update_status` (`cancel`) sobre el turno pasado `fe1dd1d1...`, intento de revivir el turno cancelado `692abd3a...` (`reschedule_requested`) y envío directo `status=confirmed` (`b8-resultado.json`). | **OK.** Los tres rechazados con `409` («Este turno ya empezó, así que no se puede cancelar...», `APPOINTMENT_TERMINAL_STATUS`, `InvalidDataContractError`) y `fe1dd1d1...` conservó `status: 'reserved'`. |
| **R4. Correos exactos** | Trigger `private.record_appointment_email_event`, planificador/cron `cita-suite-scheduler` (`private.plan_appointment_email_work`, `claim`, `complete`) y webhook `/api/zoho/webhook`. | Índice único `(business_id, appointment_id, schedule_revision, management_generation, purpose)` en `appointment_email_events` y único `(business_id, appointment_id, dedupe_key)` en `appointment_email_deliveries`; `email_sender_ready()` exige dominio `verified` en `private.business_email_senders` antes de reclamar/enviar; estado `uncertain` evita reenvíos ciegos. | Verificación SQL de índices únicos y del estado de entregas tras múltiples reservas/reprogramaciones/cancelaciones en Natalia (`sender_verified=false`) y gemelo (`email_sender_ready=false`) en `b8-resultado.json`; prueba viva con remitente verificado pasa a B9. | **OK en bloqueo/unicidad.** `appointment_email_deliveries_business_id_appointment_id_ded_key` presente; `0` entregas en Natalia tras limpieza; `0` mensajes en estado `sending`/`accepted`/`delivered` en gemelo (`AF1-002` sigue anotado por encolado previo). |
| **R5. Acceso coherente con el plan** | Panel maestro `/odonto/maestro`, webhook Mercado Pago + `/pago/procesando` + cron `reconcile-mercadopago`, UI `/odonto/configuracion/suscripcion`, función única `private.appointment_business_allows_operation_at` y `business_allows_operation` en todas las RPCs/RLS. | Una sola función SQL evalúa `archived_at IS NULL`, `commercial_access_enabled`, `is_permanent`, `paid_until` y `grace_until`; `commercial-access.ts` oculta Mercado Pago si `access_source = 'manual'`. | Evaluación SQL de `appointment_business_allows_operation_at` sobre Natalia antes de `paid_until` (`2027-11-01`), en gracia (`2027-11-03`) y tras gracia (`2027-11-05`), verificación de `0` suscripciones MP e inspección HTML/UI de `/suscripcion` en gemelo (`b8-resultado.json`, `b8-suplemento.json`). | **OK.** `true` en vigencia y gracia, `false` tras vencimiento; `0` suscripciones MP; `/suscripcion` sin «Mercado Pago» ni botón «Suscribirme» (`AF1-003` abierto por preaviso de sólo 24 h). |
| **R6. Horario de Buenos Aires** | Generador de turnos (`calculate.ts`, `zonedDate`, `todayInTimeZone`), wizard de agenda, cron de recordatorios (`20261106010000`) y reprogramación pública/staff. | Convierte rangos en `business.timezone` (`America/Argentina/Buenos_Aires`), no usa fecha UTC para agrupar días locales ni ventanas de `max_booking_days_ahead`. | Consulta en vivo de fin de mes `2026-11-30` en gemelo y de franja `21:00–23:59 AR` (`2026-12-01T00:00Z–02:45Z`) bajo `date=2026-11-30` en Ramírez + cotejo SQL `AT TIME ZONE` (`b8-resultado.json`). | **OK.** `2026-11-30` devuelve `10` turnos válidos en gemelo y `10` turnos nocturnos (`00:00–02:45Z`) agrupados correctamente en el `30-nov` de Ramírez (`sqlTz: ar=2026-11-30 / utc=2026-12-01`). |
| **R7. Datos clínicos** | `/odonto/pacientes/[id]`, `/historial`, `/radiografias/**`, `/papelera/**`, `/turno/[token]/documentos`, RPCs de documentos, `storage.objects` (`patient-clinical-files`) y exportación. | Bloquea `reception` en SQL/servidor, restringe `professional` al paciente vinculado (`professional_patient_links`), prohíbe escritura a `readonly`, exige bucket privado y presupuesto + ruta `<business>/<patient>/<id>/original.<ext>`. | Ataques desde `reception`, `professional` no vinculado (`prof`), `readonly` y anónimo a `/historial`, `/radiografias`, `POST ?/add_entry`, `/access-grants`, `/trash`, `/papelera/.../restore` y GET directo a Supabase Storage (`/public/` y `/authenticated/`) con JWTs vigentes en gemelo (`b8-resultado.json`, `b8-suplemento.json`). | **OK.** `reception` y `readonly` reciben `403` en `POST ?/add_entry`, `/historial`/`/radiografias`/`/trash`/`/restore`; `prof` recibe `404` en ficha/adjuntos no vinculados (`403` en `/access-grants`); bucket privado rechaza todo acceso directo HTTP (`400`). |
| **R8. Gestión del paciente** | `/turno/[token]` y `/gestion/[token]` (`apply_patient_appointment_management`, `resolve_appointment_management_access`), `/odonto/turnos/[id]?/revoke_links` (`revoke_appointment_management_access`) y `public-booking-page.ts` (regla de seña al reprogramar). | Tokens de 64 hex hash/revocables por `generation`, bloqueo en DB tras `revoke_links`, cancelación/reprogramación vetadas en cancelados o pasados, exigencia y disposición de seña validadas con `deposit_terms` / `reschedule_policy_terms`. | Visita a token falso (`aaa...`), `POST ?/cancel` sobre el turno cancelado `902b0872...` y el turno pasado `fe1dd1d1...`, revocación con `POST ?/revoke_links` sobre `afa2f8d8...` verificando enlace e intento `POST ?/cancel` posterior (`b8-resultado.json`, `b8-suplemento.json`). | **OK.** Token falso y token revocado muestran vista sin turno («El enlace no es válido o ya no está disponible...», sin PII); cancelado, pasado y revocado rechazan mutaciones con `409`. (Flujos de seña cubiertos en código y E2E base; Natalia y gemelo no cobran señas). |
| **R9. Exportación** | `/odonto/exportar-datos` y `/api/odonto/exportaciones/**` (`startPatientExport`, `patient_export_sessions`, `workbook.ts`). | `getOdontoContext` + `canExportPatientData` (veta `reception` y `readonly`), filtra siempre por `business_id` de sesión, valida conteos y bloquea con `pg_advisory_xact_lock(business_id)`. | `POST /api/odonto/exportaciones` (`scope=patient`) desde dueña del gemelo con UUID de paciente real de Natalia, intento de exportación por `reception`, más revisión del XLSX de gemelo B7.3 (`b8-resultado.json`, `b7-3-exportacion-gemelo.xlsx`). | **OK.** Cruce de consultorio rechazado con `404 EXPORT_PATIENT_NOT_FOUND`; `reception` rechazado con `403 EXPORT_NOT_AUTHORIZED`; XLSX `8` hojas con `zeroCrossTenantLeak: true`. |

## Hallazgos

| Identificador | Gravedad | Bloque | Tipo | Resumen | Estado |
|---|---|---|---|---|---|
| AF1-001 | alta | B1.3 | producto | `allow_same_day_booking: false` no se aplica en el turnero ni se puede editar en pantalla | abierto |
| AF1-002 | media | B1.6 | producto | Sin remitente verificado obliga correo en la reserva sin avisar y encola entregas que caducan | abierto |
| AF1-003 | media | B1.5 | producto | El plan anual pagado aparte sólo muestra aviso de vencimiento 24 horas antes del vencimiento | abierto |
| AF1-004 | media | B0.8 / B1.2 | producto | El HTML inicial de `/reservar/` y `/embed/v1/` devuelve `<title>Cita Suite</title>` sin el nombre del consultorio | abierto |
| AF1-005 | baja | B1.2 | configuración | Indicaciones de consulta sólo presenciales también en turnos `video` y falta tilde en «Médica» | abierto |
| AF1-006 | baja | B1.2 / B1.4 | documentación | `pendientes-vigentes.md` sigue listando como faltantes datos y reglas que Natalia ya editó el 4 de noviembre | abierto |
| AF1-007 | baja | B2.3 | producto | El aviso previo de 14 días del crédito de Zoho todavía no aparece el 19 de noviembre para un vencimiento del 3 de diciembre | abierto |
| AF1-008 | baja | B2.1 | configuración | En Cloudflare Worker `app` quedan secretos heredados sin uso activo en producción | abierto |
| AF1-009 | baja | B3.3 | configuración | `robots.txt` de `natalia-frutos.vercel.app` tiene `Allow: /` aunque todas las páginas piden `noindex` | abierto |
| AF1-010 | media | B3.4 / B3.5 | producto | `/api/public/contacto/...` devuelve 404 con `public_contact_enabled: false` pero `/catalogo` expone teléfono y dirección, y `/contacto` en la web falla | abierto |
| AF1-011 | baja | B5 (Zonas 1, 3, 5, 9, 14) | producto | Restos odontológicos (`Ej: 11-12`, `Panorámica`, `Piezas`, `radiografías`) y «procedimiento» visibles para rubro `medicine` | abierto |
| AF1-012 | baja | B5 (Zona 8) / B6.1–B6.2 | producto | Agregar o habilitar un miembro que atiende crea y publica «Consulta» y «Otro servicio» (30 min), y la UI/servidor no permiten ocultarlos ni quitarlos | abierto |
| AF1-013 | baja | B5 (Zona 13) | producto | Dos rutas heredadas en `/internal/jobs/` no validan `legacyJobEntrypointsEnabled` tras el apagado global | abierto |
| AF1-014 | media | B6.1 / B6.2 | producto | La pantalla de horarios fija grilla de 15 minutos sin control visible y genera 10 horarios superpuestos en lugar de 4 horarios en punto para consultas de 60 minutos | abierto |
| AF1-015 | baja | B6.1 / B6.2 | producto | La pantalla de «Preguntas al paciente» no permite ver ni editar el texto de ayuda (`help`) del campo de obra social | abierto |
| AF1-016 | baja | B6.3 | decisión de Juan | El rol «Solo lectura» (`readonly`) figura en permisos y el servidor lo admite, pero `TEAM_ROLES` lo oculta del asistente de Equipo | abierto |
| AF1-017 | baja | B7.1 | web de Natalia | Dos etiquetas «Taller Práctico» / «Guía & Masterclass» sobre fondo oscuro en `natalia-frutos.vercel.app` tienen contraste `4.01:1 < 4.5:1` | abierto |
| AF1-018 | media | B7.2.3 | producto | En `/turno/[token]`, la tarjeta «Indicaciones para tu turno» queda fuera del contenedor `max-w-3xl` y antes de `<h1>Tu turno quedó reservado</h1>`, empujando la confirmación debajo del primer pliegue móvil | abierto |
| AF1-019 | baja | B7.4 | producto | El rol `readonly` muestra habilitado el botón `+ Nuevo paciente` en `/odonto/pacientes` aunque el servidor rechaza la creación con HTTP 403 | abierto |
| AF1-020 | baja | B10.7 | producto | `pnpm audit --prod` reporta 25 avisos (`0` críticos, `10` altos, `11` moderados, `4` bajos), incluyendo `devalue@5.8.1` y `@sveltejs/kit@2.70.3` en `apps/web` y cadena `astro`/`undici` en `apps/natalia` | abierto |

#### AF1-001 — `allow_same_day_booking: false` no se aplica en el turnero ni se puede editar en pantalla
- Gravedad: alta
- Tipo: producto
- Bloque y paso: B1.3
- Qué pasa: Aunque el consultorio de Natalia tiene `allow_same_day_booking: false` y `min_booking_notice_minutes: 60`, al consultar disponibilidad el jueves 19 de noviembre de 2026 a las 03:21 hora argentina (06:21 UTC) el endpoint `/api/public/slots` devolvió `firstDay: "2026-11-19"` (permite reservar el mismo día). `calculateAvailabilitySlots` sólo filtra por `minStartsAt` (anticipación en minutos) sin leer `allow_same_day_booking`, y la pantalla de configuración de reserva online no muestra ni guarda ese campo.
- Cómo se comprobó: Lectura de producción en `b1-configuracion/natalia-config.json` y prueba del turnero público en `b1-configuracion/turnero-natalia.json` (`in_person`, `firstDay: "2026-11-19"`), más búsqueda en el código (`rg -n "allow_same_day_booking|allowSameDayBooking"`).
- Dónde: `apps/web/src/lib/availability/calculate.ts:253,281`, `apps/web/src/routes/odonto/configuracion/reserva-online/+page.svelte:173-219`, `apps/web/src/lib/server/sites/public/booking-settings.ts:1-23`.
- Efecto para Natalia o sus pacientes: Un paciente puede reservar el mismo día aunque el ajuste guardado en base de datos indique lo contrario y Natalia tampoco puede revisar o cambiar esa regla desde Configuración.
- Corrección propuesta: Decidir en fase 2 si la regla de mismo día debe respetarse desde `businesses.allow_same_day_booking` (en `calculateAvailabilitySlots` y editable en `/odonto/configuracion/reserva-online`) o retirarse si es intencional reemplazarla por `min_booking_notice_minutes`; escribir primero una prueba unitaria en `calculate` que falle al ofrecer turnos del día actual con `allow_same_day_booking: false`.
- Estado: abierto

#### AF1-002 — Sin remitente verificado obliga correo en la reserva sin avisar y encola entregas que caducan
- Gravedad: media
- Tipo: producto
- Bloque y paso: B1.6
- Qué pasa: Natalia tiene `appointment_email_policies.email_enabled = true`, `require_email = true`, `sender_verified = false` y ninguna fila en `private.business_email_senders`, mientras `private.appointment_management_runtime.email_producer_enabled` está encendido globalmente. Al reservar, el formulario obliga a completar `Correo electrónico *` sin aclarar que el consultorio todavía no envía correos (a diferencia de la página final `/turno/[token]`, donde `appointment_email_reminders_active` oculta la promesa de recordatorios). Además, cada turno crea eventos en `private.appointment_email_events` y entregas `pending` en `private.appointment_email_deliveries` que nunca se envían (`email_sender_ready = false`) y se descartan al vencer (`discarded / expired`).
- Cómo se comprobó: Lectura de `b1-configuracion/natalia-config.json`, `b1-configuracion/b1-5-y-b1-6.json`, revisión de `supabase/migrations/20261106010000_appointment_email_delivery.sql` y búsqueda en `PublicBookingConfirmation.svelte`.
- Dónde: `supabase/migrations/20261106010000_appointment_email_delivery.sql:57,240,281,561`, `apps/web/src/lib/booking/PublicBookingConfirmation.svelte:130-131,275`.
- Efecto para Natalia o sus pacientes: El paciente está obligado a dar un correo electrónico creyendo implícitamente que le sirve para recibir el turno cuando hoy no se le envía nada, y la cola acumula trabajo muerto hasta que vence.
- Corrección propuesta: Cuando `sender_verified` sea `false` o no haya remitente listo en el consultorio, no encolar entregas condenadas a vencer y hacer el campo de correo opcional o mostrar un aviso claro en la confirmación hasta verificar el dominio propio de Natalia; agregar una prueba SQL/unitaria que falle si se encola entrega para un consultorio sin remitente listo.
- Estado: abierto

#### AF1-003 — El plan anual pagado aparte sólo muestra aviso de vencimiento 24 horas antes del vencimiento
- Gravedad: media
- Tipo: producto
- Bloque y paso: B1.5
- Qué pasa: En `commercial-access.ts`, el indicador `shouldShowExpiringWarning` sólo se activa cuando falta como máximo `ONE_DAY_MS` (24 horas) para `paid_until` (después pasan 2 días de gracia hasta `grace_until`, luego pasa a restringido bloqueando reservas públicas). En UI comprobada sobre el gemelo con plan manual (`gemelo-suscripcion-plan-manual.png`), Mercado Pago queda correctamente oculto mientras está vigente, pero para un plan anual pagado por fuera una advertencia de apenas 24 horas antes del vencimiento deja un margen mínimo para coordinar una renovación manual.
- Cómo se comprobó: Inspección en vivo sobre el gemelo (`/odonto/configuracion/suscripcion`, `b1-configuracion/b1-5-y-b1-6.json`, `gemelo-suscripcion-plan-manual.png`) y lectura de `apps/web/src/lib/access/commercial-access.ts` (`rg` líneas `110,233-245`).
- Dónde: `apps/web/src/lib/access/commercial-access.ts:110,233-245`.
- Efecto para Natalia o sus pacientes: Natalia recién vería el aviso de vencimiento el día previo a que expire su año pagado, con riesgo de entrar en gracia y luego en restricción (que frena reservas online) si la renovación se gestiona en días hábiles.
- Corrección propuesta: Definir junto con Juan una ventana de preaviso mayor para planes con `access_source = 'manual'` (por ejemplo 15 o 30 días antes de `paid_until`) y verificar también qué muestra la pantalla de suscripción al entrar en período de gracia si no usa Mercado Pago; cubrir con prueba unitaria en `commercial-access.test.ts`.
- Estado: abierto

#### AF1-004 — El HTML inicial de `/reservar/` y `/embed/v1/` devuelve `<title>Cita Suite</title>` sin el nombre del consultorio
- Gravedad: media
- Tipo: producto
- Bloque y paso: B0.8 / B1.2
- Qué pasa: A pesar de que `PublicBookingFlow.svelte:252` define `<title>{business?.name ? \`Reservar turno · ${business.name}\` : 'Reserva online'}</title>`, el HTML servido inicialmente por producción en `/reservar/natalia-frutos`, `/reservar/gemelo-af1-no-usar` y `/embed/v1/aa46a991730483b855ae11445c95b9bf` contiene únicamente `<title>Cita Suite</title>` proveniente del layout raíz (`routes/+layout.svelte:13`).
- Cómo se comprobó: Verificación HTTP sin JavaScript (`curl -sS https://app.cita-suite.com.ar/reservar/natalia-frutos` y `/embed/v1/aa46a991730483b855ae11445c95b9bf`) y `b0-8-comprobar-gemelo.json`.
- Dónde: `apps/web/src/routes/+layout.svelte:12-15`, `apps/web/src/lib/booking/PublicBookingFlow.svelte:251-256`.
- Efecto para Natalia o sus pacientes: Al compartir el enlace de reserva de Natalia por WhatsApp o redes sociales, la vista previa del enlace muestra «Cita Suite» en lugar de «Reservar turno · Dra Natalia Frutos». En B7.1 se comprobará además el título en el navegador ya hidratado.
- Corrección propuesta: Evitar que el `<title>` genérico del layout raíz pise en SSR el `<title>` específico de `PublicBookingFlow.svelte`, con una prueba e2e o HTTP que verifique la presencia de `Dra Natalia Frutos` en el `<title>` de la respuesta HTML inicial.
- Estado: abierto

#### AF1-005 — Indicaciones de consulta sólo presenciales también en turnos `video` y falta tilde en «Médica»
- Gravedad: baja
- Tipo: configuración
- Bloque y paso: B1.2
- Qué pasa: (1) Tanto `Primera consulta` como `Consulta de seguimiento` tienen `patient_instructions` redactadas únicamente para consulta presencial («Qué traer a la consulta según tu obra social… orden impresa. Podés traerla…»), que también se muestran cuando el paciente elige modalidad `video`. (2) La especialidad visible del perfil profesional dice «Medica general y de familia…» sin tilde en «Médica».
- Cómo se comprobó: Lectura de `b1-configuracion/natalia-config.json` (campos `services[*].patientInstructions` y `professionals[0].specialty`).
- Dónde: Tabla `public.services` y `public.professionals` del consultorio de Natalia (en producción; no modificar en fase 1).
- Efecto para Natalia o sus pacientes: Un paciente que saca turno online el miércoles a las 16:30 lee instrucciones de «qué traer al consultorio» aunque el turno sea por videollamada; además un texto público visible tiene un error ortográfico menor.
- Corrección propuesta: En fase 2, proponer a Natalia ajustar el texto para aclarar cómo enviar órdenes en consultas online y corregir la tilde de «Médica».
- Estado: abierto

#### AF1-006 — `pendientes-vigentes.md` sigue listando como faltantes datos y reglas que Natalia ya editó el 4 de noviembre
- Gravedad: baja
- Tipo: documentación
- Bloque y paso: B1.2 / B1.4
- Qué pasa: El 4 de noviembre entre las 11:44 y las 12:33 UTC (08:44–09:33 hora argentina) la cuenta real de Natalia ingresó y modificó su consultorio: cambió el nombre a `Dra Natalia Frutos`, cargó teléfono, dirección física, instrucciones de dirección (`addressInstructionsLength: 11`) y enlace de mapa, subió `max_booking_days_ahead` de 60 a 90 y `min_booking_notice_minutes` de 0 a 60, y creó una excepción bloqueada para el 20 al 23 de noviembre. Además se registró un paciente sin prefijo `PRUEBA` y un turno `reserved` por `public_booking` en modalidad `video` (`2026-11-04 16:30` hora argentina). Sin embargo, `docs/plans/pendientes-vigentes.md` sigue indicando que faltan dirección/teléfono y que rigen 60 días y 0 minutos de anticipación.
- Cómo se comprobó: Comparación entre `b1-configuracion/restos-natalia.json`, `b1-configuracion/natalia-config.json` y búsqueda en `docs/plans/pendientes-vigentes.md` (`rg -n`, línea 39).
- Dónde: `docs/plans/pendientes-vigentes.md` (sección 2).
- Efecto para Natalia o sus pacientes: Sin efecto en pacientes; induce a error en futuras intervenciones operativas si alguien consulta `pendientes-vigentes.md` creyendo que falta cargar la dirección o la anticipación.
- Corrección propuesta: Actualizar `docs/plans/pendientes-vigentes.md` al cierre de fase 1 (B11) reflejando que la dirección, mapa, teléfono, horizonte de 90 días y anticipación de 60 minutos ya fueron cargados por Natalia, y confirmando con ella en fase 2 si el nombre `Dra Natalia Frutos`, los 90 días y el turno del 4-nov corresponden a su uso deseado.
- Estado: abierto

#### AF1-007 — El aviso previo de 14 días del crédito de Zoho todavía no aparece el 19 de noviembre para un vencimiento del 3 de diciembre
- Gravedad: baja
- Tipo: producto
- Bloque y paso: B2.3
- Qué pasa: El crédito comprado en Zoho vence el 3 de diciembre de 2026 (`email_credit_expires_at: 2026-12-04T02:59:59+00:00`, o sea `2026-12-03T23:59:59-03:00`). Aunque faltan 14 días calendario desde hoy 19 de noviembre (el umbral configurado es `CREDIT_EXPIRY_NOTICE_DAYS = 14`), `/odonto/maestro/correo` no muestra todavía ninguna advertencia de vencimiento. Esto ocurre porque `parseCreditForm` guarda el vencimiento a las `23:59:59-03:00` y `emailOperationWarnings` calcula `Math.ceil((Date.parse(expiresAt) - now.getTime()) / 86_400_000)`, que devuelve `15` durante todo el día 19 hasta el último segundo.
- Cómo se comprobó: Visita con sesión maestra a `/odonto/maestro/correo` (`b2-produccion/b2-3-y-b2-7-ui.json`, captura `maestro-correo.png`, lectura `b2-2-y-b2-3-db.json` y lectura de `email-operations.ts:73,94-100,156`).
- Dónde: `apps/web/src/lib/server/integrations/public/email-operations.ts:73,94-100,156`.
- Efecto para Natalia o sus pacientes: Ninguno en pacientes; el administrador ve el aviso un día más tarde (el 20 de noviembre, con 13 días calendario completos por delante).
- Corrección propuesta: Contar días calendario en zona `-03:00` o redondear usando el inicio del día del vencimiento / `Math.floor` según corresponda en fase 2, con una prueba unitaria en `email-operations.test.ts` que falle el 19 de noviembre para vencimiento 3 de diciembre.
- Estado: abierto

#### AF1-008 — En Cloudflare Worker `app` quedan secretos heredados sin uso activo en producción
- Gravedad: baja
- Tipo: configuración
- Bloque y paso: B2.1
- Qué pasa: De los 27 secretos presentes en `app`, los 19 exigidos por `PRODUCTION_APP_SECRETS` coinciden todos, pero hay 8 adicionales entre los cuales `PUBLIC_GOOGLE_CLIENT_ID` sólo aparece ya en un test (`google-calendar.test.ts:111`), y `ADMIN_EMAIL`, `ADMIN_SUPABASE_ANON_KEY`, `ADMIN_SUPABASE_URL` y `SABRINA_EMAIL` pertenecen a rutas o nombres heredados (`supabase.ts:25-27,44-46`). `DEMO_MODE` (`false`) y `WHATSAPP_*` sí son leídos por rutas activas.
- Cómo se comprobó: Comparación automática de `b2-produccion/b2-1-app-secrets.json` contra `PRODUCTION_APP_SECRETS` en `b2-produccion/b2-1-verificacion.json` y `rg -n` en `apps/` y `scripts/`.
- Dónde: Secretos del Worker `app` en Cloudflare y `apps/web/src/lib/server/platform/supabase.ts:25-27,44-46`.
- Efecto para Natalia o sus pacientes: Ninguno directo mientras tengan valores válidos o no activos; mantener secretos heredados sin uso aumenta superficie operativa innecesaria.
- Corrección propuesta: Acordar con Juan tras la fase 1 qué secretos heredados retirar de Cloudflare y del código (`wrangler secret delete`).
- Estado: abierto

#### AF1-009 — `robots.txt` de `natalia-frutos.vercel.app` tiene `Allow: /` aunque todas las páginas piden `noindex`
- Gravedad: baja
- Tipo: configuración
- Bloque y paso: B3.3
- Qué pasa: Las 14 páginas HTML de `https://natalia-frutos.vercel.app` incluyen `<meta name="robots" content="noindex">` y no existe mapa del sitio (`/sitemap.xml` y `/sitemap-index.xml` devuelven `HTTP 404`). Sin embargo, `https://natalia-frutos.vercel.app/robots.txt` responde `User-agent: *` y `Allow: /` (en `site/robots.txt` de `web-natalia`), contradiciendo el requisito B3.3 de que `robots.txt` también pida no rastrear/indexar. Nota técnica para fase 2: si un buscador ve `Disallow: /` no entra a leer `meta noindex`, por lo que conviene usar cabecera `X-Robots-Tag: noindex, nofollow` en Vercel o decidir con Juan si mantener `meta noindex` + `X-Robots-Tag` vs `Disallow: /`.
- Cómo se comprobó: Verificación de `b3-web/tree/site/robots.txt` y pedido HTTP en vivo (`b3-web/verificacion-web.json`).
- Dónde: `web-natalia` (`origin/main` `8ac6dfee28121e6f5abc7bf4e9d5608e68ab0d0a`, archivo `site/robots.txt`).
- Efecto para Natalia o sus pacientes: Los buscadores tienen permitido rastrear el sitio (aunque `meta noindex` les pide no indexarlo) hasta que Natalia tenga dominio propio.
- Corrección propuesta: Definir en fase 2 si `robots.txt` debe decir `Disallow: /` o sumarse cabecera `X-Robots-Tag: noindex, noarchive` en `vercel.json`; probar con `curl -sSI` tras desplegar en `web-natalia`.
- Estado: abierto

#### AF1-010 — `/api/public/contacto/...` devuelve 404 con `public_contact_enabled: false` pero `/catalogo` expone teléfono y dirección, y `/contacto` en la web falla
- Gravedad: media
- Tipo: producto
- Bloque y paso: B3.4 / B3.5
- Qué pasa: En producción Natalia tiene `public_contact_enabled: false` y `whatsapp_contact_enabled: true`, con teléfono, dirección, mapa y WhatsApp cargados (`natalia-config.json`). La web pública `natalia-frutos.vercel.app` (`PublicLayout...js`) llama a `GET /api/public/contacto/aa46a991730483b855ae11445c95b9bf` (que responde **`HTTP 404`** `«El contacto del consultorio todavía no está habilitado.»` sin cabecera CORS) y en la portada llama además a `GET /api/public/reservas/aa46a991730483b855ae11445c95b9bf/catalogo` (que responde **`HTTP 200`** con CORS y **sí incluye** `contact.phone`, `contact.address` y `contact.whatsapp_phone`). En la subpágina `/contacto` (donde no existe `#public-catalogue`) sólo corre el pedido a `/api/public/contacto/...`, falla en red y la página muestra *«No pudimos consultar los datos de contacto…»* / *«El teléfono y la dirección se publicarán cuando el consultorio confirme sus datos»*.
- Cómo se comprobó: Lectura de `PublicLayout...js`, prueba HTTP real con `Origin: https://natalia-frutos.vercel.app` (`b3-web/endpoints-web.json`), `b1-configuracion/natalia-config.json` y lectura SQL/código en B5.
- Dónde: `supabase/migrations/20261014030000_patient_instructions_public_contact.sql:38,62-69`, `apps/web/src/routes/api/public/contacto/[integrationKey]/+server.ts`, `apps/web/src/routes/api/public/reservas/[integrationKey]/catalogo/+server.ts`, `apps/web/src/lib/booking/PublicBookingFlow.svelte:273` y configuración `public_contact_enabled` de Natalia.
- Efecto para Natalia o sus pacientes: Error HTTP 404 visible en consola y en `/contacto` no se ven el teléfono ni la dirección que Natalia ya cargó, mientras `/catalogo` sí expone esos mismos datos aunque `public_contact_enabled` sea `false`.
- Corrección propuesta: Unificar el criterio de `public_contact_enabled` entre `/api/public/contacto/...` y `/catalogo` (y decidir en fase 2 habilitar `public_contact_enabled` si Natalia desea mostrar sus datos en `/contacto`), cubriendo ambos endpoints con prueba automatizada de integración.
- Estado: abierto

#### AF1-011 — Restos odontológicos (`Ej: 11-12`, `Panorámica`, `Piezas`, `radiografías`) y «procedimiento» visibles para rubro `medicine`
- Gravedad: baja
- Tipo: producto
- Bloque y paso: B5 (Zonas 1, 3, 5, 9, 14)
- Qué pasa: Al recorrer el uso de `business.industry`, sólo `ClinicalEntryDialog.svelte:206` cambia la etiqueta («Dientes / zona (opcional)» → «Zona / referencia (opcional)»), pero varios textos visibles siguen mostrando referencias odontológicas o el término genérico «procedimiento» aunque el consultorio sea de Medicina (`medicine` en Natalia): `ClinicalEntryDialog.svelte:212` (`placeholder="Ej: 11-12"`), `RadiographsPanel.svelte:716` (`placeholder="Ej: Panorámica inicial"`, más «podrá restaurarla» en `:757` para «El documento`), `papelera/+page.svelte:106` («Imagen restaurada» incluso para PDF), `lib/patient-export/workbook.ts:80,740` (columna `Piezas`), `pacientes/[id]/+page.svelte:371` («No incluye radiografías ni adjuntos» aunque la pestaña se llama «Estudios y documentos»), y los textos de paciente/equipo con «procedimiento» en `PublicBookingProfessionals.svelte:71,146`, `PublicBookingFlow.svelte:372`, `public-booking-page.ts:307,321`, `appointments.ts:185,210,225`, `disponibilidad/slots/+server.ts:52`, `ManualAppointmentWizard.svelte:825,883,943,947` y `agenda/+page.server.ts:354`.
- Cómo se comprobó: Búsqueda en todo `apps/web/src` (`rg`) y lectura directa de los componentes, servidores, exportador Excel y textos legales.
- Dónde: `apps/web/src/lib/components/patients/ClinicalEntryDialog.svelte:206,212`, `apps/web/src/lib/components/patients/RadiographsPanel.svelte:716,757`, `apps/web/src/routes/odonto/pacientes/papelera/+page.svelte:106`, `apps/web/src/routes/odonto/pacientes/[id]/+page.svelte:371`, `apps/web/src/lib/patient-export/workbook.ts:80,740`, `apps/web/src/lib/booking/PublicBookingProfessionals.svelte:71,146`, `apps/web/src/lib/booking/PublicBookingFlow.svelte:372`, `apps/web/src/lib/server/scheduling/public/{public-booking-page.ts,appointments.ts}`, `apps/web/src/lib/components/agenda/ManualAppointmentWizard.svelte:825-947`.
- Efecto para Natalia o sus pacientes: Un paciente de endocrinología lee «procedimiento» al reservar, y la médica o su equipo ven ejemplos dentales (`11-12`, `Panorámica inicial`, columna `Piezas` en el Excel).
- Corrección propuesta: Acordar con Juan tras la fase 1 qué textos se parametrizan por `industry` y si se generaliza «procedimiento» (p. ej. «consulta»/«turno») antes del lanzamiento general; cubrir `workbook` y diálogos clínicos con pruebas unitarias por `industry`.
- Estado: abierto

#### AF1-012 — Agregar o habilitar un miembro que atiende crea y publica «Consulta» y «Otro servicio» (30 min), y la UI/servidor no permiten ocultarlos ni quitarlos
- Gravedad: baja
- Tipo: producto
- Bloque y paso: B5 (Zona 8) / B6.1–B6.2
- Qué pasa: Las RPC `public.create_team_member_profile` y `public.make_team_member_attending` llaman siempre a `private.assign_team_default_services`, que inserta o reactiva `'Consulta'` y `'Otro servicio'` (`duration_minutes = 30`, `is_active = true`, `is_public = true`) y los asigna al profesional. Además, tanto la pantalla de servicios del profesional como el servidor prohíben renombremos, desmarcarlos, desactivarlos o ponerlos no visibles (`is_active: true`, `is_public: true` ocultos), impidiendo igualar desde la UI un consultorio que usa prestaciones propias como Natalia (`Primera consulta` y `Consulta de seguimiento` de 60 min). Sólo quedan ocultos al público cuando una integración marcada como predeterminada (`is_default: true` y `limit_services`) acota `allowedServiceIds` en `/embed/v1/` y `/reservar/`.
- Cómo se comprobó: Lectura de `20261018050000_team_profile_onboarding.sql:7-24,44,112`, `ProfessionalServicesPanel.svelte:224,299,332-335`, `service-editor.ts:60,102-103`, más ejecución en vivo en el gemelo (`b6-gemelo/b6-1-configuracion.json`, captura `b6-1-servicio-base-no-ocultable.png` y comparación `b6-gemelo/b6-2-comparacion.json`: `servicesOnlyInGemelo`).
- Dónde: `supabase/migrations/20261018050000_team_profile_onboarding.sql:7-24,44,112`, `apps/web/src/lib/server/team/public/{default-services.ts,service-editor.ts:60,102-103}` y `apps/web/src/lib/components/team/ProfessionalServicesPanel.svelte:224,299,332-335`.
- Efecto para Natalia o sus pacientes: Mientras Natalia trabaje sola sin usar Equipo no se crean; si agrega otro profesional (o cualquiera arma un consultorio nuevo desde la UI), quedan activos y sin poder borrarse u ocultarse «Consulta» y «Otro servicio» de 30 min.
- Corrección propuesta: Permitir archivar/ocultar los servicios base (o no recrearlos cuando ya existen prestaciones activas propias), cubierto por prueba `pgTAP` y prueba de integración en `Equipo`.
- Estado: abierto

#### AF1-013 — Dos rutas heredadas en `/internal/jobs/` no validan `legacyJobEntrypointsEnabled` tras el apagado global
- Gravedad: baja
- Tipo: producto
- Bloque y paso: B5 (Zona 13)
- Qué pasa: En `apps/web/src/routes/internal/jobs/`, `reconcile-mercadopago/+server.ts` y `send-push-reminders/+server.ts` verifican `legacyJobEntrypointsEnabled(fetch)` (apagado en producción: `false`) y devuelven `HTTP 410`. En cambio, `generate-reminder-dispatches/+server.ts` y `process-message-dispatches/+server.ts` no consultan esa bandera ni pasan por `runScheduledJob` (`job-budget.ts`). Ambos endpoints siguen protegidos por `assertInternalJobRequest` (`INTERNAL_JOB_SECRET` en tiempo constante) y el programador activo llama sólo a `/internal/jobs/[kind=job]`.
- Cómo se comprobó: Lectura completa de las cuatro rutas de `apps/web/src/routes/internal/jobs/` y `b2-produccion/b2-2-y-b2-3-db.json` (`legacy_entrypoints_enabled: false`).
- Dónde: `apps/web/src/routes/internal/jobs/generate-reminder-dispatches/+server.ts:7-17` y `apps/web/src/routes/internal/jobs/process-message-dispatches/+server.ts:7-16`.
- Efecto para Natalia o sus pacientes: Ninguno hoy porque sólo las conoce quien tenga `INTERNAL_JOB_SECRET`; si algún flujo heredado llamara a esas URL, ejecutaría envíos sin el presupuesto ni la exclusión del programador unificado.
- Corrección propuesta: Retirar ambas rutas heredadas (o exigir `legacyJobEntrypointsEnabled` -> `410`) en fase 2 con prueba en `job.server.test.ts`.
- Estado: abierto

#### AF1-014 — La pantalla de horarios fija grilla de 15 minutos sin control visible y genera 10 horarios superpuestos en lugar de 4 horarios en punto para consultas de 60 minutos
- Gravedad: media
- Tipo: producto
- Bloque y paso: B6.1 / B6.2
- Qué pasa: La pantalla de horarios del profesional (`ProfessionalSchedulePanel.svelte`) muestra únicamente el campo «Descanso entre consultas» (`break_minutes`) y no ofrece ningún control para `slot_interval_minutes` (`gridInterval`), que por defecto queda en `'15'` para todo bloque nuevo (`createEmptyScheduleBlock` / `createDefaultScheduleBlock`). Mientras la configuración cargada inicialmente en base para Natalia conserva `slot_interval_minutes: 60` (`scheduleBlocksFromRules` preserva `gridInterval` en bloques sin recrear), al cargar los mismos bloques de Natalia en el gemelo por la UI con descanso `0`, todas las reglas quedaron en `slot_interval_minutes: 15`. Como consecuencia, para `Primera consulta` (60 min) el lunes `2026-11-30` Natalia ofrece `4` turnos limpios (`08:00, 09:00, 10:30, 11:30`), mientras el gemelo ofrece **`10` inicios superpuestos cada 15 min** (`08:00, 08:15, 08:30, 08:45, 09:00, 10:30, 10:45, 11:00, 11:15, 11:30`).
- Cómo se comprobó: Configuración en vivo del gemelo vía UI (`b6-gemelo/b6-1-configuracion.json`) y comparación SQL + SSR de `/embed/v1/` entre Natalia y gemelo (`b6-gemelo/b6-2-comparacion.json`, más lectura de `schedule-blocks.ts:46,54,194,278`).
- Dónde: `apps/web/src/lib/utils/schedule-blocks.ts:46,54,194`, `apps/web/src/lib/components/team/ProfessionalSchedulePanel.svelte:378-438`.
- Efecto para Natalia o sus pacientes: Hoy su agenda vigente conserva los 4 turnos en punto porque ya tiene `slot_interval_minutes = 60` en la base; sin embargo, si Natalia borrara y creara un bloque horario nuevo o sumara otro profesional desde la pantalla, aparecerían turnos cada 15 minutos para consultas de 1 hora sin forma de cambiarlo desde la UI.
- Corrección propuesta: Exponer un selector visible de paso horario / grilla (o derivarlo cuando el descanso es 0 si esa es la regla deseada por Juan), cubierto por prueba unitaria en `schedule-blocks` y E2E sobre `/profesionales/[id]` verificando `/reservar/`.
- Estado: abierto

#### AF1-015 — La pantalla de «Preguntas al paciente» no permite ver ni editar el texto de ayuda (`help`) del campo de obra social
- Gravedad: baja
- Tipo: producto
- Bloque y paso: B6.1 / B6.2
- Qué pasa: Aunque `parseBookingIntakeFields` y el turnero público soportan `field.help` (en Natalia muestra `"Si tu obra social es AMUR, Avalian, OSPAC, Sancor o Swiss Medical, requiere token: deberás enviarlo al momento de la consulta."`), `BookingQuestionDetails.svelte` sólo tiene controles para título, tipo de respuesta, opciones o límite de caracteres, sin campo alguno para `help`. Al configurar el mismo formulario desde la UI en el gemelo, la aclaración sobre el token no se pudo cargar (`hasHelpInput: false` en `b6-gemelo/b6-1-configuracion.json` y ausencia de `help` en `b6-gemelo/b6-2-comparacion.json`).
- Cómo se comprobó: Inspección del DOM y envío en `/odonto/profesionales/[id]/preguntas`, comparación SQL en `b6-2-comparacion.json` y lectura completa de `BookingQuestionDetails.svelte:17-72`.
- Dónde: `apps/web/src/lib/booking/BookingQuestionDetails.svelte:17-72`.
- Efecto para Natalia o sus pacientes: Si Natalia recreara la pregunta desde la UI, o para cualquier nuevo profesional/consultorio, no podría agregar la aclaración del token en la pregunta de Obra social.
- Corrección propuesta: Agregar un campo opcional «Texto de ayuda» (`help`) en `BookingQuestionDetails.svelte` (preservando `maxLength` de contrato) y probar el guardado ida y vuelta en E2E.
- Estado: abierto

#### AF1-016 — El rol «Solo lectura» (`readonly`) figura en permisos y el servidor lo admite, pero `TEAM_ROLES` lo oculta del asistente de Equipo
- Gravedad: baja
- Tipo: decisión de Juan
- Bloque y paso: B6.3
- Qué pasa: Tanto `docs/architecture/permisos-y-capacidades.md` como las políticas SQL de RLS y la propia acción `add_user` / `update_role` de `usuarios/+page.server.ts` admiten el rol `'readonly'` («Solo lectura»), e incluso `usuarios/+page.svelte:67-70` muestra la categoría «Solo lectura» si existe un integrante con ese rol. Sin embargo, `usuarios/+page.server.ts:73` define `const TEAM_ROLES = BUSINESS_ROLES.filter((role) => role !== 'readonly')`, por lo que en el asistente «Agregar integrante» sólo aparecen Administrador, Recepción y Profesional (plus Dueño). En el gemelo se pudo invitar a `citasuite+af1-lectura@gmail.com` únicamente enviando el formulario directo contra la acción `?/add_user` (`status: 200`), tras lo cual la categoría «Solo lectura» apareció en pantalla y la cuenta ingresó normalmente a `/odonto/agenda`.
- Cómo se comprobó: Falla controlada del selector `'Solo lectura'` en el asistente UI (`b6-gemelo/b6-3-wizard-sin-readonly.png`), lectura de `usuarios/+page.server.ts:73,219`, e invitación vía `POST ?/add_user` + login real en `b6-gemelo/b6-3-equipo.json`.
- Dónde: `apps/web/src/routes/odonto/configuracion/usuarios/+page.server.ts:73`, `docs/architecture/permisos-y-capacidades.md:33-56`.
- Efecto para Natalia o sus pacientes: Si Natalia quisiera sumar un usuario «Solo lectura» desde Equipo (p. ej. auditoría o asistente pasivo) no puede elegirlo en pantalla; si el retiro fue deliberado, la documentación y acciones del servidor quedaron desalineadas.
- Corrección propuesta: Decidir con Juan tras fase 1 si se vuelve a exponer `'readonly'` en `TEAM_ROLES` o si se documenta su retiro manteniendo coherentes asistente, servidor y `permisos-y-capacidades.md`.
- Estado: abierto

#### AF1-017 — Dos etiquetas sobre fondo oscuro en `natalia-frutos.vercel.app` tienen contraste insuficiente (`4.01:1`)
- Gravedad: baja
- Tipo: configuración / web de Natalia
- Bloque y paso: B7.1
- Qué pasa: Al evaluar contraste WCAG 2.2 con `axe-core` en Chromium, Firefox y WebKit sobre `https://natalia-frutos.vercel.app/`, las dos etiquetas `.course-mini-card > .course-mini-head > .mini-tag` («Taller Práctico» y «Guía & Masterclass») combinan texto dorado `#c38b25` sobre fondo `#403525`, dando relación `4.01:1` por debajo del mínimo `4.5:1` para texto chico. En todas las `36` pantallas propias de Cita Suite (públicas e internas, modo claro y oscuro) el resultado fue `0` violaciones de contraste.
- Cómo se comprobó: Matriz `B7.1` en Chromium (`b7-1-chromium.json`), Firefox (`b7-1-firefox.json`) y WebKit (`b7-1-webkit.json`), verificada a ojo en `web-natalia/1280x800-light.jpg`.
- Dónde: `https://natalia-frutos.vercel.app/` (CSS de `.course-mini-card .mini-tag`).
- Efecto para Natalia o sus pacientes: Lectura algo apagada en esas dos etiquetas de cursos de su web editorial; no afecta el turnero embebido ni la app de Cita Suite.
- Corrección propuesta: Aclarar levemente el tono de texto de `.mini-tag` (al menos `#d29b38` o similar para superar `4.5:1`) en `juan-altamira/web-natalia` cuando se publiquen ajustes de fase 2.
- Estado: abierto

#### AF1-018 — En `/turno/[token]`, «Indicaciones para tu turno» queda fuera de `max-w-3xl` y encima de `<h1>Tu turno quedó reservado</h1>`
- Gravedad: media
- Tipo: producto
- Bloque y paso: B7.2.3 (observado en B0.5 y confirmado en vivo en Natalia)
- Qué pasa: En `PublicAppointmentPage.svelte:1507`, los bloques condicionales `Arancel registrado al reservar` e `Indicaciones para tu turno` se renderizan directamente dentro de `<main>` antes de `<div class="mx-auto flex w-full max-w-3xl flex-col gap-5">` y antes de `<section class="ux-hero"><h1 class="ux-title">Tu turno quedó reservado</h1>`. En escritorio la tarjeta se estira a todo el ancho de la ventana sin respetar `max-w-3xl`, y en móvil (`390x844`) las ~20 líneas de indicaciones por obra social de Natalia ocupan toda la primera pantalla y dejan fuera del pliegue inicial el título de confirmación, la fecha y el profesional del turno.
- Cómo se comprobó: Capturas reales de `/turno/` en móvil (`390x844`) en B0.5 (`b0-5-reserva-gemelo.png`) y en B7.2 sobre Natalia (`b7-recorridos/b7-2-uno-creado.jpg`, `b7-recorridos/b7-2-dos-video.jpg`) + lectura de `PublicAppointmentPage.svelte:1506-1525`.
- Dónde: `apps/web/src/lib/components/appointments/PublicAppointmentPage.svelte:1507-1516`.
- Efecto para Natalia o sus pacientes: Al confirmar una reserva desde el celular, la primera vista que ve el paciente de Natalia no muestra «Tu turno quedó reservado» sino únicamente el instructivo de obras sociales.
- Corrección propuesta: Mover arancel e indicaciones dentro de `<div class="mx-auto flex w-full max-w-3xl flex-col gap-5">`, debajo del `<section class="ux-hero">` de confirmación (o después del resumen de fecha/hora), y validar visualmente en captura móvil de `/turno/`.
- Estado: abierto

#### AF1-019 — El rol `readonly` ve el botón `+ Nuevo paciente` habilitado aunque crear devuelve `403`
- Gravedad: baja
- Tipo: producto
- Bloque y paso: B7.4
- Qué pasa: En `/odonto/pacientes`, la interfaz muestra el botón `+ Nuevo paciente` habilitado (`hasNuevoPaciente: 1`) para el rol «Solo lectura» (`readonly`) porque `canCreatePatient` evalúa la capacidad del plan (`allowedCapabilities.canCreatePatient`) sin verificar `context.canOperate`. Al enviar `POST /odonto/pacientes?/create_patient`, la base y el servidor rechazan correctamente la creación (`PATIENT_CREATE_DENIED`, respuesta `403` con mensaje «Tu acceso cambió o no permite crear esta ficha. Recargá la pantalla para continuar.»).
- Cómo se comprobó: Recorrido del rol `readonly` en `b7-recorridos/b7-4-roles-gemelo.json` (`routes['/odonto/pacientes'].hasNuevoPaciente: 1`), lectura de `/odonto/pacientes/+page.svelte:353` y `patient-list.ts:181,243`, y envío de prueba `POST ?/create_patient` en el gemelo (`403 PATIENT_CREATE_DENIED`).
- Dónde: `apps/web/src/routes/odonto/pacientes/+page.svelte:353`, `apps/web/src/lib/server/patients/public/patient-list.ts:181,243`.
- Efecto para Natalia o sus pacientes: Ningún riesgo de escritura ni filtración (la barrera SQL lo bloquea); sólo confusión visual si se asigna un usuario `readonly` y ve el botón habilitado hasta que intenta guardar.
- Corrección propuesta: Exigir `context.canOperate` (o permisos de creación según `permisos-y-capacidades.md`) al calcular `canCreatePatient` en `patient-list.ts` y ocultarlo o deshabilitarlo en `/odonto/pacientes/+page.svelte`, cubriendo el caso con prueba E2E de `readonly`.
- Estado: abierto

#### AF1-020 — Dependencias con avisos de seguridad en `pnpm audit --prod` (`@sveltejs/kit` / `devalue` y paquete `apps/natalia`)
- Gravedad: baja
- Tipo: producto
- Bloque y paso: B10.7
- Qué pasa: `pnpm audit --prod --json` devuelve código `1` con `25` avisos (`0` críticos, `10` altos, `11` moderados, `4` bajos): en la cadena activa de `apps/web` (`@sveltejs/kit@2.70.3` + `devalue@5.8.1`) aparecen avisos de `devalue` (`<= 5.9.2`, corregidos en `>= 5.9.3`, aunque `devalue.parse`/`uneval` no se exponen directamente a cargas no confiables) y avisos de `@sveltejs/kit` (`remote functions form`, `query.batch`, `adapter-node`, resolución protocol-relative). Los demás avisos corresponden a `apps/natalia` (`astro`, `unifont>undici`, `source-map-js`), plantilla que no está publicada (Natalia usa la web estática sin `package.json` en `juan-altamira/web-natalia`).
- Cómo se comprobó: `pnpm audit --prod --json`, `pnpm audit --json`, lectura de versiones instaladas en `node_modules` y verificación de ausencia de `package.json` en `../Web Natalia`.
- Dónde: `pnpm-lock.yaml`, `apps/web/package.json` (`@sveltejs/kit@2.70.3`, `devalue@5.8.1`), `apps/natalia/package.json`.
- Efecto para Natalia o sus pacientes: Exposición baja hoy mientras no se usen `remote functions`/`query.batch`/`adapter-node`, aunque mantener dependencias desactualizadas acumula deuda de seguridad.
- Corrección propuesta: Actualizar `@sveltejs/kit` / `devalue >= 5.9.3` (y dependencias de `apps/natalia` o retirar su workspace si queda archivado) tras fase 1, corriendo nuevamente `pnpm audit --prod` y verificación completa antes de desplegar.
- Estado: abierto

## Pendientes

| Identificador | Qué no se pudo comprobar | Necesita | Bloque |
|---|---|---|---|
| AF1-P01 | Límites de envío y plantillas reales cargadas en Supabase Auth (incluyendo comparación con `supabase/templates/recovery.html`) | panel de Supabase | B2.4 |
| AF1-P02 | Descifrado y restauración completa desde copia guardada en Google Drive con la clave privada | clave privada y decisión de Juan | B2.5 |
| AF1-P03 | Registros SPF (`TXT @`) y DMARC (`TXT _dmarc`) del dominio raíz `cita-suite.com.ar` | configuración DNS de Juan en Cloudflare | B2.6 |
| AF1-P04 | Cuatro consultas editoriales con honorarios de referencia (`$32.000 ARS`) en la web vs dos prestaciones generales sin precio en el turnero | decisión de Natalia | B3.5 |
| AF1-P05 | Visualización real en la bandeja de entrada de `citasuite@gmail.com` y clic desde correo al enlace de baja | sesión de un panel (casilla `citasuite@gmail.com`) | B9.7 |
| AF1-P06 | Envío real de comprobantes y recordatorios desde el remitente verificado propio de Natalia | dato de Natalia, Cloudflare DNS y alta Zoho | B9.7 |

#### AF1-P01 — Límites de envío y plantillas reales cargadas en Supabase Auth
- Bloque y paso: B2.4
- Por qué: La API pública `/auth/v1/settings` no expone las plantillas HTML cargadas ni los topes de envío por hora configurados en el panel.
- Necesita: sesión de un panel (panel de Supabase del proyecto `yjzferwuzbtgpmdnzlcb`).
- Qué se hizo en su lugar: Se verificó por `/auth/v1/settings` (`b2-4-supabase-auth.json`) que `mailer_autoconfirm: false` (confirmación obligatoria encendida), `disable_signup: false` y proveedores `email: true` y `google: true`.

#### AF1-P02 — Descifrado y restauración completa desde copia de Drive con clave privada
- Bloque y paso: B2.5
- Por qué: `recover.py` requiere la clave privada GPG y contraseña que están en custodia física externa de Juan.
- Necesita: decisión de Juan (y su kit externo de recuperación).
- Qué se hizo en su lugar: Se comprobaron las últimas 30 corridas de `Encrypted Cita Suite backup` y `Check backup freshness and integrity` en `Juan4787/cita-suite-respaldos` (`b2-5-runs.json`, todas `success`; la cron de `04:07Z` viene iniciando entre `10:18Z` y `13:05Z`) y se despachó el ensayo aislado `backup.yml -f mode=rehearsal` (`44473588567`, en ejecución).

#### AF1-P03 — Registros SPF y DMARC del dominio raíz `cita-suite.com.ar`
- Bloque y paso: B2.6
- Por qué: `dig` confirmó que hoy `cita-suite.com.ar TXT` sólo contiene `google-site-verification=...` y `_dmarc.cita-suite.com.ar TXT` está vacío; ya figuraba en los pendientes de Juan.
- Necesita: proveedor (Cloudflare DNS, en manos de Juan).
- Qué se hizo en su lugar: Se verificaron `app.cita-suite.com.ar` (`A`/`AAAA` vía Cloudflare proxy) y los dos registros de `ramirez.cita-suite.com.ar` (`913208._domainkey` TXT y `bounce-zem` CNAME), que coinciden exactamente con Zoho.

#### AF1-P04 — Cuatro consultas editoriales con honorarios en la web vs dos prestaciones generales en el turnero
- Bloque y paso: B3.5
- Por qué: La portada y subpáginas de `https://natalia-frutos.vercel.app` presentan 4 consultas editoriales (`Consulta Médica Integrativa`, `Consulta de Seguimiento y Evolución`, `Medicina del Estrés y Regulación del Descanso`, `Fitoterapia, Hongos Medicinales y Microbiota`, con «Honorarios de referencia \$32.000 ARS»), mientras el turnero (y la sección dinámica `#public-catalogue`) ofrece 2 prestaciones (`Primera consulta` y `Consulta de seguimiento`, `price_label: null`). Depende de que Natalia defina cómo alinear texto comercial, honorarios y prestaciones reales.
- Necesita: dato de Natalia (definición en fase 2).
- Qué se hizo en su lugar: Se comprobó que cada tarjeta de la web aclara «La agenda muestra las prestaciones, duraciones y aranceles que habilite el consultorio» y que `#public-catalogue` en la portada consume en vivo las 2 prestaciones reales de `/api/public/reservas/.../catalogo`.

#### AF1-P05 — Visualización real en la casilla `citasuite@gmail.com` y clic desde bandeja al enlace de baja
- Bloque y paso: B9.7
- Por qué: No se abrió sesión web en Gmail para respetar la prohibición de abrir sesiones externas durante la fase 1.
- Necesita: sesión de un panel (ingresar a `citasuite@gmail.com` en fase 2).
- Qué se hizo en su lugar: Se verificó la entrega real de `8/8` correos en Zoho (`private.appointment_email_deliveries` en estado `delivered`, `8/8` eventos webhook `delivered` en `private.email_provider_events` y `6/8` con `reference=1` inmediato en `scripts/zoho-cpaas.py reference`; los últimos 2 avisos de cancelación tuvieron webhook `delivered` pero aún no aparecían indexados en `reference`), más render HTML/texto local en `B9.5` y prueba real en navegador del enlace `/correo/baja/[token]` (`b9-4-baja-comprobada.json`).

#### AF1-P06 — Correos reales desde el remitente propio de Natalia
- Bloque y paso: B9.7
- Por qué: `Dra Natalia Frutos` tiene hoy `email_sender_ready: false` y `verified_from_email: null` en `private.business_email_senders` (`AF1-002`).
- Necesita: dato de Natalia + proveedor + configuración DNS (definir dirección propuesta `turnos@natalia-frutos.cita-suite.com.ar`, dar de alta en Zoho, cargar registros en Cloudflare, registrar en producción y probar envíos reales en fase 2).
- Qué se hizo en su lugar: Se probaron en producción los 4 propósitos (`booking_receipt`, `reschedule_receipt`, `cancellation_receipt` y `reminder_24h`) con el código compartido en Consultorio Ramírez (`B9.2`–`B9.4`) y se generaron en local las 4 plantillas con los datos reales de Natalia vía `buildAppointmentEmail` (`B9.5`, con y sin dirección física, modalidad presencial y virtual, horario `America/Argentina/Cordoba`).

## Decisiones del ejecutor

- 2026-11-19 03:37 hora argentina — Despachar una única corrida de `backup.yml -f mode=rehearsal` en `Juan4787/cita-suite-respaldos` (`44473588567`). Fundamento: lo indica B2.5 («si el presupuesto lo permite, correrlo una vez»), se verificó en `rehearse.mjs` que sólo levanta servicios aislados dentro del runner sin mutar producción ni necesitar la clave privada, no había otra corrida activa y no se ejecutaba un despacho manual desde el 30-oct (`41131024848`, ~5 min; el repositorio privado tiene ~19 corridas diarias de ~5 min en el mes, dentro de la cuota gratuita). Alternativas descartadas: omitir el ensayo (dejaría B2.5 incompleto sin necesidad) o inspeccionar facturación API (devuelve 404 sin scope `user`).

## Bitácora

### 19 de noviembre de 2026 — plan escrito, sin ejecución

- Hecho: Juan definió el alcance y pidió el plan de la fase 1. Su pedido textual está en la sección 1 del plan. Se escribieron el plan y este registro.
- No se ejecutó nada de la auditoría. Al planificar sólo se leyeron archivos locales y se comprobó qué accesos ya guardados funcionan: GitHub con las dos cuentas, `wrangler` con su sesión, credenciales locales de Zoho, claves del `.env` y navegadores de Playwright.
- Siguiente: esperar la orden expresa de Juan (plan, sección 3). Con ella, bloque B0, paso B0.1.

### 19 de noviembre de 2026 03:04 hora argentina (06:04 UTC) — B0.1 Inicio de la fase 1, orden de Juan y comprobación inicial
- Hecho:
  - Recibida orden expresa de Juan (19-nov 03:01 AR / 06:01 UTC): «Ejecutá la fase 1 de la auditoría final de noviembre; autorizo lecturas y escrituras de prueba en producción».
  - Al correr `node scripts/check-repo-sync.mjs`, falló por 1 archivo modificado sin commit: `docs/plans/propuesta-senas-avisos-natalia.md` (mtime `03:01:21`, líneas 1–1384 truncadas a blanco dejando sólo las últimas 81 líneas sin agregados). Se inspeccionó con `diff -u` contra `HEAD` (0 líneas nuevas) y se restauró con `git restore docs/plans/propuesta-senas-avisos-natalia.md`.
  - Tras restaurar, `node scripts/check-repo-sync.mjs` aprobó (`rama main en ac5358b4 | GitHub ac5358b | producción 68cc273 | cambios sin commitear 0`).
  - Completadas todas las lecturas obligatorias de la sección 11 (11 puntos, incluida la lectura de `docs/clientes/natalia-frutos/informacion-20261029.md` sin copiar datos personales).
  - Comparados los datos fijos de la sección 4.1 del plan con `docs/ESTADO-VIGENTE.md`: coinciden exactamente (instantánea `68cc273385c169e02e22504a7d0d00b2ed532b85`, `main` `f147d127`, Worker `app` `ef410385-86de-46b7-a804-80ba592a2a9c`, programador `cita-suite-scheduler` `0f77c160-ccf0-46e9-bac7-dce4051accf1` con cinco cron, 169 migraciones, interruptores `reschedule_enabled` y `email_producer_enabled` encendidos, `GOOGLE_CALENDAR_MANAGED_ENABLED=true`, tope diario 100 con reserva 10, crédito Zoho 9.997 vencimiento 3-dic-2026, verificación previa corrida `44442511625` / paquete `44442536738` / navegador sobre paquete `44445038985`).
- Comando o herramienta: `node scripts/check-repo-sync.mjs` (dos veces: falla inicial y aprobación tras `git restore`).
- Resultado: OK, sin cambios sin commitear sobre código ni docs previas; lecturas obligatorias completas.
- Evidencia: salida directa de `check-repo-sync.mjs` en sesión y comparación contra `docs/ESTADO-VIGENTE.md`.
- Siguiente: B0.2 crear carpeta de evidencia `.verification/auditoria-final-noviembre-fase-1/` y subcarpetas con permiso 700, luego B0.3 prueba de conexión por puerto 6543.

### 19 de noviembre de 2026 03:05 hora argentina (06:05 UTC) — B0.2 y B0.3 Carpeta de evidencia y conexión a producción por puerto 6543
- Hecho: creada `.verification/auditoria-final-noviembre-fase-1/` con sus 13 subcarpetas (`b0-preparacion` a `b11-cierre` más `herramientas`) con permiso `700`. Escrita `herramientas/lib.mjs` y ejecutada la lectura mínima de prueba en `begin transaction read only ... rollback`.
- Comando o herramienta: `mkdir -p -m 700 ...` y `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-3-ping.mjs`.
- Resultado: conexión exitosa en puerto `6543`, PostgreSQL `17.6`, `tx_read_only: "on"`, hora del servidor `2026-11-19T06:05:10.492836+00:00`.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/ping.json`.
- Siguiente: B0.4 inventario completo del esquema.

### 19 de noviembre de 2026 03:06 hora argentina (06:06 UTC) — B0.4 Inventario completo del esquema
- Hecho: inventariadas en sólo lectura todas las tablas de `public` y `private` con columna `business_id`, la cadena completa de claves foráneas hacia `appointments`, `patients`, `professionals` y `businesses`, todas las tablas de `storage` y los buckets.
- Comando o herramienta: `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-4-esquema.mjs`.
- Resultado: `169` migraciones (última `20261118020000`), `78` tablas con `business_id` en `public`/`private` (`96` tablas de aplicación en total), `79` nodos en cadena FK (`169` aristas), `10` tablas en `storage` y `1` bucket (`patient-clinical-files`, privado, límite 5 MB).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/esquema.json`.
- Siguiente: B0.5 herramientas de foto y limpieza, y B0.6 foto previa de Natalia.

### 19 de noviembre de 2026 03:12 hora argentina (06:12 UTC) — B0.5 (escritura) y B0.6 Foto previa de Natalia
- Hecho: escritas en `herramientas/` las herramientas `foto-consultorio.mjs`, `verificar-reservas.mjs` y `limpiar-pruebas.mjs` usando dinámicamente las `78` tablas de `b0-preparacion/esquema.json`, las `28` secciones de configuración sin columnas de fecha de actualización ni datos personales en el recibo, y el borrado transaccional en orden de dependencias (`ensayo`/`aplicar`). Tomada la foto previa de Natalia en sólo lectura (`B0.6`). Queda pendiente probar `foto-consultorio.mjs` y `limpiar-pruebas.mjs` en el gemelo apenas se cree (`B0.7`–`B0.8`).
- Comando o herramienta: `node .verification/auditoria-final-noviembre-fase-1/herramientas/foto-consultorio.mjs c488f625-cb9a-41ec-8526-b7ec03c4646b b0-preparacion/foto-natalia-antes.json`.
- Resultado: `tableCount=78`, `configSha256=b8ed8cd6780bea7262024a2410ebf1e39fe4ca102c0b9d53fc05fd4501ffe1f5`, `storage.objects=0`. Nota observable para investigar en B1.4: a diferencia de `despues-de-limpiar.json` (1-nov), el consultorio hoy registra `1` paciente, `1` turno, `1` excepción de disponibilidad y `7` filas en `audit_logs`. No se modificó ni se leyó PII.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/foto-natalia-antes.json`.
- Siguiente: B0.7 crear el gemelo «Gemelo AF1 — no usar» con su dueña `citasuite+af1-duena@gmail.com` y acceso pagado aparte (pre-registrado en Escrituras vivas).

### 19 de noviembre de 2026 03:16 hora argentina (06:16 UTC) — B0.7 Creación del consultorio gemelo y su dueña
- Hecho: desde el panel maestro (`/odonto/maestro`) en Playwright local se creó «Gemelo AF1 — no usar» con `citasuite+af1-duena@gmail.com` (acceso inicial 7 días); se creó la cuenta de la dueña vía Admin API de Supabase con correo confirmado y contraseña aleatoria guardada sólo en la evidencia privada (permiso 600); se hizo el primer ingreso de la dueña tomando la invitación sin crear consultorio extra; y desde el panel maestro se sumaron 12 meses de acceso manual (`extend_access`), dejando `access_source='manual'`, `is_permanent=false` y vigencia hasta `2027-11-21T06:14:57Z`, igual que Natalia. Nota técnica: en el primer intento `b0-7-crear-gemelo.mjs` falló al buscar la opción del selector dentro de `.master-business-card` porque `styledSelect` monta la lista en `document.body`; se completó el acceso reutilizando `session-master.json` con `b0-7-completar-acceso.mjs` (sin gastar otro login).
- Comando o herramienta: `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-7-crear-gemelo.mjs` y `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-7-completar-acceso.mjs`.
- Resultado: consultorio `9b15c9b9-0368-4700-bb68-505d20f118ef` (`gemelo-af1-no-usar`), dueña `5c492b1e-3066-455f-9d6b-c125325ef448`, `ownerMemberships=1` (`active`), `invites=accepted`, `accessSource=manual`.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/gemelo-creado.json`, `cuentas-gemelo.json`, `session-master.json`, `session-duena.json`, `01-gemelo-creado.png`, `02-duena-primer-ingreso.png`, `03-gemelo-acceso-manual.png`.
- Siguiente: B0.8 comprobar el gemelo y probar `foto-consultorio.mjs` en el gemelo.

### 19 de noviembre de 2026 03:17 hora argentina (06:17 UTC) — B0.8 Comprobación del gemelo y prueba inicial de B0.5
- Hecho: comprobado que `/reservar/gemelo-af1-no-usar` responde HTTP 200 con «Gemelo AF1 — no usar» y sin referencias a Natalia; comprobado en BD de sólo lectura que la cuenta de Natalia mantiene 1 sola membresía (`c488f625-cb9a-41ec-8526-b7ec03c4646b`) sin cruces de invitaciones, alias ni correos; y ejecutada `foto-consultorio.mjs` sobre el gemelo (`configSha256=0dd67ba6095674e4b2695616664bd947c84b89b45da742c8ab72e299779e1a6d`). La prueba de `limpiar-pruebas.mjs` en el gemelo queda para el final de B6.1 (cuando tenga servicios y reglas cargados), antes de tocar Natalia en B7.2.
- Comando o herramienta: `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-8-comprobar-gemelo.mjs` y `node .verification/auditoria-final-noviembre-fase-1/herramientas/foto-consultorio.mjs 9b15c9b9-0368-4700-bb68-505d20f118ef b0-preparacion/foto-gemelo-inicial.json`.
- Resultado: `ok: true` en ambos controles; `78` tablas contadas en el gemelo (`8` con filas > 0).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/gemelo-comprobado.json` y `foto-gemelo-inicial.json`.
- Siguiente: commit de B0 y comenzar B1.1 (lectura completa de la configuración real de Natalia).

### 2026-11-19 03:32 hora argentina — B1.1–B1.6 Inspección real del consultorio de Natalia, turnero, deltas, plan y correo
- Hecho: Se leyó en sólo lectura toda la configuración de Natalia (`business`, prestaciones, profesional, reglas, excepción, integración web, política de correo, plan manual, equipo, calendario, almacenamiento y avisos), se comprobó el turnero público como paciente por modalidad y servicio (semana del `2026-11-30`), se compararon los deltas de las 78 tablas contra `despues-de-limpiar.json` del 1-nov confirmando 0 restos de pruebas y actividad real de Natalia el 4-nov (`11:44–12:33Z`), se verificó en el gemelo que Mercado Pago queda oculto con el plan manual vigente, y se revisó el flujo de correo con `sender_verified = false` y la respuesta HTML de `/reservar/` y `/embed/v1/`. Se abrieron los hallazgos `AF1-001` a `AF1-006`.
- Comando o herramienta: Scripts `b1-1-configuracion.mjs`, `b1-3-turnero.mjs`, `b1-4-restos.mjs`, `b1-5-gemelo-suscripcion.mjs`, consulta extra `b1-1-extra` y `curl -sS` / `rg -n`.
- Resultado: `turnero-natalia.json` `24/24` controles `ok: true` en la semana del 30-nov, aunque `firstDay` fue `2026-11-19` pese a `allow_same_day_booking: false` (`AF1-001`); `b1-5-y-b1-6.json` `ok: true` y `0` entregas de correo creadas para Natalia; `6` hallazgos abiertos (`1` alto, `3` medios, `2` bajos).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b1-configuracion/natalia-config.json`, `b1-1-extra.json`, `turnero-natalia.json`, `restos-natalia.json`, `b1-5-y-b1-6.json` y `gemelo-suscripcion-plan-manual.png`.
- Siguiente: commit de B1 y comenzar B2.1 (Cloudflare Worker `app` y programador).

### 2026-11-19 03:39 hora argentina — B2.1–B2.8 Producción: Cloudflare, tareas, Zoho, Supabase, copias, DNS, cabeceras y exposición
- Hecho:
  - **B2.1:** Confirmado Worker `app` en versión `ef410385-86de-46b7-a804-80ba592a2a9c` (`68cc2733`), `missingSecrets: []`, `shadowingSecrets: []`, variables idénticas a `apps/web/wrangler.jsonc`, y 8 secretos adicionales heredados/opcionales (`AF1-008`). Scheduler `cita-suite-scheduler` en versión `0f77c160-ccf0-46e9-bac7-dce4051accf1` con sus 5 cron exactos confirmados por Cloudflare API (`*/5 * * * *`, `1-59/5 * * * *`, `2-59/5 * * * *`, `3-59/5 * * * *`, `17 */3 * * *`).
  - **B2.2:** Comprobado `legacy_entrypoints_enabled: false`, `8` tareas `pg_cron` activas con últimos 20 runs `succeeded`, `clinical_storage_budget.updated_at` actualizado hoy a las `06:27:15Z` y `storageBudget` de Natalia a las `03:17:20Z` (crons `uploads` y `storage`), `0` envíos de correo trabados en `sending` o vencidos sin descartar (`1` entrega `reminder_72h` de otro consultorio de prueba expirada el 17-nov), y `0` fallos recientes en `push_delivery_attempts`.
  - **B2.3:** Zoho CLI operativo (`1` agente activo `agent_1`, `3` dominios verificados, `10` logs recientes, `ramirez.cita-suite.com.ar` verificado para salida). En `/odonto/maestro/correo` figura crédito `9.997` (`9.993` restantes, `0 de 100` envíos en 24h) sin aviso de vencimiento aún (`AF1-007`). Probado `/api/zoho/webhook`: `GET` `200`, `POST` sin firma `200`, `POST` con firma inválida `401` (`6` eventos históricos en `private.email_provider_events`, último 11-nov).
  - **B2.4:** `/auth/v1/settings` confirmó `mailer_autoconfirm: false`, `disable_signup: false`, proveedores `email` y `google` activos; plantillas/límites quedan en `AF1-P01`.
  - **B2.5:** Últimas 30 corridas de respaldos y monitor en `Juan4787/cita-suite-respaldos` en `success` (cron `04:07Z` ejecutándose entre `10:18Z` y `13:05Z`); despachada una corrida `mode=rehearsal` (`44473588567`, en curso); descifrado con clave privada en `AF1-P02`.
  - **B2.6:** Verificados con `dig` `app.cita-suite.com.ar` y DKIM/CNAME de `ramirez.cita-suite.com.ar` contra Zoho; faltan SPF/DMARC del dominio raíz (`AF1-P03`).
  - **B2.7:** Verificados HSTS, CSP, `Permissions-Policy`, `Referrer-Policy`, redirección `http -> https` (`301`), `Cache-Control: private, no-store` en `/odonto/agenda` y `/login`, `no-store` en `/reservar/`, `x-robots-tag: noindex, nofollow, noarchive` en `/turno/`, `frame-ancestors https://natalia-frutos.vercel.app` (y `403` para origen no autorizado) en `/embed/v1/...`, y servicio directo actual en `workers.dev`.
  - **B2.8:** `check-api-exposure.mjs production` probó `78` relaciones con clave `anon`: `exposed: []`.
- Comando o herramienta: `wrangler`, API de Cloudflare, `scripts/zoho-cpaas.py`, `curl`, `dig`, `gh`, Playwright (`b2-3-maestro-correo.mjs`), consulta SQL en sólo lectura y `node scripts/check-api-exposure.mjs production`.
- Resultado: `2` hallazgos bajos nuevos (`AF1-007`, `AF1-008`) y `3` pendientes (`AF1-P01`..`AF1-P03`); `B2.5` queda pendiente sólo de la finalización del ensayo `44473588567`.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b2-produccion/` (`b2-1-*`, `b2-2-y-b2-3-db.json`, `b2-3-*`, `maestro-correo.png`, `b2-4-supabase-auth.json`, `b2-5-*`, `b2-6-dns.txt`, `b2-7-headers.txt`, `b2-8-api-exposure.json`).
- Siguiente: commit de B2 y ejecutar Bloque B3 (`Su web` `https://natalia-frutos.vercel.app`).

### 2026-11-19 03:43 hora argentina — B3.1–B3.5 Verificación de la web pública de Natalia (`https://natalia-frutos.vercel.app`)
- Hecho:
  - **B3.1–B3.2:** Exportado el árbol limpio de `origin/main` (`8ac6dfee28121e6f5abc7bf4e9d5608e68ab0d0a`) de `../Web Natalia` y verificados los **36 archivos** de `site/` contra `https://natalia-frutos.vercel.app` byte a byte (SHA-256): `36/36` idénticos, `0` discrepancias.
  - **B3.3:** Las `14` páginas HTML tienen `<meta name="robots" content="noindex">` y `/sitemap.xml` y `/sitemap-index.xml` dan `HTTP 404`, pero `robots.txt` tiene `Allow: /` (`AF1-009`).
  - **B3.4:** `0` menciones a `workers.dev`; todas las referencias de reserva enlazan a `https://app.cita-suite.com.ar/embed/v1/aa46a991730483b855ae11445c95b9bf?color_mode=light` (navegación directa, sin `<iframe>`). Al probar los dos `fetch` de `PublicLayout`, `/api/public/reservas/.../catalogo` devolvió `200` con CORS y datos de contacto, pero `/api/public/contacto/...` devolvió `404` por `public_contact_enabled: false` (`AF1-010`).
  - **B3.5:** Confirmadas las 4 consultas editoriales (con referencia `\$32.000 ARS`) vs 2 prestaciones reales sin precio en el turnero (`AF1-P04`).
- Comando o herramienta: `git -C "../Web Natalia" fetch/archive`, `b3-verificar-web.mjs`, prueba HTTP con cabecera `Origin` en `catalogo` y `contacto`.
- Resultado: `36/36` archivos byte-a-byte idénticos; `2` hallazgos nuevos (`AF1-009` bajo, `AF1-010` medio) y `1` pendiente nuevo (`AF1-P04`).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b3-web/verificacion-web.json`, `endpoints-web.json` y `tree/`.
- Siguiente: commit de B3, verificar ausencia de corridas en `Juan4787/cita-suite-verificacion`, lanzar Firefox en B4 y empezar B5 en paralelo.

### 2026-11-19 03:51 hora argentina — B2.5 cierre del ensayo de respaldo + B4.1–B4.2 Firefox lanzado
- Hecho:
  - **B2.5 cierre:** La corrida `44473588567` (`backup.yml -f mode=rehearsal`) finalizó en **`success`** (`06:38:02Z`–`06:44:58Z`): `ok: true`, `sqlRestoreVerifiedThisRun: true`, `tables: 129`, `rows: 4501`, `migrations: 169`, `objectReferences: 26`, `objectMismatches: 0`, `managedObjectsMissing: 0`, `sourceObjectBytes: 11655962`, `isolatedServicesRemoved: true`. `AF1-P02` se mantiene por el descifrado con la clave GPG privada de Juan.
  - **B4.1–B4.2:** Verificado `Juan4787/cita-suite-verificacion` sin corridas en espera ni en curso; despachada la corrida Firefox `44474284831` (`refactoring-verification.yml`, `--ref verify/pagador-f147d127`, `browser_engine=firefox`, `browser_grep=.`, `artifact_run=44442536738`), actualmente `in_progress` en el paso `Verify sequentially`.
- Comando o herramienta: `gh run view 44473588567 -R Juan4787/cita-suite-respaldos`, `gh workflow run refactoring-verification.yml -R Juan4787/cita-suite-verificacion`, `gh run view 44474284831`.
- Resultado: `B2.5 [x]` cerrado sin desvíos; `B4.1 [x]` y `B4.2 [~]` en marcha.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b2-produccion/b2-5-rehearsal-tail.txt`.
- Siguiente: continuar lectura de código/base del Bloque B5 mientras termina la corrida Firefox `44474284831`.

### 2026-11-19 03:56 hora argentina — B5 Lectura completa del código y de la base (Zonas 1 a 14)
- Hecho:
  - Revisadas todas las zonas de código fuente (`apps/web/src`, `apps/scheduler/src`, `packages/shared/src`) y migraciones/funciones SQL relevantes (`supabase/migrations/`), más el inventario de pruebas (`87` `pgTAP`, `293` unitarias/servidor/cliente y `42` especificaciones E2E en `apps/web/e2e/`).
  - Confirmado el origen SQL de `AF1-010` en `supabase/migrations/20261014030000_patient_instructions_public_contact.sql:38,62-69` y la restricción explícita `allowedServiceIds`/`allowedProfessionalIds` en la integración web de Natalia (`natalia-config.json`).
  - Documentados los `3` hallazgos nuevos bajos (`AF1-011` restos de terminología odontológica y «procedimiento» en cuentas `medicine`, `AF1-012` `assign_team_default_services` reactivando `Consulta` y `Otro servicio` en alta de equipo que atiende, y `AF1-013` dos rutas heredadas en `/internal/jobs/` sin guard `legacyJobEntrypointsEnabled`), más la tabla de cobertura y brechas por zona.
- Comando o herramienta: Lectura directa de código/migraciones y búsqueda estructurada con `rg`.
- Resultado: Las `14` zonas de B5 quedan cerradas (`[x]`); `0` hallazgos críticos/altos/medios nuevos en lectura, `3` bajos nuevos (`AF1-011`..`AF1-013`). Total acumulado: `0` críticos, `1` alto, `4` medios, `8` bajos; `4` pendientes (`AF1-P01`..`AF1-P04`).
- Evidencia: Tabla «Lectura completa del código y de la base (B5)» y hallazgos `AF1-010`..`AF1-013` en este registro.
- Siguiente: commit de B5 y consultar el estado de la corrida Firefox `44474284831` para ejecutar B4.3 (o iniciar B6 en el gemelo si Firefox aún continúa, respetando un solo proceso local).

### 2026-11-19 04:10 hora argentina — B4.3–B4.4 Análisis de Firefox (`44474284831`) y lanzamiento de WebKit (`44477462888`)
- Hecho:
  - Descargado el paquete de registros de `44474284831` (`60 MiB`, SHA-256 `582b1185fad27dd2a4ec7b2717d666ae9600f13c088b8413c7a57ba3abf511d5`, `740` archivos extraídos). `browser-diagnostic.json` confirmó **`83` pruebas esperadas aprobadas (`17.3m`), `0` fallas, `0` reintentos, `0` omitidas** en Firefox `150.0.2`. Inspeccionadas visualmente capturas representativas (`availability-dates-natalia-320.jpg`, `team-1280-light-schedule.jpg`).
  - Verificada ausencia de corridas activas y despachada la corrida WebKit **`44477462888`** (`refactoring-verification.yml`, `--ref verify/pagador-f147d127`, `browser_engine=webkit`, `browser_grep=.`, `artifact_run=44442536738`, iniciada `07:09:40 UTC`).
- Comando o herramienta: `gh api .../44474284831/logs`, `python3 -I scripts/collect-verification-evidence.py`, `gh workflow run refactoring-verification.yml`.
- Resultado: `B4.3 [x]` sin desvíos; `B4.4 [~]` en marcha (`44477462888`).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b4-github/firefox-44474284831-logs.zip` y `b4-github/firefox/`.
- Siguiente: continuar con B6 (`B6.3`–`B6.4`) y esperar finalización de `44477462888` (>= 5 min entre consultas).

### 2026-11-19 04:11 hora argentina — B6.1–B6.2 Gemelo configurado desde la UI y comparado contra Natalia
- Hecho:
  - **B6.1:** Como dueña del gemelo en Chromium (`b6-1-configurar-gemelo.mjs`), se replicó paso a paso por pantalla la configuración de Natalia (rubro `medicine`, contacto y WhatsApp, perfil profesional por `make_attending`, servicios `Primera consulta` y `Consulta de seguimiento` de `60` min con indicaciones y descripción, bloques horarios L–J, pregunta `Obra social` de `24` opciones obligatoria, reglas de reserva `90` días / `60` min, integración `Web Gemelo AF1` tema `natalia` presencial + Mié `16:30` virtual con filtro de los `2` servicios y `is_default: true`, preferencias de correo y chequeo de señas/documentos). Cero errores de consola/página/HTTP.
  - **B6.2:** Al comparar la base y `/embed/v1/` del gemelo contra Natalia (`b6-2-comparacion.json`), aparecieron tres imposibilidades reales de la UI: (1) `slot_interval_minutes` quedó en `15` (`10` horarios superpuestos el lunes en vez de los `4` en punto de Natalia, `AF1-014`); (2) la pregunta de `Obra social` no tiene campo `help` para la aclaración de token (`AF1-015`); y (3) `make_team_member_attending` creó `'Consulta'` y `'Otro servicio'` de `30` min y ni la UI ni el servidor permiten ocultarlos o quitarlos (se refuerza `AF1-012` con evidencia visual `b6-1-servicio-base-no-ocultable.png`; sólo el filtro `allowedServiceIds` de `Web Gemelo AF1` + `is_default: true` los oculta en el turnero público).
- Comando o herramienta: `b6-1-configurar-gemelo.mjs` (Chromium headless) y `b6-2-comparar-gemelo.mjs` (SQL read-only + HTTP `/embed/v1/` y `/reservar/`).
- Resultado: `B6.1 [x]`, `B6.2 [x]`; `2` hallazgos nuevos (`AF1-014` medio, `AF1-015` bajo) y actualización con evidencia en vivo de `AF1-012`. Total acumulado: `0` críticos, `1` alto, `5` medios, `9` bajos.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b6-gemelo/{b6-1-configuracion.json,b6-1-servicio-base-no-ocultable.png,b6-2-comparacion.json}`.
- Siguiente: anotados pre-registros en «Escrituras vivas»; ejecutar `B6.3` (4 roles de equipo), validar `limpiar-pruebas.mjs` en el gemelo para cerrar `B0.5` y cerrar `B6.4`.

### 2026-11-19 04:18 hora argentina — B6.3–B6.4 Equipo del gemelo: 4 roles invitados, cuentas creadas e ingresos reales
- Hecho:
  - Desde `/odonto/configuracion/usuarios` con la dueña se invitó vía asistente a `admin`, `reception` y `professional` (`Lic. Prueba AF1`), comprobando en el resumen (`b6-3-resumen-prof.png`) que la app vuelve a mostrar automáticamente `Consulta, Otro servicio` incluidos al agregar un profesional (`AF1-012`), aunque gracias a `Web Gemelo AF1` (`limit_services`, `is_default: true`) no se filtran al enlace público.
  - Al intentar invitar a `readonly`, se constató que `TEAM_ROLES` lo oculta del asistente (`b6-3-wizard-sin-readonly.png`, `AF1-016`), pero la acción `?/add_user` lo acepta: se registró vía `POST ?/add_user` (`200`), tras lo cual la UI mostró la categoría «Solo lectura».
  - Se crearon las `4` cuentas confirmadas con Supabase Admin API (sin enviar correos) y cada cuenta inició sesión en navegador aislado (`session-{admin,recepcion,prof,lectura}.json`), aceptando su invitación en el gemelo con cero consultorios sueltos creados (`strayBusinesses: []`) y aterrizando en sus rutas esperadas (`agenda` para admin/recepción/solo lectura; `mis-turnos` para profesional).
- Comando o herramienta: `b6-3-equipo-gemelo.mjs` y `foto-consultorio.mjs` (foto `b0-5-foto-gemelo-antes.json` previa a validar `limpiar-pruebas.mjs`).
- Resultado: `B6.3 [x]` y `B6.4 [x]`; `1` hallazgo nuevo (`AF1-016` bajo, decisión de Juan); `5/5` roles activos en el gemelo. Total acumulado: `0` críticos, `1` alto, `5` medios, `10` bajos.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b6-gemelo/{b6-3-equipo.json,b6-3-resumen-prof.png,b6-3-wizard-sin-readonly.png}` y `b0-preparacion/b0-5-foto-gemelo-antes.json`.
- Siguiente: validar `limpiar-pruebas.mjs` sobre una reserva marcada en el gemelo para cerrar `B0.5`, revisar WebKit (`44477462888`) y cometer B6.

### 2026-11-19 04:28 hora argentina — B0.5 Validación real y ajuste de `limpiar-pruebas.mjs` en el gemelo (previo a B7.2)
- Hecho:
  - El primer intento de reserva pública con «PRUEBA Cita Suite AF1 0» fue bloqueado en el formulario por `patient-name.ts:8-30` (sólo admite letras y rechaza dígitos). Se documentó el ajuste técnico en `§12 Ajustes al plan` del plan para usar ordinales en letras (`PRUEBA Cita Suite AF Cero`, `Uno`…) en reservas públicas y aceptar el prefijo `PRUEBA Cita Suite AF` en `limpiar-pruebas.mjs`.
  - Se completó la reserva marcada `PRUEBA Cita Suite AF Cero` (`patient 5e9e2ac8...`, `appointment 4341a878...`) desde `/embed/v1/2c05fae1...`. El primer ensayo de `limpiar-pruebas.mjs` detectó `diff={"public.public_booking_attempts": 1}` porque `recordPublicBookingAttempt` guarda `appointment_id` en `metadata->>'appointment_id'` dejando nula la columna `appointment_id`.
  - Se actualizó `limpiar-pruebas.mjs` (y `b0-5-probar-limpieza-gemelo.mjs`) para cubrir también `appointment_id` y `metadata->>'appointment_id'`, y se ejecutó `b0-5-limpieza-v2` (`ensayo` y `aplicar`) borrando las `13` filas generadas en una única transacción (`idsGone: true`, `backToBaseline: true`, `matchesRehearsal: true`, `otherPracticesUnchanged: true`).
  - Se verificó `b0-5-foto-gemelo-despues.json` contra `b0-5-foto-gemelo-antes.json`: `configSha256` idéntico (`9f46b903d57446dd0d2ced2a9d62a82659cc9776f0a4ddc42f92fd1428c13955`) y `0` diferencias en las `78` tablas.
- Comando o herramienta: `b0-5-probar-limpieza-gemelo.mjs`, `limpiar-pruebas.mjs` (`ensayo` + `aplicar`), `foto-consultorio.mjs`.
- Resultado: `B0.5 [x]` validado sin residuos; herramientas listas y probadas antes de entrar a Natalia en `B7.2`.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/{b0-5-reserva-gemelo.json,b0-5-reserva-gemelo.png,b0-5-limpieza-v2-ensayo.json,b0-5-limpieza-v2-aplicar.json,b0-5-foto-gemelo-despues.json}`.
- Siguiente: consultar WebKit `44477462888` (`>= 04:30 AR`) para cerrar `B4.4` y ejecutar `B7.1` (matriz de pantallas y contraste).

### 2026-11-19 04:30 hora argentina — B4.4 WebKit completo en GitHub (`44477462888`): resultado y evidencia
- Hecho:
  - Finalizó en `success` la corrida `44477462888` (`WebKit`, `17m30s` totales; `runId 59ab5bd8-6f38-4e0f-a03e-7b2b290957fd`, `artifact 68cc273385c169e02e22504a7d0d00b2ed532b85`).
  - Descargado e inspeccionado el ZIP (`62M`, SHA-256 `0a0f2b460465726a5c17675d2764253ac8e999e349f28ed15a365facbfb90b50`) y extraídos `762` archivos con `collect-verification-evidence.py` (`SHA-256 a01227e843de2c34aeb76bbab386ad2908f22b2de13a8e6f78b48e53a5acb665`).
  - `browser-diagnostic.json` reporta `expected: 81, skipped: 2, unexpected: 0, flaky: 0, errors: []` (`duration: 793.3s`).
  - Verificados los `2` `test.skip` esperados para Linux WebKit: `request-transport.spec.ts:6` (WebKit Linux descarta cookies `Secure` sobre `http://127.0.0.1` sin TLS) y `booking-embed.spec.ts:43` (WebKit bloquea contenido mixto `http://` de la maqueta embebida dentro de sitio `https://`; en producción ambos van por HTTPS).
  - Inspeccionadas visualmente capturas representativas (`agenda-320.jpg` y `aviso-horario-dark-1280.jpg`): contraste oscuro nítido y diseño consistente; en `320px` la barra inferior abrevia `Recordatorios` / `Pacientes` (`Recor...`, `Pacie...`) y se toma nota para revisarlo en detalle en `B7.1`.
- Comando o herramienta: `gh run view 44477462888`, `gh api .../logs`, `unzip -t`, `python3 -I scripts/collect-verification-evidence.py`, lectura directa de `browser-diagnostic.json`, `request-transport.spec.ts:6`, `booking-embed.spec.ts:43` y capturas.
- Resultado: `B4.4 [x]`. Bloque `B4` completo (Firefox `83/83` + WebKit `81/81` + `2` skips de plataforma sin fallos ni intermitencias).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b4-github/webkit-44477462888-logs.zip` y `.verification/auditoria-final-noviembre-fase-1/b4-github/webkit/`.
- Siguiente: ejecutar `B7.1` (matriz de pantallas y contraste en Chromium 12 tamaños + Firefox/WebKit 3 tamaños, claro y oscuro).

### 2026-11-19 04:58 hora argentina — B7.1 Matriz completa de pantallas y contraste + B7.2.1–B7.2.2 previos a Natalia
- Hecho:
  - **B7.1 (Chromium `888 + 24`, Firefox `222`, WebKit `222` checks):** Probadas `37` pantallas (web de Natalia, los `5` pasos SSR reales del turnero `aa46a991...`, `/reservar/`, `/turno/` inválido, `/login`, `/reset`, `/terminos`, `/privacidad`, todas las pantallas de dueña y de profesional en el gemelo) en modo claro y oscuro (`axe-core` + `worst-case`, desborde horizontal, texto cortado, errores JS/HTTP). En las `36` pantallas de Cita Suite: **`0` desbordes horizontales, `0` cortes de texto, `0` violaciones WCAG de contraste, `0` `pageerror` y `0` errores HTTP**. Sólo la píldora superior del nombre largo `Gemelo AF1 — no usar` trunca con elipsis intencional (`22` ocurrencias en escritorio). Firefox imprimió un aviso de dominio de la cookie Cloudflare `__cf_bm` en el WebSocket de Supabase Realtime (`93` mensajes idénticos sin impacto funcional ni `pageerror`). En `natalia-frutos.vercel.app` (`web-natalia`), `axe-core` detectó `4.01:1 < 4.5:1` en dos `.mini-tag` (`AF1-017` bajo). Se inspeccionaron capturas representativas a ojo en los tres motores (`web-natalia`, `embed-inicio`, `embed-formulario-step5`, `agenda`, `config-suscripcion`, `mis-turnos`, `config-webs`, `profesional-preguntas`, `reservar-slug`, `pacientes-papelera`), notándose también que el primer ensayo de `embed-formulario` había capturado Paso 4 por usar `?time=` en lugar de `?slot=2026-11-30T11%3A00%3A00.000Z`, corregido luego en Firefox, WebKit y suplemento `b7-1-chromium-step5.json`.
  - **B7.2.1:** Confirmado en BD/código antes de tocar Natalia: `sender_verified=false` y `private.business_email_senders=0` (sólo encola eventos/entregas `pending` sin reclamo ni envío real hasta caducar en `discarded`, verificado ya en gemelo), Google Calendar `0`, WhatsApp automático `false` (`message_dispatches=0`), `push_subscriptions=0` (y `push_devices` es sólo del paciente por turno, por lo que el ensayo push se detendrá antes de otorgar permiso) y `appointment_slot_releases` interno limpio al borrar con `limpiar-pruebas.mjs`.
  - **B7.2.2:** Pre-registradas en «Escrituras vivas» `PRUEBA Cita Suite AF Uno` (presencial `2026-12-07`) y `PRUEBA Cita Suite AF Dos` (online `2026-12-09`) con ordinal en letras según el ajuste `§12`.
- Comando o herramienta: `b7-1-matriz-pantallas.mjs` (`chromium`, `firefox`, `webkit`), suplemento Chromium Paso 5 y consultas de sólo lectura B7.2.1.
- Resultado: `B7.1 [x]`, `B7.2.1 [x]`, `B7.2.2 [x]`; `1` hallazgo nuevo (`AF1-017` bajo en web de Natalia). Total acumulado: `0` críticos, `1` alto, `5` medios, `11` bajos.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b7-recorridos/{b7-1-chromium.json,b7-1-chromium-step5.json,b7-1-firefox.json,b7-1-webkit.json}` y `capturas-{chromium,firefox,webkit}/`.
- Siguiente: ejecutar `b7-2-natalia.mjs` desde `https://natalia-frutos.vercel.app/` (`AF Uno` y `AF Dos`), limpiar con `limpiar-pruebas.mjs` y verificar foto posterior (`B7.2.3`–`B7.2.5`).

### 2026-11-19 05:06 hora argentina — B7.2.3–B7.2.5 Recorrido real en Natalia, limpieza transaccional y verificación exacta contra foto previa y turnero B1.3
- Hecho:
  - **B7.2.3:** Desde `https://natalia-frutos.vercel.app/` en móvil emulado (`390x844`, Android UA en flujo 1 con interceptor antes de conceder permiso), se ejecutaron `2` reservas marcadas: (1) `PRUEBA Cita Suite AF Uno` presencial / `Primera consulta` (`2026-12-07 09:00` -> descarga `.ics` `HTTP 200` `BEGIN:VEVENT` -> clic en `Activar recordatorio` disparando `Notification.requestPermission` sin registrar suscripción -> reprogramación a `10:30` -> cancelación); y (2) `PRUEBA Cita Suite AF Dos` virtual / `Consulta de seguimiento` (`2026-12-09 16:30` -> reprogramación a `2026-12-16 16:30` -> cancelación). En el turno virtual se confirmó que aparece «Modalidad: Virtual», «Antes del turno, el consultorio te va a indicar cómo conectarte a la consulta online» y también las indicaciones presenciales ya reportadas en `AF1-005`. En la revisión visual de ambas capturas (`b7-2-uno-creado.jpg` y `b7-2-dos-video.jpg`) se confirmó `AF1-018` (tarjeta «Indicaciones para tu turno» antes del hero `<h1>Tu turno quedó reservado</h1>` y fuera de `max-w-3xl`).
  - **B7.2.4:** Se ejecutó `limpiar-pruebas.mjs` en modo `ensayo` y luego `aplicar` sobre `c488f625-cb9a-41ec-8526-b7ec03c4646b`, borrando en una transacción los `2` pacientes, `2` turnos, `2` intentos públicos, `4` `appointment_slot_releases`, `6` `appointment_email_events`, `6` `appointment_email_deliveries` (creadas en `pending` por el cron y nunca enviadas al tener `sender_verified=false`) y registros hijos (`idsGone: true`, `backToBaseline: true`, `matchesRehearsal: true`, `otherPracticesUnchanged: true`).
  - **B7.2.5:** `foto-consultorio.mjs` posterior (`b7-2-foto-natalia-despues.json`) coincide byte a byte con `foto-natalia-antes.json` (`configSha256: b8ed8cd6780bea7262024a2410ebf1e39fe4ca102c0b9d53fc05fd4501ffe1f5`, `0` diferencias en `78` tablas y `extraCounts`), y `b1-3-turnero.mjs` dio las `24/24` comprobaciones idénticas a B1.3 (`sameChecksAsB1_3: true`).
- Comando o herramienta: `b7-2-natalia.mjs`, `limpiar-pruebas.mjs` (`ensayo` y `aplicar`), `foto-consultorio.mjs`, `b1-3-turnero.mjs`.
- Resultado: `B7.2.3 [x]`, `B7.2.4 [x]`, `B7.2.5 [x]`; `1` hallazgo nuevo (`AF1-018` medio). Total acumulado: `0` críticos, `1` alto, `6` medios, `11` bajos.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b7-recorridos/{b7-2-reservas-natalia.json,b7-2-uno-creado.jpg,b7-2-dos-video.jpg,b7-2-limpieza-ensayo.json,b7-2-limpieza-aplicar.json,b7-2-foto-natalia-despues.json,b7-2-turnero-natalia-despues.json}`.
- Siguiente: anotado pre-registro de datos en el gemelo en «Escrituras vivas»; ejecutar `B7.3` (`b7-3-gemelo-duena.mjs`), `B7.4`, `B7.5` y `B7.6`.

### 2026-11-19 05:37 hora argentina — B7.3–B7.6 Recorridos internos por roles en gemelo, sesiones e iPhone 15 real con Safari
- Hecho:
  - **B7.3 (Dueña en gemelo AF1):** Comprobada edición de paciente (`PRUEBA Cita Suite AF Tres`, `39fb494a-4ce3-476d-a5c7-8123cd3dbd30`), creación y edición de evolución clínica con fecha personalizada `2026-11-12 15:45` (`61ac000d-10dd-4db2-810b-df270c86f8fd`, verificado en BD y captura `b7-3-ficha-paciente.jpg`), subida y visualización real (`naturalWidth: 1`) de PNG privado (`fa210319-4a03-490b-b9ff-e7b65156e578`), envío a `/papelera` y restauración, seguimiento visible (`abf625b0-69e9-427a-bf53-3320d8a860d2`), reprogramación/cancelación de turno `692abd3a-1a30-4798-b257-b5c846cd2a91` con banner de horario liberado, verificación sobre el turno pasado `fe1dd1d1-d1b6-4873-858e-26f336d6adc2` (`[data-started-notice]` sin UI de cancelación, captura `b7-3-turno-pasado.jpg`), `5` roles visibles en equipo, ausencia total de Mercado Pago en `/suscripcion`, y descarga + validación de exportación XLSX (`8` hojas, contiene ficha/evolución/seguimiento, `zeroCrossTenantLeak: true`).
  - **B7.4 (4 roles restantes en gemelo):** Probados `admin`, `reception`, `professional` (no vinculado al paciente de prueba) y `readonly` contra `permisos-y-capacidades.md` con capturas inspeccionadas (`b7-4-{admin,reception,professional,readonly}-home.jpg`). `professional` recibe `404` en la ficha y turno no asignados; `reception` ve agenda y datos administrativos con bloqueo total de historia clínica, alertas, costos y documentos (`canSeeClinicalEntry: false`, `hasAddDocument: 0`); `readonly` accede en modo lectura sin rutas de configuración/papelera (`403` en papelera), detectándose sólo `AF1-019` (`+ Nuevo paciente` visible habilitado aunque `POST ?/create_patient` devuelve `403 PATIENT_CREATE_DENIED`).
  - **B7.5 (Ingreso y sesión):** Comprobado ingreso simultáneo en dos contextos de navegador, cierre de sesión (`Salir` -> `POST /logout`), revocación remota desde segundo navegador, actualización de sesión tras reingreso de `lectura` (3 ingresos con contraseña usados), `1` único pedido de recuperación `/reset` con `citasuite+recuperacion@gmail.com` (`b7-5-reset-enviado.jpg`), y render seguro de `/confirmar-correo#type=signup&...` sin reflejar tokens ni texto crudo en DOM (`b7-5-confirmar-correo.jpg`).
  - **B7.6 (iPhone 15 real iOS 27 Safari vía BrowserStack Free):** BrowserStack Automate permitió sesiones gratuitas sin cargos en `iPhone 15` (`ios 27`). Se ejecutó el recorrido completo del paciente en el gemelo (`PRUEBA Cita Suite AF Safari`, `a21737b4-5dbe-4c86-8e22-99c7db1a8e7e`, turno `902b0872-603d-48e4-afd7-cc736f526454`): inicio y formulario paso 5 (`0px` desborde), envío real hasta `Tu turno quedó reservado` (`b7-6-iphone-confirmado.png`, confirmando `AF1-018` también en Safari iOS real), descarga `.ics` (`200 BEGIN:VEVENT`), reprogramación (`La reprogramación quedó registrada.`, `b7-6-iphone-reprogramado.png`) y cancelación (`b7-6-iphone-cancelado.png`, `status: 'cancelled'`, `0px` desborde).
- Comando o herramienta: `b7-3-gemelo-duena.mjs`, `b7-4-gemelo-roles.mjs`, `b7-5-sesiones.mjs`, `b7-6-browserstack.mjs`, `b7-6-browserstack-flujo.mjs`, `b7-6-browserstack-completar.mjs`.
- Resultado: `B7.3 [x]`, `B7.4 [x]`, `B7.5 [x]`, `B7.6 [x]`; bloque `B7` completo (`0` críticos, `1` alto, `6` medios, `12` bajos).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b7-recorridos/{b7-3-duena-gemelo.json,b7-3-exportacion-gemelo.xlsx,b7-4-roles-gemelo.json,b7-5-sesiones.json,b7-6-browserstack-*.json,b7-6-iphone-*.png}` y capturas `b7-{3,4,5}-*.jpg`.
- Siguiente: commit y push de `B7` y ejecución de `B8` (matriz completa `R1`–`R9`).

### 2026-11-19 05:50 hora argentina — B8 Matriz completa de reglas e invariantes (`R1`–`R9`)
- Hecho:
  - Inventariados los escritores de UI, API, RPCs SQL, triggers, cron y paneles para `R1`–`R9` y ejecutadas pruebas vivas en el gemelo (y lectura/ataques de sólo lectura contra Natalia/Ramírez sin escribir fuera del gemelo) mediante `b8-invariantes.mjs` y `b8-suplemento.mjs`.
  - Confirmado: aislamiento estricto SSR (`404`/vacío) y RLS Supabase con JWT vigente (`0` filas de Natalia y `403/42501` al intentar `INSERT` en Ramírez); `2` carreras simultáneas `2 web + 2 agenda` generando exactamente `1` turno cada una con `appointments_no_overlapping_active` y mensajes claros en los perdedores (`400` web / `409` agenda); rechazo `409` al cancelar pasado (`fe1dd1d1...`) o revivir terminal (`692abd3a...`); unicidad/bloqueo de correo sin remitente listo (`R4`, completando envío vivo en B9); guard temporal SQL de plan manual `R5`; fin de mes `30-nov` y horarios `21:00–23:59 AR` (`00:00–02:45Z` UTC siguiente) en zona `-03:00` (`R6`); barreras clínicas `403`/`404` y bucket Storage privado (`400` directo para anónimo/recepción/prof no vinculado) (`R7`); revocación instantánea `?revoke_links` + rechazo en tokens falsos/cancelados/pasados (`R8`); y aislamiento `404`/`403` en exportación (`R9`). Los turnos ganadores de las carreras (`afa2f8d8...` y `54bdeebb...`) quedaron cancelados al instante, dejando `0` turnos futuros activos en el gemelo.
- Comando o herramienta: `b8-invariantes.mjs`, `b8-suplemento.mjs` y consultas read-only contra catálogo `pg_constraint` / `pg_policies` / `pg_trigger`.
- Resultado: `R1`–`R9` `[x]` en la matriz B8 (completando prueba viva de correo con remitente verificado en `B9`); `0` hallazgos nuevos.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b8-invariantes/{b8-resultado.json,b8-suplemento.json}`.
- Siguiente: commit y push de `B8`, y arranque de `B9` (`B9.1`–`B9.7`: correos E2E en Ramírez).

### 2026-11-19 06:28 hora argentina — B10 Completo: seguridad, permisos (70 rutas +server), CSRF, XSS, archivos, límites, repos e logs
- Hecho:
  - **B10.1 (Matriz de permisos):** Probadas las `70` rutas `+server.ts` y acciones críticas de páginas (`/odonto/agenda`, `/pacientes`, `/pacientes/[id]`, `/configuracion/{negocio,reserva-online,correo,usuarios}`, `/maestro`) con `anónimo`, `dueña de otro consultorio` (en lectura/UUID seguro sobre Natalia), `reception`, `professional` no vinculado y `readonly`. `0` respuestas `>= 500`. Webhooks e `/internal/jobs/*` cortaron con `401`/`403` sin credencial; `reception`/`prof`/`readonly` bloqueados (`403`/`303`) en configuración, maestro, historia clínica y archivos; `otherOwner` recibió `404`/vacío en datos de Natalia. Los `2` pacientes mínimos (`PRUEBA Permiso Test`) creados al verificar que `reception`/`prof` sí tienen permiso de alta quedan registrados en «Escrituras vivas» para limpieza en B11.1.
  - **B10.2 (CORS/CSRF/`Origin: null`):** `24` envíos cruzados con `Origin: https://evil.example` y `Origin: null` (`application/x-www-form-urlencoded` y `text/plain`) contra formularios internos y públicos devolvieron `100% HTTP 403`; excepciones autoverificadas de `cross-site-form.ts` (`/api/zoho/webhook` y `/correo/baja/`) mantuvieron sus rutas listas para servidor/RFC 8058.
  - **B10.3 (XSS):** Evolución clínica con `<script>window.__af1Xss=1</script><img src=x onerror=...><svg onload=...>` renderizó literal escapado en `/odonto/pacientes/...` (`dialogs: 0`, `xssExecuted: null`, `mainScriptsCount: 0`, `\u003Cscript>` en hidratación SvelteKit), en XLSX (`&lt;script&gt;...` en XML) y en `buildAppointmentEmail` (`rawScriptInHtml: false`, `escapedInHtml: true`).
  - **B10.4 (Archivos clínicos):** Rechazados MIME inválido (`image/svg+xml`, `400 INVALID_METADATA`) y exceso sobre `5_000_000` bytes (`5_000_001`, `400 INVALID_METADATA`); GET directo al bucket `public/patient-clinical-files/...` dio `400`; `access-grants` emitió URL firmada (`ttlSeconds: 60`, GET `200`, token manipulado `400`).
  - **B10.5 (Abuso público):** `/api/public/contacto/...` devolvió `HTTP 429` («Esperá un momento antes de consultar el contacto nuevamente.») en el intento `178` de ráfagas IPv4 tras cruzar el tope `120/min`; la reserva pública en gemelo frenó en el intento `4` (`Se alcanzó el máximo de 3 intentos desde esta conexión en 10 minutos. Esperá unos minutos antes de volver a probar.`), deteniéndose de inmediato.
  - **B10.6 (Historia de los 3 repositorios públicos):** Analizados `1.132` commits (`Juan4787/cita-suite`), `5` (`juan-altamira/web-natalia` tras `git fetch`) y `595` (`Juan4787/cita-suite-verificacion` clonado `--mirror` en `/tmp` y borrado al terminar). `0` claves privadas, `0` URLs Postgres con contraseña, `0` tokens de Supabase/Zoho/MercadoPago/BrowserStack y `0` menciones al correo personal de Natalia (`MASTER_EMAIL`/`E2E_MASTER_EMAIL`/`CITA_SUITE_TEST_EMAIL` corresponden a correos de prueba documentados). Web de Natalia sin archivos de credenciales versionados.
  - **B10.7 (`pnpm audit --prod`):** `0` críticos, `10` altos, `11` moderados, `4` bajos (`AF1-020` bajo: `@sveltejs/kit@2.70.3` + `devalue@5.8.1` y cadena `apps/natalia` no desplegada; `web-natalia` es estática sin `package.json`).
  - **B10.8 (`wrangler tail app` sin PII):** Con `apps/web/node_modules/.bin/wrangler tail app --config apps/web/wrangler.jsonc --format json` capturados `7` eventos reales (`32.855` bytes) durante reserva y cancelación en gemelo (`TailReal`, `52772da4...`), confirmando rutas anonimizadas (`/embed/v1/REDACTED`, `/turno/REDACTED`), `0` excepciones y `0` ocurrencias de nombre, correo o teléfono.
- Comando o herramienta: `b10-seguridad.mjs`, `b10-suplemento.mjs`, `b10-5-contacto-limit.mjs`, `b10-6-historia-repos.mjs`, `b10-8-y-b10-5.mjs`, `b10-8-wrangler-real.mjs`, consulta directa a `/odonto/pacientes/...?/create_patient` + `/radiografias` y `pnpm audit --prod --json`.
- Resultado: `B10.1`–`B10.8` `[x]` completo; `1` hallazgo nuevo (`AF1-020` bajo). Total acumulado: `0` críticos, `1` alto, `6` medios, `13` bajos.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b10-seguridad/{b10-1-a-4-resultado.json,b10-1-acciones-exactas.json,b10-3-exportacion-xss.xlsx,b10-suplemento.json,b10-5-contacto-limit.json,b10-6-historia-repos.json,b10-7-pnpm-audit.json,b10-7-pnpm-audit-all.json,b10-8-y-b10-5-resultado.json,b10-8-wrangler-real.json,b10-8-wrangler-tail-real.ndjson}`.
- Siguiente: commit y push de `B10`, esperar el cron `06:48 AR` (`09:48Z`) para cerrar `B9` (`reminder_24h` de `CorreoTres`, baja y cancelación previa) y luego ejecutar `B11`.

### 2026-11-19 13:40 hora argentina (16:40 UTC) — B9 Completo: correos E2E en Ramírez, baja, plantillas de Natalia y cierre sin pendientes
- Hecho:
  - **B9.1 y B9.2:** Comprobada la regla y remitente verificado de Ramírez (`email_sender_ready: true`, `ramirez.cita-suite.com.ar`) y reservadas las pruebas marcadas en Ramírez hacia `citasuite@gmail.com` (`CorreoUno` `cfd006ab-06bd-47b1-b562-eb84cf55ca97`, `CorreoDos` `7fb3ecb7-1ee9-457d-a8f2-4258ddd4fa2f`, `CorreoTres` `37b20570-366f-40da-a961-d2b96c28f9f3`), todas con `booking_receipt` emitido y entregado (`delivered`).
  - **B9.3 (Recordatorios):** Confirmada en producción la regla `covered_by_receipt` de la función SQL `claim_appointment_email_batch`: cuando `due_at` cae dentro de los 30 minutos posteriores a `accepted_at` de un comprobante, el recordatorio se descarta limpiamente (`reminder_72h` de `CorreoUno` y `reminder_24h` de `CorreoDos` con `state: 'discarded'`, `discard_reason: 'covered_by_receipt'`). Con `CorreoTres` (`starts_at: 2026-11-20T09:48:00+00:00`, `+39m45s` después del comprobante `09:08:15Z`), el cron de las `09:48:15 UTC` (`06:48:15 AR`) envió y entregó en vivo `reminder_24h` (`546c8641-0209-44ee-b1d8-7bb0600283a7`, `delivered_at: 2026-11-19T09:48:16Z`, webhook `2d6f.44ffa8780f7f4792.w1.5f48c940...`, `zoho-cpaas.py reference = 1`).
  - **B9.4 (Reprogramación, cancelación y baja):** Reprogramación (`d7b8e764...`) y cancelación (`72615d89...`) de `CorreoUno` vía Playwright entregadas por Zoho (`delivered`); baja probada en UI real sobre `/correo/baja/<token>` (`GET` sólo muestra formulario con `suppressionsAfterGetOnly: 0`, `POST` confirma y registra `suppressionsAfterPost: 1`, revertido al instante) más prueba SQL en `ROLLBACK` con `apply_email_unsubscribe` confirmando `cancellation_receipt` en `state: 'discarded'`, `discard_reason: 'suppressed'` sin dejar suprimido a `citasuite@gmail.com`.
  - **B9.5 (Plantillas de Natalia):** Generadas en local las 4 variantes con los datos reales de `Dra Natalia Frutos` (`buildAppointmentEmail`), verificando horario `America/Argentina/Cordoba` (`09:00`), omisión limpia de «Dirección» y «Cómo llegar» en modalidad virtual o si faltara dirección, botones `Ver mi turno`/`Reprogramar`/`Cancelar`, enlace de baja, cabecera `List-Unsubscribe`, aviso de correo automático y `0` menciones de software.
  - **B9.6 y B9.7 (Limpieza y pendientes):** Cancelados `CorreoDos` (`16:34:56Z`) y `CorreoTres` (`16:34:59Z`) en `/turno/[token]` mucho antes de sus inicios del `20-nov`, verificando tras el cron `16:38:15Z` la entrega de ambos `cancellation_receipt` (`201f78d7...` y `3dfc77b6...`), totalizando **`8/15`** correos reales enviados en toda la fase (`8/8` `delivered` por webhook de Zoho, `6/8` indexados en `reference`), **`0`** entregas pendientes, **`0`** eventos en `appointment_email_events` con `processed_at is null` y **`0`** supresiones activas para `citasuite@gmail.com`. Anotados `AF1-P05` y `AF1-P06`.
- Comando o herramienta: `b9-2-crear-ramirez.mjs`, `b9-2-dos.mjs`, `b9-3-tres.mjs`, `b9-4-{reprogramar-uno-pw,cancelar-uno,baja-ui}.mjs`, `b9-5-plantillas-natalia.mjs`, `b9-6-cerrar-ramirez.mjs --check-and-cancel` y `--final-verify`, `python3 scripts/zoho-cpaas.py {logs,reference}`.
- Resultado: `B9.1`–`B9.6` `[x]` completos, `B9.7` `[!]` (`AF1-P05`, `AF1-P06`), `0` hallazgos nuevos.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b9-correos/{b9-1-ramirez-config.json,b9-2-ramirez-creados.json,b9-3-tres-creado.json,b9-3-reminder24h-vivo.json,b9-4-uno-reprogramado-ok.json,b9-4-uno-cancelado.json,b9-4-baja-comprobada.json,b9-5-natalia-resumen.json,b9-5-*.html,b9-5-*.txt,b9-6-cancelados.json,b9-6-cierre-ramirez.json}`.
- Siguiente: commit y push de `B9`, y ejecución completa de `B11` (cierre de gemelo, verificación final de Natalia, informe final y coherencia documental).

### 2026-11-19 13:50 hora argentina (16:50 UTC) — B11 Completo: cierre del gemelo, comprobación final de Natalia, informe final y coherencia documental
- Hecho:
  - **B11.1 (Limpieza y archivo del gemelo):** Desde `/odonto/configuracion/reserva-online` como dueña del gemelo se pulsó «Pausar nuevas reservas» (`public_booking_enabled: false`). Se eliminaron los `2` objetos en `storage.objects` (`patient-clinical-files`), los `8` pacientes sintéticos (`AF Tres`, `AF Safari`, `CarreraUno..Ocho`, `RegistroLog`, `TailReal`, `2` `PRUEBA Permiso Test`), `7` turnos, evoluciones clínicas, radiografías, seguimiento, sesiones de exportación, intentos públicos y entregas de correo dentro de `9b15c9b9-0368-4700-bb68-505d20f118ef`. Desde `/odonto/maestro` se revocaron todas las sesiones del gemelo y se archivó el consultorio (`Consultorio archivado.`, `archived_at: 2026-11-19T16:43:48.291753+00:00`, `commercial_access_enabled: false`, `0` invitaciones pendientes; `/reservar/gemelo-af1-no-usar` responde «La reserva online no está disponible en este momento.»). El intento limpio `auth.admin.deleteUser` sobre las `5` cuentas sintéticas devolvió `Database error deleting user` en todas por llaves foráneas `NO ACTION` (`business_user_invites` / `business_users` / `allowed_emails`); quedan sin consultorio activo, con sesiones cerradas y listadas en el informe para Juan.
  - **B11.2 (Escrituras vivas y Natalia intacta):** Todas las filas de «Escrituras vivas» quedaron cerradas (`Limpiada` / `Archivada`). La foto final de `Dra Natalia Frutos` (`foto-natalia-final.json`) devolvió exactamente el mismo `configSha256` (`b8ed8cd6780bea7262024a2410ebf1e39fe4ca102c0b9d53fc05fd4501ffe1f5`) que antes de empezar (`b0-preparacion/foto-natalia-antes.json`), con `0` diferencias en `78` tablas, `2` contadores adicionales y `26` secciones de configuración; en Ramírez hay `0` turnos activos de prueba.
  - **B11.3 y B11.4 (Informe, documentos y coherencia):** Escrito el informe final abajo con cobertura completa, hallazgos por gravedad, pendientes, decisiones para Juan, propuesta de fase 2 y veredicto (`Listo con condiciones`). Actualizados `auditoria-final-noviembre-fase-1.md`, `pendientes-vigentes.md`, `AGENTS.md`, `docs/README.md` y `docs/architecture/auditoria-final.md` con búsqueda `rg` sin contradicciones.
- Comando o herramienta: `b11-1-limpiar-gemelo.mjs`, `foto-consultorio.mjs c488f625-cb9a-41ec-8526-b7ec03c4646b b11-cierre/foto-natalia-final.json`, verificación visual de `gemelo-archivado.png` y lectura/contraste automático de `78` tablas.
- Resultado: `B11.1`–`B11.6` cerrados; fase 1 finalizada con veredicto `Listo con condiciones`.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b11-cierre/{b11-1-cierre-gemelo.json,gemelo-archivado.png,foto-natalia-final.json}`.
- Siguiente: commit final, `git push origin main`, `node scripts/check-repo-sync.mjs` y mensaje final a Juan.

---

<a id="informe-final"></a>
## Informe final (B11.3)

### 1. Veredicto de la fase 1

**Veredicto: `Listo con condiciones`.**

- No se encontró **ningún hallazgo crítico** (`0` críticos): el aislamiento entre consultorios (`R1`), el bloqueo de reservas simultáneas (`R2`), los cambios de estado y bloqueo de turnos pasados (`R3`), los correos transaccionales e idempotencia (`R4` + `B9`), la separación entre plan pagado aparte y Mercado Pago (`R5`), la zona horaria `America/Argentina/Buenos_Aires` en fin de mes y franja `21:00–23:59` (`R6`), el almacenamiento clínico privado con URLs firmadas (`R7`), la revocación/autogestión del paciente (`R8`), la exportación por consultorio (`R9`), los 70 endpoints `+server.ts`, CSRF (incluido `Origin: null`), escape XSS en HTML/Excel/correo, tope de abuso y registros Cloudflare sin PII funcionaron correctamente en las pruebas vivas.
- Existe **1 hallazgo alto** (`AF1-001`) y **6 hallazgos medios** (`AF1-002`, `AF1-003`, `AF1-004`, `AF1-010`, `AF1-014`, `AF1-018`) con solución clara, acotada y verificable sin rediseños profundos.
- **Condiciones para considerar lista la entrega a Natalia:**
  1. Resolver `AF1-001` (aplicar o retirar `allow_same_day_booking: false` y definir si `min_booking_notice_minutes: 60` basta o si debe bloquear mismo día desde servidor y UI).
  2. Configurar su remitente verificado en fase 2 (`AF1-P06` / `AF1-002`), o bien apagar `email_enabled` y `require_email` hasta activarlo para no pedir correo obligatorio ni encolar entregas que caducan.
  3. Definir junto con Natalia sus datos operativos pendientes (`AF1-005`, `AF1-006`, `AF1-P04`) y habilitar o unificar el contacto público si quiere teléfono/dirección visibles en `/contacto` (`AF1-010`).
  4. Corregir o aceptar antes del uso masivo los cuatro ajustes recomendados de experiencia y visibilidad: `<title>` SSR en enlace compartido (`AF1-004`), orden y ancho de indicaciones sobre «Tu turno quedó reservado» en móvil (`AF1-018`), aviso previo mayor a 24 h en planes anuales pagados aparte (`AF1-003`) y control de grilla horaria si alguien edita bloques de 60 minutos (`AF1-014`).
- **Alcance explícito del veredicto:** **Este veredicto evalúa exclusivamente lo comprobable en la fase 1 y no cubre los puntos externos de la fase 2** (remitente verificado propio de Natalia, sus correos reales en producción, lectura visual de la casilla `citasuite@gmail.com`, límites/plantillas internas de Supabase Auth, `SPF`/`DMARC` en Cloudflare, descifrado/restauración completa con clave privada de Drive ni dispositivos físicos pendientes).

### 2. Cobertura completa (`B0`–`B11`)

| Bloque | Alcance comprobado | Estado | Hallazgos / Pendientes |
|---|---|---|---|
| **B0. Preparación** | Conexión puerto 6543, esquema completo (`78` tablas con `business_id`), herramientas `foto-consultorio.mjs` y `limpiar-pruebas.mjs` validadas en gemelo, foto basal de Natalia, creación y verificación del gemelo (`9b15c9b9...`) con 12 meses de acceso manual. | `[x]` | — |
| **B1. Configuración real de Natalia** | Lectura read-only completa vs `informacion-20261029.md`, Turnero (`24/24` rutas), cambios del 4-nov y `20–23 nov`, plan manual (`2027-11-01` + gracia `2027-11-03`), comportamiento de correos sin remitente. | `[x]` | `AF1-001`, `AF1-002`, `AF1-003`, `AF1-004`, `AF1-005`, `AF1-006` |
| **B2. Producción en su camino** | Cloudflare Workers/secrets/versiones (`app` y `scheduler`), cron (`cron-job.org` cada 5 min), Zoho crédito (`03-dic`) y `logs`, Supabase Auth settings, copias `cita-suite-respaldos` (`30` éxitos + ensayo `44473588567` verde), DNS (`dig`), cabeceras HTTP y exposición RLS/RPC anónima. | `[x]` `[!]` | `AF1-007`, `AF1-008` / `AF1-P01`, `AF1-P02`, `AF1-P03` |
| **B3. Su web (`natalia-frutos.vercel.app`)** | Árbol GitHub `web-natalia` `8ac6dfee...` cotejado byte a byte en producción (`14/14` URLs `200`, `noindex`), enlaces hacia `/embed/v1/...`, `/api/public/contacto/...` (`404`) vs `/catalogo` (`200`), 4 tarjetas vs 2 prestaciones reales. | `[x]` `[!]` | `AF1-009`, `AF1-010` / `AF1-P04` |
| **B4. GitHub (`Firefox` y `WebKit`)** | Suites completas sobre versión publicada `verify/pagador-f147d127`: Firefox (`44474284831`, `83/83 passed`) y WebKit (`44477462888`, `81 passed`, `2 skipped` documentadas en Linux WebKit, `0` fallos). | `[x]` | — |
| **B5. Lectura de código y base** | Revisión íntegra de las 14 zonas (`calculate.ts`, gestión pública, agenda, clínica/archivos, equipo, exportación, suscripción, correos, scheduler, Auth, `industry`). | `[x]` | `AF1-011`, `AF1-012`, `AF1-013` |
| **B6. El gemelo** | Reconfiguración íntegra como dueña desde la UI y comparación campo por campo contra Natalia + invitación e ingreso real de los 4 roles de equipo (`admin`, `reception`, `professional`, `readonly`). | `[x]` | `AF1-014`, `AF1-015`, `AF1-016` |
| **B7. Recorridos completos** | Matriz visual `1.356` capturas (Chromium `888+24`, Firefox `222`, WebKit `222`), recorrido completo real en Natalia (`AF Uno` y `AF Dos`) con limpieza exacta (`0` diffs en `78` tablas), roles en gemelo, sesiones e iPhone 15 Safari en BrowserStack (`902b0872...`). | `[x]` | `AF1-017`, `AF1-018`, `AF1-019` |
| **B8. Reglas invariantes (`R1`–`R9`)** | Pruebas vivas SQL, HTTP y carreras simultáneas (`2` carreras `2 web + 2 agenda`) para aislamiento, unicidad de turnos, estados terminales/pasados, correos, plan anual, hora AR `-03:00`, clínica privada, gestión de paciente y exportación. | `[x]` | — |
| **B9. Correos de punta a punta** | Comprobantes (`booking`, `reschedule`, `cancellation`), supresión `covered_by_receipt`, envío vivo del recordatorio `reminder_24h` (`09:48:16Z`), baja UI + rollback, plantillas locales de Natalia (`4` variantes) y cancelación previa con `0` pendientes (`8/15` correos reales enviados). | `[x]` `[!]` | `AF1-P05`, `AF1-P06` |
| **B10. Seguridad** | Matriz completa de `70` rutas `+server.ts` y acciones críticas por rol, `24/24` rechazos CSRF (`Origin: null`), XSS en DOM/XLSX/correo, Storage privado + TTL `60s`, límites HTTP `429`/3 intentos, historia de `3` repos públicos (`1.732` commits sin PII/secretos), `pnpm audit --prod` y `wrangler tail app` real (`7` eventos sin PII). | `[x]` | `AF1-020` |
| **B11. Cierre** | Apagado de reserva y limpieza interna del gemelo, `0` binarios, archivo desde `/odonto/maestro`, estado de `5` cuentas sintéticas, foto final exacta de Natalia, informe y coherencia documental. | `[x]` | — |

### 3. Hallazgos por gravedad y corrección propuesta

#### Críticos (`0`)
Ninguno.

#### Altos (`1`)
1. **`AF1-001` (producto, `B1.3`) — `allow_same_day_booking: false` no se aplica en el turnero ni se puede editar en pantalla.** En Natalia coexisten `allow_same_day_booking: false` y `min_booking_notice_minutes: 60`, pero `calculateAvailabilitySlots` solo evalúa la anticipación en minutos (`firstDay: "2026-11-19"` a las `03:21 AR`) y `/odonto/configuracion/reserva-online` tampoco expone el control.
   - *Corrección propuesta:* Con decisión de Juan, aplicar `allow_same_day_booking` en `calculate.ts` (descartando turnos de la fecha local actual en `business.timezone`) y exponer el control en `/odonto/configuracion/reserva-online` —o bien retirar el campo si se decide usar únicamente anticipación en minutos—, empezando por una prueba unitaria en `calculate` que falle con `allow_same_day_booking: false`.

#### Medios (`6`)
1. **`AF1-002` (producto, `B1.6`) — Sin remitente verificado obliga correo al reservar sin avisar y encola entregas que caducan.**
   - *Corrección:* Mientras `sender_verified = false`, no obligar correo ni mostrarlo como útil para envíos, ni encolar entregas en `private.appointment_email_events`/`deliveries` destinadas a vencer (`covered by test`).
2. **`AF1-003` (producto, `B1.5`) — Plan anual pagado aparte (`access_source: 'manual'`) sólo muestra advertencia 24 h antes de `paid_until`.**
   - *Corrección:* Ampliar `shouldShowExpiringWarning` en `commercial-access.ts` para planes manuales (p. ej. 15–30 días antes) y comprobar la vista en período de gracia con prueba unitaria.
3. **`AF1-004` (producto, `B0.8`/`B1.2`) — HTML inicial SSR de `/reservar/` y `/embed/v1/` responde `<title>Cita Suite</title>` sin el nombre del consultorio.**
   - *Corrección:* Evitar que `+layout.svelte` pise en SSR el `<title>` de `PublicBookingFlow.svelte`, validando por petición HTTP sin JS que aparezca `Dra Natalia Frutos`.
4. **`AF1-010` (producto, `B3.4`/`B3.5`) — `/api/public/contacto/...` responde HTTP 404 (error en consola y texto faltante en `/contacto`) cuando `public_contact_enabled: false`, pero `/catalogo` igual expone teléfono y dirección.**
   - *Corrección:* Unificar el criterio de `public_contact_enabled` entre ambos endpoints públicos y decidir en fase 2 habilitar `public_contact_enabled` si Natalia desea mostrar teléfono y dirección en `/contacto`.
5. **`AF1-014` (producto, `B6.1`/`B6.2`) — La pantalla de horarios fija grilla de 15 minutos sin control visible (`slot_interval_minutes`), generando 10 inicios superpuestos en vez de 4 en punto para consultas de 60 minutos.**
   - *Corrección:* Agregar selector visible de grilla/paso horario (o derivarlo al configurar bloques sin descanso según defina Juan) en `ProfessionalSchedulePanel.svelte`, con prueba unitaria y E2E.
6. **`AF1-018` (producto, `B7.2.3`) — En `/turno/[token]`, la tarjeta «Indicaciones para tu turno» queda fuera de `max-w-3xl` y por encima de `<h1>Tu turno quedó reservado</h1>`, desplazando la confirmación fuera de la primera pantalla móvil.**
   - *Corrección:* Mover el bloque de arancel e indicaciones dentro de `max-w-3xl`, debajo de `<section class="ux-hero">` o del resumen del turno, y verificar captura móvil (`390x844`).

#### Bajos (`13`)
1. **`AF1-005` (`B1.2`, configuración):** `patient_instructions` redactadas sólo para presencial también salen en `video`, y falta tilde en «Médica» en la especialidad -> ajustar texto en fase 2 con aprobación de Natalia.
2. **`AF1-006` (`B1.2`/`B1.4`, documentación):** `pendientes-vigentes.md` listaba como faltantes datos editados el 4-nov -> actualizado en B11.4; queda pendiente confirmar con Natalia nombre, horizonte 90 días y turno/paciente del 4-nov.
3. **`AF1-007` (`B2.3`, producto):** Aviso de 14 días del crédito Zoho (`email_credit_expires_at: 23:59:59-03:00`) usa `Math.ceil` en ms y aparece con 13 días el 20-nov -> contar días calendario en zona `-03:00` con prueba en `email-operations.test.ts`.
4. **`AF1-008` (`B2.1`, configuración):** `8` secretos adicionales heredados en Worker `app` (`PUBLIC_GOOGLE_CLIENT_ID`, `ADMIN_*`, `SABRINA_EMAIL`, etc.) -> revisar con Juan y limpiar los ya innecesarios (`wrangler secret delete`).
5. **`AF1-009` (`B3.3`, web de Natalia):** `robots.txt` tiene `Allow: /` aunque las 14 páginas usan `<meta name="robots" content="noindex">` -> definir `Disallow: /` vs cabecera `X-Robots-Tag: noindex, noarchive` en `web-natalia`.
6. **`AF1-011` (`B5`, producto):** Restos odontológicos en UI/XLSX (`Ej: 11-12`, `Panorámica inicial`, `Piezas`, «radiografías», «procedimiento») cuando `industry = 'medicine'` -> parametrizar copias por rubro y cubrir con prueba unitaria de `workbook` y diálogos.
7. **`AF1-012` (`B5`/`B6`, producto):** Al crear o habilitar profesional de equipo se crean y publican «Consulta» y «Otro servicio» (30 min) sin poder ocultarlos/archivarlos -> permitir ocultarlos/desactivarlos o no crearlos si ya hay servicios propios activos.
8. **`AF1-013` (`B5`, producto):** Dos endpoints heredados en `/internal/jobs/` (`generate-reminder-dispatches` y `process-message-dispatches`, con secreto interno) no validan `legacyJobEntrypointsEnabled` -> retirarlos o exigir `410` con prueba en `job.server.test.ts`.
9. **`AF1-015` (`B6.1`/`B6.2`, producto):** «Preguntas al paciente» (`BookingQuestionDetails.svelte`) no permite ver ni editar el texto `help` (p. ej. aclaración de token) -> agregar campo opcional `help` con prueba E2E.
10. **`AF1-016` (`B6.3`, decisión de Juan):** Rol `readonly` admitido en servidor y `permisos-y-capacidades.md`, pero ocultado por `TEAM_ROLES` en UI de Equipo -> decidir restaurarlo en selector o retirarlo consistentemente de servidor y documentación.
11. **`AF1-017` (`B7.1`, web de Natalia):** Etiquetas `.mini-tag` doradas sobre oscuro en `natalia-frutos.vercel.app` miden contraste `4.01:1` (`< 4.5:1`) -> aclarar tono de texto a `>= 4.5:1`.
12. **`AF1-019` (`B7.4`, producto):** Rol `readonly` ve el botón `+ Nuevo paciente` habilitado aunque el servidor rechaza con `403 PATIENT_CREATE_DENIED` -> incorporar `context.canOperate` en `canCreatePatient`.
13. **`AF1-020` (`B10.7`, producto):** `pnpm audit --prod` reporta 25 avisos (`@sveltejs/kit@2.70.3` / `devalue@5.8.1` y workspace inactivo `apps/natalia`) -> actualizar `devalue >= 5.9.3` / `@sveltejs/kit` y limpiar o actualizar `apps/natalia` al desplegar fixes de fase 2.

### 4. Cuentas de prueba creadas en producción (para Juan, B11.1)

Todas quedaron **sin consultorio activo** (`Gemelo AF1 — no usar` `9b15c9b9-0368-4700-bb68-505d20f118ef` archivado en `/odonto/maestro`, reserva pública apagada y sesiones revocadas). Al intentar `auth.admin.deleteUser` sin alterar registros históricos ni de auditoría (`business_user_invites`, `business_users`, `allowed_emails`), PostgreSQL rechazó el borrado por llaves foráneas `NO ACTION`:

| Cuenta | UUID en `auth.users` | Rol en gemelo | Motivo de retención |
|---|---|---|---|
| `citasuite+af1-duena@gmail.com` | `5c492b1e-3066-455f-9d6b-c125325ef448` | Dueña (`owner`) | FKs `NO ACTION` (`allowed_emails.created_by`, `business_users`, `business_user_invites`) |
| `citasuite+af1-admin@gmail.com` | `e23846ec-465f-4616-a5a0-ab68a7948861` | Administradora (`admin`) | FKs `NO ACTION` (`business_user_invites.accepted_user_id`, `business_users.updated_by`) |
| `citasuite+af1-recepcion@gmail.com` | `8e5c6938-cf64-4d70-9e5c-8e804ed22bfe` | Recepción (`reception`) | FKs `NO ACTION` (`business_user_invites.accepted_user_id`, `business_users.updated_by`) |
| `citasuite+af1-prof@gmail.com` | `ec43265d-ad45-48a8-b648-d4e1e83712ab` | Profesional (`professional`) | FKs `NO ACTION` (`business_user_invites.accepted_user_id`, `business_users.updated_by`) |
| `citasuite+af1-lectura@gmail.com` | `a0780a3b-f2ad-4ab1-aa01-e2eb7b345bc9` | Solo lectura (`readonly`) | FKs `NO ACTION` (`business_user_invites.accepted_user_id`, `business_users.updated_by`) |

### 5. Pendientes externos agrupados por lo que necesitan

- **Paneles, DNS y custodia técnica (Juan):**
  - `AF1-P01` (`B2.4`): Revisar en el panel de Supabase Auth los topes de envío por hora (y si Auth ve IP única de Cloudflare) más las plantillas reales cargadas vs `supabase/templates/recovery.html`.
  - `AF1-P02` (`B2.5`): Probar cuando Juan decida el descifrado y restauración completa desde Google Drive usando la clave privada externa y contraseña (`recover.py`).
  - `AF1-P03` (`B2.6`): Cargar `SPF` (`TXT @`) y `DMARC` (`TXT _dmarc`) en Cloudflare DNS para `cita-suite.com.ar`.
  - `AF1-P05` (`B9.7`): Abrir la casilla `citasuite@gmail.com` en fase 2 para inspeccionar visualmente los 8 correos reales de `B9` en bandeja (Gmail) y hacer clic real al enlace de baja desde el correo.
- **Datos / decisiones de Natalia + configuración compartida en fase 2:**
  - `AF1-P04` (`B3.5`): Alinear o explicar con Natalia las 4 tarjetas editoriales con honorarios de referencia (`$32.000 ARS`) de la web frente a las 2 prestaciones sin arancel hoy en el turnero.
  - `AF1-P06` (`B9.7`): Confirmar dirección remitente de Natalia (propuesta: `turnos@natalia-frutos.cita-suite.com.ar`), darla de alta en Zoho, cargar sus 2 registros en Cloudflare, habilitar el remitente en producción y probar comprobantes y recordatorios reales de su consultorio.

### 6. Decisiones que le corresponden a Juan

1. **Regla del mismo día (`AF1-001`):** Definir si quiere hacer cumplir `allow_same_day_booking: false` (y exponerlo en Configuración) o si la regla vigente pasa a ser únicamente `min_booking_notice_minutes` (`60 min`).
2. **Cobro en vivo con infraestructura gratuita compartida (plan, sección 10):** Mercado Pago quedó activo con cobros reales desde el 18-nov y hoy cualquier cuenta confirmada puede crear consultorio y suscribirse mientras Natalia comparte Supabase Free (`docs/architecture/capacidad.md`). Decidir si se limita o gatea el alta comercial abierta antes de contratar Supabase Pro.
3. **Política de correos mientras falte remitente (`AF1-002`):** Confirmar si se prioriza activar el remitente propio de Natalia en fase 2 antes de entregar o si se apaga `require_email` cuando `sender_verified = false`.
4. **Preaviso de renovación anual manual (`AF1-003`):** Elegir la ventana de anticipación (p. ej. 15 o 30 días) en lugar de 24 h.
5. **Visibilidad de contacto público (`AF1-010`) y textos médicos (`AF1-011`) / rol `readonly` (`AF1-016`):** Definir qué datos de contacto expone `/catalogo` vs `/contacto` cuando `public_contact_enabled = false`, cuáles textos odontológicos ajustar para `medicine`, y si `readonly` vuelve a `TEAM_ROLES` o se retira.
6. **Higiene operativa y dependencias (`AF1-008`, `AF1-020`, `B2.5`):** Decidir retiro de secretos heredados en Cloudflare, actualización de `@sveltejs/kit`/`devalue` (y `apps/natalia`), eventual prueba real en Samsung Internet / iPhone Apple Calendar y fecha del ensayo completo con clave privada de Drive (`AF1-P02`).

### 7. Propuesta ordenada para la fase 2

1. **Decisiones iniciales con Juan:** Cerrar `AF1-001`, política de alta abierta sobre Supabase Free, `AF1-002`, `AF1-003`, `AF1-010` y `AF1-016`.
2. **Parches prioritarios en código y nueva publicación controlada:** Corregir con TDD (primero prueba que falla) `AF1-001`, `AF1-002`, `AF1-004`, `AF1-018`, `AF1-003`, `AF1-014` y opcionales rápidos (`AF1-007`, `AF1-010`, `AF1-011`..`AF1-013`, `AF1-015`, `AF1-019`, `AF1-020`), pasando `check`, unitarias, integración y E2E en 3 motores antes de desplegar.
3. **Alineación con Natalia (y ajustes de `web-natalia`):** Confirmar nombre visible, cambios del 4-nov + turno pendiente (`AF1-006`), textos de consulta online / tilde (`AF1-005`), aranceles/4 tarjetas vs 2 prestaciones (`AF1-P04`), visibilidad de contacto (`AF1-010`), dominio propio y ajustes menores de `web-natalia` (`AF1-017`, `AF1-009`).
4. **Remitente verificado y comprobaciones externas de correo (`AF1-P06`, `AF1-P05`, `AF1-P03`, `AF1-P01`):** Alta de `turnos@natalia-frutos.cita-suite.com.ar` en Zoho, registros DKIM/bounce + `SPF`/`DMARC` en Cloudflare DNS, verificación de bandeja `citasuite@gmail.com`, inspección en panel de Supabase Auth (`recovery.html` y topes IP) y prueba real de comprobante + recordatorios sobre Natalia con limpieza verificada.
5. **Cierre operativo y aceptación:** Si Juan lo decide, ensayo real de restauración Drive con clave privada (`AF1-P02`), pruebas en teléfono Samsung/Apple Calendar, verificación en vivo post-entrega y sesión de aceptación final con Natalia.

---

## Nota de cierre posterior — Paso 1 de la entrega a Natalia (21 de noviembre de 2026)

*(Sin alterar el registro histórico de la fase 1.)* El 21 de noviembre de 2026 a las 22:23 hora argentina (22 de noviembre, 01:23 UTC), con orden expresa de Juan, se publicaron y verificaron en producción (instantánea `b6c3a8ae`, Worker `app` `3cd96265-1ed2-4769-aa65-e12bd9bfe110`, migración #170 `20261121010000_entrega_natalia_paso1.sql`) las correcciones de los **13 hallazgos del paso 1**, que pasan a estado **Cerrado**:

- **Alto (1/1 cerrado):** `AF1-001`.
- **Medios (6/6 cerrados):** `AF1-002`, `AF1-003`, `AF1-004`, `AF1-010`, `AF1-014`, `AF1-018`.
- **Bajos (6 cerrados en paso 1):** `AF1-007`, `AF1-012`, `AF1-013`, `AF1-015`, `AF1-016`, `AF1-019`. *(También quedó cerrado `AF1-006` en el paso 0 del 21-nov.)*

**Siguen abiertos fuera del paso 1:** `AF1-011` (adaptación por rubro, sólo con pedido expreso de Juan), `AF1-008` y `AF1-020` (paso 3), y `AF1-005`, `AF1-009`, `AF1-017` y `AF1-P04` (dependen de Natalia o de su web), además de `AF1-P01`, `AF1-P02`, `AF1-P05` y la prueba real con correos de `AF1-P06` (paso 2). Causa raíz, decisiones, pruebas, corridas CI (`44967198981`, `44968891552`, `44969010280`, `44970155897`, `44970573918`) y evidencia en vivo en [entrega-natalia-paso-1.md](entrega-natalia-paso-1.md).
