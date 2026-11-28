# Estado vigente del repositorio y de producción

**Este es el registro único de qué historia y qué cambios están vigentes.** Se actualiza en el mismo paso de trabajo que cambia cualquiera de estos datos, nunca después. Eso incluye publicar, cambiar de rama, integrar, o dejar código distinto de producción. `node scripts/check-repo-sync.mjs`, desde la raíz, lo compara con Git, con GitHub y con la revisión que sirve producción, y falla ante cualquier diferencia.

Última actualización: 28 de noviembre de 2026, 08:16 hora argentina (11:16 UTC): **Lote 2A de la entrega a Natalia (P5, P2, P3 + migración 173) implementado y verificado en `main`, pendiente de orden expresa de publicación («publicalo»)** ([plan, bitácora y evidencia](plans/entrega-natalia-implementacion.md)). Instantánea verificada `16493ccb4e57dc173442728f80d7127eb256f82b` (`verify/entrega-natalia-lote-2a`), paquete exacto `46134090247` (`bundleSha256: 8de425fe…`, artefacto `15259336829`), `level=sql` `46126460278` (173 migraciones, 126 suites SQL incluyendo `entrega_natalia_lote2a.sql` 49/49, tipos exactos `d5c255a8…`), `level=full` `46132461847` (`2330/2330` servidor, `393/393` cliente, `1/1` LibreOffice, `87/87` E2E, `3/3` demo), Chromium `46134233406` (`87/87`), Firefox `46135322214` (`87/87`) y WebKit `46137063329` (`85/87 + 2 declaradas`). **Producción no fue modificada todavía** y continúa sirviendo el **Lote 1 (`268b3b1c`, Worker `app` `aaec6637-eb68-479f-b580-71e3a5068790`, 172 migraciones).** Antes, el 28 de noviembre de 2026, 04:15 hora argentina (07:15 UTC): **Lote 1 de la entrega a Natalia (P6, P7, P9, P10 + migración 172) publicado y comprobado en producción**, por orden expresa de Juan del 28 de noviembre a las 03:48 AR («publicalo»; [plan, bitácora y evidencia](plans/entrega-natalia-implementacion.md)). Producción sirve la instantánea `268b3b1c` (Worker `app` `aaec6637-eb68-479f-b580-71e3a5068790`, `cita-suite-scheduler` `24f7ceef-d9c1-48c4-b886-5fb7125554a1`, 172 migraciones). Comprobado en vivo en el consultorio de prueba **«Dra. Natalia Frutos — PRUEBA»** (`c121c69c-f90b-4248-89a9-cd6e5bed6163`, `natalia-frutos-prueba`, remitente `turnos@prueba-correo.cita-suite.com.ar`): **P6** (horizonte 365 días guardado en UI y BD, latencia real medida en producción con mediana `224 ms` al consultar el día 365 y `288 ms` en el tramo cercano, leyenda de valor estimado sólo en fechas ajustadas y día 366 bloqueado con `0` turnos), **P7** (correo virtual real entregado en la bandeja principal de `citasuite@gmail.com`, Gmail ID `1a220fc307e13647`, `SPF/DKIM/DMARC pass`, sin `Reply-To`, enlaces 200, enlace Meet `https://` clicable y aviso de enlace vigente, sin dirección física; actualización instantánea del enlace Meet en `/turno/[token]` con escape HTML y sin enlazar `http://`), **P9** (rechazo HTTP 400 de correo inválido en Negocio, `contact.email` expuesto sólo con `public_contact_enabled = true` y `mailto:` sin desborde en `320px`), **P10** («¿No tenés correo?» sobrio y subrayado sin fondo verde en `320px`/`1280px`, preservación de borrador, sugerencia familiar y WhatsApp armado, más alerta de respaldo al enviar vacío); datos y ajustes temporales del Lote 1 limpiados y restaurados (`0` turnos/pacientes/entregas/eventos/políticas/reglas domingo, `max_booking_days_ahead = 60`, `senderReady: true`) y consultorio real de Natalia intacto (`configSha256 = 75bb96cd…`, turnero `24/24`). Antes, el 27 de noviembre de 2026, 21:05 hora argentina (28 de noviembre, 00:05 UTC): **Lote 0 de la entrega a Natalia (D1, D2, D3 + migración 171) publicado y comprobado en producción**, por orden expresa de Juan del 27 de noviembre a las 20:24 AR («publicalo y continua»; [plan, bitácora y evidencia](plans/entrega-natalia-implementacion.md)). Producción sirvió la instantánea `3bad70e8` (Worker `app` `7a4648b2-11ff-405f-8d5f-df4406e7d6ab`, `cita-suite-scheduler` `843f7426-ef36-4d28-88b2-196de8acd5a6`, 171 migraciones). Comprobado en vivo en el consultorio de prueba **«Dra. Natalia Frutos — PRUEBA»** (`c121c69c-f90b-4248-89a9-cd6e5bed6163`, `natalia-frutos-prueba`, remitente `turnos@prueba-correo.cita-suite.com.ar`): **D1** con 2 correos reales en la bandeja principal de `citasuite@gmail.com` (`SPF/DKIM/DMARC pass`, sin `Reply-To`, enlaces 200; presencial con dirección/indicaciones/mapa y virtual sólo con indicaciones online sin dirección ni mapa), **D2** (baja vencida con WhatsApp/teléfono y baja inválida opaca, sin «respondé»), **D3** (cobertura por correo en `/odonto/recordatorios` y aviso exacto en `/odonto/agenda`); datos temporales del Lote 0 limpiados (`0` turnos/pacientes/entregas/tokens, consultorio de prueba conservado activo para Lotes 1–3) y consultorio real de Natalia intacto (`configSha256 = 75bb96cd…`, turnero `24/24`). Antes, el 21 de noviembre de 2026, 23:47 hora argentina (22 de noviembre, 02:47 UTC): **paso 2 de la entrega a Natalia ejecutado en su parte comprobable sin esperar respuestas de Natalia** (autorizado por Juan a las 23:20 AR; sin cambios de código ni migraciones — [registro y evidencia](plans/entrega-natalia-paso-2.md)). Sobre `Dra. Natalia Frutos` se corrieron los flujos reales presencial (`/reservar/natalia-frutos`) y virtual (`https://natalia-frutos.vercel.app/` → `/embed/v1/…`) hacia `citasuite@gmail.com`: los **5 correos reales** (`booking_receipt` presencial y virtual, `reschedule_receipt`, y ambas `cancellation_receipt`) salieron desde `turnos@natalia-frutos.cita-suite.com.ar` por el cron `cita-suite-scheduler` y quedaron `delivered` por webhook de Zoho; se verificó en `ROLLBACK` la planificación `reminder_72h`/`reminder_24h` sobre Natalia, se inspeccionaron 7 capturas, se ejecutó la limpieza transaccional y el consultorio volvió a `0` diferencias en las 78 tablas (`configSha256 = 75bb96cd…`, turnero `24/24`). Antes, el 21 de noviembre de 2026, 22:45 hora argentina (22 de noviembre, 01:45 UTC): **paso 1 de la entrega a Natalia publicado y comprobado en producción**, por orden de Juan del 21 de noviembre a las 19:21 AR («Ejecutá el paso 1 de la entrega a Natalia según docs/plans/entrega-natalia-paso-1.md; autorizo lecturas y escrituras de prueba en producción y, cuando todo esté verificado, publicalo. Es lo que vos detectaste»). Trae las 13 correcciones del [plan y bitácora del paso 1](plans/entrega-natalia-paso-1.md) con la migración `20261121010000_entrega_natalia_paso1.sql` (migración 170): regla `allow_same_day_booking` aplicada de punta a punta y editable en Reserva online (`AF1-001`), orden y ancho `max-w-3xl` de `/turno/[token]` y vista embebida (`AF1-018`), campo visible «Cada cuánto empieza un turno (minutos)» con valor inicial según duración de consulta (`AF1-014`), coherencia de contacto público sin 404 (`AF1-010`), cero trabajo muerto ni email obligatorio sin remitente verificado (`AF1-002`), título único SSR + `og:title` con el nombre del consultorio (`AF1-004`), texto de ayuda editable en preguntas (`AF1-015`), servicios base sin imposición ni candados (`AF1-012`), preaviso de 30 días calendario para planes manuales (`AF1-003`), controles habilitados según permisos reales por rol (`AF1-019`), conteo en días calendario locales en todos los avisos (`AF1-007`), retiro `410` de los dos endpoints legacy en `/internal/jobs/` (`AF1-013`) y documentación de roles alineada (`AF1-016`). La configuración y el turnero de Natalia quedaron intactos (huella `75bb96cd…`, 24/24 controles). Antes, el 21 de noviembre a las 18:50 hora argentina: paso 0 de la entrega a Natalia, autorizado por Juan ese día ([plan, registro y punto exacto](plans/entrega-natalia-20261121.md)). Su remitente `turnos@natalia-frutos.cita-suite.com.ar` quedó verificado en Zoho y registrado en producción, así que su consultorio ya envía comprobantes y recordatorios; todavía no se probó con correos reales. En el DNS de Cloudflare se cargaron los dos registros de ese remitente y, en el dominio principal, el SPF `v=spf1 -all` y el DMARC `v=DMARC1; p=reject; sp=none`. En la base: se borró el turno de prueba del 4 de noviembre con su paciente, el consultorio pasó a llamarse «Dra. Natalia Frutos» y se bloquearon las 5 cuentas de prueba de la auditoría. No cambia el código. Antes, el 19 de noviembre a las 02:30 hora argentina, Juan decidió que el consultorio de Natalia envíe comprobantes y recordatorios por correo, como se planificó al incorporar Zoho. Su remitente todavía no está configurado, así que hasta entonces no salen correos de su consultorio. No cambian el código ni producción. Antes, el 18 de noviembre a las 23:50, se registró que a las 23:47 se publicaron, por pedido de Juan («publicalo»), el correo del pagador de Mercado Pago, que se escribe siempre y se conserva tras un error, y la explicación de cada rechazo de Mercado Pago, más la sección «Reprogramar» de la página del turno, inerte hasta que la página está lista; sin cambios de base. A las 18:27 se habían publicado, por pedido de Juan («publicalo»), el plan pagado aparte sin Mercado Pago, como el de Natalia, y las correcciones del alta de cuenta, de la confirmación del correo y del pagador de Mercado Pago; sin cambios de base. A las 15:57 se publicaron el acceso provisorio y el precio fijo por consultorio de Mercado Pago, con la migración `20261118020000`, por pedido de Juan («publicalo»); antes, Juan cargó el token productivo de Mercado Pago. A las 14:02 se habían publicado las correcciones de los cobros automáticos, con la migración `20261118010000`. Antes, a las 08:50, se registraron la auditoría y la prueba de punta a punta de Mercado Pago:
- producción usa credenciales de prueba;
- el webhook productivo, que estaba vacío, se configuró ese día;
- se agregaron tres herramientas de auditoría y prueba que no cambian la app publicada.

Detalle en el [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md). Antes, el 10 de noviembre de 2026 a las 23:10 hora argentina, se registró la publicación a las 22:58 del enlace de reserva con el nombre del consultorio y la migración `20261110010000`, por pedido de Juan («PUBLICALO») ([plan, registro y traspaso](plans/enlace-de-reserva-20261110.md)). Antes, el 9 de noviembre a las 21:19, se registró la publicación a las 21:03 de los títulos de pestaña con el nombre del consultorio, que Juan aprobó como publicación aparte («2 si») ([plan 12.35](plans/propuesta-senas-avisos-natalia.md#correo-sin-respuesta-20261109)). Antes, ese mismo día a las 19:48, los correos que no se responden y la migración 166, por pedido de Juan («cuando termine publicalo»), y el remitente de Consultorio Ramirez. Antes, el 8 de noviembre a las 04:50, la corrección del selector de modo de color, por pedido de Juan («te dije que los subas, osea publicalo»). Causa, corrección, verificación y publicación en el [registro del modo claro](plans/registro-modo-claro-20261102.md), apartado E10. Antes, el 7 de noviembre a las 08:10, se publicaron P1, P2 y P3 con la migración 165, por pedido de Juan de ese día ([plan 12.34](plans/propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106)); seguimiento en [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md). [Plan canónico y checkpoint](plans/plan-integral-avisos-20261105.md).

## Datos verificables

```estado
rama_de_trabajo: main
produccion_revision: 268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab
produccion_version_cloudflare: aaec6637-eb68-479f-b580-71e3a5068790
produccion_repositorio: github-secundaria:Juan4787/cita-suite-verificacion.git
```

- **Producción** sirve el lote 1 de la entrega a Natalia (P6, P7, P9, P10), el lote 0 (D1, D2, D3), el paso 1 (13 correcciones de auditoría) y todo lo publicado hasta el 18 de noviembre, en `https://app.cita-suite.com.ar` y en `app.cita-suite.workers.dev`: la instantánea `268b3b1c` en `main`, con las 172 migraciones aplicadas.
- **La revisión publicada es antecesora de `main`.** Todo lo que corre en producción está en la historia de `main`.
- **V12b dejó de ser una vuelta atrás válida** desde las 07:39 UTC del 6 de noviembre, cuando se confirmaron las migraciones. Nunca usar `wrangler rollback` a una versión anterior a E. Recuperación vigente: [guía de publicación](architecture/publicacion-y-reversion.md).

## Etapa E, P1/P2/P3, Mercado Pago, paso 1, lote 0 y lote 1 de la entrega a Natalia (28 de noviembre)

Autorización de implementación, pruebas y publicación vigente del lote 1: [plan de implementación](plans/entrega-natalia-implementacion.md). Anteriores: [plan del paso 1](plans/entrega-natalia-paso-1.md), [plan 12.32](plans/propuesta-senas-avisos-natalia.md#mandato-integral-20261105), [plan canónico](plans/plan-integral-avisos-20261105.md), [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md), [registro del modo claro, E10](plans/registro-modo-claro-20261102.md) y [Mercado Pago](plans/cobros-mercadopago-20261118.md).

| Dato | Valor comprobado en el destino |
|---|---|
| Worker `app` | Versión `aaec6637-eb68-479f-b580-71e3a5068790`, con el lote 1 de la entrega a Natalia (P6, P7, P9, P10), instalada el 28 de noviembre a las 06:53 UTC (03:53 hora argentina) desde el paquete exacto `46111629145`. Vuelta atrás válida: `7a4648b2-11ff-405f-8d5f-df4406e7d6ab`, la del 27 de noviembre a las 20:29 (lote 0), compatible con la migración 172 (detalle en la [guía de publicación](architecture/publicacion-y-reversion.md)) |
| Worker `cita-suite-scheduler` | Versión `24f7ceef-d9c1-48c4-b886-5fb7125554a1`, reinstalada el 28 de noviembre a las 06:53 UTC tras aplicar la migración 172, con los mismos cinco cron: `*/5`, `1-59/5`, `2-59/5`, `3-59/5` y `17 */3` |
| Migraciones | 172 en la historia de producción: las 171 anteriores más `20261128010000_entrega_natalia_lote1.sql` aplicada el 28 de noviembre a las 06:52:55 UTC en 1,04 s |
| Interruptores | `reschedule_enabled` y `email_producer_enabled` encendidos; `GOOGLE_CALENDAR_MANAGED_ENABLED=true`; tope diario de correo 100, reserva 10; `private.deposit_automation` sin cambios |
| Crédito de Zoho registrado | 9.997 correos desde el 6 de noviembre, vencimiento 3 de diciembre de 2026 |
| Cloudflare | Configuration Rule activa «Webhook de Zoho»: apaga Browser Integrity Check sólo en `/api/zoho/webhook`. No fue la causa del fallo de verificación y, medido desde esta máquina, el agente `Webhook` de Zoho pasa sin ella. Se conserva por precaución y puede retirarse |
| Webhook de Zoho | Creado el 6 de noviembre en `agent_1`, verificado por el panel, con entregado, devoluciones temporales y permanentes y bucle de retroalimentación. Clave cargada. Entrega real comprobada: ZH10 acreditado. Sin un rebote ni una queja reales |
| Remitente de Natalia | `turnos@natalia-frutos.cita-suite.com.ar`, verificado en Zoho el 21 de noviembre (clave `1c7a82a013574`, agente `agent_1`), con sus dos registros en Cloudflare, y registrado en producción sin dirección de respuesta. **Comprobado en vivo el 21 de noviembre (23:29–23:47 AR):** 5/5 correos reales (`booking_receipt` presencial y virtual, `reschedule_receipt` y ambas `cancellation_receipt`) entregados a `citasuite@gmail.com` y confirmados `delivered` por webhook de Zoho; limpieza comprobada con `0` diferencias en 78 tablas ([paso 2](plans/entrega-natalia-paso-2.md)) |
| Remitente del consultorio de prueba | `turnos@prueba-correo.cita-suite.com.ar`, verificado en Zoho (clave `1c7a829ff1127`, agente `agent_1`), registrado el 27 de noviembre en producción sin dirección de respuesta sobre **«Dra. Natalia Frutos — PRUEBA»** (`c121c69c-f90b-4248-89a9-cd6e5bed6163`, `natalia-frutos-prueba`). Comprobado en vivo en Lote 0 (27-nov, 2/2 correos reales) y Lote 1 (28-nov, correo virtual real con Meet clicable y aviso de enlace vigente, Gmail ID `1a220fc307e13647`, `SPF/DKIM/DMARC pass`, `delivered` por webhook de Zoho); datos temporales de Lotes 0 y 1 limpiados (`0` turnos/pacientes/entregas/políticas) y consultorio conservado activo para Lotes 2A–3 |
| Remitente de Consultorio Ramirez | `turnos@ramirez.cita-suite.com.ar`, verificado en Zoho el 9 de noviembre, con sus dos registros en Cloudflare, y registrado en producción. Su primer correo real, el comprobante de un turno sintético, quedó entregado a la casilla de pruebas el 10 de noviembre a las 00:13 UTC |
| Mercado Pago | Producción completa desde el 18 de noviembre: `MP_ENVIRONMENT=production` y `MP_SUBSCRIPTION_AMOUNT_ARS=90000` son variables versionadas de `apps/web/wrangler.jsonc`, y Juan cargó ese día el token productivo (`MP_ACCESS_TOKEN`, secreto; «Success! Uploaded secret»). La clave de los avisos es la correcta. Cada suscripción cobra de verdad. Acceso provisorio de un día y precio fijo por consultorio desde las 15:57. El consultorio sintético `aa20ce53-…` tiene un precio propio de 15 pesos para la prueba con dinero real: Mercado Pago rechazó 10 pesos con un 400 y aceptó 15. El webhook de la aplicación «Cita Suite» apunta a `https://app.cita-suite.com.ar/api/mercadopago/webhook`, para producción y para prueba. Detalle: [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md) |

## Código que difiere de producción

El chequeo compara esta lista con `git diff --name-status <produccion_revision> HEAD` sobre el código (`apps`, `packages`, `scripts`, `supabase` y los archivos de configuración de la raíz, sin `apps/web/output`). Tiene que coincidir exactamente.

```codigo-distinto-de-produccion
A	apps/web/e2e/entrega-natalia-lote2a.spec.ts
M	apps/web/src/lib/booking/PublicBookingConfirmation.svelte
M	apps/web/src/lib/booking/PublicBookingFlow.client.test.ts
M	apps/web/src/lib/components/appointments/PatientManagementPanel.client.test.ts
M	apps/web/src/lib/components/appointments/PatientManagementPanel.svelte
M	apps/web/src/lib/components/appointments/PublicAppointmentPage.client.test.ts
M	apps/web/src/lib/components/appointments/PublicAppointmentPage.svelte
M	apps/web/src/lib/components/patients/PatientClinicalEntry.client.test.ts
M	apps/web/src/lib/components/patients/PatientProfileDialog.client.test.ts
M	apps/web/src/lib/components/patients/PatientProfilePanel.client.test.ts
M	apps/web/src/lib/components/patients/PatientProfilePanel.svelte
M	apps/web/src/lib/patients/contracts.ts
M	apps/web/src/lib/scheduling/booking-view.ts
A	apps/web/src/lib/scheduling/deposit-deadline-consistency.test.ts
A	apps/web/src/lib/scheduling/deposit-examples.test.ts
A	apps/web/src/lib/scheduling/deposit-examples.ts
M	apps/web/src/lib/scheduling/deposits.test.ts
M	apps/web/src/lib/scheduling/deposits.ts
M	apps/web/src/lib/scheduling/email-policy.ts
M	apps/web/src/lib/scheduling/patient-management-page.ts
M	apps/web/src/lib/server/integrations/public/appointment-email-content.test.ts
M	apps/web/src/lib/server/integrations/public/appointment-email-content.ts
A	apps/web/src/lib/server/patients/public/patient-deposit-exemption.test.ts
A	apps/web/src/lib/server/patients/public/patient-deposit-exemption.ts
M	apps/web/src/lib/server/patients/public/patient-detail.ts
M	apps/web/src/lib/server/patients/public/patient-permissions.ts
A	apps/web/src/lib/server/platform/support-whatsapp.test.ts
A	apps/web/src/lib/server/platform/support-whatsapp.ts
M	apps/web/src/lib/server/scheduling/public/deposit-policy-form.test.ts
M	apps/web/src/lib/server/scheduling/public/deposit-policy-form.ts
M	apps/web/src/lib/server/scheduling/public/deposits.test.ts
M	apps/web/src/lib/server/scheduling/public/deposits.ts
M	apps/web/src/lib/server/scheduling/public/email-policy.test.ts
M	apps/web/src/lib/server/scheduling/public/email-policy.ts
M	apps/web/src/lib/server/scheduling/public/patient-management-flow.ts
M	apps/web/src/lib/server/scheduling/public/patient-management-page.test.ts
M	apps/web/src/lib/server/scheduling/public/patient-management-page.ts
M	apps/web/src/lib/server/scheduling/public/patient-management.test.ts
M	apps/web/src/lib/server/scheduling/public/patient-management.ts
M	apps/web/src/lib/server/scheduling/public/public-booking-page.ts
M	apps/web/src/lib/types.ts
M	apps/web/src/routes/embed/v1/[integrationKey]/turno/[token]/+page.server.ts
M	apps/web/src/routes/embed/v1/[integrationKey]/turno/[token]/+page.svelte
M	apps/web/src/routes/odonto/configuracion/correo/+page.svelte
M	apps/web/src/routes/odonto/configuracion/correo/page.client.test.ts
M	apps/web/src/routes/odonto/configuracion/senas/+page.server.ts
M	apps/web/src/routes/odonto/configuracion/senas/+page.svelte
M	apps/web/src/routes/odonto/configuracion/senas/page.client.test.ts
M	apps/web/src/routes/odonto/pacientes/[id]/+page.server.ts
M	apps/web/src/routes/odonto/senas/+page.server.ts
M	apps/web/src/routes/odonto/senas/+page.svelte
M	apps/web/src/routes/odonto/senas/page.client.test.ts
M	apps/web/src/routes/privacidad/+page.svelte
M	packages/shared/src/database.types.ts
A	supabase/migrations/20261128020000_entrega_natalia_lote2a.sql
A	supabase/tests/entrega_natalia_lote2a.sql
```

El código anterior en `main` corresponde exclusivamente al **Lote 2A de la entrega a Natalia** (P5, P2, P3 + migración #173), ya verificado en local y en GitHub CI (`16493ccb`, artefacto `46134090247`) y pendiente de orden expresa de publicación de Juan («publicalo»). Producción sigue sirviendo el Lote 1 (`268b3b1c`).

`supabase/templates/recovery.html` no se despliega con la app: se carga aparte en Supabase. **No está verificado** si la versión de Supabase coincide con ese archivo.

## Historia

- **El 2 de noviembre se unieron en `main` las historias que habían divergido.** Ningún commit se perdió.

  | Historia | Revisión |
  |---|---|
  | `origin/main` | `4352f8a` |
  | Rama local `refactor/maintainability-20261015` | `80268e2` |
  | Línea publicada en producción | `771fac5`, V12b |
  | Ramas de GitHub `refactor/targeted-performance-20261025` y `refactor/targeted-performance-origin-20261025` | `5930f73` |

  - Las ramas de rendimiento tienen su código idéntico al actual.
  - Lo único que no aparece literal es un «Punto vigente» intermedio del 25 de octubre, cuyo resultado final está en `939b4dd` y en los documentos actuales.

- **Cómo se había llegado a la divergencia:**
  - la línea de producción nació el 15 de octubre de una copia de `c4a2417`, el primer commit local, y siguió en el repositorio de verificación, con 352 commits;
  - `origin/main` recibió el 24 y el 25 de octubre una foto de ese trabajo y sus registros de capacidad;
  - la rama local quedó congelada, con el trabajo posterior sin commitear.
- **No había dos planes en conflicto.** De los 1.568 archivos de `origin/main`:
  - 1.374 eran idénticos al estado actual;
  - en 189, la versión de `main` era una anterior que pasó por producción y fue reemplazada;
  - 5 eran documentos con estados viejos, que se conservan en los actuales como «Antecedente»;
  - ninguno faltaba.

  El plan vigente es `docs/plans/refactorizacion-cita-suite.md`, en `main`.
- **Respaldo de los estados anteriores:** ramas locales `archivo/local-20261015` (`80268e2`) y `archivo/origin-main-20261102` (`4352f8a`). Las dos están en la historia de `main`.

## Ramas fuera de `main`

El chequeo falla si una rama local o de GitHub no está en la historia de `main` y tampoco está en esta lista.

```ramas-fuera-de-main
codex/pending-session-recovery
codex/role-authorization-security
```

| Rama | Dónde | Commits fuera de `main` | Lo agregado que está hoy | Estado |
|---|---|---|---|---|
| `codex/pending-session-recovery` | Sólo local | 1, del 22 de agosto («estabilizar activación y enlaces de WhatsApp») | 92 % de las líneas | No incorporada. No está verificado si lo que falta se reemplazó por otra implementación. |
| `codex/role-authorization-security` | Local y GitHub | 5, del 1 al 4 de junio (autorización por roles, acceso maestro guiado, seguridad de reservas) | 45 % de las líneas | No incorporada. Es anterior a la refactorización, que reestructuró ese código; no está verificado qué parte quedó reemplazada. |

## Lo que queda sólo en esta computadora, a propósito

Lo ignora `.gitignore` y no se publica nunca: el repositorio es público.

- `docs/clientes/`: datos personales de Natalia.
- `.audit-backup-*/`: volcados de la base de datos.
- `.verification/`: evidencia de corridas y producción.
- `audit-evidence/` y `apps/web/output/`: evidencia y capturas nuevas. Lo que ya estaba publicado en `main` sigue versionado.
- `.impeccable/` y `.agents/` de la raíz: herramientas del entorno de trabajo.
- `walkthrough.md`: un informe de agosto.
- Restos de compilación (`*-repro.manifest`) y los archivos `.env`.

## Cómo se mantiene sin divergir

1. **Al empezar a trabajar:** correr `node scripts/check-repo-sync.mjs`. Si falla, se resuelve eso antes que cualquier otra cosa.
2. **Las candidatas se arman sobre `main`**, no sobre una revisión publicada aparte.
3. **Al publicar,** en el mismo paso:
   - la revisión publicada entra a `main`;
   - se actualizan `produccion_revision`, `produccion_version_cloudflare` y la lista de código distinto;
   - se sube a GitHub.
4. **El chequeo falla si:**
   - una rama, local o de GitHub, queda fuera de la historia de `main` sin estar declarada;
   - producción sirve una revisión distinta de la registrada;
   - esa revisión no está en la historia de `main`;
   - el código difiere de producción sin estar declarado;
   - la copia local difiere de GitHub;
   - hay trabajo fuera de Git.

Las notas E1.48 a E3.1 que estaban acá se quitaron al publicar: su detalle sigue en el [registro activo](plans/ejecucion-etapa-e-20261103.md).
