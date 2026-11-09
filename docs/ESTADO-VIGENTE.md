# Estado vigente del repositorio y de producción

**Este es el registro único de qué historia y qué cambios están vigentes.** Se actualiza en el mismo paso de trabajo que cambia cualquiera de estos datos, nunca después. Eso incluye publicar, cambiar de rama, integrar, o dejar código distinto de producción. `node scripts/check-repo-sync.mjs`, desde la raíz, lo compara con Git, con GitHub y con la revisión que sirve producción, y falla ante cualquier diferencia.

Última actualización: 8 de noviembre de 2026, 04:57 hora argentina, con la publicación de la corrección del selector de modo de color a las 04:50, por pedido de Juan («te dije que los subas, osea publicalo»). Causa, corrección, verificación y publicación en el [registro del modo claro](plans/registro-modo-claro-20261102.md), apartado E10. Antes, el 7 de noviembre a las 08:10, se publicaron P1, P2 y P3 con la migración 165, por pedido de Juan de ese día ([plan 12.34](plans/propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106)); seguimiento en [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md). [Plan canónico y checkpoint](plans/plan-integral-avisos-20261105.md).

## Datos verificables

```estado
rama_de_trabajo: main
produccion_revision: 9c8f6f7315afa61777b1d579c5f4b34e094b8299
produccion_version_cloudflare: b8179d21-11b7-47f4-b753-96c665a1a982
produccion_repositorio: github-secundaria:Juan4787/cita-suite-verificacion.git
```

- **Producción** sirve E con P1, P2 y P3 y la corrección del selector de modo de color en `https://app.cita-suite.com.ar` y en `app.cita-suite.workers.dev`: la instantánea `9c8f6f73` de `main` `ec971743`, con las 165 migraciones aplicadas.
- **La revisión publicada es antecesora de `main`.** Todo lo que corre en producción está en la historia de `main`.
- **V12b dejó de ser una vuelta atrás válida** desde las 07:39 UTC del 6 de noviembre, cuando se confirmaron las migraciones. Nunca usar `wrangler rollback` a una versión anterior a E. Recuperación vigente: [guía de publicación](architecture/publicacion-y-reversion.md#e--publicación-y-recuperación-compatible-5-de-noviembre).

## Etapa E, publicada el 6 de noviembre, P1, P2 y P3, publicadas el 7, y el selector de modo de color, el 8

Autorización de implementación, pruebas y publicación vigente: [plan 12.32](plans/propuesta-senas-avisos-natalia.md#mandato-integral-20261105). Seguimiento en el [plan canónico](plans/plan-integral-avisos-20261105.md), evidencia en el [registro activo](plans/ejecucion-etapa-e-20261103.md). El [traspaso del 5 de noviembre](plans/traspaso-etapa-e-20261105.md) queda como historia. P1, P2 y P3 se rigen por [12.34](plans/propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106), con su seguimiento en [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md). La corrección del selector se pidió aparte el 7 de noviembre: [registro del modo claro, E10](plans/registro-modo-claro-20261102.md).

| Dato | Valor comprobado en el destino |
|---|---|
| Worker `app` | Versión `b8179d21-11b7-47f4-b753-96c665a1a982`, con P1, P2 y P3 y la corrección del selector de modo de color, instalada el 8 de noviembre a las 07:50 UTC. Vuelta atrás válida: `ecec47cb-93f2-49d6-be09-dfa94091810a`, la versión de P1, P2 y P3, con el mismo esquema y sin pasos de datos. No se ensayó |
| Worker `cita-suite-scheduler` | Versión `0debec79-cadd-47e3-8bf6-47a46e6ba182`, cinco cron: `*/5`, `1-59/5`, `2-59/5`, `3-59/5` y `17 */3` |
| Migraciones | 165 en la historia de producción: las 32 de E entraron en una transacción de 18 s, la correctiva `20261106030000` en otra de 1 s y la de P1, `20261106040000`, en otra de 0,8 s el 7 de noviembre |
| Interruptores | `reschedule_enabled` y `email_producer_enabled` encendidos; `GOOGLE_CALENDAR_MANAGED_ENABLED=true`; tope diario de correo 100, reserva 10; `private.deposit_automation` sin cambios |
| Crédito de Zoho registrado | 9.997 correos desde el 6 de noviembre, vencimiento 3 de diciembre de 2026 |
| Cloudflare | Configuration Rule activa «Webhook de Zoho»: apaga Browser Integrity Check sólo en `/api/zoho/webhook`. No fue la causa del fallo de verificación y, medido desde esta máquina, el agente `Webhook` de Zoho pasa sin ella. Se conserva por precaución y puede retirarse |
| Webhook de Zoho | Creado el 6 de noviembre en `agent_1`, verificado por el panel, con entregado, devoluciones temporales y permanentes y bucle de retroalimentación. Clave cargada. Entrega real comprobada: ZH10 acreditado. Sin un rebote ni una queja reales |
| Remitente de Natalia | Sin configurar por decisión de Juan: no salen correos de su consultorio |

## Código que difiere de producción

El chequeo compara esta lista con `git diff --name-status <produccion_revision> HEAD` sobre el código (`apps`, `packages`, `scripts`, `supabase` y los archivos de configuración de la raíz, sin `apps/web/output`). Tiene que coincidir exactamente.

```codigo-distinto-de-produccion
M	apps/web/e2e/email-preferences.spec.ts
M	apps/web/e2e/helpers/dev-proxy.ts
M	apps/web/e2e/helpers/render-health.ts
M	apps/web/e2e/patient-management.spec.ts
M	apps/web/e2e/roles-agenda-regression.spec.ts
A	apps/web/src/lib/booking/PublicInformationPage.client.test.ts
M	apps/web/src/lib/booking/PublicInformationPage.svelte
A	apps/web/src/lib/components/appointments/RescheduleNoticePage.client.test.ts
M	apps/web/src/lib/components/appointments/RescheduleNoticePage.svelte
M	apps/web/src/lib/patients/public-booking-information.ts
M	apps/web/src/lib/server/integrations/public/appointment-email-content.test.ts
M	apps/web/src/lib/server/integrations/public/appointment-email-content.ts
M	apps/web/src/lib/server/integrations/public/appointment-email.test.ts
M	apps/web/src/lib/server/integrations/public/appointment-email.ts
M	apps/web/src/lib/server/integrations/public/zoho-email.test.ts
M	apps/web/src/lib/server/integrations/public/zoho-email.ts
M	apps/web/src/lib/server/patients/public/booking-information-page.test.ts
M	apps/web/src/lib/server/patients/public/booking-information-page.ts
M	apps/web/src/lib/server/scheduling/public/email-status.ts
M	apps/web/src/routes/odonto/configuracion/correo/+page.server.ts
M	apps/web/src/routes/odonto/configuracion/correo/+page.svelte
M	apps/web/src/routes/odonto/configuracion/correo/email-settings.server.test.ts
M	apps/web/src/routes/odonto/configuracion/correo/page.client.test.ts
M	scripts/lib/browser-report.mjs
M	scripts/lib/browser-report.test.mjs
M	scripts/run-campaign-integration.mjs
M	scripts/serve-booking-fixture.mjs
A	supabase/migrations/20261109010000_email_no_reply.sql
M	supabase/tests/appointment_email_delivery.sql
```

Lo que difiere son los correos que no se responden ([plan 12.35](plans/propuesta-senas-avisos-natalia.md#correo-sin-respuesta-20261109)), sin publicar: esperan su verificación completa y la autorización de Juan.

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
