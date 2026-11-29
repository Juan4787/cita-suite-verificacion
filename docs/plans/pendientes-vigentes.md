# Pendientes vigentes de Cita Suite

**Para qué existe:** Juan pidió el 31 de octubre de 2026 que no se pierda nada de lo que queda pendiente (plan de señas y avisos, sección 12.15). Esta es la lista única. Cada punto remite a su documento de origen, que conserva el detalle. Al cerrar un punto, se lo marca como hecho acá con la fecha y la evidencia, y se actualiza su documento de origen.

**Última revisión de E:** 6 de noviembre de 2026. E publicada en producción y comprobada de punta a punta; sólo quedan los puntos de abajo. [Plan canónico](plan-integral-avisos-20261105.md).

## 1. Lo que sigue para la entrega a Natalia

**Auditoría de la entrega (fase 1 cerrada el 19 de noviembre de 2026 — veredicto `Listo con condiciones`):** se completaron de punta a punta los bloques `B0` a `B11` de la [fase 1 de la auditoría final de noviembre](auditoria-final-noviembre-fase-1.md), sin modificar la aplicación ni la configuración real de Natalia (`0` críticos, `1` alto `AF1-001`, `6` medios, `13` bajos y `6` pendientes externos `AF1-P01`–`AF1-P06`). Detalle completo, correcciones propuestas, decisiones para Juan y secuencia de fase 2 en el [informe final](registro-auditoria-final-noviembre-fase-1.md#informe-final).

**La fase 2 se ejecuta como la entrega a Natalia, en pasos:**
- **paso 0**, hecho el 21 de noviembre, salvo cargar sus datos (0.8), que espera sus respuestas ([plan, registro y punto exacto](entrega-natalia-20261121.md));
- **paso 1**, **hecho y publicado el 21 de noviembre** (22:23 AR / 22-nov 01:23 UTC): las 13 correcciones del código, base y documentación ([plan, bitácora y evidencia](entrega-natalia-paso-1.md));
- **paso 2**, **ejecutado el 21 de noviembre a la noche** (23:29–23:47 AR / 22-nov 02:29–02:47 UTC, todo lo comprobable sin esperar respuesta de Natalia): **5/5 correos reales entregados** desde `turnos@natalia-frutos.cita-suite.com.ar` a `citasuite@gmail.com` (`booking_receipt` presencial y virtual, `reschedule_receipt`, y ambas `cancellation_receipt`), recordatorios `72h`/`24h` verificados por planificación en `ROLLBACK` y consultorio devuelto a `0` diferencias en 78 tablas ([registro y evidencia](entrega-natalia-paso-2.md)). Sólo quedan la lectura visual de Juan en `citasuite@gmail.com` (`AF1-P05`), el disparo diurno en vivo de `reminder_24h`/`reminder_72h` (opcional) y el paso 0.8 cuando responda Natalia;
- **paso 3:** lo que va después de entregar.

1. ~~**Corregir los hallazgos de la auditoría (paso 1):**~~ **Hecho y publicado el 21 de noviembre de 2026** (instantánea `b6c3a8ae`, Worker `app` `3cd96265-1ed2-4769-aa65-e12bd9bfe110`, migración #170 `20261121010000_entrega_natalia_paso1.sql`). Cerrados los 13 hallazgos del alcance (`AF1-001`, `AF1-002`, `AF1-003`, `AF1-004`, `AF1-007`, `AF1-010`, `AF1-012`, `AF1-013`, `AF1-014`, `AF1-015`, `AF1-016`, `AF1-018`, `AF1-019`) con verificación local, CI en Chromium/Firefox/WebKit sobre el artefacto exacto y comprobación en vivo en producción sin tocar el consultorio de Natalia (huella `75bb96cd…`, 24/24 turnero). Evidencia y decisiones detalladas en el [plan y bitácora del paso 1](entrega-natalia-paso-1.md).
   - **Quedan fuera del paso 1 (siguen abiertos):**
     - `AF1-011`, adaptación por rubro, sólo con un pedido de Juan;
     - `AF1-020` y `AF1-008`, en el paso 3;
     - `AF1-005` y `AF1-009`, que dependen de Natalia (`AF1-017` y `AF1-P04` **cerrados en vivo el 29 de noviembre** al publicar `apps/natalia` en `juan-altamira/web-natalia`, commit `6018be65`).
2. **Completar los pendientes externos de fase 2 (`AF1-P01` a `AF1-P06`):** panel de Supabase Auth (`AF1-P01`), ensayo completo con clave privada de Drive (`AF1-P02`), `SPF`/`DMARC` de `cita-suite.com.ar` (`AF1-P03`, **hecho el 21 de noviembre**), alineación comercial de 4 tarjetas web vs 2 prestaciones (`AF1-P04`, **hecho y publicado en vivo el 29 de noviembre** en `https://natalia-frutos.vercel.app/`, commit `6018be65`), lectura visual de `citasuite@gmail.com` (`AF1-P05`, **los correos reales ya están en la bandeja** para inspección de Juan) y remitente de Natalia (`AF1-P06`: `turnos@natalia-frutos.cita-suite.com.ar` **verificado y probado con 5 envíos reales entregados el 21 de noviembre**). Detalle en el [paso 0](entrega-natalia-20261121.md) y [paso 2](entrega-natalia-paso-2.md).
3. **Revisar y confirmar con Natalia** los puntos observados el 1 y 19 de noviembre:
   - las indicaciones de documentación también se muestran en la consulta online (`video`) (`AF1-005`; la tilde de «Médica» quedó corregida el 21 de noviembre);
   - sus cambios propios del 4 de noviembre (horizonte 90 días, anticipación mínima 60 min y bloqueo 20–23 nov, `AF1-006`). **Resuelto el 21 de noviembre:** el nombre quedó «Dra. Natalia Frutos», con punto, y el paciente y turno virtual del 4-nov, que eran una prueba de Juan, se borraron ([paso 0 de la entrega](entrega-natalia-20261121.md));
   - el paso «¿Con quién?» ofrece «Equipo de profesionales» aunque haya una sola profesional. **Resuelto:** Juan respondió en el formulario que no molesta, así que queda como está.
4. **Prueba final antes de la entrega (paso 2):** **ejecutada en su parte comprobable hoy el 21 de noviembre (23:29–23:47 AR)** ([registro completo](entrega-natalia-paso-2.md)). Comprobados en vivo sobre Natalia los 5 correos reales (`booking_receipt` presencial y virtual, `reschedule_receipt`, `cancellation_receipt` presencial y virtual) entregados por el cron y confirmados `delivered` por webhook de Zoho, planificación `72h`/`24h` verificada en `ROLLBACK`, 7 capturas revisadas visualmente, limpieza transaccional con `0` diferencias en 78 tablas y turnero `24/24`. Queda sólo la revisión visual de Juan en `citasuite@gmail.com` (`AF1-P05`), una ventana diurna si desea además disparo real por cron de `reminder_24h`/`reminder_72h` desde Natalia, y repetir una verificación rápida si Natalia carga datos nuevos en el paso 0.8.
5. **Respuestas de Natalia del 24 de noviembre (paso 0.8):** respondió el formulario en una reunión con Juan. El texto literal, la transcripción y el análisis están en `docs/clientes/natalia-frutos/`, que es privado.
   - **Lo que falta construir:** está en el [plan de implementación](entrega-natalia-implementacion.md), con las decisiones de Juan del 26, 27 y 28 de noviembre. **Todos los lotes de producto quedaron aprobados, publicados y comprobados en producción: Lote 0 el 27 de noviembre; Lote 1 (P6, P7, P9, P10), Lote 2A (P5, P2, P3) y Lote 2B (P1, P4) el 28 de noviembre; y Lote 3 (P8: precio con obra social y particular, migración #175) el 29 de noviembre.** Comprende:
     - ~~lote 0 (D1, D2, D3)~~ **hecho y publicado el 27 de noviembre**;
     - ~~lote 1 (P6 horizonte 365 días y valor estimado, P7 enlace de Meet clicable y actualizado en `/turno/[token]` y correos, P9 correo de contacto público, P10 «¿No tenés correo?» en reserva online)~~ **hecho, publicado y comprobado en producción el 28 de noviembre** (instantánea `268b3b1c`, Worker `app` `aaec6637-eb68-479f-b580-71e3a5068790`, migración #172, latencia medida en producción mediana `224 ms` en día 365, correo virtual real con Meet clicable entregado a `citasuite@gmail.com` ID `1a220fc307e13647` y consultorio real de Natalia intacto `75bb96cd…` / `24/24`);
     - ~~lote 2A (P5 límite de autogestión en horas, P2 plazo para reservas tardías, corte de 24 h, desplegable de ejemplos, motivo en correo de baja automática, aviso «Sin correo: avisar por WhatsApp» y botón condicional de soporte, P3 exención de baja automática en ficha del paciente)~~ **hecho, publicado y comprobado en producción el 28 de noviembre** (instantánea `16493ccb`, Worker `app` `0832777f-4aa0-4149-9e28-d5104aaaa57b`, `cita-suite-scheduler` `d9d84086-ad05-41df-9e21-310d98e6ff2d`, migración #173, secreto `SUPPORT_WHATSAPP_PHONE` cargado en Cloudflare, correo real de cancelación automática con motivo exacto y WhatsApp entregado en `citasuite@gmail.com` ID `1a2228a79e4b6d3a`, consultorio de prueba limpiado y consultorio real de Natalia intacto `0` diffs en 78 tablas / nueva huella `b5d8ab13…` / turnero `24/24`);
     - ~~lote 2B (P1 aviso de seña por vencer + «Ya transferí» registrado; P4 seña a cuenta al reprogramar o cancelar con las 4 decisiones de Juan del 28-nov 12:28 AR, migración #174)~~ **hecho, publicado y comprobado en producción el 28 de noviembre** (instantánea `a356a561`, Worker `app` `e6057161-9ab5-4363-80f0-d499c760ee11`, `cita-suite-scheduler` `e34278da-9a8e-45a8-b28f-11fe7a92ea6e`, migración #174, correos reales revisados en `citasuite@gmail.com` — `deposit_expiring_reminder` Gmail ID `1a22454323f649a8` y `cancellation_receipt` con seña a cuenta Gmail IDs `1a22458c31127d4c` y `1a22458c6d22c092`, los 3 `SPF/DKIM/DMARC pass`, sin `Reply-To`, en `INBOX` sin spam y `delivered` por webhook de Zoho — consultorio de prueba limpiado y consultorio real de Natalia intacto `b5d8ab13…` / `0` filas en `patient_deposit_credits` / turnero `24/24`);
     - ~~lote 3 (P8: precio con obra social y particular, migración #175)~~ **hecho, publicado y comprobado en producción el 29 de noviembre** (instantánea `1382eda3`, Worker `app` `9ef671b6-2e8e-4a27-bb8f-d5a328d903b4`, `cita-suite-scheduler` `f5ebcceb-863b-4e13-832f-c4b17caad28c`, migración #175, comprobado en vivo en «Dra. Natalia Frutos — PRUEBA» incluyendo editor/Servicios/Señas, reserva pública, `/turno/[token]`, vista embebida, `comprobante.pdf` inicial y reprogramado, reprogramación paciente y comparación del personal, exportación Excel verificada con `openpyxl` en columnas `Arancel particular` y `Arancel con obra social`, y 2 correos reales en `citasuite@gmail.com` — `reschedule_receipt` Gmail ID `1a22614d7201d402` con arancel dual y privacidad clínica y `cancellation_receipt` Gmail ID `1a2261dfa0209705` sin bloque de arancel, ambos `SPF/DKIM/DMARC pass`, sin `Reply-To`, `INBOX`/`CATEGORY_UPDATES` y `delivered` por webhook de Zoho — consultorio de prueba limpiado y consultorio real de Natalia intacto `b5d8ab13…` / `0` filas en `service_price_policies` y `patient_deposit_credits` / turnero `24/24`);
     - ~~los cambios en la web de Natalia~~ **publicados y comprobados en vivo el 29 de noviembre** en `https://natalia-frutos.vercel.app/` (`juan-altamira/web-natalia` commit `6018be65`, `34/34` archivos exactos, `AF1-P04` y `AF1-017` cerrados, vuelta atrás intacta en `rollback/`);
     - ~~un consultorio de prueba aparte para los conocidos~~ **creado el 27 de noviembre e igualado 100 % a la configuración confirmada de Natalia el 29 de noviembre** («Dra. Natalia Frutos — PRUEBA», `natalia-frutos-prueba`, huella `fd5826cd…`, probado con reserva y correo real `1a227de94a6ea925` y limpiado a `0`);
     - la configuración de su consultorio (**toda la configuración confirmada quedó cargada y verificada en vivo el 29 de noviembre**, huella `5d1e4dc6…`, con seña pre-cargada pero apagada `enabled = false` y `transfer_details = null`; restan únicamente los 6 datos faltantes de Natalia: alias/CBU/titular cargados por Juan/Natalia en el panel, correo de Aye, enlace fijo de Meet, enlace de reseñas de Google, texto de cancelación y aranceles vigentes confirmados);
       - **Para activar la seña de Natalia hacen falta dos cosas** (auditoría del 29 de noviembre):
         - prender su seña en el panel;
         - prender el interruptor general `private.deposit_automation.enabled`, que hoy está apagado y lo prende el operador, no el consultorio.

         Con el interruptor apagado, ninguna reserva pide seña y ningún turno se cancela solo, aunque el consultorio tenga su seña prendida (`private.deposit_terms`). La pantalla de señas lo avisa, pero el paso le toca al operador.

         **Antes de prenderla:** la revisión enfocada del circuito de dinero de la seña (vencimiento y cancelación automática, aviso de seña por vencer, «Ya transferí», seña a cuenta y «Aplicar»; P1 a P4), recomendada en la auditoría del 29 de noviembre. Desde ese mismo día es la **fase 0** del [plan de experiencia de uso](auditoria-experiencia-de-uso.md). Si los conocidos están listos antes, la prueba arranca sin seña y se prende al aprobar la fase 0.
     - la importación de su planilla (**origen `import` y lotes reversibles publicados en producción el 29 de noviembre con migración #176 `8a827f45`**, herramienta interna de consola `scripts/importar-planilla.py` probada con datos sintéticos en vivo `aplicar`/`deshacer` sobre PRUEBA con `0` correos y `0` señas impagas, y **ensayo de sólo lectura completado** con informe privado en `docs/clientes/natalia-frutos/planilla/informe-ensayo-20261129.md`; falta la revisión de conflictos/leyenda por Natalia y Aye y la carga definitiva el viernes a la noche con la orden de Juan).
   - **Decisiones de Juan del 27 de noviembre:**
     - para pacientes sin correo, el enlace «¿No tenés correo?» se despliega debajo del campo;
     - se confirma el corte de 24 horas: una reserva hecha con menos de 72 horas no se cancela sola;
     - la importación va sin correo de presentación;
     - la prueba con conocidos se hace en un consultorio aparte, nunca en la agenda de Natalia;
     - ese consultorio de prueba va en producción y usa el remitente `turnos@prueba-correo.cita-suite.com.ar`, que ya está verificado, así que no hace falta tocar los paneles;
     - se importan sólo los turnos activos, y se crean las fichas de todos los pacientes de la planilla, con toda la información disponible;
     - la reserva pública de Natalia queda abierta, porque no compartió su web con nadie.
   - **Decisiones de Juan del 26 de noviembre:**
     - la seña mantiene su monto y se le agrega el vencimiento una semana antes del turno;
     - la anticipación mínima queda en 60 minutos;
     - ante una diferencia, manda el formulario sobre la transcripción;
     - una reserva hecha con menos de una semana vence si no se paga en 48 horas.
   - **Importación de sus pacientes y turnos:** va al final. Juan la carga el viernes a la noche anterior al lunes de arranque.
   - **Falta de Natalia:** los datos de transferencia, el correo de la secretaria, el enlace de reseñas y el texto de las condiciones de cancelación.
6. ~~**Defectos hallados el 26 de noviembre, a corregir antes de entregar (lote 0):**~~ **Hecho, publicado y comprobado en producción el 27 de noviembre de 2026** (instantánea `3bad70e8`, Worker `app` `7a4648b2-11ff-405f-8d5f-df4406e7d6ab`, `cita-suite-scheduler` `843f7426-ef36-4d28-88b2-196de8acd5a6`, migración #171 `20261127010000_entrega_natalia_lote0.sql` y catálogo [correos-al-paciente.md](../architecture/correos-al-paciente.md)). Verificado en local, CI sobre el artefacto `46075753631` (`level=sql`, `level=full`, Chromium `85/85`, Firefox `85/85`, WebKit `83/85 + 2 declaradas`) y en vivo en producción sobre **«Dra. Natalia Frutos — PRUEBA»** (`c121c69c-f90b-4248-89a9-cd6e5bed6163`) con 2 correos reales (presencial y virtual) entregados en la bandeja principal de `citasuite@gmail.com` (`SPF/DKIM/DMARC pass`, enlaces 200) y el consultorio real de Natalia intacto (`75bb96cd…`, turnero `24/24`). Detalle en el [plan de implementación](entrega-natalia-implementacion.md#lote-0-defectos):
   - ~~**D1:**~~ corregido y comprobado con correos reales presencial y virtual (`appointment-email-content.ts` y `private.appointment_management_snapshot`);
   - ~~**D2:**~~ corregido y comprobado en vivo en `/correo/baja/[token]` vencido e inválido (`correo/baja/[token]/+page.svelte`, `+page.server.ts` y `get_email_unsubscribe_state`);
   - ~~**D3:**~~ corregido y comprobado en vivo en `/odonto/recordatorios` y `/odonto/agenda` (`reminders.ts`, `list_appointment_email_reminder_coverage` y regla única compartida con `plan_appointment_email_work`).

7. **Auditoría y mejora a fondo de la experiencia de uso:** Juan decidió el 28 de noviembre que no se suma al plan de implementación y que se hace aparte, cuando termine todo.
   - **Plan en ejecución autónoma (orden de Juan del 29 de noviembre, 17:19 AR):** [auditoria-experiencia-de-uso.md](auditoria-experiencia-de-uso.md), [registro](registro-auditoria-experiencia-de-uso.md).
   - **Estado actual:**
     - ~~fase 0 (revisión del dinero de la seña)~~ **aprobada, publicada y comprobada en producción el 29 de noviembre** (`418ead0e`, migración #177, Worker `app` `17347993-3b0d-4c00-9432-dfc395fd4a41`, `SEÑA-001` a `SEÑA-007` resueltos, prueba en vivo en `Dra. Natalia Frutos — PRUEBA` con correo real `1a229884e95412e8` y limpieza a `0`); ya se puede prender la seña de Natalia y el interruptor general cuando Natalia cargue sus datos bancarios;
     - **fase A (auditoría que sólo mira y anota):** en curso;
     - fase B (correcciones críticas y altas de los recorridos clave): enseguida al aprobarse la fase A;
     - en los 7 días anteriores al arranque no se publica nada, salvo un hallazgo crítico;
     - fase C (mejora a fondo): después del arranque, con por lo menos dos semanas de uso normal sin hallazgos críticos.
8. ~~**Falla intermitente sin causa confirmada, encontrada en la auditoría del 29 de noviembre:**~~ **Resuelto el 29 de noviembre en la Fase 0 (`SEÑA-007`):** confirmado que el margen de 5 s (`200 * 0,025 s`) era justo para un corredor lento de GitHub al abrir la segunda conexión `psql`. Se amplió el margen a 10 s (`400 * 0,025 s`) en `supabase/tests/run_deposit_expiry_concurrency.sh` sin relajar ninguna aserción; aprobado en `level=sql` `46309156705` y `level=full` `46311102684`.

## 2. Datos y decisiones de Natalia (relevados y actualizados el 19 de noviembre)

Fuente inicial: `docs/clientes/natalia-frutos/informacion-20261029.md`, secciones 4 y 5, y plan 12.16. **Nota de auditoría (`AF1-006`, 19 de noviembre):** la cuenta de Natalia ingresó el **4 de noviembre** (`11:44–12:33 UTC`) y editó varios puntos; los antecedentes originales de octubre se conservan abajo indicando su estado real actual.

**Respuestas del 24 de noviembre:** Natalia respondió todos los puntos de esta sección (sección 1, punto 5). Lo que sigue describe el estado anterior a sus respuestas. Sus datos se cargan en el paso 0.8, con autorización de Juan, según el [plan de implementación](entrega-natalia-implementacion.md), después de publicados sus lotes.

1. **Dirección y teléfono del consultorio:** *(Antecedente de octubre: faltaba la dirección).* **Actualizado (`AF1-006`):** el 4 de noviembre Natalia cargó teléfono, dirección física, instrucciones de dirección y enlace de mapa (`public_contact_enabled` sigue `false` y `whatsapp_contact_enabled` `true`). Falta decidir si habilita `public_contact_enabled` (`AF1-010`). El nombre visible quedó «Dra. Natalia Frutos», con punto, el 21 de noviembre.
2. **Cómo es la consulta online del miércoles a las 16:30** (plataforma o enlace). Hoy el texto es provisorio: «Antes del turno, el consultorio te va a indicar cómo conectarte a la consulta online.» Hay que confirmarlo o reemplazarlo.
3. **Modalidad de lunes, martes y jueves.** Hoy esos días se ofrecen sólo presenciales (provisorio aprobado por Juan).
4. **Honorarios vigentes** (proyección de noviembre a marzo) y cómo informarlos (`AF1-P04`): la web `natalia-frutos.vercel.app` muestra 4 consultas editoriales con honorarios de referencia (`$32.000 ARS`), mientras el turnero ofrece 2 prestaciones (`Primera consulta` y `Consulta de seguimiento`) sin precio publicado. Hay que confirmarlo con Natalia.
5. **Seña:**
   - alias, CBU y titular;
   - si es la misma para las dos prestaciones y si se actualiza (pregunta 2);
   - si quiere la cancelación automática (pregunta 3);
   - las condiciones de cancelación y reprogramación (pregunta 8).

   La seña sigue apagada: interruptor general apagado y ninguna política cargada.
6. **Token:** confirmar que IAPOS y las de orden impresa, salvo OSPAC, no lo requieren (pregunta 4). Hoy hay una ayuda fija bajo la pregunta de obra social (ya editable desde «Preguntas al paciente» tras `AF1-015`, 21 de noviembre).
7. **Equipo:** el correo y el rol de Aye. Los tipos de teléfono ya no son requisito de D: el aviso al celular fue reemplazado por avisos internos (plan 12.23). Tras el paso 1 del 21 de noviembre, agregarla no crea «Consulta» ni «Otro servicio» (`AF1-012`) y sus horarios nuevos arrancan en 60 min con control visible (`AF1-014`).
8. **Web (`natalia-frutos.vercel.app`):**
   - fotos, presentación y datos de contacto (pregunta 7) y contraste `4.01:1` en dos `.mini-tag` (`AF1-017`);
   - revisar con Natalia las 4 tarjetas editoriales frente a las 2 prestaciones reales del turnero (`AF1-P04`);
   - blog y talleres siguen fuera del alcance.
9. **Anticipación de las reservas:** *(Antecedente de octubre: regían 60 días y 0 min).* **Actualizado (`AF1-006` y paso 1 del 21 de noviembre):** el 4 de noviembre Natalia subió el horizonte a **90 días** (`max_booking_days_ahead = 90`) y la anticipación mínima a **60 minutos** (`min_booking_notice_minutes = 60`), cargó un bloqueo del 20 al 23 de noviembre y quedó 1 paciente/turno `video` del 4-nov sin prefijo `PRUEBA` (era una prueba de Juan; borrado el 21 de noviembre). Desde el paso 1 del 21 de noviembre, su configuración `allow_same_day_booking: false` **ya se aplica de verdad** (no permite reservar ni reprogramar online para el mismo día) y se puede cambiar en «Reserva online» (`AF1-001`): confirmar con ella si la deja así o la habilita.
10. **Su dominio propio:** cuando lo compre, se carga en `PRODUCTION_NATALIA_SITE_URL` (`scripts/lib/production-deploy.mjs`), se agrega como origen de su integración y como dominio en Vercel, se redirige la dirección provisoria y se publica. Desde ahí la web se indexa, con dirección canónica en cada página y mapa del sitio. Hasta entonces, cada página pide no ser indexada (decisión propia 12 del registro).

## 3. Etapas D y E: alcance actual

1. **D celular reemplazada:** avisos internos generales de horarios liberados, con patrón similar a Seguimientos. Es P3 de las [tareas posteriores a E](tareas-posteriores-a-e-20261103.md), junto con P1 cancelación desde recepción y P2 estilos y experiencia de toda la app, publicadas el 7 de noviembre ([12.34](propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106)). Su estado está en ese documento. No retomar push al personal ni pedir tipos de teléfono para esta D.

<a id="etapa-e-pendientes"></a>

2. **E, correo y autogestión: publicada el 6 de noviembre.** [Plan canónico](plan-integral-avisos-20261105.md), [registro activo](ejecucion-etapa-e-20261103.md), [matriz de los 97 casos](ejecucion-etapa-e-20261103.md#matriz-de-seguimiento). Lo que queda:
   - **Webhook de Zoho:** configurado y comprobado el 6 de noviembre con una entrega real. Sin probar con un hecho real: rebote y queja.
   - **Pruebas de navegador:** intermitencia sin causa conocida en `late-deposits` y `staff-management`, en el clic de la página sin JavaScript. Falló en la corrida 42277539218 y aprobó al repetir sin cambios.
   - **`reception-email` en Firefox, intermitente** (corrida 42943383010, 10 de noviembre; aprobó sola en 42947201668). Sus comprobaciones pasan, pero a veces quedan errores «error loading dynamically imported module» sin un pedido cancelado que el colector de `e2e/helpers/render-health.ts` pueda emparejar. Causa probable: la ventana que la prueba abre para cargar el correo navega al guardar, y Firefox abandona la carga de módulos sin informar el pedido como cancelado.
   - **`staff-management`, otra intermitencia con causa encontrada** (corrida 42916668842, 10 de noviembre). Después de `page.reload()`, la prueba hacía clic en «Reprogramar» antes de que cargara el JavaScript de la página: el navegador abría la sección y `bind:open` la volvía a cerrar sin pedir horarios. La prueba ahora espera a que la red quede quieta después de recargar ([enlace de reserva](enlace-de-reserva-20261110.md#7-traspaso-punto-exacto)). En la app queda el mismo límite que en Safari: un clic en «Reprogramar» mientras la página todavía carga se pierde, y alcanza con volver a tocar. Lo mismo pasa con el botón de la cuenta (corrida 42921870091, `theme-modes`): una tecla o un clic antes de que cargue no abre el menú. «+ Nuevo turno» lo evita quedando deshabilitado hasta que la página carga; los demás botones todavía no.
   - **Video de Google: regrabado el 23 de noviembre por el agente, todo en inglés** (3 min 17 s, sin cortar clics), porque la consola exige mostrar el aviso de app no verificada y la versión del 22 lo había cortado. Está en `/home/usuario/CascadeProjects/CITA SUITE/Video verificacion Google/`, fuera del repositorio. Juan lo subió como «No listado» a `https://youtu.be/bL-r66i7rWE`, el agente cargó ese enlace y **Juan envió la verificación el 23 de noviembre a las 03:50** y **Google la aprobó**. El 26 de noviembre el «Centro de verificación» mostraba verificados la marca y el acceso a los datos, según capturas de Juan. Los recordatorios del 28 de noviembre y del 4 de enero de 2027 en el calendario de `citasuite@gmail.com` ya no hacen falta. Juan: borrar el video viejo (`https://youtu.be/fXpu5HcwGkY`). Detalle: [grabación por el agente](../architecture/verificacion-google-calendar.md#grabación-por-el-agente-22-y-23-de-noviembre). Los turnos sintéticos de las dos grabaciones se borraron. La cuenta `citasuite@gmail.com` quedó con el idioma en inglés.
   - **Crédito de Zoho (Juan):** vence el 3 de diciembre de 2026; KYC y compra son suyos. La app avisa 14 días antes.
   - **Remitente de Natalia: configurado el 21 de noviembre.** Juan lo decidió el 19 de noviembre, literal: «la idea es que envie correos tal como estaba planificado en el momento de introducir zoho, comprobantes y recordatatorios, tal como fue construida la infraestura». El 21, con su autorización: `turnos@natalia-frutos.cita-suite.com.ar` verificado en Zoho, sus dos registros en Cloudflare y el registro en producción ([paso 0 de la entrega](entrega-natalia-20261121.md)). Su consultorio ya envía. Falta comprobar con correos reales el comprobante y los recordatorios de 72 y 24 horas, en la prueba final antes de la entrega.
   - **Apple Calendar:** la alerta real y la actualización de un evento guardado quedaron sin comprobar: TestKase no abre la app y se agotaron sus minutos. Hace falta un iPhone real o más minutos, y comprarlos lo decide Juan. [Lo medido](plan-integral-avisos-20261105.md#42-comportamiento-real-de-los-calendarios-medido-el-5-de-noviembre).
   - **Samsung Internet:** sin probar en el teléfono físico, porque pide aceptar su aviso de privacidad y eso lo decide Juan. Sus guías tienen pruebas de cliente.
   - **Economía:** aceptado gasto controlado de correo con un consultorio. KYC y compras de créditos a cargo de Juan, sin recarga automática.
   - **Continúa pendiente de la clienta:** condiciones de devolución al cancelar y datos de la seña del punto 2.5. La pérdida acordada al reprogramar no define esas devoluciones.
   - **Baja gravedad, fuera de E:** `/confirmar-correo` sin JavaScript da 403 en sus formularios, por la misma causa de `Origin: null` que se corrigió en las páginas de gestión.

## 4. Lanzamiento y operación general

1. **Google: Calendar con proyecto propio** (estado al 2 de noviembre de 2026, 03:20 UTC).

   **Hecho:**
   - **Search Console:** Juan lo confirmó el 2 de noviembre, literal: «la web ya esta verificada por google».
   - **Decisión:** proyecto aparte y gratis para Calendar, en lugar del dominio propio de Supabase, que es pago. El proyecto anterior, «Dashboard Odontologia», no puede verificarse para Calendar porque comparte la pantalla de permiso con el ingreso con Google, y el ingreso exige el dominio de Supabase.
   - **Proyecto «Cita Suite Calendar»** (`cita-suite-calendar-513502`), creado y configurado por Juan:
     - cliente web «Cita Suite», `702611060405-mkcoqcsgsod4s3cjb1cliqmjn9th33vs.apps.googleusercontent.com`;
     - retorno único oficial y permiso único `calendar.events.owned`;
     - privacidad y términos directos de la app, logo y API habilitada;
     - **publicado («En producción») y con la información de marca verificada por Google.**
   - **En producción desde las 03:03 UTC:** el Worker `app` usa ese cliente (versión `986cf666-ae09-423b-ae05-1928007dccde`, código V11f).
   - **Comprobado de punta a punta:**
     - un turno sintético «PRUEBA Calendar Cita Suite» del consultorio ficticio Ramirez;
     - Juan aceptó el permiso desde la computadora y vio el evento en el Google Calendar de su celular;
     - la base guardó la conexión del cliente nuevo y el evento activo;
     - la cancelación pública del turno borró el vínculo y retiró la autorización sobrante.

     Recibos en `.verification/calendar-proyecto-propio-20261102/`.
   - **Credenciales:** en `ACCESOS-GOOGLE-CITA-SUITE/GOOGLE-CALENDAR-PROYECTO-CITA-SUITE/`. `GOOGLE-CALENDAR/` es el cliente anterior.
   - **Vuelta atrás al cliente anterior (corregido el 3 de noviembre):** Desde el modo claro, volver al cliente anterior **no** se hace con una vuelta atrás de versión: `59f81e89…` desharía también V11f y V12b. Si hiciera falta, se cargan con `wrangler secret bulk` el ID y el secreto del JSON de `ACCESOS-GOOGLE-CITA-SUITE/GOOGLE-CALENDAR/`, como hizo `instalar-cliente-calendar.mjs` con el cliente nuevo. Nunca volver a `59f81e89…`.

   **Falta:**
   1. ~~**Juan: confirmar que el evento de prueba desapareció** de su Google Calendar.~~ **Hecho:** Juan confirmó el 2 de noviembre, literal, «si, desaparecio de mi google calendar».
   2. ~~**Juan: declarar el permiso en «Acceso a los datos»**~~ **Hecho el 3 de noviembre** (aparece en «Tus permisos sensibles»). Falta la justificación, de 751 caracteres, en la sección de la guía de verificación. Antecedente: La tabla «Tus permisos sensibles» está vacía en la captura de Juan. Pasos en `docs/architecture/verificacion-google-calendar.md`, sección «Declarar el permiso». Hasta hacerlo, la verificación no puede pedirse completa.
   3. ~~**Juan: pedir la verificación del permiso delicado**~~ **Hecho: Google la aprobó.** Juan la envió el 23 de noviembre, y el 26 el «Centro de verificación» mostraba verificados la marca y el acceso a los datos (sección 3, «Video de Google»).
      - **Antecedente:** el agente preparó el texto y el guion del video el 2 de noviembre. La grabación estuvo bloqueada del 3 al 6 de noviembre, porque la función gestionada no tenía botón para iniciarla.
      - **Con la aprobación, deberían cumplirse dos cosas,** que falta comprobar en la primera conexión real: que los pacientes dejen de ver el aviso de «app no verificada», y que deje de regir el tope de 100 usuarios de una app sin verificar.
   4. **El ingreso con Google sigue en «Dashboard Odontologia»,** con su aviso. Es aparte y no bloquea a Natalia.
   5. **«Dashboard Odontologia», por ahora sin tocar** (recomendación del 2 de noviembre):
      - su cliente de ingreso lo usa Supabase y no se modifica;
      - su cliente de Calendar anterior se conserva como vuelta atrás.

      Cuando el cliente nuevo lleve unos días estable, o con la verificación aprobada, el agente avisa para que Juan borre ese cliente anterior y quite el permiso de Calendar de la pantalla de permiso de ese proyecto. Así ese proyecto queda sólo para el ingreso.

2. **Opcionales de `docs/architecture/dominio.md`, a cargo de Juan en paralelo.** Quedan pendientes hasta que Juan los confirme:
   - redirección de `www`;
   - TLS mínimo 1.2;
   - ~~registros SPF y DMARC~~ **hechos el 21 de noviembre:** `v=spf1 -all` en `cita-suite.com.ar` y `v=DMARC1; p=reject; sp=none` en `_dmarc` ([paso 0 de la entrega](entrega-natalia-20261121.md));
   - borrar las tres direcciones viejas `https://cita-suite.com.ar/…` de Supabase;
   - borrar el proyecto de Vercel `presentacion-cita-suite`;
   - borrar el Worker `cita-suite-landing`, pidiéndoselo al agente.
3. **Segundo consultorio:** antes de incorporarlo, Juan contrata Supabase Pro con tope de gasto y se demuestran dos consultorios en ese destino (`docs/architecture/capacidad.md`). La espera ocasional de 2 a 3 segundos es una desviación aceptada sólo para el primer consultorio.
4. **Límites «por IP» de Auth:**
   - el ingreso y el alta los hace el servidor de la app en Cloudflare;
   - la base no guarda la auditoría de Auth (0 eventos en 30 días), así que desde ahí no se puede saber qué dirección ve Supabase;
   - hay que mirarlo en Supabase → Logs → Auth: si es una dirección de Cloudflare, esos límites se comparten entre todos los usuarios de la app;
   - para un consultorio sobra; revisarlo antes del segundo.
5. **Dominios oficiales** (Juan, 12.16): `https://app.cita-suite.com.ar` para la app y `https://cita-suite.com.ar` para la landing.
   - `app.cita-suite.workers.dev` sigue siendo el mismo Worker, pero queda sólo como origen técnico: enlaces enviados antes del dominio, verificaciones y la vuelta atrás de Calendar registrada en Google.
   - Nada que vea un paciente o un consultorio debe usarlo.
   - Pendiente menor para la próxima versión: la constante `PUBLIC_SITE_URL_FALLBACK` (`apps/web/src/lib/constants.ts`) todavía es workers.dev. Sólo la usa el restablecimiento de contraseña si falta `PUBLIC_SITE_URL`, que en producción está configurada con el dominio oficial.

6. **Para la próxima versión de la app** (no cambian nada de lo publicado):
   - los dos programas de armado de CI con el mes de Buenos Aires (`scripts/serve-booking-fixture.mjs` y `scripts/staging-release-fixture.mjs`). Ya están corregidos en el árbol de trabajo y listados en `.verification/natalia-configuracion-20261101/archivos-proxima-version.txt`;
   - la constante `PUBLIC_SITE_URL_FALLBACK` (punto 4.5).

   Hasta entonces, las pruebas de navegador de reservas fallan en CI entre las 21:00 y las 23:59 del último día de cada mes en Argentina: la prueba arma el precio con el mes en UTC (registro, 1 de noviembre). La app no tiene ese defecto.

- **Insignia del botón de cuenta cortada a 1280 px** (hallazgo del 2 de noviembre, anterior a la campaña de modo claro).
  - Cuándo pasa: con un nombre de consultorio largo y seis secciones en la barra, la insignia del plan («Permanente») se corta en el botón de cuenta.
  - Evidencia: `.verification/modo-claro-20261102/barras/barras-dark-1280.jpg` (consultorio de demostración).
  - Por qué no se arregló ahora: el diseño principal no cambió fuera de los colores, así que no lo causa el modo claro.
  - Pendiente: decidir si la insignia se oculta o se acorta cuando falta lugar.

- **Divergencia del repositorio: resuelta el 2 de noviembre.** `origin/main`, la rama local y la línea de producción (V12b) quedaron unidas en `main`, sin perder commits. El estado vigente está en `docs/ESTADO-VIGENTE.md` y lo comprueba `node scripts/check-repo-sync.mjs`.
- **Plantilla del correo de recuperación** (`supabase/templates/recovery.html`): modificada en otro trabajo. No está verificado si la versión cargada en Supabase coincide con el archivo.

7. **Recordatorio del paciente en Android: defectos del flujo de avisos y del calendario** (Juan, 3 de noviembre).

   El diagnóstico del agente se hizo sobre el código de producción V12b (`routes/turno/[token]/+page.svelte`). La lógica es idéntica en `main` (`lib/components/appointments/PublicAppointmentPage.svelte`), archivo en curso en la etapa E: hay que coordinar antes de editarlo.

   **Lo que vio Juan en su teléfono,** con las notificaciones de Chrome apagadas en el teléfono:
   - tocar «Permitir» en la pregunta del navegador no cambia nada ni ofrece otra salida;
   - al tercer intento aparecen los pasos de los ajustes del teléfono, con el botón «Ya estaba activado»;
   - ese botón lleva a los pasos del sitio, con «Ya lo permití», que no hace nada.

   **Causas en el código:**
   1. **Pregunta sin respuesta:** si después de la pregunta el permiso sigue «sin decidir» (`default`), sólo Samsung Browser pasa a la recuperación del teléfono. Chrome vuelve al mismo botón (`awaiting_permission`), sin guía ni alternativa.
   2. **Bloqueo automático:** Chrome bloquea solo el permiso de un sitio después de tres preguntas sin aceptar, durante siete días ([diseño de Chromium](https://groups.google.com/a/chromium.org/g/blink-dev/c/fHl9GNxPPpA)). El permiso pasa a «bloqueado» (`denied`) y recién ahí aparece una guía. Eso explicaría el «tercer intento»: falta confirmarlo en el teléfono.
   3. **Guías como alternativas:** con el permiso bloqueado, la página trata los ajustes del teléfono y los del sitio como alternativas («Ya estaba activado» pasa de una guía a la otra). En el caso de Juan hacían falta las dos cosas.
   4. **Botón sin respuesta:** «Ya lo permití» vuelve a leer el permiso y, si sigue bloqueado, no muestra nada.
   5. **Sin alternativa:** con el permiso bloqueado en Chrome no se ofrece ningún calendario. La alternativa sólo aparece cuando una prueba no llegó.
   6. **Pregunta por la marca:** «¿Tu teléfono es Samsung? / ¿de otra marca?» sólo aparece cuando se envió la prueba y no llegó. En el caso de Juan nunca se envió.
   7. **Función gestionada sin botón:** no tiene botón desde el 5 de agosto (`adf8ddc`). «¿Tu teléfono es de otra marca? Agregar a Google Calendar» abre el enlace manual.

   **Diseño del 4 de agosto** (`4d0905d`): ofrecía «Agregar a Calendario Samsung», un evento con avisos en la cuenta de Google que sincroniza Calendario Samsung, y Google Calendar para otros Android, los dos con la función gestionada. Se quitó al día siguiente sin motivo documentado.

   **Pedido de Juan:** probar si Cita Suite puede crear y controlar recordatorios en Calendario Samsung a través de la cuenta de Google del paciente, porque eso podría cambiar el flujo.

   **Siguiente paso:** probar en los teléfonos de Juan, un Samsung y un Xiaomi, por depuración inalámbrica. `adb` y `scrcpy` ya están instalados en esta computadora. La matriz y los pasos están en el registro, 3 de noviembre. Después vienen las pruebas que fallan primero, la corrección y la publicación con la autorización de Juan. El video de verificación de Google se graba después.

8. **Cobros automáticos con Mercado Pago** (Juan, 18 de noviembre; [plan, registro y traspaso](cobros-mercadopago-20261118.md)). Las correcciones se publicaron el 18 de noviembre a las 14:02 hora argentina, y el acceso provisorio y el precio fijo a las 15:57. Juan cargó el token productivo: cada suscripción cobra de verdad. Queda:
   - **Comprobar la tarjeta «Mercado Pago» del panel maestro** con el token productivo cargado: «Producción», «$ 90.000 por mes», «APP_USR-» y la clave cargada. Resolver desde ahí los 7 avisos con atención del 18-nov: las 4 cancelaciones de las solicitudes de julio y 3 de la prueba de la mañana.
   - **Solicitud real pendiente de 90.000 pesos de Consultorio Gimenez** (cuenta de prueba), creada el 18-nov a las 18:53 UTC: no completar ese pago. Si nadie lo completa, la conciliación la cancela a los 7 días.
   - **Prueba con dinero real**, con varios medios de pago y sin pagar comisiones de más: a 15 pesos, el precio que ya tiene cargado el consultorio sintético; Mercado Pago rechazó 10 (plan, secciones 8.3, 8.7 y 9.3). Bloqueada por el correo del pagador: la cuenta «Mark» no pudo confirmar ni crear la suscripción. Causa y correcciones en el plan, sección 10, publicadas el 18-nov a las 23:47. Descifrado el 19-nov: «Mark» es la cuenta que cobra, y una cuenta no puede suscribirse a sí misma (sección 10.6). Siguiente paso: pagar desde otra cuenta de Mercado Pago, con otro correo. Procedimiento en la guía de Mercado Pago, «Cómo probar».
   - Más adelante: apuntar la dirección de prueba del webhook a un entorno de prueba, y archivar el consultorio sintético `aa20ce53-03d8-442e-bd8c-7e00f81bdffa` cuando termine la prueba final.

## 5. Límites conocidos (no son tareas, pero no se deben olvidar)

- La llegada real de los correos de confirmación a un buzón externo no se observó. La prueba en producción usó un enlace generado por Auth.
- La sesión que trae el enlace de confirmación queda viva en Supabase aunque la aplicación no la use. Es un riesgo bajo, aceptado para no agregar puntos de falla.
- La seguridad de las invitaciones pendientes depende de que la confirmación obligatoria del correo siga activa: quien se registra con un correo invitado toma esa invitación en su primer ingreso (`docs/architecture/confirmacion-de-correo.md`).
- **Archivar desde el panel sólo cambia el acceso.** No cancela invitaciones pendientes ni cambia nombre, dirección o WhatsApp; para el duplicado de Natalia se hizo aparte (registro, 1 de noviembre).
- **Volver de V10 a V9 exige un paso previo:** V9 no lee el rubro «medicina» ni preguntas de más de 20 opciones. Antes de la reversión, correr `node .verification/natalia-configuracion-20261101/revertir-para-v9.mjs ensayo` y después `aplicar` (detalle en `docs/architecture/publicacion-y-reversion.md`).
- **Límites de Auth registrados el 1 de noviembre** (`docs/architecture/correo-de-recuperacion.md`):
  - envío de correos: 10 por hora, bajado por Juan el 31 de octubre;
  - renovación de sesión: 150 cada 5 minutos;
  - verificación de enlaces: 30 cada 5 minutos;
  - altas e ingresos: 30 cada 5 minutos;
  - intervalo mínimo por usuario: 60 segundos.
- CI usa servicios descartables y no acredita Realtime alojado.
- **`/confirmar-correo` y `Origin: null`: corregido y publicado el 18 de noviembre a las 18:27** (plan de cobros con Mercado Pago, secciones 9.2 y 9.6). Con `no-referrer`, su botón nativo «Cerrar sesión e ingresar» fallaba siempre con «Cross-site POST form submissions are forbidden», también con JavaScript: no era sólo un caso sin JavaScript. Ahora la pantalla usa `FORM_PAGE_REFERRER_POLICY`, y la prueba de navegador toca el botón.
- Los registros históricos conservan palabras pegadas: se corrigieron los documentos de uso diario, no la historia.
- **Safari real sin probar.** La aproximación es WebKit de Linux, que omite dos pruebas por límites del entorno: el embebido http dentro de un sitio https, y las cookies `Secure` por http.
- **Safari y SvelteKit:** quien toca un enlace mientras la página todavía carga su JavaScript puede ver recargarse la misma página en vez de navegar. Vuelve a tocar y sigue. No pasa en Chromium ni en Firefox ([tareas posteriores a E](tareas-posteriores-a-e-20261103.md#punto-de-trabajo)).
- **Svelte y los campos con valor:** si alguien selecciona el texto de un campo antes de que arranque la app y escribe después, lo escrito se agrega al valor anterior en vez de reemplazarlo. El servidor rechaza un monto inválido; uno que resulte válido se ve en el campo antes de guardar.
- **Entorno de prueba, `wrangler dev`:** `ProxyWorker.js` compara la dirección completa con una que sólo tiene la raíz. Un POST que pierde su conexión recibe un 503, y un GET queda en una cola que sólo avanza con el próximo pedido (medido: un módulo a los 36 s y un documento a los 63 s). Desde el 9 de noviembre el arnés le manda un pedido liviano cada 2 s, que procesa esa cola a tiempo, y `pastDevProxy` repite sólo lo que no llegó a la app o es idempotente por contrato. En producción ese proxy no existe. Aun así, el 10 de noviembre una corrida de WebKit sobre el paquete (42947613261) dejó la agenda sin cargar su JavaScript por más de 15 s, con dos «Broken pipe» en `workerd`; la prueba de contraste falló y aprobó al repetirla sola (42949528138).
- **Entorno de prueba, WebKit, cuenta invitada:** `confirmInvitedSignup` (`e2e/roles-agenda-regression.spec.ts`) abre el enlace de confirmación mientras «Revisá tu correo» todavía carga sus módulos. WebKit recarga esa página y la navegación de la prueba se interrumpe. Pasó una vez, en la corrida 42415352456 del 7 de noviembre, y la repetición aprobó. Es el límite de Safari y SvelteKit de más arriba ([registro del modo claro, E10](registro-modo-claro-20261102.md)). Desde el 9 de noviembre (`4dfc9f66`) la prueba acepta sólo esa interrupción y conserva el error original ante cualquier otra falla; si la cuenta quedó confirmada lo decide Auth. Con ese cambio aprobaron las corridas de WebKit 42704795637 y 42716382740.

- **Modo de demostración, «Reserva online»:** responde 500, también en la versión publicada: esa pantalla no contempla la demostración. No afecta a producción; la cubren las pruebas de navegador contra una base real ([enlace de reserva](enlace-de-reserva-20261110.md#7-traspaso-punto-exacto)).

## 6. Hecho (para no repetirlo)

### 2 de noviembre: modo claro (plan `modo-claro-20261102.md`; detalle en su registro)

- **V12 publicada y comprobada** (14:46 UTC): `c21a19839c814a8a5f476cb522a13273a10f89c4`, versión de Cloudflare `f18a80f2-fd65-4ffc-b92f-fc0101d4f85f`.
  - **Qué trae:** modo claro predeterminado, el oscuro conservado y el selector Claro, Oscuro y Automático, con la preferencia por dispositivo.
  - **CI:** `fast` 41460642336, paquete 41462444575 y navegador 41462806211, con 64 de 64. El recorrido abarcó 242 pantallas y estados en los dos modos, sin problemas de contraste ni de diseño.
  - **Después de publicar:**
    - `verify-production-release.mjs` aprobado;
    - el primer pintado del servidor es correcto con cada valor de la cookie, en los dos orígenes;
    - la reserva de Natalia es idéntica, píxel a píxel.
  - **Puntero de la fuente** en V12.
- **V12b publicada y comprobada** (15:33 UTC): `771fac5950c532b1123f11d4dde93eef9b42ceba`, versión de Cloudflare `277d332d-1794-4367-8ef0-567ced159f1b`.
  - Es el fondo general del modo claro apenas más cálido (`#f6f5f3`), a pedido de Juan.
  - CI: `fast` 41469851263, paquete 41470383141 y navegador 41470743564, con 64 de 64.
  - Producción verificada. Natalia y el oscuro quedaron idénticos.
- **Vuelta atrás:** a V12 (`f18a80f2…`) o a antes del modo claro (`986cf666-ae09-423b-ae05-1928007dccde`). Nunca a `59f81e89…`.


### 1 de noviembre (plan 12.16; detalle en el registro de señas y avisos)

- **V10b publicada y comprobada** (10:15 UTC): `68f31741f6ff7f2253c036800b1369f1eda16510`, versión de Cloudflare `1d2b4acd-7dd8-4cb7-81e3-a205bafe9f8d`. Trae la vista aparte de consultorios archivados en el panel maestro (y «Archivado» en lugar de «Pausado»), el rubro «medicina» y preguntas de hasta 40 opciones.
  - Verificación: pruebas rojas y verdes, 12 de 12 mutaciones detectadas, `sql` 41265804819, `fast` 41265937843 (1864 pruebas unitarias), paquete 41266013495, navegador sobre el paquete exacto 41267444767 (7 de 7) y comprobaciones posteriores.
  - Migraciones de 128 a 130 a las 02:40 UTC, con copia previa.
  - Puntero de la fuente en V10b.
- **Rubro «medicina» y pregunta de obra social de 24 opciones** cargados en el consultorio de Natalia (10:16 UTC).
- **Web de Natalia publicada** (10:18 UTC):
  - reserva en su consultorio real por `app.cita-suite.com.ar`;
  - tiene `robots.txt` y pide no ser indexada hasta su dominio propio;
  - sus 36 archivos servidos son idénticos al paquete (commit `8ac6dfee` y Vercel `dpl_2Xtgk4uEqhRumxb4t3Fc4dqdR6sU`).
- **Pruebas marcadas en su consultorio real** (presencial y online), con un navegador real desde su web, y **limpieza comprobada** (10:31 UTC): conteos idénticos a la foto previa y el turnero otra vez en 24 de 24.
- **Dominios oficiales** registrados en `docs/architecture/dominio.md` y `AGENTS.md`.

- **Duplicado de Natalia** (`1a00afa2-92ad-46cf-bc4a-cd6b58e4e4b0`):
  - Juan lo archivó desde el panel;
  - se llama «Duplicado archivado — no usar», con la dirección `duplicado-archivado`;
  - reserva pública y WhatsApp apagados, sin el correo ni el teléfono de Natalia;
  - invitación de dueña cancelada y correo habilitado deshabilitado (`unificacion-aplicar.json`, 01:56 UTC).
- **Consultorio real de Natalia** (`c488f625-cb9a-41ec-8526-b7ec03c4646b`):
  - nombre «Consultorio Natalia Frutos», dirección `natalia-frutos` y WhatsApp del consultorio;
  - perfil profesional «Dra. Natalia Frutos» vinculado a su cuenta;
  - dos prestaciones de 60 minutos con descripción e indicaciones por tipo de orden;
  - horarios exactos con paso de 60 minutos y descanso 0;
  - integración predeterminada con presencial y online (`configuracion-aplicar.json`, 02:00 UTC). Comprobado como paciente, 24 de 24 (`turnero-despues-de-cargar.json`).
- **Decisión anterior reemplazada:** el punto «unificar los consultorios» de la versión del 31 de octubre de esta lista.
- **Límite de envío de correos de Auth:** 10 por hora (Juan, 31 de octubre). Los demás límites quedaron registrados.
- **Web de Natalia:** no la usa nadie hasta la entrega (Juan). Se conecta a su consultorio real y las pruebas se hacen ahí.
- **«Staging 455»:** Juan decidió no renombrarlo; queda con ese nombre.
- **Avisos por correo:** los de fallas de GitHub y los del monitor de copias llegan, según confirmó Juan el 1 de noviembre.
- **Etapas D y E:** siguen pendientes, por decisión de Juan (punto 3).

### 31 de octubre

- Revisión completa del estado publicado y de la evidencia: registro de señas y avisos, sección del 31 de octubre.
- Verificación de sólo lectura de producción. Nadie reclamó la invitación del consultorio preparado. Las siete tareas programadas corrieron sin fallas desde el cierre del 30 de octubre, incluida la retención diaria (`.verification/natalia-unificacion-20261031/inspeccion-inicial.json`).
- Datos personales de Natalia retirados del registro de señas y avisos; quedan sólo en su documento privado, con permiso 600.
- **V9 publicada y comprobada a las 21:58 UTC:** `a3c707f368736da90d2adf5850d291460f657af0`, versión de Cloudflare `2ef53723-0a46-4879-bf6e-4af5ed5320c9`. Registra las fallas de Auth al comprobar el enlace de confirmación. Prueba roja y verde, tres mutaciones detectadas, `fast` 41244933261, paquete 41244945074, navegador sobre el programa exacto 41245436407 (12 de 12) y comprobaciones posteriores aprobadas. Recuperación inmediata a V8 documentada en `docs/architecture/publicacion-y-reversion.md`.
- Documentación corregida: rótulos de recuperación obsoletos, comandos exactos de recuperación, dependencia de seguridad de las invitaciones, palabras pegadas de `AGENTS.md`, apartados viejos del traspaso rotulados como históricos y esta lista enlazada desde `AGENTS.md` y `docs/README.md`.
- Hallazgo de la revisión cerrado sin cambios: la retención diaria del historial de tareas corrió de forma natural el 31 de octubre a las 05:37 UTC (`DELETE 4986`).

## 7. Trabajo en curso

**10 de noviembre, enlace de reserva con el nombre del consultorio** ([plan, registro y traspaso](enlace-de-reserva-20261110.md)). **Publicado** el 10 de noviembre a las 22:58 hora argentina (01:58 UTC del 11), con la migración `20261110010000`, por pedido de Juan («PUBLICALO»). Ramírez quedó en `consultorio-ramirez` y Natalia conserva `natalia-frutos`. Las 25 direcciones coinciden con las previstas, y las redirecciones están comprobadas en producción.

**9 de noviembre, correos que no se responden y remitente de Ramírez** ([12.35](propuesta-senas-avisos-natalia.md#correo-sin-respuesta-20261109)). **Publicado** el 9 de noviembre a las 22:48 UTC, con la migración 166: los correos no reciben respuestas y Consultorio Ramirez envía desde `turnos@ramirez.cita-suite.com.ar`. **También publicado**, aparte, a las 00:03 UTC del 10 de noviembre: el título de pestaña con el nombre del consultorio en las dos páginas del paciente que todavía decían «Cita Suite», comprobado en producción en los tres navegadores. No queda nada de este pedido sin publicar.

La revisión documental de E y la conexión administrativa local de Zoho quedaron terminadas; credenciales/renovación persistentes guardadas. Juan autorizó después la ejecución completa, pruebas y publicación de E; preparación y Q01/Q02 en el [registro activo](ejecucion-etapa-e-20261103.md), sin volver a pedir inicio (sección 3). El modo claro sigue publicado; la insignia del botón de cuenta conserva su pendiente de la sección 4.
