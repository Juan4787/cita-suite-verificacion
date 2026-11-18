# Cobros automáticos con Mercado Pago (18 de noviembre de 2026)

Plan, registro y traspaso de esta tarea, en un solo documento. El traspaso del final se actualiza mientras se trabaja.

## 1. Pedido de Juan

Literal, 18 de noviembre de 2026:

> activa las skills de mercado pago y auditame de forma exhaustiva la funcion de cobros automaticos con mercado pago

Después de la primera auditoría, con una captura del panel de Mercado Pago («Configurar notificaciones Webhooks», pestaña «Modo productivo»):

> autorizo las lecturas de producción de la auditoría. "Si querés, te armo una regla de permisos para que el control no las vuelva a frenar." si. Si tambien hace la prueba de punta a punta. "confirmar en Cloudflare las credenciales de producción." confirmalo.
> Tambien autorizo a corregir todos los problemas que encontraste, pero primero termina la auditoria con un rigor extremo. Tambien te dejo una decision tomada, el nuevo precio deja de ser 50.000 y pasa a ser 90.000 pesos argentinos por mes

## 2. Decisiones y autorizaciones de Juan

- **Precio:** 90.000 pesos argentinos por mes (antes 50.000). Aplica a las suscripciones nuevas; las existentes conservan su monto en Mercado Pago hasta que se actualice cada una (hoy no hay ninguna suscripción real: ver 3.2).
- **Autorizado:** lecturas de producción para la auditoría; una regla de permisos para que el control no las frene; la prueba de punta a punta; confirmar en Cloudflare las credenciales de producción; corregir todos los problemas encontrados, **después** de terminar la auditoría con rigor extremo.
- **No autorizado todavía:** publicar en producción. Se pide aparte, con «publicalo» (memoria del proyecto).
- **Pendientes de decisión de Juan** (no son errores):
  - P1: Natalia ve el botón «Activar suscripción con Mercado Pago» aunque la app se vendió con pago único;
  - P2: un acceso provisorio al quedar autorizada la suscripción, porque la primera cuota tarda hasta una hora;
  - P3: qué hacer con las suscripciones existentes al cambiar el precio (hoy no hay ninguna).

## 3. Auditoría

### 3.1 Método

- Skills del complemento oficial de Mercado Pago 4.2.0: `mp-connect`, `mp-review`, `mp-webhooks` y `mp-test-cards`. El conector se conectó con la cuenta dueña de la aplicación «Cita Suite» (6430070537499696).
- Lectura completa del código: módulo `apps/web/src/lib/server/integrations/public/mercadopago.ts`, receptor del webhook, firma (`platform/hmac.ts`), páginas de suscripción y de retorno, panel maestro, conciliación y programador, cálculo del acceso comercial y cabecera, formularios entre sitios, límites de intentos y migraciones `20260704120000`, `20260704130000`, `20260705150000`, `20261021010000` y `20261021060000`.
- Documentación oficial de Mercado Pago, por el conector: webhooks de Suscripciones (leída completa salvo los ejemplos en otros lenguajes), tópicos de suscripciones, lógica de reintentos y suscripciones con pago pendiente.
- Pruebas locales: 8 archivos y **144 de 144 casos** aprobados, en serie.
- Simulación exacta de la fórmula de acreditación durante un año.
- Lecturas de producción, autorizadas: `node scripts/mercadopago-production-audit.mjs --puerto 6543`, una transacción `read only` que sólo imprime conteos, fechas y comprobaciones de esquema; con `--entorno-local` además consulta en Mercado Pago, con el token del `.env` local, las suscripciones registradas en producción.
- Cloudflare: `npx wrangler secret list --name app` (nombres de los secretos, sin valores).

### 3.2 Estado de producción (18 de noviembre, mañana)

- **El webhook productivo no tiene dirección.** Captura de Juan: «URL de producción» vacía (0 de 256), con «Planes y suscripciones» y «Pagos (legacy)» marcados. El historial oficial de avisos de la aplicación está vacío y `mp_webhook_events` tiene **0 filas** en toda su historia.
- **Producción funciona con credenciales de PRUEBA de Mercado Pago.**
  - En la base hay 8 suscripciones de julio: 4 «pending» del 7 y 4 «cancelled» del 10, todas de 50.000 ARS.
  - El token de prueba del `.env` local (`TEST-`) las encuentra a las 8 (HTTP 200, mismo estado).
  - El token de producción también las encuentra: la conciliación de las 06:17 UTC del 18 sincronizó las 4 pendientes, reemplazó su contenido por la respuesta nueva y no dejó ningún error.
  - Los recursos de prueba no son visibles con credenciales productivas, así que el token cargado en el Worker es del entorno de prueba.
  - Consecuencia: ningún consultorio real puede suscribirse; la página de pago que se abre es de prueba.
- **Los valores de Mercado Pago son secretos ilegibles.** `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `MP_ENVIRONMENT` y `MP_SUBSCRIPTION_AMOUNT_ARS` están cargados como secretos del Worker `app` (29 secretos en total). Nadie puede leer el entorno ni el precio vigentes.
- **Ningún cobro acreditado:** 0 asientos de `access_grants` con fuente `mercado_pago`.
- **Las 4 pendientes de julio** pertenecen a 2 consultorios hoy activos y a 2 archivados. Al pasar a credenciales productivas, Mercado Pago dejará de encontrarlas (hallazgo M3).
- **Esquema correcto:**
  - las 5 migraciones de Mercado Pago están aplicadas;
  - la función de acreditación tiene la gracia de 5 días;
  - RLS activa, sin políticas y sin privilegios para `anon` ni `authenticated`;
  - un consultorio con suscripciones no se puede borrar (restricción `r`);
  - la retención de avisos está programada y activa (`53 4 * * *`).
- **La conciliación cada 6 horas corre:** la de las 06:17 UTC del 18 sincronizó las pendientes.
- 25 consultorios: 9 activos (5 permanentes), 2 restringidos y 14 archivados, según el estado calculado.

### 3.3 Hallazgos

Gravedad crítica (impiden cobrar):

- **C1. Credenciales de prueba en producción** (3.2). Corrección: credenciales productivas de la aplicación Cita Suite, `MP_ENVIRONMENT=production`, la clave secreta productiva del webhook y el precio de 90.000. Juan carga el token y la clave secreta él mismo: no pasan por el chat.
- **C2. Webhook productivo sin dirección** (3.2). Corrección: `https://app.cita-suite.com.ar/api/mercadopago/webhook` con los tópicos `payment`, `subscription_preapproval` y `subscription_authorized_payment`.

Gravedad alta:

- **A1. Nunca se probó de punta a punta** contra Mercado Pago real. Quedan sin verificar:
  - si los avisos de suscripción llegan firmados: la documentación de Argentina dice que la configuración por «Tus integraciones» no está disponible para Suscripciones y a la vez lista sus tópicos ahí;
  - si los pagos de la suscripción traen la referencia del consultorio;
  - si el correo del pagador tiene que coincidir con la cuenta de Mercado Pago que autoriza;
  - si un reintento de aviso conserva la firma original.
- **A2. Gracia de 5 días contra 10 días de reintentos** de Mercado Pago (documentación oficial: hasta 4 reintentos en 10 días, y cancelación tras 3 cuotas rechazadas). `20260704130000_mp_billing_hardening.sql:173`. Si la tarjeta se recupera entre el día 6 y el 10, el consultorio queda restringido de 1 a 5 días, con la reserva pública cerrada, y no puede volver a suscribirse porque la suscripción sigue autorizada.
- **A3. 30 días fijos por cobro mensual.** `mercadopago.ts:12`, función `grant_business_access`. La cabecera (`commercial-access.ts:234-240`, `+layout.svelte:407-417`) no mira si hay suscripción automática. Simulado: un suscripto puntual ve «La suscripción vence… Regularizá el pago» en 9 de 12 meses y «La suscripción está vencida» en 5 de 12.

Gravedad media:

- **M1.** La alerta de doble débito se emite una sola vez por consultorio en toda su historia (`mercadopago.ts:501`, `logMpWebhookEventOnce`). Los eventos con atención se conservan para siempre y nada los resuelve.
- **M2.** Los eventos que piden atención no se pueden marcar como resueltos; el panel maestro muestra los últimos 20.
- **M3.** Bloqueo permanente al suscribirse si una solicitud pendiente ya no existe en Mercado Pago (`suscripcion/+page.server.ts:277-282`). Con las 4 pendientes de julio, se dispara al pasar a credenciales productivas.
- **M4.** La firma tolera 10 minutos (`mercadopago.ts:19`) y Mercado Pago reintenta cada 15. Si el reintento conserva la marca de tiempo, se rechaza.
- **M5.** «Suscripción activada» según el acceso y no según la suscripción (`procesando/+page.server.ts:49`, `+page.svelte:32-33`); «unos segundos» contra «hasta una hora» (`+page.svelte:57`).
- **M6.** Un cobro mensual rechazado no avisa a nadie (`mercadopago.ts:737-743`).
- **M7.** La publicación de producción no exige ninguna clave de Mercado Pago (`scripts/lib/production-deploy.mjs`, `PRODUCTION_APP_SECRETS`).
- **M8.** El entorno y el precio están guardados como secretos: no se pueden auditar ni versionar.

Gravedad baja:

- **B1.** Si falla guardar el vínculo suscripción–consultorio, igual se redirige a pagar.
- **B2.** La búsqueda de cobros trae 50 sin orden ni paginación.
- **B3.** No se controla monto ni moneda antes de acreditar.
- **B4.** No se registran reembolsos parciales ni disputas; la conciliación no detecta reembolsos.
- **B5.** Textos de la página de suscripción:
  - «Activá… más abajo» aunque la suscripción esté activa;
  - cancelación sin confirmación;
  - «pausó por cobros fallidos», cuando Mercado Pago cancela;
  - pagos mostrados como «Cambio registrado».
- **B6.** `docs/mercadopago-suscripciones.md` desactualizada:
  - rutas viejas;
  - webhook en `workers.dev`;
  - ruta del chequeo previo;
  - página de retorno.

### 3.4 Lo verificado como correcto

- Firma HMAC según el manifiesto oficial, con comparación de tiempo constante; sin clave secreta se rechaza todo.
- El cuerpo se lee sólo con firma válida y con tope.
- El estado real se consulta a Mercado Pago, y un pago no se acredita dos veces por ninguno de los tres caminos.
- Protecciones contra doble débito, permisos por rol y formularios desde otros sitios.
- Tópicos correctos y retorno con HTTPS y dominio oficial.
- Del piso de seguridad de la skill, 8 de 9 controles aprobados en el código; el noveno (credenciales de producción) **falla**: C1.
- La lista oficial de calidad responde «Product not homologable»: Suscripciones no tiene homologación.

## 4. Plan

1. **Terminar la auditoría.** Falta la prueba de punta a punta en producción, que hoy está en modo prueba, sobre la versión publicada. Usa:
   - un consultorio sintético nuevo;
   - el comprador de prueba del `.env` y tarjetas de prueba (sin dinero real);
   - el webhook de prueba apuntando a `https://app.cita-suite.com.ar/api/mercadopago/webhook`.

   Verifica: inicio de la suscripción, página de pago, retorno, avisos y su firma, acreditación, conciliación, cancelación y firma inválida. Al terminar se cancela la suscripción y se archiva el consultorio sintético, que no se puede borrar porque el historial de accesos sólo admite agregados.
2. **Corregir** C1 a B6, con el precio de 90.000. Cada corrección lleva una prueba que falla primero.
3. **Verificar:** pruebas locales en serie, verificación en el repositorio auxiliar y una segunda prueba de punta a punta sobre la versión corregida.
4. **Publicar** con «publicalo». Juan carga el token productivo y la clave secreta productiva. Verificación final: un aviso simulado desde el panel, el precio de 90.000 y la ausencia del cartel de modo prueba.

## 5. Traspaso: punto exacto

- **Hecho:** auditoría de código, documentación oficial y lecturas de producción y de Cloudflare (3.1 y 3.2). Regla de permisos agregada en `/home/usuario/CascadeProjects/CITA SUITE/.claude/settings.local.json` (`autoMode.allow`, conserva `$defaults`).
- **Archivos nuevos de esta tarea:** `scripts/mercadopago-production-audit.mjs` y este documento.
- **Siguiente paso:** preparar la prueba de punta a punta (sección 4, punto 1).
- **Comandos para retomar:**
  - `node scripts/check-repo-sync.mjs`
  - `node scripts/mercadopago-production-audit.mjs --puerto 6543` (el 5432 no responde con ProtonVPN activo)
  - `node scripts/mercadopago-production-audit.mjs --puerto 6543 --entorno-local`
  - `cd apps/web && npx wrangler secret list --name app`
