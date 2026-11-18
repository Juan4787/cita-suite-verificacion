# Mercado Pago — Suscripciones de Cita Suite

Guía operativa: cómo funciona, cómo se configura, cómo se prueba, cómo se sale a producción y cómo se diagnostica. Escrita en julio de 2026 y **rehecha el 18 de noviembre de 2026** tras la auditoría y la prueba de punta a punta en producción. Hallazgos, evidencia y punto exacto: [plan, registro y traspaso](plans/cobros-mercadopago-20261118.md).

> **Estado:** todo lo de esta guía está publicado desde el 18 de noviembre (14:02 y 15:57 hora argentina), con el token productivo cargado: **cada suscripción cobra de verdad**. Qué sirve producción: `docs/ESTADO-VIGENTE.md`.

## Modelo

- **La base (Supabase) es la única fuente de verdad del acceso.** El estado comercial sale de `business_subscriptions` (`paid_until` → `grace_until` → `restricted_until`), nunca de preguntarle a Mercado Pago en tiempo real.
- **Mercado Pago sólo emite cobros.** Cada cobro aprobado se acredita por tres caminos independientes e idempotentes, con la clave `mp:payment:{payment_id}` en `access_grants`:
  1. **Aviso** `POST /api/mercadopago/webhook`: firma HMAC y marca de tiempo de hasta 24 horas.
  2. **Retorno** desde la página de pago (`/odonto/pago/procesando?mp=retorno`, y también `?mp=retorno` en la página de suscripción): consulta activa a Mercado Pago; el redirect nunca acredita solo.
  3. **Conciliación** cada 6 horas (programador `cita-suite-scheduler`; también «Conciliar ahora» en el panel maestro): cura cualquier cobro que los otros dos hayan perdido, incluido el último de una suscripción recién cancelada.

  Hasta el 18 de noviembre los caminos 2 y 3 nunca acreditaron nada: la búsqueda de cobros pedía 50 resultados y Mercado Pago acepta como máximo 15 (hallazgo C3). Ahora pagina de a 15.
- **Un mes calendario por cobro.** Mercado Pago debita el mismo día de cada mes. Cada cobro automático suma un mes sobre el mayor entre el vencimiento actual y ahora más 3 días, con 10 días de gracia (migración `20261118010000`; reglas en [`business-access-subscription-system.md`](business-access-subscription-system.md#cobros-automáticos-de-mercado-pago)). Con los 30 días de antes, el acceso vencía antes del débito en 5 de cada 12 meses.
- **Acceso provisorio** (Juan, 18-nov-2026). Cuando una suscripción recién creada queda autorizada, el consultorio puede operar un día mientras Mercado Pago procesa el primer cobro, que tarda hasta una hora:
  - lo da cualquiera de los tres caminos que vea primero la autorización, una sola vez por suscripción (clave `mp:provisional:{preapproval_id}`), y sólo si la suscripción se creó hace 24 horas o menos;
  - es la operación `provisional_access` de `grant_business_access`: lleva el vencimiento a ahora más un día, sin gracia, y no suma. El primer cobro parte de ahora más 3 días, así que no se acumulan;
  - no se asienta si no daría nada: consultorio permanente, pausado o archivado por el administrador, acceso que ya cubre ese día, o un provisorio anterior sin un cobro automático acreditado después. Así, cancelar antes del primer cobro y volver a suscribirse no da más días;
  - las pantallas lo muestran como acceso provisorio, nunca como pago acreditado.
- **Precio fijo de quien contrató** (Juan, 18-nov-2026). Quien contrató a un precio lo conserva para siempre, y un precio nuevo se aplica sólo a quien nunca contrató:
  - las suscripciones existentes conservan su monto en Mercado Pago, porque la app nunca lo modifica, y la acreditación no compara el cobro con el precio general;
  - el primer cobro automático mensual guarda el precio del consultorio en `business_subscriptions.mp_price_ars`. Si cancela y vuelve a suscribirse, la nueva suscripción usa ese precio;
  - «contratar» es tener al menos un cobro automático acreditado: una suscripción autorizada cuyo primer cobro nunca se aprobó no fija precio;
  - un pago registrado a mano por el panel maestro no fija precio;
  - si el precio general bajara, quien contrató a uno más alto también lo conserva: es la regla literal de Juan.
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

- **En la página de pago hay que usar exactamente el correo enviado como pagador.** Pagando con tarjeta sin cuenta y otro correo, Mercado Pago rechaza con «Tu e-mail no coincide con el de la suscripción… contactá al vendedor». Con otra cuenta de Mercado Pago abierta, deja el botón «Confirmar» bloqueado sin explicar por qué. Por eso el formulario pide el correo de la cuenta de Mercado Pago **vacío y obligatorio**: desde el 18 de noviembre ya no propone el de ingreso, porque ese día se avanzó dos veces con él sin querer. Si queda una solicitud pendiente, la página dice para qué correo es.
- **Al crear la suscripción, Mercado Pago rechaza** con «User bad request» un correo con «+» o de un dominio sin correo (`example.com`). La app no acepta un «+» y, si Mercado Pago rechaza el correo, lo dice con claridad, sin pedir que se reintente.
- **Cada rechazo se clasifica** (`mpRejectionKind`): pagador no reconocido, pagador que es la cuenta que cobra, monto, credenciales u otro. La pantalla lo explica y conserva el correo escrito. El registro del Worker guarda la categoría y los códigos de `cause` de Mercado Pago, nunca su texto, que puede traer el correo del pagador.
- **La suscripción de Cita Suite se crea por la API, con el correo del pagador**, y Nutri Track usa un plan (`preapproval_plan`) cuyo enlace no valida el correo antes de la página de pago. Con la cuenta dueña de las dos aplicaciones, Juan pudo suscribirse a Nutri Track, y Mercado Pago rechazó crear la de Cita Suite con ese correo (plan, sección 10).

## Cómo probar

- **Las credenciales `TEST-` de la cuenta real no completan ningún pago de suscripción:**
  - con un pagador real, Mercado Pago rechaza «por motivos de seguridad»;
  - con un comprador de prueba, rechaza con «Una de las partes con la que intentás hacer el pago es de prueba».

  Para suscripciones, las dos partes tienen que ser usuarios de prueba, un vendedor y un comprador (skill `mp-test-setup` del complemento de Mercado Pago). Lo que sí se puede probar con las credenciales `TEST-`: crear la suscripción, la página de pago, los avisos y su firma, el rechazo de un cobro y la cancelación.
- **Tarjetas de prueba de Argentina** (skill `mp-test-cards`): Mastercard 5031 7557 3453 0604, Visa 4509 9535 6623 3704, vencimiento 11/30, código 123 y DNI 12345678. El nombre del titular decide el resultado: «APRO» aprueba, «OTHE» rechaza y «FUND» falla por fondos insuficientes.
- **Prueba de punta a punta en producción** (sección 5 del plan): `node scripts/mercadopago-e2e.mjs` con sus subcomandos. Escribe en producción sólo con `--produccion`, y las contraseñas quedan en `~/.local/share/cita-suite/mercadopago-e2e/estado.json`.
- **Prueba con dinero real a precio simbólico** (con el token productivo cargado y la migración `20261118020000` publicada):
  1. `node scripts/mercadopago-e2e.mjs precio <pesos> --produccion` le carga un precio propio de hasta 1.000 pesos al consultorio sintético, el único al que alcanza el subcomando. Ese consultorio conserva ese precio: no es un cliente.
  2. Desde otra cuenta de Mercado Pago, suscribirse con el correo de esa cuenta y pagar con un medio de pago. Comprobar el acceso provisorio, la acreditación del mes y el retorno.
  3. Devolver el cobro desde el panel de Mercado Pago y comprobar que queda el asiento `payment_cancelled` con su alerta.
  4. Cancelar la suscripción desde la app y repetir 2 y 3 con otro medio de pago: tarjeta de crédito, de débito y dinero en cuenta. Desde la segunda vuelta no hay acceso provisorio, y es lo esperado: el consultorio conserva el mes del primer cobro, porque una devolución no quita acceso automáticamente.
  5. Al terminar: `precio --quitar --produccion` y `archivar --produccion`.
- **Pruebas automáticas:**
  - `apps/web/src/lib/server/integrations/public/mercadopago.test.ts` incluye un simulador del contrato real de la búsqueda de cobros (máximo 15 por página);
  - las de la página de suscripción, de la pantalla de retorno, del layout, del aviso y del panel maestro;
  - `supabase/tests/mp_monthly_credit_rule.sql` y `supabase/tests/mp_provisional_access_and_price.sql`.

## Salida a producción

1. ☑ Publicar las correcciones del 18-nov con la [guía de publicación](architecture/publicacion-y-reversion.md): hecho el 18 de noviembre a las 14:02 hora argentina, versión `f592843a`. Antes de instalar la app se borraron los dos secretos que pasaron a variables (`MP_ENVIRONMENT` y `MP_SUBSCRIPTION_AMOUNT_ARS`); la publicación se niega a instalar si quedan.
   - ☑ Publicar el acceso provisorio y el precio fijo (migración `20261118020000`): hecho el 18 de noviembre a las 15:57, versión `cb46bffc`.
2. ☑ **Juan carga el token productivo** (hecho el 18 de noviembre):
   - en https://www.mercadopago.com.ar/developers/panel/app → Cita Suite → «Credenciales de producción», copia el «Access Token»;
   - en `apps/web`, corre `npx wrangler secret put MP_ACCESS_TOKEN --name app` y lo pega.
3. ☐ En el panel maestro, la tarjeta «Mercado Pago» tiene que mostrar: «Producción», «$ 90.000 por mes», «Productivo o de usuario (APP_USR-)» y «Clave de los avisos: Cargada».
4. ☑ Las 4 solicitudes pendientes de prueba de julio: la conciliación de las 18:17 UTC del 18 de noviembre, todavía con el token de prueba, las canceló por tener más de 7 días. Sus avisos de cancelación quedaron con atención y se resuelven desde el panel.
5. ☐ **Un pago real chico de punta a punta**, a precio simbólico y con varios medios de pago, con el procedimiento de «Cómo probar». Comprobar:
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
| «Confirmar» bloqueado en la página de pago, sin mensaje | La cuenta de Mercado Pago abierta no es la del correo de la suscripción | Volver a activar escribiendo el correo de la cuenta con la que se va a pagar |
| «Tu e-mail no coincide con el de la suscripción» en la página de pago | Se pagó con otra cuenta que la del correo escrito | Volver a suscribirse escribiendo el correo de la cuenta con la que se va a pagar |
| «Por motivos de seguridad, tu pago fue rechazado» con credenciales de prueba | Pagador real contra credenciales `TEST-` | Ver «Cómo probar» |
| Pago aprobado y acceso bloqueado | Bloqueo manual o consultorio archivado (comportamiento diseñado) | Evento con atención; habilitar desde el panel maestro |
| Cliente pagó y no se acreditó | Aviso perdido y retorno antes del cobro (el primer cobro tarda hasta una hora) | «Conciliar ahora» en el panel maestro; la clave idempotente evita duplicar |
| Evento «Mercado Pago no encuentra la suscripción» | Solicitud de otro entorno (prueba o producción) o borrada | Se deja de revisar sola; resolver el evento |
| Evento «Mercado Pago no pudo cobrar la cuota» | Tarjeta rechazada; Mercado Pago reintenta 10 días | El consultorio actualiza su medio de pago en Mercado Pago |
| Mercado Pago deshabilitó la URL del aviso | Muchos errores seguidos | Panel de Mercado Pago → Webhooks; reactivar tras corregir |

## Decisiones de producto registradas

- **90.000 pesos por mes** (Juan, 18-nov-2026; antes 50.000), con cobro recurrente automático: suscripción sin plan, con pago pendiente.
- **Precio fijo de quien contrató** (Juan, 18-nov-2026, literal): «Cuando haya alguien con una suscripcion al precio A y se cambie al precio B, las personas que ya estaban con el precio A, siguen con el precio A para siempre. El precio B aplica para personas que nunca contrataron la suscripcion anterior». Cómo se cumple: sección «Modelo».
- **Acceso provisorio de un día** al quedar autorizada la suscripción (Juan, 18-nov-2026: «P2 SI»).
- **Natalia** tiene una suscripción anual que paga por transferencia (Juan, 18-nov-2026): su acceso es manual.
- **Plan pagado aparte, sin Mercado Pago** (Juan, 18-nov-2026: «si ocultalo»). Mientras un consultorio tenga un acceso manual vigente, como el año de Natalia, «Configuración → Suscripción» no ofrece Mercado Pago: muestra hasta cuándo está pago. La acción de suscribirse también se niega, por si queda una página vieja abierta. Al vencer el plan, vuelve a ofrecerse. Una suscripción de Mercado Pago que ya exista se sigue mostrando, para poder gestionarla o cancelarla. Publicado el 18 de noviembre a las 18:27.
- Redirect a la página de pago de Mercado Pago (`init_point`), sin pago embebido.
- Sin `excluded_payment_methods` ni `excluded_payment_types`: Mercado Pago muestra los medios habilitados.
- Sin prueba gratuita: los períodos de cortesía se dan a mano desde el panel maestro.
- Un mes calendario por cobro automático y 10 días de gracia. Los accesos manuales conservan sus reglas.
- Reembolsos, contracargos y disputas no tocan el acceso automáticamente: alerta y decisión manual.
