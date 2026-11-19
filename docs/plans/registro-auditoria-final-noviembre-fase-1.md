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

Se escribe al cerrar la fase (B11.3).

Todavía no hay resumen: la ejecución no empezó.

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
- [~] B0.5 Herramientas de foto y limpieza, probadas en el gemelo (`foto-consultorio.mjs` probada en el gemelo en B0.8; `limpiar-pruebas.mjs` se prueba en el gemelo al terminar B6.1 antes de B7.2)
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
- [~] B4.2 Firefox lanzado (corrida: `44474284831`, `verify/pagador-f147d127`, `artifact_run=44442536738`)
- [ ] B4.3 Firefox analizado
- [ ] B4.4 WebKit lanzado y analizado (corrida: …)

### B5. Lectura completa del código y de la base
- [ ] Reserva pública
- [ ] Página del turno y autogestión
- [ ] Agenda y turnos
- [ ] Pacientes e identidad
- [ ] Historia clínica y archivos
- [ ] Seguimientos y horarios liberados
- [ ] Configuración
- [ ] Equipo e invitaciones
- [ ] Exportación
- [ ] Acceso y plan
- [ ] Correo
- [ ] Ingreso y sesión
- [ ] Tareas internas
- [ ] Textos por rubro

### B6. El gemelo
- [ ] B6.1 Configuración cargada como dueña
- [ ] B6.2 Configuración comparada con la de Natalia
- [ ] B6.3 Equipo e invitaciones, incluido el caso de las prestaciones genéricas
- [ ] B6.4 Identificadores en escrituras vivas

### B7. Recorridos completos
- [ ] B7.1 Matriz de pantallas: Chromium completo
- [ ] B7.1 Matriz de pantallas: Firefox
- [ ] B7.1 Matriz de pantallas: WebKit
- [ ] B7.2.1 Efectos secundarios revisados antes de reservar
- [ ] B7.2.2 Reservas anotadas en escrituras vivas
- [ ] B7.2.3 Recorrido del paciente desde su web
- [ ] B7.2.4 Limpieza: ensayo y aplicación
- [ ] B7.2.5 Foto posterior igual a la previa y turnero idéntico
- [ ] B7.3 La dueña en el gemelo
- [ ] B7.4 Cada rol en el gemelo
- [ ] B7.5 Ingreso y sesión
- [ ] B7.6 iPhone real con BrowserStack

### B8. Reglas que se tienen que cumplir siempre
- [ ] R1 Aislamiento
- [ ] R2 Un horario, un turno
- [ ] R3 Cambios de estado válidos
- [ ] R4 Correos exactos
- [ ] R5 Acceso coherente con el plan
- [ ] R6 Horario de Buenos Aires
- [ ] R7 Datos clínicos
- [ ] R8 Gestión del paciente
- [ ] R9 Exportación

### B9. Correos de punta a punta, en Ramírez
- [ ] B9.1 Regla y remitente de Ramírez
- [ ] B9.2 Comprobante
- [ ] B9.3 Recordatorios de 72 y 24 horas
- [ ] B9.4 Reprogramación, cancelación y baja
- [ ] B9.5 Contenido con los datos de Natalia
- [ ] B9.6 Limpieza
- [ ] B9.7 Pendientes de la casilla y del remitente de Natalia

### B10. Seguridad
- [ ] B10.1 Matriz de permisos
- [ ] B10.2 Formularios desde otro sitio
- [ ] B10.3 Contenido malicioso
- [ ] B10.4 Archivos clínicos
- [ ] B10.5 Abuso de la reserva pública
- [ ] B10.6 Secretos y datos personales en la historia de los repositorios
- [ ] B10.7 Bibliotecas de terceros
- [ ] B10.8 Registros sin datos personales

### B11. Cierre
- [ ] B11.1 Limpieza y gemelo archivado
- [ ] B11.2 Escrituras vivas limpias
- [ ] B11.3 Informe final
- [ ] B11.4 Documentos actualizados y sin contradicciones
- [ ] B11.5 Commit, subida y comprobación de sincronización
- [ ] B11.6 Mensaje final a Juan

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

## Reglas que se tienen que cumplir siempre (B8)

| Regla | Quién escribe esos datos | Cómo la respeta | Prueba | Resultado |
|---|---|---|---|---|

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
- Cómo se comprobó: Lectura de `PublicLayout...js`, prueba HTTP real con `Origin: https://natalia-frutos.vercel.app` (`b3-web/endpoints-web.json`) y `b1-configuracion/natalia-config.json`.
- Dónde: Endpoints `/api/public/contacto/[integrationKey]` y `/api/public/reservas/[integrationKey]/catalogo` en la app (se auditará el código completo en B5), y configuración `public_contact_enabled` de Natalia.
- Efecto para Natalia o sus pacientes: Error HTTP 404 visible en consola y en `/contacto` no se ven el teléfono ni la dirección que Natalia ya cargó, mientras `/catalogo` sí expone esos mismos datos aunque `public_contact_enabled` sea `false`.
- Corrección propuesta: Unificar el criterio de `public_contact_enabled` entre `/api/public/contacto/...` y `/catalogo` (y decidir en fase 2 habilitar `public_contact_enabled` si Natalia desea mostrar sus datos en `/contacto`), cubriendo ambos endpoints con prueba automatizada de integración.
- Estado: abierto

## Pendientes

| Identificador | Qué no se pudo comprobar | Necesita | Bloque |
|---|---|---|---|
| AF1-P01 | Límites de envío y plantillas reales cargadas en Supabase Auth (incluyendo comparación con `supabase/templates/recovery.html`) | panel de Supabase | B2.4 |
| AF1-P02 | Descifrado y restauración completa desde copia guardada en Google Drive con la clave privada | clave privada y decisión de Juan | B2.5 |
| AF1-P03 | Registros SPF (`TXT @`) y DMARC (`TXT _dmarc`) del dominio raíz `cita-suite.com.ar` | configuración DNS de Juan en Cloudflare | B2.6 |
| AF1-P04 | Cuatro consultas editoriales con honorarios de referencia (`$32.000 ARS`) en la web vs dos prestaciones generales sin precio en el turnero | decisión de Natalia | B3.5 |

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
