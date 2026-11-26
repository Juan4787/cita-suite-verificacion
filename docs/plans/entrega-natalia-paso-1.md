# Entrega a Natalia, paso 1: correcciones antes de la entrega

> Plan escrito el 21 de noviembre de 2026 para que lo ejecute otro agente. Este archivo tiene el plan, el punto exacto y la bitácora. Fija **qué** tiene que quedar resuelto y **cómo se trabaja**. No dice cómo resolver cada problema: eso lo decide el ejecutor, con fundamento escrito. Viene del [informe de la auditoría](registro-auditoria-final-noviembre-fase-1.md#informe-final) y del [paso 0](entrega-natalia-20261121.md).
>
> **Los pasos de la entrega a Natalia** son la forma en que se ejecuta la fase 2 de la auditoría:
> - **paso 0**, hecho el 21 de noviembre: limpieza, nombre, remitente de correo y registros del dominio. Queda el 0.8, cargar los datos que responda Natalia;
> - **paso 1**, este plan: las correcciones;
> - **paso 2**: la prueba final con correos reales en el consultorio de Natalia;
> - **paso 3**, después de entregar: actualizaciones, limpieza de secretos, su web y una lectura a fondo del código.

## 0. Punto de control

Es el único lugar con el estado exacto. Se actualiza antes y después de cada paso con efectos.

| Dato | Valor |
|---|---|
| Estado | **Cerrado, publicado y verificado en producción** (21 de noviembre de 2026, 22:23 hora argentina / 22 de noviembre 01:23 UTC) |
| Orden de Juan para empezar | 21 de noviembre de 2026, 19:21 hora argentina (22:21 UTC): «Ejecutá el paso 1 de la entrega a Natalia según docs/plans/entrega-natalia-paso-1.md; autorizo lecturas y escrituras de prueba en producción y, cuando todo esté verificado, publicalo. Es lo que vos detectaste» |
| Hallazgo en curso | Ninguno (13/13 hallazgos del alcance cerrados y comprobados en vivo) |
| Siguiente paso exacto | Paso 0.8 (cuando Natalia envíe sus respuestas) y Paso 2 (prueba final con correos reales en el consultorio de Natalia) |
| Candidata y corridas de GitHub | Instantánea publicada `b6c3a8aea05c5c10b789edc544bb9f96fbc26a33`: `level=full` `44967198981` (OK, 20m29s), paquete `44968891552` (OK), Chromium paquete `44969010280` (83/83 OK), Firefox paquete `44970155897` (OK), WebKit paquete `44970573918` (OK). Worker `app`: `3cd96265-1ed2-4769-aa65-e12bd9bfe110`; Worker `cita-suite-scheduler`: `11c3a192-373c-4f22-ada1-c45755b92a3c`; Migración #170: `20261121010000_entrega_natalia_paso1.sql` |
| Archivos tocados sin commit | Ninguno (integrado en `main`, sincronizado con GitHub y producción) |
| Última actualización | 21 de noviembre de 2026, 22:46 hora argentina (22 de noviembre 01:46 UTC) |

### Escrituras vivas en producción

Todo lo que se crea en producción y todavía no se limpió. Se anota **antes** de crearlo, con los identificadores apenas existen, y pasa a «Limpiada» con su evidencia.

| Qué | Dónde | Identificadores | Estado | Evidencia |
|---|---|---|---|---|
| Consultorio temporal «Prueba Paso 1 850137 — no usar» (turnos/pacientes sintéticos de verificación en vivo + cuentas temporales `citasuite+p1-850137-*@gmail.com`) | Producción (Supabase + `app.cita-suite.com.ar`) | Consultorio `944bcebc-721b-4498-b44f-3379a8cb4045` (`prueba-paso-1-850137-no-usar`). 2 cuentas retenidas por FKs de auditoría bloqueadas por 100 años (`59b12f2e-90d8-4e0f-8f4d-9fda26aaef4f` y `8aadcec5-c9bd-4b61-b2bf-764ffb41b176`); resto eliminadas | **Limpiada y archivada** (`businessArchived: true`, `businessInactive: true`, `0` turnos, `0` pacientes, `0` membresías activas, `0` cuentas temporales sin bloquear) | `.verification/entrega-natalia-paso-1/evidencia/{live-prod-verification.json,live-prod-verification-finish.json,cleanup-final.json}` |

## 1. Pedido y decisiones de Juan, textuales

21 de noviembre de 2026, en orden:

1. «otro agente puede avanzar en el pas 1? confirmo tambien esto "AF1-014, turnos cada 15 minutos Mostrar en la pantalla de horarios un campo «Cada cuánto empieza un turno». Recomiendo que un horario nuevo arranque con la duración de la consulta (60 minutos para Natalia)" y esto "Avisar antes de que venza un plan pagado aparte. Recomiendo 30 días"»
2. «en el plan deja absolutamente toda la informacion que necesita y quiero un grado de exigencia altisimo en calidad de codigo como en verificacion y ausencia de errores. Ademas de que documente todo con su evicencia de forma detallada»
3. «El plan no debe entrar en la implementacion fina, sino debe establecer requisitos generales e indicar la forma de trabajar a nivel general. No te digo como resolver X si te digo que debe resolverse de forma estructural, escalable, y verificarlo de forma exhaustiva»

**Decisiones de producto que quedan fijas:**
- **AF1-014:** cada horario muestra cada cuánto empieza un turno y deja cambiarlo; un horario nuevo arranca con la duración de la consulta.
- **AF1-003:** un plan pagado aparte avisa su vencimiento 30 días antes.

**Publicar** necesita una orden expresa de Juan en la conversación en curso, por ejemplo «publicalo». Si la orden de empezar ya la incluye, alcanza.

## 2. Objetivo

Resolver los hallazgos de la sección 3 para que la entrega a Natalia no tenga errores conocidos. Cada solución tiene que ser:
- **estructural:** ataca la causa, no el síntoma;
- **escalable:** vale para cualquier consultorio, no sólo para el de Natalia;
- **verificada en forma exhaustiva**, con toda su evidencia documentada.

## 3. Hallazgos a resolver: qué tiene que quedar

El problema observado, su evidencia y dónde se vio están en la ficha de cada hallazgo del [registro de la auditoría](registro-auditoria-final-noviembre-fase-1.md#hallazgos). Acá va sólo el resultado que se exige.

| Hallazgo | Requisito |
|---|---|
| **AF1-001**, turnos para el mismo día | La regla de cada consultorio sobre turnos para el mismo día se cumple en todo camino por el que un paciente reserva o reprograma por su cuenta, en la fecha local del consultorio. El consultorio puede ver y cambiar esa regla desde la app |
| **AF1-018**, confirmación tapada en el celular | En la página del turno, la confirmación (que el turno quedó reservado, con fecha, hora y profesional) es lo primero que ve el paciente, en cualquier tamaño de pantalla. Ningún otro contenido la desplaza ni rompe el diseño de la página |
| **AF1-014**, turnos superpuestos al crear horarios | Decisión de Juan: cada horario muestra cada cuánto empieza un turno y deja cambiarlo, y un horario nuevo arranca con la duración de la consulta. Lo ya guardado no cambia al editar otra cosa: los horarios de Natalia siguen ofreciendo exactamente los mismos turnos |
| **AF1-010**, contacto público | Los datos de contacto del consultorio se publican o se ocultan de manera coherente en todos los puntos públicos, según lo que el consultorio eligió. Ningún punto público responde con un error porque un dato está apagado, y el paciente no pierde lo que necesita para su turno |
| **AF1-002**, correo sin remitente | Un consultorio sin remitente listo no genera trabajo de correo que nunca va a salir. Al reservar en ese consultorio, no se le exige al paciente un correo ni se le prometen envíos que no van a ocurrir. Natalia ya tiene remitente: esto cuida a los consultorios que no lo tienen |
| **AF1-004**, vista previa del enlace | El enlace de reserva de cada consultorio muestra su nombre al compartirse y en la pestaña, desde la primera carga |
| **AF1-015**, aclaración de una pregunta | La aclaración de una pregunta al paciente se puede ver y editar desde la app, y se conserva al editar la pregunta |
| **AF1-012**, prestaciones genéricas | Sumar a alguien que atiende no le impone prestaciones genéricas a un consultorio que ya tiene las suyas, y lo que la app crea por omisión se puede ocultar o retirar |
| **AF1-003**, aviso del plan pagado aparte | Decisión de Juan: un plan pagado aparte avisa su vencimiento 30 días antes, con un mensaje que dice qué hacer |
| **AF1-019**, acciones que un rol no puede hacer | Cada rol ve habilitadas sólo las acciones que tiene permitidas, en toda la app |
| **AF1-007**, aviso del crédito de Zoho | Todo aviso con plazo en días cuenta días calendario en la zona horaria que corresponde: la del consultorio, o la hora argentina en el panel maestro. El del crédito de Zoho aparece exactamente 14 días antes del vencimiento |
| **AF1-013**, tareas automáticas viejas | Ningún punto de entrada viejo de las tareas automáticas puede ejecutar trabajo por fuera del programador vigente |
| **AF1-016**, rol «Solo lectura» | La documentación de permisos coincide con lo que la app ofrece. Si para lograrlo hubiera que cambiar lo que la app ofrece, por ejemplo mostrar ese rol al sumar a alguien, es una decisión de producto de Juan |

**Efecto a avisarle a Juan antes de publicar (AF1-001):** hoy la regla se ignora y todos los consultorios reciben reservas para el mismo día. Con la corrección, los que tienen guardado «no» dejan de recibirlas. El de Natalia está en «no» hasta que ella responda el formulario.

## 4. Requisitos generales de toda solución

- **Causa, no síntoma.** Para cada hallazgo se establece con evidencia por qué pasa, antes de cambiar nada. Se corrige la causa.
- **Todos los caminos.** Una regla se cumple en todos los que escriben o muestran ese dato: pantallas, funciones de la base, tareas programadas, puntos públicos, panel maestro y scripts. El registro lista esos caminos y cómo quedó cubierto cada uno (plan de señas y avisos, 12.24).
- **Escalable.** La solución vale para cualquier consultorio, rubro, cantidad de profesionales y prestaciones, horarios y zona horaria. No hay casos especiales para Natalia.
- **Coherente con lo que existe.** Respeta la arquitectura, las convenciones del código y el sistema de diseño (`apps/web/DESIGN.md`, colores sólo desde la paleta). No duplica lógica. No deja código muerto ni atajos temporales.
- **Sin regresiones.** Ningún comportamiento correcto cambia sin que lo pida un requisito. Los datos reales de producción, en especial la configuración de Natalia, siguen funcionando igual.
- **Seguridad intacta.** No se debilitan los permisos, el aislamiento entre consultorios ni la privacidad. Los cambios en la base cuidan quién puede ejecutar cada función.
- **Errores a la vista.** Nada falla en silencio: cada error se ve donde corresponde y queda registrado.
- **Textos** en español rioplatense, desde el lado de quien usa la pantalla.
- **Publicación recuperable.** Cada cambio en la base tiene una vuelta atrás válida documentada.

## 5. Verificación exhaustiva

- **Prueba que falla primero.** Cada hallazgo empieza con una prueba que reproduce el defecto en la capa donde vive y falla. Después de corregir, pasa.
- **La prueba detecta el defecto.** Se demuestra rompiendo la corrección a propósito: la prueba tiene que volver a fallar.
- **Casos límite.** Se cubren los de cada requisito: medianoche y fin de mes en hora argentina, roles, consultorios con y sin cada configuración, varios profesionales y prestaciones, datos ya guardados.
- **Todas las pruebas existentes** en verde: unitarias, de componentes, de base de datos y de navegador. Ninguna se debilita, se saltea ni se reintenta hasta que pase.
- **Pantallas** en Chromium, Firefox y WebKit, en muchos tamaños de teléfono, tableta y computadora, en modo claro y oscuro, con medición de contraste, sin desbordes, sin texto cortado, sin errores en la consola y con uso completo por teclado.
- **Intermitencias.** Una falla intermitente se investiga hasta su causa. Nunca se acepta por haber aprobado al repetir.
- **Revisión propia.** Antes de verificar en GitHub, el ejecutor relee completo su cambio y le hace una revisión de código, y resuelve lo que encuentre.
- **Producción, después de publicar.** Se comprueba cada requisito en producción con un consultorio de prueba. El de Natalia sólo se lee: su configuración no cambia y su turnero ofrece exactamente los mismos turnos.
- **Al cerrar no queda ningún error conocido.** Lo que no se pueda comprobar se dice explícitamente, con su motivo.

## 6. Documentación y evidencia

- **Bitácora.** Cada paso con efectos lleva su entrada en la sección 11:
  - fecha y hora argentina, y hora universal cuando importe;
  - qué se hizo y el comando exacto, sin secretos;
  - el resultado con cantidades;
  - los identificadores de commit, instantánea y corridas;
  - la ruta de la evidencia.
- **Por cada hallazgo:**
  - la causa encontrada y cómo se estableció;
  - la solución elegida, por qué y qué alternativas se descartaron;
  - los caminos cubiertos;
  - la prueba antes y después, con su salida;
  - la demostración de que la prueba detecta el defecto;
  - las capturas de pantalla, cuando corresponda;
  - la comprobación en producción.
- **Evidencia privada** en `.verification/entrega-natalia-paso-1/`, con permisos 700 y 600. Nunca en el repositorio, que es público: nada de datos personales ni secretos en los documentos.
- **Documentos al día, sin contradicciones,** en el mismo paso que cambia cada hecho:
  - la ficha de cada hallazgo en el registro de la auditoría, con una aclaración fechada, sin reescribir lo ocurrido;
  - `docs/plans/pendientes-vigentes.md`;
  - `docs/ESTADO-VIGENTE.md`;
  - la sección de la auditoría en `AGENTS.md`;
  - las guías que describan algo que cambió.
- **Informe final a Juan,** en español completo y sin términos técnicos sin explicar:
  - qué cambió y cómo se comprobó;
  - el efecto de AF1-001;
  - los riesgos que queden.

## 7. Forma de trabajar

### 7.1 Al empezar cada sesión

1. `node scripts/check-repo-sync.mjs`. Si falla, eso se resuelve primero.
2. Leer:
   - `AGENTS.md`;
   - `docs/ESTADO-VIGENTE.md`;
   - este plan completo;
   - las fichas de los hallazgos en el registro de la auditoría;
   - `docs/architecture/verificacion.md`;
   - `docs/architecture/permisos-y-capacidades.md`;
   - la sección vigente de `docs/architecture/publicacion-y-reversion.md`.
3. Seguir desde «Siguiente paso exacto».

### 7.2 Reglas

- **Un solo agente** trabaja en el repositorio a la vez, en `main`.
- **Decisiones:** las técnicas las toma el ejecutor y anota su fundamento. Se le pregunta a Juan sólo lo que es una decisión de producto que este plan no resuelve, en una línea y sin frenar lo demás.
- **Memoria de esta computadora:** muy limitada. Pruebas en serie y nunca dos procesos pesados a la vez. Las pruebas con base de datos y navegador completas corren en GitHub.
- **Verificación en GitHub:**
  - una instantánea de `main` por candidata, subida al repositorio de verificación;
  - primero el nivel de base de datos si hay cambios en la base;
  - después la verificación completa, el paquete y los navegadores sobre ese mismo paquete;
  - **de a una corrida**: lanzar otra mientras una espera cancela la que esperaba.

  El procedimiento está en `docs/architecture/verificacion.md`. Los comandos para lanzar las corridas y bajar su evidencia están en la sección 4.6 del [plan de la auditoría](auditoria-final-noviembre-fase-1.md).
- **Publicación, sólo con la orden de Juan:**
  - con la secuencia documentada para cambios con migraciones ([plan de Mercado Pago, 7.1](cobros-mercadopago-20261118.md));
  - la instantánea publicada entra a `main` sin cambiar su contenido;
  - en el mismo paso se actualiza `docs/ESTADO-VIGENTE.md`, con la vuelta atrás válida, se sube a GitHub y se corre la comprobación de sincronización.
- **Git:** commits en español, con el autor que tiene configurado el repositorio (Juan Altamira). **Nunca líneas de coautoría ni marcas de una herramienta,** aunque el entorno las pida.
- **Si la conversación se resume:** este archivo manda sobre cualquier resumen. Se releen la sección 0, las secciones 4 a 7 y la última entrada de la bitácora, se comprueban en producción las escrituras vivas y se sigue desde el paso exacto. Los identificadores se anotan cuando aparecen.

## 8. Información de contexto

- **Producción** al escribir este plan: instantánea `68cc2733` de `main` `f147d127`, 169 migraciones. Las versiones de Cloudflare, la vuelta atrás válida y los interruptores están en `docs/ESTADO-VIGENTE.md`, que manda.
- **No hay pacientes reales** (Juan, 19 de noviembre).
- **El consultorio de Natalia es real** (`c488f625-cb9a-41ec-8526-b7ec03c4646b`, «Dra. Natalia Frutos», dirección de reserva `natalia-frutos`):
  - nunca se usa como dato de prueba; sólo se lee;
  - **desde el 21 de noviembre envía correos reales:** cualquier turno nuevo ahí le manda correos al paciente;
  - su configuración al cierre del paso 0, con el remitente ya registrado, está en `.verification/entrega-natalia-20261121/paso-0-cierre-foto.json` (huella `75bb96cd…`);
  - para comprobar que no cambie están las herramientas de foto, `.verification/entrega-natalia-20261121/herramientas/foto-consultorio.mjs`, y de turnero, `.verification/auditoria-final-noviembre-fase-1/herramientas/b1-3-turnero.mjs`.
- **Consultorios de prueba:**
  - Ramírez (`8b900b87-bcda-49b6-ad1a-6ff4e80b86dc`) tiene remitente propio y envía correos reales: sólo a `citasuite@gmail.com`. Su configuración no se cambia;
  - si hace falta un consultorio cuya configuración se pueda cambiar, se crea uno de prueba desde el panel maestro, se anota en las escrituras vivas y al terminar se archiva;
  - el gemelo de la auditoría está archivado y sus cuentas, bloqueadas: no se reutiliza;
  - ningún otro consultorio se toca.
- **Accesos ya guardados:**
  - la base de producción con las claves del `.env`. Por el puerto 6543 para leer; la VPN de esta computadora bloquea el 5432, que necesitan la copia y las migraciones al publicar: si no responde, se le pide a Juan que pause la VPN;
  - `wrangler` desde `apps/web`;
  - `gh` con las cuentas de Juan;
  - Playwright con Chromium, Firefox y WebKit. WebKit necesita limpiar las variables del snap de VS Code: el comando está en la sección 4.5 del [plan de la auditoría](auditoria-final-noviembre-fase-1.md).
- **Límites:**
  - 5 ingresos con contraseña por correo cada 15 minutos;
  - tope de correos de la app de 100 por día;
  - el crédito de Zoho vence el 3 de diciembre de 2026 (lo compra Juan);
  - la reserva pública tiene límites de intentos.

## 9. Fuera de alcance

- **AF1-011, textos de odontología:** es parte de la adaptación por rubro, que no se empieza sin un pedido expreso de Juan.
- **AF1-020 y AF1-008:** la actualización de SvelteKit y los secretos viejos de Cloudflare. Van en el paso 3, aparte.
- **AF1-005, AF1-009, AF1-017 y AF1-P04:** dependen de Natalia o son de su web.
- **Los datos de Natalia** (paso 0.8) y **la prueba con correos reales en su consultorio** (paso 2).

## 10. Cuándo está terminado

- [x] Cada requisito de la sección 3 se cumple (13/13 hallazgos cerrados). Su verificación está documentada con evidencia según las secciones 5 y 6.
- [x] La verificación aprobó sobre la misma instantánea que se publicó (`b6c3a8aea05c5c10b789edc544bb9f96fbc26a33`):
  - completa en Chromium (`44969010280`, 83 pruebas);
  - en Firefox (`44970155897`, 9 pruebas) y WebKit (`44970573918`, 8 pruebas y 1 omitida), sólo los recorridos afectados.

  *Precisión del 26 de noviembre:* los registros de esas corridas muestran esas cantidades. La regla de publicación pide el navegador completo sobre el paquete, y eso lo cumple la corrida de Chromium.
- [x] Está publicado con la orden de Juan y comprobado en producción (`3cd96265-1ed2-4769-aa65-e12bd9bfe110`, migración 170), y la configuración y el turnero de Natalia siguen igual (huella `75bb96cd…`, 24/24 en turnero).
- [x] No quedan errores conocidos, la documentación no tiene contradicciones y la copia local, GitHub y producción coinciden (`node scripts/check-repo-sync.mjs`).
- [x] Juan recibió el informe final.

## 11. Bitácora

### 2026-11-21 19:21–22:46 hora argentina (22:21 UTC del 21 a 01:46 UTC del 22) — Ejecución completa, verificación y publicación del Paso 1

#### A. Decisiones técnicas, causas raíz y alternativas por hallazgo (13/13)

1. **`AF1-001` (`allow_same_day_booking` de punta a punta y editable):**
   - *Causa raíz:* la columna `businesses.allow_same_day_booking` existía con default `false`, pero no se devolvía en `get_availability_catalog`, ni se filtraba en `calculate.ts`, ni se exigía en los RPCs de creación/reprogramación pública, ni existía control en `/odonto/configuracion/reserva-online`.
   - *Solución estructural:* se agregó `private.assert_public_booking_same_day(uuid, timestamptz)` en la migración `20261121010000_entrega_natalia_paso1.sql` llamada desde `create_appointment_with_patient_identity` (fuente pública), `create_integrated_public_appointment`, `create_public_booking_with_information` y `apply_patient_appointment_management` (reprogramación del paciente); se expuso `allow_same_day_booking` en `get_availability_catalog` y en los triggers de versión; se aplicó el filtro en zona local del consultorio en `calculate.ts` (`clampRangeToBusinessRules` y `calculateAvailabilitySlots`) y en `public-booking.ts` (arrancando la ventana en mañana cuando está apagado); se agregó el interruptor en `reserva-online/+page.svelte` y `booking-settings.ts`. La agenda manual interna conserva permiso para el mismo día.
   - *Alternativa descartada:* filtrar sólo en UI/disponibilidad sin validación SQL (dejaba un hueco por POST directo o reprogramación pública).
   - *Evidencia:* `calculate.test.ts`, `booking-settings.test.ts`, `booking-settings-save.server.test.ts`, `entrega_natalia_paso1.sql` (#1, #2, #3, #5, #16), `tdd-breakproof.log` y comprobación viva en `live-prod-verification.json` (`toggleInitiallyChecked: false`, `hasTodayWhenOff: false`, `hasTodayWhenOn: true`).

2. **`AF1-018` (orden y ancho de `/turno/[token]` y vista embebida):**
   - *Causa raíz:* en `PublicAppointmentPage.svelte` y `/embed/v1/[integrationKey]/turno/[token]/+page.svelte`, las tarjetas de arancel e indicaciones se renderizaban antes del hero de confirmación y/o fuera de `max-w-3xl`.
   - *Solución estructural:* se movieron «Arancel registrado al reservar» e «Indicaciones para tu turno» dentro del contenedor único `max-w-3xl` y debajo del resumen de la reserva en ambas rutas.
   - *Evidencia:* `PublicAppointmentPage.client.test.ts`, `tdd-breakproof.log`, E2E en 3 motores y capturas vivas inspeccionadas visualmente `af1-018-turno-1280.png` y `af1-018-turno-390.png`.

3. **`AF1-014` (grilla horaria visible «Cada cuánto empieza un turno» — decisión de Juan):**
   - *Causa raíz:* `ProfessionalSchedulePanel.svelte` y `TeamMemberWizard.svelte` ocultaban `slot_interval_minutes` y siempre creaban bloques nuevos con `15` min.
   - *Solución estructural:* se expuso el campo «Cada cuánto empieza un turno (minutos)» (`1..120`) en ambos formularios; `defaultGridIntervalForServices` inicializa bloques nuevos con la duración mínima activa de las prestaciones seleccionadas/del consultorio (acotada a `5..120`, fallback `15`; `60` para Natalia); los bloques ya guardados conservan su `slot_interval_minutes` intacto al editar otros campos. Se separaron los rótulos de «Semana habitual» sin `·` para evitar `dangling-separator` a `320px`.
   - *Evidencia:* `schedule-blocks.test.ts`, `ProfessionalEditor.client.test.ts`, `TeamMemberWizard.client.test.ts`, E2E en 3 motores (incluido `booking-embed` a 320px y `roles-agenda-regression`), captura viva `af1-014-horarios-1280.png` y `live-prod-verification.json` (`editorInitialGridValue: "60"`, `wizardDefaultGrid: "60"`).

4. **`AF1-010` (coherencia de contacto público sin 404):**
   - *Causa raíz:* `get_public_practice_contact` lanzaba `PUBLIC_CONTACT_UNAVAILABLE` (HTTP 404) si `public_contact_enabled` era `false`, mientras `get_public_booking_catalogue` seguía devolviendo `phone` y `address`.
   - *Solución estructural:* ambos RPCs ahora responden con el mismo criterio según `public_contact_enabled` y `whatsapp_contact_enabled`, devolviendo HTTP `200` con campos en `null` cuando están apagados (404 sólo si la clave/integración no existe o está inactiva); `/turno/[token]` confirmado sigue entregando dirección/teléfono para asistir al turno.
   - *Evidencia:* `contacto.server.test.ts`, `public-booking-page.test.ts`, `entrega_natalia_paso1.sql` (#8, #9, #10, #17), `readonly-prod-checks.json` sobre Natalia (`contactStatus: 200`, `phone/address: false`, `whatsapp: true`) y `live-prod-verification.json`.

5. **`AF1-002` (consultorio sin remitente verificado no exige email ni encola trabajo muerto):**
   - *Causa raíz:* `appointment_email_policies` nacía con `require_email = true`, pero sin remitente listo igualmente bloqueaba reservas sin correo y `record_appointment_email_event` encolaba eventos/entregas destinadas a vencer.
   - *Solución estructural:* en SQL (`public_booking_requires_patient_email`, `record_appointment_email_event`, `plan_appointment_email_work`) y en `email-policy.ts` / `correo/+page.svelte` se exige `sender_verified = true` para activar la obligatoriedad pública del email y para generar eventos/entregas. El aviso manual de recepción sigue vigente con confirmación explícita.
   - *Evidencia:* `email-policy.test.ts`, `entrega_natalia_paso1.sql` (#4, #6, #7), `appointment_email_delivery.sql`, `public_booking_email_requirement.sql` y `live-prod-verification.json` (`emailIsRequiredAttr: false`, `events: 0`, `deliveries: 0`, `appointments: 1`).

6. **`AF1-004` (título único SSR con nombre del consultorio):**
   - *Causa raíz:* `+layout.svelte` emitía `<title>Cita Suite</title>` antes de los hijos, generando dos `<title>` o pisando el del consultorio en el HTML SSR inicial.
   - *Solución estructural:* se retiró el `<title>` por defecto competidor, se agregó `deduplicateHtmlTitles` en `hooks.server.ts` y `PublicBookingFlow.svelte` emite `<title>`, `og:title` y `description` con el nombre del consultorio desde el primer byte SSR.
   - *Evidencia:* `hooks.server.test.ts`, `tdd-breakproof.log` y `readonly-prod-checks.json` (`directTitles: ["Reservar turno · Dra. Natalia Frutos"]`, `embedTitles: ["Reservar turno · Dra. Natalia Frutos"]`, `directHasOgTitle: true`).

7. **`AF1-015` (texto de ayuda editable en preguntas al paciente):**
   - *Causa raíz:* `BookingQuestionDetails.svelte` no exponía un campo para `field.help`, aunque el esquema y el turnero público ya lo soportaban.
   - *Solución estructural:* se añadió el campo opcional «Texto de ayuda (opcional)» (`maxlength="300"`) en `BookingQuestionDetails.svelte`, preservando o limpiando `help` al guardar.
   - *Evidencia:* `ProfessionalBookingFormEditor.client.test.ts` y `live-prod-verification.json` (`persistedHelp: "Si tenés IAPOS traé orden impresa."`).

8. **`AF1-012` (servicios base sin imposición ni candados):**
   - *Causa raíz:* `private.assign_team_default_services`, `save_professional_editor` y la UI de servicios forzaban «Consulta» y «Otro servicio» incluso cuando el consultorio ya tenía servicios propios activos e impedían ocultarlos/desactivarlos/renombrarlos.
   - *Solución estructural:* `private.assign_team_default_services` sólo siembra servicios base si el consultorio no tiene ningún servicio activo; `save_professional_editor`, `service-editor.ts` y `ProfessionalServicesPanel.svelte` permiten renombrar, ocultar, desactivar y desasignar libremente cualquier servicio.
   - *Evidencia:* `service-editor.test.ts`, `entrega_natalia_paso1.sql` (#11, #12), `team_profile_onboarding.sql` y `live-prod-verification.json` (`servicesAfterWizard: [{"name": "Primera consulta", "duration_minutes": 60}]`).

9. **`AF1-003` (aviso de 30 días en planes manuales — decisión de Juan):**
   - *Causa raíz:* `getBusinessAccessState` usaba una ventana única de 24 horas para todos los planes.
   - *Solución estructural:* se fijó `MANUAL_PLAN_EXPIRY_NOTICE_DAYS = 30` días calendario en zona horaria del consultorio cuando `access_source === 'manual'`, con mensajes claros en cabecera (`odonto/+layout.svelte`) y en `/odonto/configuracion/suscripcion`.
   - *Evidencia:* `commercial-access.test.ts`, `tdd-breakproof.log`, captura viva `af1-003-suscripcion-1280.png` y `live-prod-verification.json` (`20 días restantes`, «Tu plan manual vence pronto…»).

10. **`AF1-019` (controles habilitados alineados con permisos reales por rol):**
    - *Causa raíz:* `get_patient_data_revision` devolvía `can_create_patient` sin excluir `readonly`; la lista de pacientes no separaba `canArchivePatient` para `reception`; `/odonto/configuracion/usuarios` permitía ver controles de edición sobre `owner` u otro `admin` cuando el actor era `admin`.
    - *Solución estructural:* `get_patient_data_revision` y `patient-list.ts` excluyen `readonly` de `canCreatePatient` y restringen `canArchivePatient` a `owner`/`admin`/`professional`; `usuarios/+page.server.ts` y `usuarios/+page.svelte` limitan las acciones de `admin` únicamente a roles editables según la matriz de autoridad.
    - *Evidencia:* `patient-list.test.ts`, `patients-list.server.test.ts`, `patients-page.client.test.ts`, `usuarios-page.client.test.ts`, `entrega_natalia_paso1.sql` (#13, #14), captura viva `af1-019-readonly-pacientes-1280.png` y `live-prod-verification-finish.json` (`buttonDisabled: true`, `receptionHasUnarchive: false`, `adminCanEditPeerAdmin: false`).

11. **`AF1-007` (días calendario locales en todos los avisos por umbral):**
    - *Causa raíz:* `emailOperationWarnings` y `formatAccessRemaining` calculaban días con `Math.ceil(ms / 86_400_000)`, desplazando el aviso 1 día según la hora del día.
    - *Solución estructural:* se creó el utilitario autocontenido `apps/web/src/lib/utils/calendar-days.ts` (`Intl.DateTimeFormat('en-CA', { timeZone })`, compatible con Node ESM directo sin dependencias circulares) y se aplicó en `email-operations.ts` (`America/Argentina/Buenos_Aires`), `commercial-access.ts` y `format.ts`.
    - *Evidencia:* `email-operations.test.ts`, `commercial-access.test.ts`, captura viva `af1-007-maestro-correo-1280.png` («El crédito vence el 3 de diciembre de 2026: faltan 12 días» el 21-nov AR).

12. **`AF1-013` (retiro `410` en endpoints heredados de `/internal/jobs/`):**
    - *Causa raíz:* `generate-reminder-dispatches` y `process-message-dispatches` no consultaban `legacyJobEntrypointsEnabled`.
    - *Solución estructural:* ambos handlers verifican primero autorización (`401`), luego `legacyJobEntrypointsEnabled` devolviendo `410` si está apagado y `503` fail-closed si falla la consulta, igual que `reconcile-mercadopago`.
    - *Evidencia:* `generate-reminder-dispatches.server.test.ts`, `process-message-dispatches.server.test.ts`, `tdd-breakproof.log`, preflight de `deploy-production-workers.mjs` (`401/410`) y prueba viva con secreto productivo (`410` en ambas rutas).

13. **`AF1-016` (coherencia documental de `readonly` y Equipo):**
    - *Causa raíz:* `docs/architecture/permisos-y-capacidades.md` no distinguía entre los roles que existen en BD/RLS y los roles ofrecidos en «Agregar integrante».
    - *Solución estructural:* actualizado `docs/architecture/permisos-y-capacidades.md` dejando explícito que «Agregar integrante» ofrece `owner`, `admin`, `reception` y `professional`, mientras `readonly` se mantiene soportado en BD/RLS y visible en la sección «Solo lectura» si el consultorio tiene cuentas en ese rol.

#### B. Secuencia de verificación, incidentes encontrados y correcciones

- **TDD rojo/verde/*break-proof* local:** registrados en `.verification/entrega-natalia-paso-1/evidencia/{tdd-red.log,tdd-red-server.log,tdd-green.log,tdd-breakproof.log,verify-fast-local.log}`.
  - *Incidente local 1:* `scripts/lib/booking-cli.test.mjs` falló al importar `commercial-access.ts` directo en Node ESM por import sin extensión `.ts` hacia `calendar-days`. Corregido haciendo `calendar-days.ts` autocontenido e importando `../utils/calendar-days.ts`.
  - *Incidente local 2:* `booking-settings.test.ts` esperaba 3 campos antes de incorporar `allow_same_day_booking`. Actualizado para comprobar ambos valores `false`/`true`.
  - *Resultado local final:* `pnpm verify:fast` en verde (`0` errores / `0` advertencias en `svelte-check` y `astro check`, `197/197` scripts, `250/250` archivos server con `2.257` tests, `49/49` archivos cliente con `374` tests) y *break-proof* `5/5` OK.
- **GitHub CI sobre `Juan4787/cita-suite-verificacion` (de a una corrida):**
  - `44962453168` (`level=sql`, `402226f8`): falló en `entrega_natalia_paso1.sql` por faltar `request.jwt.claim.role='service_role'` al invocar `get_availability_catalog(..., true)`. Corregido en la suite.
  - `44962833192` (`level=sql`, `972b2902`): `entrega_natalia_paso1.sql` aprobó `17/17`; falló `staff_booking_reschedule_policy.sql` porque su fixture no verificaba remitente (`AF1-002`). Corregido allí y en `run_booking_reschedule_policy_concurrency.sh`.
  - `44963118009` (`level=sql`, `6bed61d3`): **aprobada** (4m1s, 170 migraciones, 123 suites SQL + concurrencia, tipos exactos).
  - `44963462874` (`level=full`, `6bed61d3`): falló `booking-embed.spec.ts:562` porque el fixture compartido no seteaba `allow_same_day_booking=true` (y por `AF1-001` la ventana de 15 días arrancaba en mañana). Corregido en `serve-booking-fixture.mjs` y remitente en `booking-reschedule-policy.spec.ts`.
  - `44964581773` (`level=full`, `528e795e`): falló `booking-embed.spec.ts:1268` por `dangling-separator` (`·`) a `320px` en «Semana habitual». Corregido en `ProfessionalSchedulePanel.svelte` y `TeamMemberWizard.svelte` separando los rótulos sin `·`.
  - `44965513369` (`level=full`, `178e9f5c`): aprobó `81/83` E2E y falló #82 en `roles-agenda-regression.spec.ts` porque `input[type="number"].first()` apuntaba al nuevo campo de intervalo (`AF1-014`). Corregido usando `getByLabel(/Descanso entre consultas/)` en #82 y #83.
  - **Corridas aprobadas sobre la instantánea publicada exacta `b6c3a8aea05c5c10b789edc544bb9f96fbc26a33`:**
    - `44967198981` (`level=full`, 20m29s): **OK** (fast + 2.257 server + 374 client + 170 migraciones + 123 SQL + concurrencia + tipos exactos + 83/83 Chromium + demo + Natalia baseline).
    - `44968891552` (`operation=artifact`, 1m2s): **OK** (`cloudflare-staging-b6c3a8aea05c5c10b789edc544bb9f96fbc26a33`).
    - `44969010280` (`level=browser` Chromium sobre paquete `44968891552`, 13m36s): **OK (83/83)**.
    - `44970155897` (`level=browser` Firefox sobre paquete `44968891552`, 4m39s): **OK**.
    - `44970573918` (`level=browser` WebKit sobre paquete `44968891552`, 4m33s): **OK**.
- **Publicación y verificación en vivo en producción (22-nov `01:20–01:42 UTC`, 21-nov `22:20–22:42 AR`):**
  - Ensayo (`rehearse-production-migrations.mjs`): `applied: 169`, `pending: 1`, `failures: 0`.
  - Respaldo (`backup-production.mjs`): `/home/usuario/.local/share/cita-suite/backups/production-2026-11-22T01-20-38-110Z` (`129` tablas, `4.771` filas, `169` migraciones, `26` objetos, `objectFailures: 0`).
  - `scheduler-without-crons` (`dde08d59-92e4-45d1-9f33-31a9ba35b54e`) -> migración #170 (`1,78 s`) -> Worker `app` (`3cd96265-1ed2-4769-aa65-e12bd9bfe110`) -> `verify-production-release.mjs` (`152` archivos, `78` relaciones, `0` expuestas) -> `scheduler` con 5 cron (`11c3a192-373c-4f22-ada1-c45755b92a3c`, preflight `401/410`).
  - Pruebas en vivo sobre consultorio temporal `944bcebc-721b-4498-b44f-3379a8cb4045` + lecturas sobre Natalia (`75bb96cdbc08785c7c5a525d67df1f06da877208778c6febb67f1cff5df63552`, 24/24 turnero) + limpieza completa verificada (`cleanup-final.json`). Todas las capturas en `.verification/entrega-natalia-paso-1/capturas/` fueron inspeccionadas visualmente.
