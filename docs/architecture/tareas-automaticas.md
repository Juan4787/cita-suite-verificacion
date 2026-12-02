# Tareas automáticas: programación, presupuestos y recuperación

**Estado al 24 de octubre, 08:30 UTC:** implementación y recuperación verificadas en CI/staging; producción sirve CB sobre DB126. La recuperación productiva reparada5ee y vuelta nativa aCB aprobaron08:33:34UTC, con respaldo126 fresco; producción tiene5cron y staging0. La garantía de CPUFree y capacidad2 siguen abiertas: tolerancia por encima de10ms no demuestra cumplimiento. Fuentes: [plan íntegro](../plans/refactorizacion-cita-suite.md), [registro](../plans/registro-refactorizacion-cita-suite.md) y [procedimiento vigente](publicacion-y-reversion.md). Los apartados de partida son históricos.

## Evidencia productiva y límites actuales

Las entradas heredadas están apagadas y el programador separado usa ServiceBindingAPP→app, sin credenciales de Supabase/proveedores. La autenticación se comprueba con negativo401/válido410 contra la entrada heredada, sin procesar colas. Los cinco cron y el margen de propagación se verifican en la API, no sólo en el archivo local. Durante el ensayo se retiraron y luego restituyeron únicamente los5cron productivos. A08:50 se observaron posteriores reseñas200/CPU5, push200/CPU3, Calendar200/CPU3 y limpieza200/CPU1; mantenimiento09:17 todavía no ocurrió.

Push real en SamsungA71/Android13/Chrome155: recordatorio24h aceptado03:35:16 y recibido/mostrado03:35:18.439 con pantalla apagada; segundo tras actualizar el fixture aceptado03:45:16 y recibido/mostrado03:45:17.082. El clic nativo en el aviso anterior abrió la hora vigente y la confirmación pública persistió. Reporte final08:24:24 confirma además aviso2h aceptado05:05:15.894, recibido/mostrado05:05:18.622. Ese último tiene recibos durables del proveedor/SW; no hubo tail en su instante y no se le atribuye una traza nativa observada. Fixture b5976b2b9428, reportes y capturas propias en el registro. No prometer entrega exactamente una vez a todos los dispositivos.

Calendar: relación uno-a-uno objeto/null reproducida en rojo y corregida enCB. Release40075434652 aprobado20/20 y44/44×3 con baseline reparado5ee; actualización fresca07:17:49→07:21:55,246.403ms, cron200/6llamadas/CPU9ms. Lectura independiente Google confirma horario y cancelación pública más búsqueda exacta sin resultados confirma eliminación. Véase [acceso Calendar](acceso-google-calendar.md). La cola fallida anterior no se convierte en un éxito retroactivo de cadencia.

La ventana rutinaria previa comprobó push/Calendar/reseñas/limpieza; Storage real15:17UTC del23-oct usó8ms/2llamadas y contadores coherentes. Para mantenimiento comercial hay cuatro preaprobaciones pendientes con actualización durable06:17UTC del24-oct, pero falta el recibo directo de esa ejecución. El resumen sólo se guarda cuando hay créditos/atención/error, por eso su ausencia no prueba falta de ejecución. La API histórica Cloudflare devuelve403 incluso en el control positivo07:21: límite de acceso, sin inferencias negativas. Conciliar no crea cobros; no inventar uno para una prueba.

**CPUFree no aprobada:** se observaron tareas vacías y funcionales por encima de10ms, push14ms y cancelaciónCalendar35ms. Cumplir40llamadas, responder200 o ver `outcome:ok` no certifica el límite deCPU ni los criterios del lanzamiento. La medición externa de dos consultorios debe conservar las fallas y atribuirlas antes de decidir infraestructura, sin contratar ni microoptimizar para25consultorios.

## Límites de plataforma verificados (19 de octubre de 2026)

Fuente: documentación oficial consultada el 19 de octubre de 2026. Son condiciones a contrastar con mediciones; no son capacidad demostrada.

| Recurso | Workers Free | Workers Paid | Fuente |
|---|---|---|---|
| CPU por invocación (HTTP y Cron) | 10 ms | 30 s en Cron con intervalos menores a 1 h | [Límites de Workers](https://developers.cloudflare.com/workers/platform/limits/) |
| Subrequests por invocación | 50 | 10.000 | ídem |
| Conexiones salientes simultáneas | 6 | 6 | ídem |
| Memoria por isolate | 128 MB | 128 MB | ídem |
| Cron Triggers por cuenta | 5 | 250 | ídem |
| Requests por día | 100.000 | sin límite | ídem |
| Tiempo de pared de un evento programado | 15 min | 15 min | ídem |

- Cada request a otro Worker mediante un Service Binding cuenta como subrequest del llamador. La documentación no dice si el Worker invocado comparte el presupuesto de subrequests y CPU del llamador. Por eso el presupuesto de esta campaña cubre **toda la cadena**, tal como fija el plan. Una solicitud admite como máximo 32 invocaciones de Workers. [Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)
- Los Cron Triggers se evalúan en UTC y sus cambios pueden tardar hasta 15 minutos en propagarse. El controlador programado ofrece `noRetry()`, lo que implica que la plataforma puede reintentar un evento fallido: el trabajo debe ser idempotente. [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)

Supabase Free, según la [página de precios](https://supabase.com/pricing) consultada el mismo día: 500 MB de base por proyecto, 1 GB de Storage, 5 GB de egress, 50.000 MAU, archivos de hasta 50 MB, 200 conexiones Realtime, pausa del proyecto tras una semana sin actividad, 1 día de logs y **sin backups incluidos**. Pro: desde USD 25/mes, 8 GB de disco, 100 GB de Storage, 250 GB de egress, backups diarios por 7 días y sin pausa por inactividad.

## Capacidad de la cuenta comprobada (19 de octubre, sólo lectura)

Wrangler 4.86.0 autenticado en la cuenta esperada `52b358653379c162b5a07b10ae5e84b3`, con permiso de escritura sobre scripts. La API lista un único Worker, `app` (modelo `standard`, sólo handler `fetch`, última modificación 2026-10-15 06:29 UTC, coincidente con el último push al repositorio principal), **sin cron triggers**. Los cinco triggers de Workers Free están disponibles para el programador.

## Estado de partida (antes de la etapa 6)

- `POST /internal/jobs/send-push-reminders` ejecuta en una sola llamada recordatorios push, solicitudes de reseña y sincronización de Google Calendar. Lo dispara un cron externo (cron-job.org, fuera del repositorio) con secreto `INTERNAL_JOB_SECRET`.
- `POST /internal/jobs/reconcile-mercadopago`: conciliación comercial disparada externamente cada ~6 h.
- `generate-reminder-dispatches` y `process-message-dispatches` pertenecen a WhatsApp, descartado por el plan; no forman parte de los cinco disparadores.
- **Destinos antiguos:** `https://cita-suite.netlify.app` servía la aplicación completa con su `/internal/jobs/send-push-reminders`; según la memoria operativa de junio, cron-job.org lo llamaba cada 10 minutos. El 19 de octubre el usuario desactivó ese proyecto y pausó otra copia en `https://cita-suite-app.vercel.app` (comprobado: 404 y 503). Cualquier llamador antiguo que quede, por ejemplo contra el Worker, se neutraliza con el interruptor de base descrito abajo.
- `pg_cron` en la base: `cita-suite-clinical-files-integrity` (`17 */6 * * *`) y `cita-suite-patient-export-maintenance` (`*/15 * * * *`).
- **Brecha:** `private.release_expired_clinical_reservations()` (liberación de reservas de carga vencidas) sólo se invoca desde pruebas SQL. La limpieza de cargas abandonadas existe únicamente como acción manual del dueño. En producción ningún proceso automático libera hoy esas reservas.
- Las reclamaciones de push ordenan por id de suscripción; calendario y reseñas usan una cola global. Ninguna reparte el trabajo entre consultorios: uno con mucho pendiente puede ocupar todo el lote. Las reclamaciones vencidas se recuperan a los 10 minutos.

## Costo actual por elemento (lectura del código antes de la etapa 6)

| Categoría | Por lote | Por elemento (camino feliz) | Fallo o caso extra |
|---|---|---|---|
| Push 24 h/2 h (`sendDuePushReminders`) | borrado de telemetría vencida + reclamación (2) | lectura del turno, alta del intento, envío al proveedor, aceptación, marca de enviado y auditoría (6) | lectura de `failed_count` y liberación, o RPC de endpoint muerto (+1–2) |
| Reseñas (`sendDueGoogleReviewRequests`) | recuperación de reclamaciones + reclamación (2) | entrega aceptada previa, preparación, comprobación de reclamación, envío rastreado (alta, proveedor, aceptación) y cierre/auditoría (≈8) | conflicto de idempotencia con lectura adicional (+1) |
| Calendario (`processGoogleCalendarSyncJobs`) | reclamación (1) | carga del vínculo, renovación del token OAuth (proveedor), alta o modificación del evento (proveedor) y cierre (≈4–5) | respuesta perdida en el alta: lectura del evento existente (+1 proveedor); revocación al desconectar (+1) |
| Conciliación comercial (`reconcileMercadoPago`) | lista acotada de suscripciones (1) | consulta a Mercado Pago y escrituras de estado/pagos (≈2–3) | presupuesto temporal propio (`budgetMs`) |

Con el presupuesto Free de 40 llamadas por cadena (incluida la del Service Binding), push procesaría hoy unos 4 recordatorios por ejecución en el peor caso. Esto confirma que el lote debe derivarse del costo y que el contexto y las escrituras deben agruparse por lote donde sea seguro. A esto se suma la CPU de 10 ms, que se mide aparte.

## Diseño adoptado

### Cadena y puntos de entrada

- **Programador** `apps/scheduler` (Worker `cita-suite-scheduler`, sin `workers_dev` ni URLs de preview): cinco triggers UTC versionados en `wrangler.jsonc` (push `*/5`, calendario `1-59/5`, mantenimiento corto `2-59/5`, correo `3-59/5`, mantenimiento `17 */3`). El corto alterna reseñas (minutos :02, :12…) y cargas (:07, :17…), cada una cada 10 minutos. El mantenimiento alterna conciliación comercial (00, 06, 12 y 18 h UTC) y reconciliación de almacenamiento (03, 09, 15 y 21 h). V12b usaba `2-59/10` para reseñas y `3-59/15` para cargas: el correo tomó ese lugar porque la cuenta gratuita admite cinco. Cada evento hace **una** llamada por Service Binding a `POST /internal/jobs/<categoría>` del Worker `app` con el secreto de tareas y la hora programada, y exige un recibo `{ ok: true, kind }` de esa categoría; si no lo recibe, falla visiblemente y llama a `noRetry()`, porque las reclamaciones persistentes ya retoman el trabajo. No contiene reglas ni credenciales de Supabase o proveedores. El contrato de categorías y recibo es `@cita-suite/shared/scheduled-jobs`. Sus pruebas corren con `node:test` sobre el stripping de tipos nativo de Node 22.23, sin bundler.
- **App:** la ruta `/internal/jobs/[kind=job]` (el matcher sólo admite las siete categorías) ejecuta `runScheduledJob` (`server/integrations/public/scheduled-jobs.ts`). El recibo y el registro `Tarea programada` llevan sólo nombres, conteos y mediciones (perfil, llamadas usadas, viajes a la base, llamadas a proveedores, duración): nunca datos clínicos, tokens ni URLs firmadas.
- **Entradas antiguas:** `send-push-reminders` ejecuta sólo push y `reconcile-mercadopago` sólo la conciliación, con la misma implementación presupuestada; calendario y reseñas dejaron de correr ahí. Cuando el interruptor `public.set_legacy_job_entrypoints(false)` está apagado responden **410** sin ejecutar nada. Además, las reclamaciones SQL antiguas (`claim_due_push_reminders`, `claim_google_calendar_sync_jobs`, `claim_due_google_review_requests`) devuelven vacío con el interruptor apagado, sea cual sea la versión de la app que las llame. Así, detener el programador anterior en el release no depende de acceder a su host. La migración deja el interruptor encendido hasta ese paso (prueba de actualización).

### Presupuesto de la cadena

`server/integrations/internal/job-budget.ts`. Perfil Free: 40 llamadas por cadena, contando la del Service Binding; perfil Paid (`JOB_BUDGET_PROFILE=paid`): 300. Ambos: 4 llamadas externas simultáneas, 5 s como máximo por llamada y 20 s en total, con los últimos 4 s reservados para registrar resultados. El cliente de Supabase de la tarea usa `fetch` presupuestado como `database` (PostgREST, Storage, Auth) y los proveedores como `provider`; ninguno se presenta como cantidad de consultas SQL. Cada llamada se cuenta antes de empezar, y el trabajo nuevo empieza sólo si su peor caso y la reserva de cierre todavía entran. **PostgREST reintenta solo los GET, también tras un rechazo del presupuesto**, durmiendo 1, 2 y 4 s: las lecturas que hace una tarea llevan `.retry(false)`, y la recuperación persistente de cada cola cubre ese fallo.

| Categoría | Peor caso por elemento | Fijo por ejecución | Límite con Free |
|---|---|---|---|
| Push | 1 envío; el avance de cada tramo de 4 registra el tramo anterior y prepara el siguiente | reclamación + avance final | 28 recordatorios (7 tramos de 4) |
| Calendario | 3 llamadas a Google (token, cambio, búsqueda o revocación); por tramo, 1 lectura y 1 cierre | reclamación + liberación final | 10 eventos |
| Reseñas | 8 (entrega previa, preparación, comprobación, intento, envío, resultado, cierre, auditoría) | recuperación + reclamación | 4 solicitudes |
| Cargas abandonadas | — | 1 reclamación + 1 borrado por bucket y cada 100 objetos | 200 archivos |
| Conciliación comercial | 11 por suscripción, más 1 por cada página adicional de cobros (de a 15), 2 por cada alerta de cobro rechazado y 4 por cada cobro aprobado o revertido nuevo (desde el 18-nov-2026) | lectura + resumen | según presupuesto, 20 suscripciones como máximo |
| Almacenamiento | — | 1 RPC | — |

**La CPU de Free (10 ms por invocación) no está certificada por este cálculo.** El cifrado Web Push se mide en el Worker desplegado (`workersInvocationsAdaptive`) y, si hace falta, el lote de Free se acota por CPU con esa medición.

### Colas, reparto y recuperación (`20261019010000_scheduled_job_batches.sql`)

- **Reparto:** push, calendario, reseñas y cargas reclaman por turnos: el primer pendiente de cada consultorio, luego el segundo, etc. Un consultorio con mucha cola no monopoliza el lote (prueba con una cola larga que empieza primero). Entre ejecuciones, push, calendario y reseñas recuerdan cuándo atendieron por última vez a cada consultorio (`private.job_queue_rotation`): dentro de un mismo turno va primero el consultorio que más espera y después el más urgente. Sin esa memoria, el turno se recalculaba en cada reclamación y un consultorio atendido volvía a competir en igualdad con los que seguían esperando: en el escenario de calendario con Free un consultorio tardó 25 minutos en empezar (full 39360081612). Cada reclamación registra sus consultorios una vez, al final y en orden de identificador, para que dos reclamaciones simultáneas no se bloqueen mutuamente. Las cargas abandonadas no la necesitan: cada ejecución admite 200 elementos, muy por encima de un turno por consultorio.
- **Propiedad:** push y calendario guardan un token de reclamación; sólo su dueño registra resultados, y un resultado tardío de otro dueño se descarta (`stale`). Las reclamaciones vencen a los 10 minutos y se recuperan.
- **Push:** `claim_push_reminder_batch` no devuelve endpoint ni claves. `advance_push_reminder_batch` registra en un viaje los resultados del tramo enviado (aceptado, `gone`, rechazado o transitorio, con auditoría en SQL) y prepara el siguiente. Antes de devolverlo revalida reclamación, vínculo, dispositivo (vía el trigger de identidad) y ventana viva del turno, cierra como transitorio un intento previo sin resultado (respuesta perdida) y crea el intento nuevo. Un fallo espera en forma persistente 1, 2, 4… hasta 60 minutos; la ventana del recordatorio termina los reintentos. **Con el lote 6 (decisión de Juan del 2 de diciembre de 2026; vigente en producción desde que se publique, ver `docs/ESTADO-VIGENTE.md`), un recordatorio sólo corresponde si su momento (24 o 2 horas antes del turno) llega después del punto de partida de la suscripción** (`push_subscriptions.reminders_since`): el de 24 horas no sale si el recordatorio se activó con menos de 24 horas, y ninguno sale si se activó con menos de 2. El punto de partida es el momento en que la suscripción se asocia al turno, se reactiva o se reprograma el turno; volver a abrir la página no lo mueve. La misma regla (`private.push_reminder_kind`) decide el reclamo y la revalidación ([plan de ejecución, 6.18](../plans/implementacion-decisiones-20261201.md)). Una reprogramación reinicia ambos recordatorios, su reclamación, su espera y su punto de partida. No se promete entrega exactamente una vez: el `topic` por turno y el `tag` de la notificación colapsan un recordatorio repetido.
- **Envío Web Push:** `web-push` sólo cifra (aes128gcm); la petición sale por el `fetch` del llamador y la firma VAPID se hace una vez por origen del servicio push. Lo mismo vale para la prueba de notificación y el aviso de reprogramación. Una prueba con la biblioteca real descifra el mensaje con la clave del navegador y verifica la firma.
- **Calendario:** la reclamación trae cada vínculo y el token cifrado de su conexión. El token se refresca una vez por conexión y ejecución. Cada tramo lee sus turnos en una consulta (el lugar sigue la regla de la vista pública), hace los cambios en Google con el núcleo compartido con el camino inmediato y los registra con `complete_google_calendar_sync_batch`, que reutiliza las transiciones existentes. Un resultado mal formado rechaza el tramo completo. **Comportamiento publicado V12b:** la revocación ante Google ocurre después de confirmar el borrado que eliminó el último vínculo. **Cambio E, plan 12.27, publicado el 6 de noviembre:** se elimina esa revocación global; borrar el último vínculo elimina sólo su credencial local, para no invalidar un permiso nuevo o de otro cliente del mismo proyecto.
- **Reseñas:** misma implementación para la reclamación antigua y la de lote (`private.claim_google_review_requests`), con el protocolo por solicitud existente.
- **Cargas:** `claim_abandoned_clinical_uploads` libera las reservas vencidas de todos los consultorios (la brecha del estado de partida) y devuelve los objetos a borrar, nunca archivos confirmados. Es la misma implementación que la limpieza manual del dueño, limitada a su consultorio. El borrado agrupa por bucket.
- **Conciliación comercial:** lee en un viaje qué cobros ya están acreditados (`access_grants`) y sólo acredita los nuevos; antes llamaba al RPC idempotente por cada cobro de la página, un costo que crecía con la antigüedad de la suscripción.
- **Telemetría push:** la retención de 90 días pasó a pg_cron (`cita-suite-push-telemetry-retention`, 04:41 UTC), porque es trabajo sólo de base.

### Evidencia

- SQL 39362184325 y fulls 39362532843, 39364962358 y 39366010644: `scheduled_job_batches.sql` 7/7, escenarios de colas 6/6 (calendario con Free: todo consultorio empieza dentro de 10 minutos), `hosted_request_guards.sql` 10/10, todas las suites y carreras, navegador 40/40 con el PostgREST como en el alojado, demo y Natalia.
- **Staging desplegado (20 de octubre):** app `cita-suite-staging` y programador `cita-suite-scheduler-staging` con los cinco cron. Escenario del plan con 26 consultorios: 275/275 recordatorios, los 25 ordinarios empezaron en la primera ejecución (209 s después de sembrar), ordinarios completos en 18–24 minutos y la cola de 150 en 48,5 minutos, sin intentos fallidos. Cada categoría corrió en su minuto. La llamada autorizada a cada categoría encontró la reconciliación de almacenamiento fallando bajo `safeupdate`; se reprodujo en CI (SQL 39364542587) y se corrigió con `20261020010000_reconciliation_request_guard.sql`.
- **Entrega real a un teléfono** (Samsung con Chrome, FCM): prueba recibida y mostrada a los 0,8 s y confirmada por la persona; el recordatorio de 24 h salió en la ejecución programada siguiente y se mostró a los 0,94 s.
- El detalle de cada corrida está en el [registro](../plans/registro-refactorizacion-cita-suite.md).

### CPU medida y perfil de Workers

`wrangler tail` informa CPU y tiempo total por invocación. Push con 28 envíos: 38 de 40 llamadas, **64–124 ms de CPU** (unos 2,7 ms por envío) y 1,3–2,2 s en total; ejecuciones vacías 7–26 ms; calendario, reseñas y cargas sin trabajo, p50 de 5, 9 y 13 ms. Ninguna invocación fue cortada. Cloudflare documenta 10 ms de CPU por invocación en Free: el presupuesto de llamadas se cumple, pero la CPU no, y la tolerancia observada no es una garantía. Si el límite se aplicara, cada ejecución se cortaría después de reclamar y los recordatorios no saldrían. **La ampliación medida es Workers Paid** (30 s de CPU por omisión), con `JOB_BUDGET_PROFILE=paid`: 100 recordatorios por ejecución, unos 280 ms de CPU. Requiere la autorización del usuario.

Cada ejecución usa una sola hora lógica para reclamar, revalidar y registrar: el desfase con el reloj real es como mucho el plazo de la ejecución (20 s). Por eso el TTL puede ser hasta 20 s mayor, y la aceptación del proveedor queda registrada a la hora de inicio. Recepción y visualización llevan la hora real del teléfono.

### Pendiente de esta etapa

1. La decisión sobre Workers Paid **ya está tomada:** el usuario lo rechazó el 20 de octubre y no autoriza servicios de consumo variable sin tope. Conservar las mediciones anteriores como evidencia; no presentar Paid como una decisión todavía pendiente. Demostrar los criterios del lanzamiento de dos consultorios en Free y registrar cualquier corte o límite que impida cumplirlos, con alternativas que respeten el tope de gasto. Las mediciones anteriores por encima de 10 ms no certifican esa garantía.
2. Transición según la secuencia de publicación del plan: liberar los cron de staging, detener el programador anterior (interruptor de base), activar el nuevo y verificar sus eventos reales.

Restricción de cuenta: Workers Free admite cinco Cron Triggers **por cuenta**. Staging y producción no pueden tener sus cinco triggers activos al mismo tiempo. La validación desplegada en staging usará la cuota durante una ventana acotada y la liberará antes de activar producción; se documentará el orden exacto.


## Continuación comprobada del24 de octubre,13:15 UTC

El arreglo de interfaz de avisos inactivos se publicó y se ensayó con recuperación compatible. Durante el ensayo se retiraron los cron, se confirmó0 en ambos entornos y se respetaron15 minutos de propagación más20 segundos. Después se restauraron los cinco de producción; staging quedó sincron. No hubo cambios de código de tareas, DB ni secretos. Recibo `inactive-push-production-recovery-20261024.json`; no repetir la operación.

La actualización Calendar porcron, el borrado externo y los tres avisos reales del Samsung tienen recibos conservados. Sus fixtures propios ya se retiraron, preservando el vínculo histórico. El mantenimiento comercial manual09:27 fue200,4pendientes sincronizados/0créditos/0errores,14llamadas; no equivale a un recibo de cron ni a crédito de un pago aprobado. La medición de capacidad2 falló latencia; no se certificaWorkersFree por respuestas200 ni por colas vacías.

## E — correo implementado (6 de noviembre)

**Webhook de Zoho:** `/api/zoho/webhook`. Sin firma responde `200` y no guarda, porque el panel verifica la URL así; con firma inválida responde `401`; sólo una firma válida llega a `record_email_provider_event`. Si la clave falta o queda mal cargada, los eventos se pierden sin reintento y sólo queda un aviso en el registro. [Plan 12.33](../plans/propuesta-senas-avisos-natalia.md#webhook-zoho-20261106).

Decisiones D1 a D4 del [plan integral](../plans/plan-integral-avisos-20261105.md#6-estrategia-y-decisiones). Lo que hay que saber para operarlo:

- **Cadena propia.** Cada disparo tiene su propio presupuesto, así que una cola atrasada de un canal no le quita llamadas a otro. Dentro de la corrida de correo, `sendAppointmentEmailBatch` calcula cuánto entra antes de reclamar (hasta 8 mensajes), envía en tramos de 4 y registra cada tramo antes de seguir.
- **Reclamo.** Confirma antes de llamar a Zoho, con lease de 10 minutos. Lo reclamado y no intentado vuelve como pendiente. Una respuesta perdida queda «En comprobación» y nada la reenvía solo.
- **Recordatorios.** Se derivan del turno vigente cuando se abre su ventana de 30 minutos; no hay filas programadas que invalidar.
- **Retención.** La categoría `storage` ejecuta además `run_appointment_email_retention`, aunque falle su control de almacenamiento; la corrida informa la falla igual.
- **Operación.** `/odonto/maestro/correo` muestra el crédito, el cupo, las pausas y los remitentes, y permite apagar el envío. Avisa antes de que el crédito venza o se agote, sin depender de Zoho.

**Medido en producción el 6 de noviembre con `wrangler tail`,** sobre las versiones de E publicadas:

| Tarea | Trabajo real | CPU | Duración | Llamadas de 40 |
|---|---|---|---|---|
| `email` | 6 correos aceptados | 9 ms | 1,5 s | 10 |
| `email` | 2 correos aceptados | 8 ms | 0,9 s | 5 |
| `email` | 1 correo aceptado | 7 ms | 1,1 s | 4 |
| `email` | Nada que enviar, arranque en frío | 13 ms | 0,3 s | 2 |
| `push` | Nada que enviar | 4 a 7 ms | 0,2 a 1,3 s | 3 |
| `calendar` | Nada que sincronizar | 3 a 7 ms | 0,04 a 0,4 s | 2 |
| `reviews` | Nada que enviar | 14 ms | 0,2 s | 3 |
| `uploads` | Nada que borrar | 3 ms | 0,2 s | 2 |

Todas terminaron con `ok`. La CPU no crece con los correos: el costo es el arranque. Los 10 ms de Workers Free ya se superan a veces en frío, sin que Cloudflare haya cortado ninguna ejecución. Si un día corta una, los reclamos y leases retoman en la corrida siguiente. Los disparos de cron llegan con hasta un minuto de demora respecto de la hora nominal.

## E — extensión de correo planificada (2 de noviembre; antecedente, publicada el 6 de noviembre)

El ejecutor actual no integra Zoho. [E](../plans/etapa-e-correo-autogestion.md) exige cola de eventos guardados con el cambio de agenda/dinero, reclamación duradera, revalidación de destinatario/estado y control de resultado incierto. Extender el programador existente sin asumir un sexto cron gratuito ni presupuesto adicional. Debe medirse el costo de base/proveedor y reservarse progreso para push y calendario; el cupo de Zoho no sustituye los límites del Worker.

72/24 h son los objetivos de recordatorio por email, procesados en la siguiente ejecución admitida; no una promesa de recepción exacta en el buzón. No modificar los plazos existentes de push/ICS. La ventana técnica propuesta de recuperación es 30 minutos; un comprobante cercano sólo reemplaza un recordatorio si satisface su contenido/propósito, revisión y destinatario, con resultado conocido. No deduplicar por cercanía temporal sola.

Los avisos de saldo/cuota/vencimiento/fallo deben verse en operación aunque el proveedor no pueda enviar. No activar tareas, comprar créditos ni enviar durante esta actualización documental; próximos pasos en el traspaso de E.


### Calendario durante E (4 de noviembre; publicado el 6 de noviembre)

El inmediato reclama la misma fila que el lote, con un owner generado por invocación. Reautorización no sustituye una lease viva; recuperación del mismo owner no renueva plazo. Ambos registran resultados por propietario, sin fail por ID después de una respuesta SQL perdida. El lote sólo libera por IDs trabajo conocido como no iniciado. Una mutación sin resultado inequívoco conserva la ventana de diez minutos y auditoría, sin afirmar rechazo ni envío exitoso. El trabajo inmediato deja de emitir después de 16 s y usa AbortSignal; no hay transacción compartida con Google.

El peor caso sigue siendo tres salidas: refresco, conflicto de creación y PATCH de conciliación al ID determinista. Ya no se revocan permisos globales al borrar un evento (plan 12.27). Se preservan reparto/cupos/ABI backend; la nueva RPC dirigida es sólo service_role. 65 pruebas modeladas aprobadas; SQL veinte/45 carreras, tipos, fast integrado, proveedor real y publicación conservan su estado en el registro E1.90. La tabla y recibos históricos anteriores no certifican esta implementación nueva.


### Retención OAuth de E (4 de noviembre; publicada el 6 de noviembre)

Veintidós agrega mantenimiento exclusivo de base al minuto 47 de cada hora, hasta 500 nonces vencidos por ejecución (función privada con límite 1–5000 y filas ocupadas salteadas). Usa reloj SQL y no toca conexiones ni eventos. La validez del permiso sigue siendo diez minutos y no depende de cuándo se purga su registro; un backlog se procesa en corridas posteriores. Reemplaza el borrado HTTP sin límite al iniciar otra visita, sin gastar llamadas/cron de Workers. SQL de esta retención aún sin verificar/aplicar; E1.97 conserva su estado. Fast 41876511206 aprobó consumidores anteriores (1896/281, cero errores/avisos), no esta migración nueva ni la recepción de emails.
