# Mercado Pago — Suscripciones de Cita Suite

Guía operativa: cómo funciona, cómo se configura, cómo se prueba, cómo se sale a producción y cómo se diagnostica. Escrita en julio de 2026 y **rehecha el 18 de noviembre de 2026** tras la auditoría y la prueba de punta a punta en producción. Hallazgos, evidencia y punto exacto: [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md).

> **Estado:** estas reglas están en `main`. Hasta la publicación de las correcciones del 18 de noviembre, producción sirve la versión anterior, con credenciales de prueba de Mercado Pago. Qué sirve producción: `docs/ESTADO-VIGENTE.md`.

## Modelo

- **La base (Supabase) es la única fuente de verdad del acceso.** El estado comercial sale de `business_subscriptions` (`paid_until` → `grace_until` → `restricted_until`), nunca de preguntarle a Mercado Pago en tiempo real.
- **Mercado Pago sólo emite cobros.** Cada cobro aprobado se acredita por tres caminos independientes e idempotentes, con la clave `mp:payment:{payment_id}` en `access_grants`:
  1. **Aviso** `POST /api/mercadopago/webhook`: firma HMAC y marca de tiempo de hasta 24 horas.
  2. **Retorno** desde la página de pago (`/odonto/pago/procesando?mp=retorno`, y también `?mp=retorno` en la página de suscripción): consulta activa a Mercado Pago; el redirect nunca acredita solo.
  3. **Conciliación** cada 6 horas (programador `cita-suite-scheduler`; también «Conciliar ahora» en el panel maestro): cura cualquier cobro que los otros dos hayan perdido, incluido el último de una suscripción recién cancelada.

  Hasta el 18 de noviembre los caminos 2 y 3 nunca acreditaron nada: la búsqueda de cobros pedía 50 resultados y Mercado Pago acepta como máximo 15 (hallazgo C3). Ahora pagina de a 15.
- **Un mes calendario por cobro.** Mercado Pago debita el mismo día de cada mes. Cada cobro automático suma un mes sobre el mayor entre el vencimiento actual y ahora más 3 días, con 10 días de gracia (migración `20261118010000`; reglas en [`business-access-subscription-system.md`](business-access-subscription-system.md#cobros-automáticos-de-mercado-pago)). Con los 30 días de antes, el acceso vencía antes del débito en 5 de cada 12 meses.
- **Sólo se acredita un pago en pesos de una suscripción conocida del consultorio.** Un pago de suscripción trae `point_of_interaction.type = "SUBSCRIPTIONS"` y `transaction_data.subscription_id`. Un pago aprobado sin eso, o de otra moneda, queda como evento con atención y no se acredita.
- **Lo manual siempre gana.** Un cobro automático acredita tiempo, pero no rehabilita un consultorio deshabilitado, no lo desarchiva y no pisa la nota del administrador. Si un cobro queda acreditado con el consultorio bloqueado, el evento pide atención.
- **Reembolsos, contracargos y disputas:**
  - reembolsos y contracargos quedan como asiento en el historial (`payment_cancelled`) con alerta; los cura también la conciliación;
  - un reembolso parcial o una disputa abierta («en mediación») dejan una alerta;
  - el acceso no se toca automáticamente: es una decisión de producto.
- **Cobro rechazado.**
  - Cada suscripción guarda su último cobro (`mp_subscriptions.last_charge_*`).
  - Un cobro rechazado deja una alerta por cuota, mientras siga sin resolver.
  - La página de suscripción le avisa al consultorio que actualice su medio de pago.
  - Mercado Pago reintenta hasta 4 veces en 10 días y, tras 3 cuotas rechazadas, cancela la suscripción. Esa cancelación la ve la conciliación: Mercado Pago no manda aviso.

## Piezas

- **Lógica:** `apps/web/src/lib/server/integrations/public/mercadopago.ts`.
- **Firma:** `apps/web/src/lib/server/platform/hmac.ts`, compartido con WhatsApp.
- **Aviso:** `apps/web/src/routes/api/mercadopago/webhook/`.
- **Página de suscripción:** `/odonto/configuracion/suscripcion`. Allí el consultorio escribe el correo de su cuenta de Mercado Pago, ve su suscripción y su último cobro, y cancela, con confirmación.
- **Pantalla de retorno:** `/odonto/pago/procesando`.
- **Pantalla de bloqueo:** formulario de suscripción en `apps/web/src/routes/odonto/+layout.svelte`.
- **Conciliación:** categoría `commercial` del mantenimiento del programador (`apps/web/src/lib/server/integrations/public/scheduled-jobs.ts`), a las 00:17, 06:17, 12:17 y 18:17 UTC, con presupuesto. Además, cancela en Mercado Pago las solicitudes pendientes de más de 7 días y deja de revisar las que Mercado Pago no encuentra (estado `not_found`, con una alerta).
- **Panel maestro**, tarjeta «Mercado Pago»:
  - entorno, precio, tipo de token (`TEST-` o `APP_USR-`), si hay clave de avisos y el último aviso recibido, sin mostrar secretos;
  - «Conciliar ahora»;
  - los eventos que piden atención, con «Marcar como resuelto».
- **Migraciones:**
  - `20260704120000`, `20260704130000` y `20260705150000`: tablas, función de acreditación y borrado restringido;
  - `20261021010000`: retención de avisos;
  - `20261021060000`: privilegios;
  - `20261118010000`: un mes calendario, gracia de 10 días, eventos resueltos y último cobro.
- **Herramientas de auditoría y prueba**, que no se instalan en ningún Worker:
  - `scripts/mercadopago-production-audit.mjs`: lectura de producción, sólo conteos;
  - `scripts/mercadopago-e2e.mjs`: prueba de punta a punta;
  - `apps/web/scripts/mercadopago-e2e-navegador.mjs`: navegador de esa prueba.

## Configuración

| Valor | Dónde | Nota |
|---|---|---|
| `MP_ACCESS_TOKEN` | Secreto del Worker `app` | Token de la aplicación **Cita Suite** (6430070537499696). En producción, el de «Credenciales de producción». Lo carga Juan: nunca pasa por el chat ni por el repositorio. El `.env` local tiene las credenciales de prueba (`TEST-`). |
| `MP_WEBHOOK_SECRET` | Secreto del Worker `app` y `.env` local | Clave secreta de «Webhooks → Configurar notificaciones». Es una sola por aplicación: la del Worker, la del `.env` y la del panel coinciden (comprobado el 18-nov-2026). |
| `MP_ENVIRONMENT` | Variable versionada en `apps/web/wrangler.jsonc` | `production`. Hasta el 18-nov era un secreto ilegible con el valor `test`. |
| `MP_SUBSCRIPTION_AMOUNT_ARS` | Variable versionada en `apps/web/wrangler.jsonc` | `90000`, decidido por Juan el 18-nov-2026. Si falta o es inválida, el código usa 90000. Cambiar el precio no cambia las suscripciones existentes, que conservan su monto en Mercado Pago. |

- **La publicación de producción se niega a instalar si:**
  - falta `MP_ACCESS_TOKEN` o `MP_WEBHOOK_SECRET`;
  - las variables no dicen `production` y un precio entero positivo;
  - siguen existiendo secretos con el nombre de una variable (`scripts/lib/production-deploy.mjs`).
- **Webhook de la aplicación** (configurado con el conector de Mercado Pago el 18-nov-2026):
  - dirección: `https://app.cita-suite.com.ar/api/mercadopago/webhook`, para producción y para prueba;
  - tópicos: `payment`, `subscription_preapproval` y `subscription_authorized_payment` (en el panel, «Pagos» y «Planes y suscripciones»; Mercado Pago suma solo `subscription_preapproval_plan`).

  Hasta ese día la dirección de producción estaba vacía. Mientras la dirección de prueba apunte a producción, un aviso del entorno de prueba llega a producción y queda como evento con atención: conviene apuntarla a un entorno de prueba cuando exista.

## El correo del pagador

Medido el 18 de noviembre de 2026 contra Mercado Pago:

- **En la página de pago hay que usar exactamente el correo enviado como pagador.** Con otro, Mercado Pago rechaza con «Tu e-mail no coincide con el de la suscripción… contactá al vendedor». Por eso el formulario de suscripción pide el correo de la cuenta de Mercado Pago (propone el de ingreso) y explica que hay que usar ese mismo.
- **Al crear la suscripción, Mercado Pago rechaza** con «User bad request» un correo con «+» o de un dominio sin correo (`example.com`). La app no acepta un «+» y, si Mercado Pago rechaza el correo, lo dice con claridad, sin pedir que se reintente.

## Cómo probar

- **Las credenciales `TEST-` de la cuenta real no completan ningún pago de suscripción:**
  - con un pagador real, Mercado Pago rechaza «por motivos de seguridad»;
  - con un comprador de prueba, rechaza con «Una de las partes con la que intentás hacer el pago es de prueba».

  Para suscripciones, las dos partes tienen que ser usuarios de prueba, un vendedor y un comprador (skill `mp-test-setup` del complemento de Mercado Pago). Lo que sí se puede probar con las credenciales `TEST-`: crear la suscripción, la página de pago, los avisos y su firma, el rechazo de un cobro y la cancelación.
- **Tarjetas de prueba de Argentina** (skill `mp-test-cards`): Mastercard 5031 7557 3453 0604, Visa 4509 9535 6623 3704, vencimiento 11/30, código 123 y DNI 12345678. El nombre del titular decide el resultado: «APRO» aprueba, «OTHE» rechaza y «FUND» falla por fondos insuficientes.
- **Prueba de punta a punta en producción** (sección 5 del plan): `node scripts/mercadopago-e2e.mjs` con sus subcomandos. Escribe en producción sólo con `--produccion`, y las contraseñas quedan en `~/.local/share/cita-suite/mercadopago-e2e/estado.json`.
- **Pruebas automáticas:**
  - `apps/web/src/lib/server/integrations/public/mercadopago.test.ts` incluye un simulador del contrato real de la búsqueda de cobros (máximo 15 por página);
  - las de la página de suscripción, del aviso, del panel maestro y `supabase/tests/mp_monthly_credit_rule.sql`.

## Salida a producción

1. ☐ Publicar las correcciones del 18-nov con la [guía de publicación](architecture/publicacion-y-reversion.md). Antes de instalar la app hay que borrar los dos secretos que pasaron a variables:
   - `npx wrangler secret delete MP_ENVIRONMENT --name app`
   - `npx wrangler secret delete MP_SUBSCRIPTION_AMOUNT_ARS --name app`

   La publicación se niega a instalar si siguen.
2. ☐ **Juan carga el token productivo:**
   - en https://www.mercadopago.com.ar/developers/panel/app → Cita Suite → «Credenciales de producción», copia el «Access Token»;
   - en `apps/web`, corre `npx wrangler secret put MP_ACCESS_TOKEN --name app` y lo pega.
3. ☐ En el panel maestro, la tarjeta «Mercado Pago» tiene que mostrar: «Producción», «$ 90.000 por mes», «Productivo o de usuario (APP_USR-)» y «Clave de los avisos: Cargada».
4. ☐ Las 4 solicitudes pendientes de prueba de julio: la conciliación las marca `not_found`, con una alerta cada una, la primera vez que no las encuentra con el token productivo. Se resuelven desde el panel.
5. ☐ **Un pago real chico de punta a punta**, desde otra cuenta de Mercado Pago, con el correo de esa cuenta en el formulario. Comprobar:
   - la acreditación;
   - el retorno;
   - la conciliación;
   - la cancelación;
   - el reembolso desde el panel de Mercado Pago, que tiene que quedar asentado.
6. ☐ Primera semana: mirar la tarjeta «Mercado Pago» del panel maestro y el panel de notificaciones de Mercado Pago, que permite reenviar avisos fallidos.

## Diagnóstico rápido

| Síntoma | Causa probable | Dónde mirar |
|---|---|---|
| Todos los avisos dan 401 | `MP_WEBHOOK_SECRET` ausente o distinto de la clave del panel | Registros del Worker («Webhook MP rechazado por firma inválida»), que no se guardan en la base; panel de notificaciones de Mercado Pago. Comprobación sin ver la clave: `node scripts/mercadopago-e2e.mjs firma --produccion` |
| «Mercado Pago no aceptó «…» como correo del pagador» | Correo con «+», de un dominio sin correo, o asociado a otro país | Pedir el correo exacto de la cuenta de Mercado Pago del consultorio |
| «Tu e-mail no coincide con el de la suscripción» en la página de pago | Se pagó con otra cuenta que la del correo escrito | Volver a suscribirse escribiendo el correo de la cuenta con la que se va a pagar |
| «Por motivos de seguridad, tu pago fue rechazado» con credenciales de prueba | Pagador real contra credenciales `TEST-` | Ver «Cómo probar» |
| Pago aprobado y acceso bloqueado | Bloqueo manual o consultorio archivado (comportamiento diseñado) | Evento con atención; habilitar desde el panel maestro |
| Cliente pagó y no se acreditó | Aviso perdido y retorno antes del cobro (el primer cobro tarda hasta una hora) | «Conciliar ahora» en el panel maestro; la clave idempotente evita duplicar |
| Evento «Mercado Pago no encuentra la suscripción» | Solicitud de otro entorno (prueba o producción) o borrada | Se deja de revisar sola; resolver el evento |
| Evento «Mercado Pago no pudo cobrar la cuota» | Tarjeta rechazada; Mercado Pago reintenta 10 días | El consultorio actualiza su medio de pago en Mercado Pago |
| Mercado Pago deshabilitó la URL del aviso | Muchos errores seguidos | Panel de Mercado Pago → Webhooks; reactivar tras corregir |

## Decisiones de producto registradas

- **90.000 pesos por mes** (Juan, 18-nov-2026; antes 50.000), con cobro recurrente automático: suscripción sin plan, con pago pendiente.
- Redirect a la página de pago de Mercado Pago (`init_point`), sin pago embebido.
- Sin `excluded_payment_methods` ni `excluded_payment_types`: Mercado Pago muestra los medios habilitados.
- Sin prueba gratuita: los períodos de cortesía se dan a mano desde el panel maestro.
- Un mes calendario por cobro automático y 10 días de gracia. Los accesos manuales conservan sus reglas.
- Reembolsos, contracargos y disputas no tocan el acceso automáticamente: alerta y decisión manual.
