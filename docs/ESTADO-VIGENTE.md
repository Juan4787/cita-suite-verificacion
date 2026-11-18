# Estado vigente del repositorio y de producción

**Este es el registro único de qué historia y qué cambios están vigentes.** Se actualiza en el mismo paso de trabajo que cambia cualquiera de estos datos, nunca después. Eso incluye publicar, cambiar de rama, integrar, o dejar código distinto de producción. `node scripts/check-repo-sync.mjs`, desde la raíz, lo compara con Git, con GitHub y con la revisión que sirve producción, y falla ante cualquier diferencia.

Última actualización: 18 de noviembre de 2026, 12:53 hora argentina. Las correcciones de los cobros con Mercado Pago están en `main`, verificadas sobre la instantánea `7f7ff063` y sin publicar; la lista sigue en «Código que difiere de producción». A las 11:35 se habían registrado las correcciones. Antes, a las 08:50, se registraron la auditoría y la prueba de punta a punta de Mercado Pago:
- producción usa credenciales de prueba;
- el webhook productivo, que estaba vacío, se configuró ese día;
- se agregaron tres herramientas de auditoría y prueba que no cambian la app publicada.

Detalle en el [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md). Antes, el 10 de noviembre de 2026 a las 23:10 hora argentina, se registró la publicación a las 22:58 del enlace de reserva con el nombre del consultorio y la migración `20261110010000`, por pedido de Juan («PUBLICALO») ([plan, registro y traspaso](plans/enlace-de-reserva-20261110.md)). Antes, el 9 de noviembre a las 21:19, se registró la publicación a las 21:03 de los títulos de pestaña con el nombre del consultorio, que Juan aprobó como publicación aparte («2 si») ([plan 12.35](plans/propuesta-senas-avisos-natalia.md#correo-sin-respuesta-20261109)). Antes, ese mismo día a las 19:48, los correos que no se responden y la migración 166, por pedido de Juan («cuando termine publicalo»), y el remitente de Consultorio Ramirez. Antes, el 8 de noviembre a las 04:50, la corrección del selector de modo de color, por pedido de Juan («te dije que los subas, osea publicalo»). Causa, corrección, verificación y publicación en el [registro del modo claro](plans/registro-modo-claro-20261102.md), apartado E10. Antes, el 7 de noviembre a las 08:10, se publicaron P1, P2 y P3 con la migración 165, por pedido de Juan de ese día ([plan 12.34](plans/propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106)); seguimiento en [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md). [Plan canónico y checkpoint](plans/plan-integral-avisos-20261105.md).

## Datos verificables

```estado
rama_de_trabajo: main
produccion_revision: a18b7364aba6a4534f4f14e830ebe35c9c1c006f
produccion_version_cloudflare: 6cf5a14c-cd2c-44e9-8389-f9d7efb38817
produccion_repositorio: github-secundaria:Juan4787/cita-suite-verificacion.git
```

- **Producción** sirve E con P1, P2 y P3, la corrección del selector de modo de color, los correos que no se responden, los títulos de pestaña con el nombre del consultorio y el enlace de reserva con el nombre del consultorio en `https://app.cita-suite.com.ar` y en `app.cita-suite.workers.dev`: la instantánea `a18b7364` de `main` `e127841a`, con las 167 migraciones aplicadas.
- **La revisión publicada es antecesora de `main`.** Todo lo que corre en producción está en la historia de `main`.
- **V12b dejó de ser una vuelta atrás válida** desde las 07:39 UTC del 6 de noviembre, cuando se confirmaron las migraciones. Nunca usar `wrangler rollback` a una versión anterior a E. Recuperación vigente: [guía de publicación](architecture/publicacion-y-reversion.md#e--publicación-y-recuperación-compatible-5-de-noviembre).

## Etapa E, publicada el 6 de noviembre, P1, P2 y P3, publicadas el 7, el selector de modo de color, el 8, los correos que no se responden y los títulos de pestaña, el 9, y el enlace de reserva con el nombre del consultorio, el 10

Autorización de implementación, pruebas y publicación vigente: [plan 12.32](plans/propuesta-senas-avisos-natalia.md#mandato-integral-20261105). Seguimiento en el [plan canónico](plans/plan-integral-avisos-20261105.md), evidencia en el [registro activo](plans/ejecucion-etapa-e-20261103.md). El [traspaso del 5 de noviembre](plans/traspaso-etapa-e-20261105.md) queda como historia. P1, P2 y P3 se rigen por [12.34](plans/propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106), con su seguimiento en [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md). La corrección del selector se pidió aparte el 7 de noviembre: [registro del modo claro, E10](plans/registro-modo-claro-20261102.md).

| Dato | Valor comprobado en el destino |
|---|---|
| Worker `app` | Versión `6cf5a14c-cd2c-44e9-8389-f9d7efb38817`, con el enlace de reserva con el nombre del consultorio, instalada el 11 de noviembre a las 01:58 UTC, las 22:58 del 10 en hora argentina. Vuelta atrás válida: `57358b08-92ac-4218-afc8-396f3a89466e`, la de los títulos de pestaña, que funciona con el esquema nuevo; mientras esté instalada no abren las direcciones viejas que la migración reemplazó. No se ensayó |
| Worker `cita-suite-scheduler` | Versión `328b3dba-7ceb-4995-b993-befb86a48184`, reinstalada al publicar el enlace de reserva, con los mismos cinco cron: `*/5`, `1-59/5`, `2-59/5`, `3-59/5` y `17 */3` |
| Migraciones | 167 en la historia de producción: las 32 de E entraron en una transacción de 18 s, la correctiva `20261106030000` en otra de 1 s, la de P1, `20261106040000`, en otra de 0,8 s el 7 de noviembre, la de los correos sin respuesta, `20261109010000`, en otra de 1,4 s el 9 de noviembre, y la del enlace de reserva, `20261110010000`, en otra de 1,7 s el 11 de noviembre a las 01:57 UTC |
| Interruptores | `reschedule_enabled` y `email_producer_enabled` encendidos; `GOOGLE_CALENDAR_MANAGED_ENABLED=true`; tope diario de correo 100, reserva 10; `private.deposit_automation` sin cambios |
| Crédito de Zoho registrado | 9.997 correos desde el 6 de noviembre, vencimiento 3 de diciembre de 2026 |
| Cloudflare | Configuration Rule activa «Webhook de Zoho»: apaga Browser Integrity Check sólo en `/api/zoho/webhook`. No fue la causa del fallo de verificación y, medido desde esta máquina, el agente `Webhook` de Zoho pasa sin ella. Se conserva por precaución y puede retirarse |
| Webhook de Zoho | Creado el 6 de noviembre en `agent_1`, verificado por el panel, con entregado, devoluciones temporales y permanentes y bucle de retroalimentación. Clave cargada. Entrega real comprobada: ZH10 acreditado. Sin un rebote ni una queja reales |
| Remitente de Natalia | Sin configurar por decisión de Juan: no salen correos de su consultorio |
| Remitente de Consultorio Ramirez | `turnos@ramirez.cita-suite.com.ar`, verificado en Zoho el 9 de noviembre, con sus dos registros en Cloudflare, y registrado en producción. Es el único consultorio que envía. Su primer correo real, el comprobante de un turno sintético, quedó entregado a la casilla de pruebas el 10 de noviembre a las 00:13 UTC |
| Mercado Pago | Comprobado el 18 de noviembre: el Worker `app` usa **credenciales de prueba** (`MP_ENVIRONMENT=test`, precio 50.000), y ningún consultorio real puede suscribirse. Sus cuatro valores (`MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `MP_ENVIRONMENT`, `MP_SUBSCRIPTION_AMOUNT_ARS`) son secretos ilegibles. El webhook de la aplicación «Cita Suite» apunta desde el 18 de noviembre a `https://app.cita-suite.com.ar/api/mercadopago/webhook`, para producción y para prueba; antes la dirección productiva estaba vacía. En corrección, con el precio nuevo de 90.000 pesos por mes: [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md) |

## Código que difiere de producción

El chequeo compara esta lista con `git diff --name-status <produccion_revision> HEAD` sobre el código (`apps`, `packages`, `scripts`, `supabase` y los archivos de configuración de la raíz, sin `apps/web/output`). Tiene que coincidir exactamente.

```codigo-distinto-de-produccion
A	apps/web/scripts/mercadopago-e2e-navegador.mjs
M	apps/web/src/lib/server/integrations/public/mercadopago.test.ts
M	apps/web/src/lib/server/integrations/public/mercadopago.ts
M	apps/web/src/routes/api/mercadopago/webhook/webhook.server.test.ts
M	apps/web/src/routes/odonto/+layout.svelte
M	apps/web/src/routes/odonto/configuracion/suscripcion/+page.server.ts
M	apps/web/src/routes/odonto/configuracion/suscripcion/+page.svelte
M	apps/web/src/routes/odonto/configuracion/suscripcion/suscripcion.server.test.ts
M	apps/web/src/routes/odonto/maestro/+page.server.ts
M	apps/web/src/routes/odonto/maestro/+page.svelte
M	apps/web/src/routes/odonto/maestro/maestro-mp.server.test.ts
M	apps/web/src/routes/odonto/pago/procesando/+page.svelte
M	apps/web/wrangler.jsonc
M	packages/shared/src/database.types.ts
M	scripts/deploy-production-workers.mjs
M	scripts/lib/production-deploy.mjs
M	scripts/lib/production-deploy.test.mjs
A	scripts/mercadopago-e2e.mjs
A	scripts/mercadopago-production-audit.mjs
A	supabase/migrations/20261118010000_mercadopago_billing_fixes.sql
M	supabase/tests/manual_access_then_mp_payment.sql
A	supabase/tests/mp_monthly_credit_rule.sql
```

Desde el 18 de noviembre, `main` tiene **sin publicar** las correcciones de los cobros con Mercado Pago:
- un mes calendario por cobro y 10 días de gracia, con la migración `20261118010000`;
- la búsqueda de cobros paginada de a 15;
- el correo del pagador;
- los eventos que se resuelven;
- el último cobro;
- la configuración visible en el panel maestro;
- el control de la publicación;
- el entorno y el precio de 90.000 como variables versionadas.

También tiene tres herramientas de auditoría y prueba que no se instalan en ningún Worker. La instantánea a publicar es `7f7ff06389c506fee574812eeb090d0fe72637d1`, de `main` `66ed73d0`: verificación completa `44336625015`, paquete `44336661039` y navegador sobre el paquete `44340532929` (82 de 82), todos aprobados. Detalle y punto exacto en el [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md). Publicarlas se pide aparte.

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
