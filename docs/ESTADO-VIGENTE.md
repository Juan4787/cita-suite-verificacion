# Estado vigente del repositorio y de producción

**Este es el registro único de qué historia y qué cambios están vigentes.** Se actualiza en el mismo paso de trabajo que cambia cualquiera de estos datos, nunca después. Eso incluye publicar, cambiar de rama, integrar, o dejar código distinto de producción. `node scripts/check-repo-sync.mjs`, desde la raíz, lo compara con Git, con GitHub y con la revisión que sirve producción, y falla ante cualquier diferencia.

Última actualización: 21 de noviembre de 2026, 18:50 hora argentina: paso 0 de la entrega a Natalia, autorizado por Juan ese día ([plan, registro y punto exacto](plans/entrega-natalia-20261121.md)). Su remitente `turnos@natalia-frutos.cita-suite.com.ar` quedó verificado en Zoho y registrado en producción, así que su consultorio ya envía comprobantes y recordatorios; todavía no se probó con correos reales. En el DNS de Cloudflare se cargaron los dos registros de ese remitente y, en el dominio principal, el SPF `v=spf1 -all` y el DMARC `v=DMARC1; p=reject; sp=none`. En la base: se borró el turno de prueba del 4 de noviembre con su paciente, el consultorio pasó a llamarse «Dra. Natalia Frutos» y se bloquearon las 5 cuentas de prueba de la auditoría. No cambia el código. Antes, el 19 de noviembre a las 02:30 hora argentina, Juan decidió que el consultorio de Natalia envíe comprobantes y recordatorios por correo, como se planificó al incorporar Zoho. Su remitente todavía no está configurado, así que hasta entonces no salen correos de su consultorio. No cambian el código ni producción. Antes, el 18 de noviembre a las 23:50, se registró que a las 23:47 se publicaron, por pedido de Juan («publicalo»), el correo del pagador de Mercado Pago, que se escribe siempre y se conserva tras un error, y la explicación de cada rechazo de Mercado Pago, más la sección «Reprogramar» de la página del turno, inerte hasta que la página está lista; sin cambios de base. A las 18:27 se habían publicado, por pedido de Juan («publicalo»), el plan pagado aparte sin Mercado Pago, como el de Natalia, y las correcciones del alta de cuenta, de la confirmación del correo y del pagador de Mercado Pago; sin cambios de base. A las 15:57 se publicaron el acceso provisorio y el precio fijo por consultorio de Mercado Pago, con la migración `20261118020000`, por pedido de Juan («publicalo»); antes, Juan cargó el token productivo de Mercado Pago. A las 14:02 se habían publicado las correcciones de los cobros automáticos, con la migración `20261118010000`. Antes, a las 08:50, se registraron la auditoría y la prueba de punta a punta de Mercado Pago:
- producción usa credenciales de prueba;
- el webhook productivo, que estaba vacío, se configuró ese día;
- se agregaron tres herramientas de auditoría y prueba que no cambian la app publicada.

Detalle en el [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md). Antes, el 10 de noviembre de 2026 a las 23:10 hora argentina, se registró la publicación a las 22:58 del enlace de reserva con el nombre del consultorio y la migración `20261110010000`, por pedido de Juan («PUBLICALO») ([plan, registro y traspaso](plans/enlace-de-reserva-20261110.md)). Antes, el 9 de noviembre a las 21:19, se registró la publicación a las 21:03 de los títulos de pestaña con el nombre del consultorio, que Juan aprobó como publicación aparte («2 si») ([plan 12.35](plans/propuesta-senas-avisos-natalia.md#correo-sin-respuesta-20261109)). Antes, ese mismo día a las 19:48, los correos que no se responden y la migración 166, por pedido de Juan («cuando termine publicalo»), y el remitente de Consultorio Ramirez. Antes, el 8 de noviembre a las 04:50, la corrección del selector de modo de color, por pedido de Juan («te dije que los subas, osea publicalo»). Causa, corrección, verificación y publicación en el [registro del modo claro](plans/registro-modo-claro-20261102.md), apartado E10. Antes, el 7 de noviembre a las 08:10, se publicaron P1, P2 y P3 con la migración 165, por pedido de Juan de ese día ([plan 12.34](plans/propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106)); seguimiento en [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md). [Plan canónico y checkpoint](plans/plan-integral-avisos-20261105.md).

## Datos verificables

```estado
rama_de_trabajo: main
produccion_revision: 68cc273385c169e02e22504a7d0d00b2ed532b85
produccion_version_cloudflare: ef410385-86de-46b7-a804-80ba592a2a9c
produccion_repositorio: github-secundaria:Juan4787/cita-suite-verificacion.git
```

- **Producción** sirve E con P1, P2 y P3, la corrección del selector de modo de color, los correos que no se responden, los títulos de pestaña con el nombre del consultorio, el enlace de reserva con el nombre del consultorio y los cobros automáticos con Mercado Pago, con el acceso provisorio, el precio fijo por consultorio, el plan pagado aparte y el correo del pagador escrito siempre, más las correcciones del alta y de la confirmación del correo y «Reprogramar» inerte hasta hidratar, en `https://app.cita-suite.com.ar` y en `app.cita-suite.workers.dev`: la instantánea `68cc2733` de `main` `f147d127`, con las 169 migraciones aplicadas.
- **La revisión publicada es antecesora de `main`.** Todo lo que corre en producción está en la historia de `main`.
- **V12b dejó de ser una vuelta atrás válida** desde las 07:39 UTC del 6 de noviembre, cuando se confirmaron las migraciones. Nunca usar `wrangler rollback` a una versión anterior a E. Recuperación vigente: [guía de publicación](architecture/publicacion-y-reversion.md#e--publicación-y-recuperación-compatible-5-de-noviembre).

## Etapa E, publicada el 6 de noviembre, P1, P2 y P3, publicadas el 7, el selector de modo de color, el 8, los correos que no se responden y los títulos de pestaña, el 9, el enlace de reserva con el nombre del consultorio, el 10, y los cobros automáticos con Mercado Pago, el 18

Autorización de implementación, pruebas y publicación vigente: [plan 12.32](plans/propuesta-senas-avisos-natalia.md#mandato-integral-20261105). Seguimiento en el [plan canónico](plans/plan-integral-avisos-20261105.md), evidencia en el [registro activo](plans/ejecucion-etapa-e-20261103.md). El [traspaso del 5 de noviembre](plans/traspaso-etapa-e-20261105.md) queda como historia. P1, P2 y P3 se rigen por [12.34](plans/propuesta-senas-avisos-natalia.md#reanudacion-p1-p2-p3-20261106), con su seguimiento en [tareas posteriores a E](plans/tareas-posteriores-a-e-20261103.md). La corrección del selector se pidió aparte el 7 de noviembre: [registro del modo claro, E10](plans/registro-modo-claro-20261102.md).

| Dato | Valor comprobado en el destino |
|---|---|
| Worker `app` | Versión `ef410385-86de-46b7-a804-80ba592a2a9c`, con el correo del pagador escrito siempre, los rechazos de Mercado Pago explicados y «Reprogramar» inerte hasta hidratar, instalada el 19 de noviembre a las 02:47 UTC, las 23:47 del 18 en hora argentina. Vuelta atrás válida: `3d6d34af-b35b-40de-8fca-ecacbae95d72`, la de las 18:27, con el mismo esquema (detalle en la [guía de publicación](architecture/publicacion-y-reversion.md)) |
| Worker `cita-suite-scheduler` | Versión `0f77c160-ccf0-46e9-bac7-dce4051accf1`, reinstalada al publicar el acceso provisorio, con los mismos cinco cron: `*/5`, `1-59/5`, `2-59/5`, `3-59/5` y `17 */3` |
| Migraciones | 169 en la historia de producción: las 32 de E entraron en una transacción de 18 s, la correctiva `20261106030000` en otra de 1 s, la de P1, `20261106040000`, en otra de 0,8 s el 7 de noviembre, la de los correos sin respuesta, `20261109010000`, en otra de 1,4 s el 9 de noviembre, la del enlace de reserva, `20261110010000`, en otra de 1,7 s el 11 de noviembre a las 01:57 UTC, la de los cobros con Mercado Pago, `20261118010000`, en otra de 1,3 s el 18 de noviembre a las 17:01 UTC, y la del acceso provisorio y el precio fijo, `20261118020000`, en otra de 1,1 s ese día a las 18:56 UTC |
| Interruptores | `reschedule_enabled` y `email_producer_enabled` encendidos; `GOOGLE_CALENDAR_MANAGED_ENABLED=true`; tope diario de correo 100, reserva 10; `private.deposit_automation` sin cambios |
| Crédito de Zoho registrado | 9.997 correos desde el 6 de noviembre, vencimiento 3 de diciembre de 2026 |
| Cloudflare | Configuration Rule activa «Webhook de Zoho»: apaga Browser Integrity Check sólo en `/api/zoho/webhook`. No fue la causa del fallo de verificación y, medido desde esta máquina, el agente `Webhook` de Zoho pasa sin ella. Se conserva por precaución y puede retirarse |
| Webhook de Zoho | Creado el 6 de noviembre en `agent_1`, verificado por el panel, con entregado, devoluciones temporales y permanentes y bucle de retroalimentación. Clave cargada. Entrega real comprobada: ZH10 acreditado. Sin un rebote ni una queja reales |
| Remitente de Natalia | `turnos@natalia-frutos.cita-suite.com.ar`, verificado en Zoho el 21 de noviembre (clave `1c7a82a013574`, agente `agent_1`), con sus dos registros en Cloudflare, y registrado en producción sin dirección de respuesta: su consultorio ya envía comprobantes y recordatorios. Todavía no se probó con correos reales ([paso 0 de la entrega](plans/entrega-natalia-20261121.md)) |
| Remitente de Consultorio Ramirez | `turnos@ramirez.cita-suite.com.ar`, verificado en Zoho el 9 de noviembre, con sus dos registros en Cloudflare, y registrado en producción. Es el único consultorio que envía. Su primer correo real, el comprobante de un turno sintético, quedó entregado a la casilla de pruebas el 10 de noviembre a las 00:13 UTC |
| Mercado Pago | Producción completa desde el 18 de noviembre: `MP_ENVIRONMENT=production` y `MP_SUBSCRIPTION_AMOUNT_ARS=90000` son variables versionadas de `apps/web/wrangler.jsonc`, y Juan cargó ese día el token productivo (`MP_ACCESS_TOKEN`, secreto; «Success! Uploaded secret»). La clave de los avisos es la correcta. Cada suscripción cobra de verdad. Acceso provisorio de un día y precio fijo por consultorio desde las 15:57. El consultorio sintético `aa20ce53-…` tiene un precio propio de 15 pesos para la prueba con dinero real: Mercado Pago rechazó 10 pesos con un 400 y aceptó 15. El webhook de la aplicación «Cita Suite» apunta a `https://app.cita-suite.com.ar/api/mercadopago/webhook`, para producción y para prueba. Detalle: [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md) |

## Código que difiere de producción

El chequeo compara esta lista con `git diff --name-status <produccion_revision> HEAD` sobre el código (`apps`, `packages`, `scripts`, `supabase` y los archivos de configuración de la raíz, sin `apps/web/output`). Tiene que coincidir exactamente.

```codigo-distinto-de-produccion
```

Hoy la lista está vacía: el código de `main` es el publicado el 18 de noviembre a las 23:47 hora argentina, incluidas las herramientas locales de lectura `scripts/diagnose-signup.mjs` y la auditoría de Mercado Pago.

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
