# Estado vigente del repositorio y de producción

**Este es el registro único de qué historia y qué cambios están vigentes.** Se actualiza en el mismo paso de trabajo que cambia cualquiera de estos datos, nunca después. Eso incluye publicar, cambiar de rama, integrar, o dejar código distinto de producción. `node scripts/check-repo-sync.mjs`, desde la raíz, lo compara con Git, con GitHub y con la revisión que sirve producción, y falla ante cualquier diferencia.

Última actualización: 27 de noviembre de 2026, 20:20 hora argentina (23:20 UTC): **Lote 0 de la entrega a Natalia (D1, D2, D3 + migración 171) implementado y verificado en local y en GitHub CI sobre la instantánea `3bad70e8` (paquete `46075753631`), todavía SIN publicar en producción** (a la espera de orden expresa de Juan según sección 1.4 de [entrega-natalia-implementacion.md](plans/entrega-natalia-implementacion.md)). Producción continúa sirviendo `b6c3a8ae` (Worker `3cd96265-1ed2-4769-aa65-e12bd9bfe110`, 170 migraciones). Antes, el 21 de noviembre de 2026, 23:47 hora argentina (22 de noviembre, 02:47 UTC): **paso 2 de la entrega a Natalia ejecutado en su parte comprobable sin esperar respuestas de Natalia** (autorizado por Juan a las 23:20 AR; sin cambios de código ni migraciones — [registro y evidencia](plans/entrega-natalia-paso-2.md)). Sobre `Dra. Natalia Frutos` se corrieron los flujos reales presencial (`/reservar/natalia-frutos`) y virtual (`https://natalia-frutos.vercel.app/` → `/embed/v1/…`) hacia `citasuite@gmail.com`: los **5 correos reales** (`booking_receipt` presencial y virtual, `reschedule_receipt`, y ambas `cancellation_receipt`) salieron desde `turnos@natalia-frutos.cita-suite.com.ar` por el cron `cita-suite-scheduler` y quedaron `delivered` por webhook de Zoho; se verificó en `ROLLBACK` la planificación `reminder_72h`/`reminder_24h` sobre Natalia, se inspeccionaron 7 capturas, se ejecutó la limpieza transaccional y el consultorio volvió a `0` diferencias en las 78 tablas (`configSha256 = 75bb96cd…`, turnero `24/24`). Antes, el 21 de noviembre de 2026, 22:45 hora argentina (22 de noviembre, 01:45 UTC): **paso 1 de la entrega a Natalia publicado y comprobado en producción**, por orden de Juan del 21 de noviembre a las 19:21 AR («Ejecutá el paso 1 de la entrega a Natalia según docs/plans/entrega-natalia-paso-1.md; autorizo lecturas y escrituras de prueba en producción y, cuando todo esté verificado, publicalo. Es lo que vos detectaste»). Trae las 13 correcciones del [plan y bitácora del paso 1](plans/entrega-natalia-paso-1.md) con la migración `20261121010000_entrega_natalia_paso1.sql` (migración 170): regla `allow_same_day_booking` aplicada de punta a punta y editable en Reserva online (`AF1-001`), orden y ancho `max-w-3xl` de `/turno/[token]` y vista embebida (`AF1-018`), campo visible «Cada cuánto empieza un turno (minutos)» con valor inicial según duración de consulta (`AF1-014`), coherencia de contacto público sin 404 (`AF1-010`), cero trabajo muerto ni email obligatorio sin remitente verificado (`AF1-002`), título único SSR + `og:title` con el nombre del consultorio (`AF1-004`), texto de ayuda editable en preguntas (`AF1-015`), servicios base sin imposición ni candados (`AF1-012`), preaviso de 30 días calendario para planes manuales (`AF1-003`), controles habilitados según permisos reales por rol (`AF1-019`), conteo en días calendario locales en todos los avisos (`AF1-007`), retiro `410` de los dos endpoints legacy en `/internal/jobs/` (`AF1-013`) y documentación de roles alineada (`AF1-016`). La configuración y el turnero de Natalia quedaron intactos (huella `75bb96cd…`, 24/24 controles). Antes, el 21 de noviembre a las 18:50 hora argentina: paso 0 de la entrega a Natalia, autorizado por Juan ese día ([plan, registro y punto exacto](plans/entrega-natalia-20261121.md)). Su remitente `turnos@natalia-frutos.cita-suite.com.ar` quedó verificado en Zoho y registrado en producción, así que su consultorio ya envía comprobantes y recordatorios; todavía no se probó con correos reales. En el DNS de Cloudflare se cargaron los dos registros de ese remitente y, en el dominio principal, el SPF `v=spf1 -all` y el DMARC `v=DMARC1; p=reject; sp=none`. En la base: se borró el turno de prueba del 4 de noviembre con su paciente, el consultorio pasó a llamarse «Dra. Natalia Frutos» y se bloquearon las 5 cuentas de prueba de la auditoría. No cambia el código. Antes, el 19 de noviembre a las 02:30 hora argentina, Juan decidió que el consultorio de Natalia envíe comprobantes y recordatorios por correo, como se planificó al incorporar Zoho. Su remitente todavía no está configurado, así que hasta entonces no salen correos de su consultorio. No cambian el código ni producción. Antes, el 18 de noviembre a las 23:50, se registró que a las 23:47 se publicaron, por pedido de Juan («publicalo»), el correo del pagador de Mercado Pago, que se escribe siempre y se conserva tras un error, y la explicación de cada rechazo de Mercado Pago, más la sección «Reprogramar» de la página del turno, inerte hasta que la página está lista; sin cambios de base. A las 18:27 se habían publicado, por pedido de Juan («publicalo»), el plan pagado aparte sin Mercado Pago, como el de Natalia, y las correcciones del alta de cuenta, de la confirmación del correo y del pagador de Mercado Pago; sin cambios de base. A las 15:57 se publicaron el acceso provisorio y el precio fijo por consultorio de Mercado Pago, con la migración `20261118020000`, por pedido de Juan («publicalo»); antes, Juan cargó el token productivo de Mercado Pago. A las 14:02 se habían publicado las correcciones de los cobros automáticos, con la migración `20261118010000`. Antes, a las 08:50, se registraron la auditoría y la prueba de punta a punta de Mercado Pago:
- producción usa credenciales de prueba;
- el webhook productivo, que estaba vacío, se configuró ese día;
- se agregaron tres herramientas de auditoría y prueba que no cambian la app publicada.

Detalle en el [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md). Antes, el 10 de noviembre de 2026 a las 23:10 hora argentina, se registró la publicación a las 22:58 del enlace de reserva con el nombre del consultorio y la migración `20261110010000`, por pedido de Juan («PUBLICALO») ([plan, registro y traspaso](plans/enlace-de-reserva-20261110.md)). Antes, el 9 de noviembre a las 21:19, se registró la publicación a las 21:03 de los títulos de pestaña con el nombre del consultorio, que Juan aprobó como publicación aparte («2 si») ([plan 12.35](plans/propuesta-senas-avisos-natalia.md#correo-sin-respuesta-20261109)). Antes, ese mismo día a las 19:48, los correos que no se responden y la migración 166, por pedido de Juan («cuando termine publicalo»), y el remitente de Consultorio Ramirez. Antes, el 8 de noviembre a las 04:50, la corrección del selector de modo de color, por pedido de Juan («te dije que los subas, osea publicalo»). Causa, corrección, verificación y publicación en el [registro del modo claro](plans/registro-modo-claro-20261102.md), apartado E10. Antes, el 7 de noviembre a las 08:10, se publicaron P1, P2 y P3 con la migración 165, por pedido de Juan de ese día ([plan 12.34](plans/propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106)); seguimiento en [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md). [Plan canónico y checkpoint](plans/plan-integral-avisos-20261105.md).

## Datos verificables

```estado
rama_de_trabajo: main
produccion_revision: b6c3a8aea05c5c10b789edc544bb9f96fbc26a33
produccion_version_cloudflare: 3cd96265-1ed2-4769-aa65-e12bd9bfe110
produccion_repositorio: github-secundaria:Juan4787/cita-suite-verificacion.git
```

- **Producción** sirve el paso 1 de la entrega a Natalia (13 correcciones de la auditoría final de noviembre), además de todo lo publicado hasta el 18 de noviembre, en `https://app.cita-suite.com.ar` y en `app.cita-suite.workers.dev`: la instantánea `b6c3a8ae` en `main`, con las 170 migraciones aplicadas.
- **La revisión publicada es antecesora de `main`.** Todo lo que corre en producción está en la historia de `main`.
- **V12b dejó de ser una vuelta atrás válida** desde las 07:39 UTC del 6 de noviembre, cuando se confirmaron las migraciones. Nunca usar `wrangler rollback` a una versión anterior a E. Recuperación vigente: [guía de publicación](architecture/publicacion-y-reversion.md).

## Etapa E, P1/P2/P3, Mercado Pago y paso 1 de la entrega a Natalia (21 de noviembre)

Autorización de implementación, pruebas y publicación vigente del paso 1: [plan del paso 1](plans/entrega-natalia-paso-1.md). Anteriores: [plan 12.32](plans/propuesta-senas-avisos-natalia.md#mandato-integral-20261105), [plan canónico](plans/plan-integral-avisos-20261105.md), [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md), [registro del modo claro, E10](plans/registro-modo-claro-20261102.md) y [Mercado Pago](plans/cobros-mercadopago-20261118.md).

| Dato | Valor comprobado en el destino |
|---|---|
| Worker `app` | Versión `3cd96265-1ed2-4769-aa65-e12bd9bfe110`, con las 13 correcciones del paso 1 de la entrega a Natalia, instalada el 22 de noviembre a las 01:23 UTC (21 de noviembre a las 22:23 hora argentina). Vuelta atrás válida: `ef410385-86de-46b7-a804-80ba592a2a9c`, la del 18 de noviembre a las 23:47, compatible con el esquema nuevo (detalle en la [guía de publicación](architecture/publicacion-y-reversion.md)) |
| Worker `cita-suite-scheduler` | Versión `11c3a192-373c-4f22-ada1-c45755b92a3c`, reinstalada el 22 de noviembre a las 01:23 UTC tras aplicar la migración 170, con los mismos cinco cron: `*/5`, `1-59/5`, `2-59/5`, `3-59/5` y `17 */3` |
| Migraciones | 170 en la historia de producción: las 169 anteriores más `20261121010000_entrega_natalia_paso1.sql` aplicada el 22 de noviembre a las 01:22:50 UTC en 1,78 s |
| Interruptores | `reschedule_enabled` y `email_producer_enabled` encendidos; `GOOGLE_CALENDAR_MANAGED_ENABLED=true`; tope diario de correo 100, reserva 10; `private.deposit_automation` sin cambios |
| Crédito de Zoho registrado | 9.997 correos desde el 6 de noviembre, vencimiento 3 de diciembre de 2026 |
| Cloudflare | Configuration Rule activa «Webhook de Zoho»: apaga Browser Integrity Check sólo en `/api/zoho/webhook`. No fue la causa del fallo de verificación y, medido desde esta máquina, el agente `Webhook` de Zoho pasa sin ella. Se conserva por precaución y puede retirarse |
| Webhook de Zoho | Creado el 6 de noviembre en `agent_1`, verificado por el panel, con entregado, devoluciones temporales y permanentes y bucle de retroalimentación. Clave cargada. Entrega real comprobada: ZH10 acreditado. Sin un rebote ni una queja reales |
| Remitente de Natalia | `turnos@natalia-frutos.cita-suite.com.ar`, verificado en Zoho el 21 de noviembre (clave `1c7a82a013574`, agente `agent_1`), con sus dos registros en Cloudflare, y registrado en producción sin dirección de respuesta. **Comprobado en vivo el 21 de noviembre (23:29–23:47 AR):** 5/5 correos reales (`booking_receipt` presencial y virtual, `reschedule_receipt` y ambas `cancellation_receipt`) entregados a `citasuite@gmail.com` y confirmados `delivered` por webhook de Zoho; limpieza comprobada con `0` diferencias en 78 tablas ([paso 2](plans/entrega-natalia-paso-2.md)) |
| Remitente de Consultorio Ramirez | `turnos@ramirez.cita-suite.com.ar`, verificado en Zoho el 9 de noviembre, con sus dos registros en Cloudflare, y registrado en producción. Es el único consultorio que envía. Su primer correo real, el comprobante de un turno sintético, quedó entregado a la casilla de pruebas el 10 de noviembre a las 00:13 UTC |
| Mercado Pago | Producción completa desde el 18 de noviembre: `MP_ENVIRONMENT=production` y `MP_SUBSCRIPTION_AMOUNT_ARS=90000` son variables versionadas de `apps/web/wrangler.jsonc`, y Juan cargó ese día el token productivo (`MP_ACCESS_TOKEN`, secreto; «Success! Uploaded secret»). La clave de los avisos es la correcta. Cada suscripción cobra de verdad. Acceso provisorio de un día y precio fijo por consultorio desde las 15:57. El consultorio sintético `aa20ce53-…` tiene un precio propio de 15 pesos para la prueba con dinero real: Mercado Pago rechazó 10 pesos con un 400 y aceptó 15. El webhook de la aplicación «Cita Suite» apunta a `https://app.cita-suite.com.ar/api/mercadopago/webhook`, para producción y para prueba. Detalle: [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md) |

## Código que difiere de producción

El chequeo compara esta lista con `git diff --name-status <produccion_revision> HEAD` sobre el código (`apps`, `packages`, `scripts`, `supabase` y los archivos de configuración de la raíz, sin `apps/web/output`). Tiene que coincidir exactamente.

```codigo-distinto-de-produccion
M	apps/web/e2e/email-public-routes.spec.ts
A	apps/web/e2e/reminder-email-coverage.spec.ts
M	apps/web/src/lib/server/integrations/public/appointment-email-content.test.ts
M	apps/web/src/lib/server/integrations/public/appointment-email-content.ts
M	apps/web/src/lib/server/scheduling/public/reminders.test.ts
M	apps/web/src/lib/server/scheduling/public/reminders.ts
M	apps/web/src/routes/correo/baja/[token]/+page.server.ts
M	apps/web/src/routes/correo/baja/[token]/+page.svelte
A	apps/web/src/routes/correo/baja/[token]/page.client.test.ts
M	apps/web/src/routes/correo/baja/[token]/unsubscribe.server.test.ts
M	apps/web/src/routes/odonto/agenda/+page.server.ts
M	apps/web/src/routes/odonto/agenda/+page.svelte
M	apps/web/src/routes/odonto/agenda/agenda-day.server.test.ts
M	apps/web/src/routes/odonto/recordatorios/+page.svelte
A	apps/web/src/routes/odonto/recordatorios/page.client.test.ts
M	packages/shared/src/database.types.ts
A	supabase/migrations/20261127010000_entrega_natalia_lote0.sql
A	supabase/tests/entrega_natalia_lote0.sql
```

Hoy `main` incluye el **Lote 0 de la entrega a Natalia (D1, D2, D3 + migración #171)** ya verificado en CI sobre la instantánea `3bad70e8` (paquete `46075753631`; `level=sql`, `level=full`, Chromium `85/85`, Firefox `85/85` y WebKit `83/85 + 2 declaradas`), pendiente de orden expresa de Juan para publicar en producción. Producción sigue sirviendo `b6c3a8ae` (paso 1, Worker `3cd96265-1ed2-4769-aa65-e12bd9bfe110`, 170 migraciones).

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
