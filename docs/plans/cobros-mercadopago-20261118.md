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
- **Publicación:** autorizada por Juan el 18 de noviembre («Publicalo») y hecha ese día a las 14:02 hora argentina (sección 7.2).
- **Respuesta de Juan del 18 de noviembre, después de la verificación** (literal):

  > Publicalo
  > P1, le vendi una suscripcion anual con pago por transferencia, no pago unico. P2 SI, damos acceso provisorio cuando la suscripción queda autorizada. Cuando haya alguien con una suscripcion al precio A y se cambie al precio B, las personas que ya estaban con el precio A, siguen con el precio A para siempre. El precio B aplica para personas que nunca contrataron la suscripcion anterior, eso dejalo documentado.
  > Sobre la prueba con dinero real, me gustaria probar con varios metodos de pago y de ninguna forma quiero estar regalando fortunas en comisiones a mercado pago, confirmame si la devolucion devuelve el 100% y en cuanto tiempo, en caso de que no lo haga, tendremos que poner un precio simbolico muy muy bajo

- **Decisiones que resultan:**
  - **P1, corregida:** Natalia tiene una suscripción **anual pagada por transferencia**, no un pago único. Su acceso es manual. Sigue abierto si se le oculta el botón de Mercado Pago mientras su año esté vigente: hoy «Configuración → Suscripción» le ofrece el plan de 90.000 por mes y podría pagar dos veces.
  - **P2, decidida: sí.** Acceso provisorio cuando la suscripción queda autorizada, mientras Mercado Pago procesa el primer cobro. En implementación (sección 8).
  - **P3, decidida: precio fijo para quien ya contrató.** Quien contrató a un precio lo conserva para siempre; un precio nuevo se aplica sólo a quien nunca contrató. Detalle y cómo se cumple: sección 8 y la [guía de Mercado Pago](../mercadopago-suscripciones.md).
  - **Prueba con dinero real:** con varios medios de pago y sin pagar comisiones de más. La forma depende de si la devolución reintegra el 100 % y en cuánto tiempo (sección 8).
- **Respuesta de Juan del 18 de noviembre, a la tarde** (literal, con las preguntas que citó):

  > "🌀 Creating the secret for the Worker "app" ✨ Success! Uploaded secret MP_ACCESS_TOKEN" .
  > "¿Publico el acceso provisorio y el precio fijo? Respondé «publicalo»." publicalo
  > "Natalia hoy ve en «Configuración → Suscripción» el plan de 90.000 por mes y el botón para activarlo, y podría pagar dos veces. ¿Le oculto esa sección mientras su año pagado por transferencia esté vigente?" si ocultalo.
  > "¿El precio simbólico es 100 pesos? No hay mínimo documentado (los ejemplos oficiales usan 10); si es muy bajo, lo vemos al crear la primera suscripción." usa el minimo que usen los ejemplos oficiales, si usan 10 pesos entonces pone 10 pesos

- **Decisiones que resultan:** token productivo cargado; segunda publicación autorizada (sección 8.7); **P1: ocultarle a Natalia la sección de Mercado Pago mientras su año pagado por transferencia esté vigente** (sección 8.8); precio simbólico de **10 pesos**, el de los ejemplos oficiales.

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

- **El webhook productivo no tenía dirección** (corregido ese mismo día: C2). Captura de Juan: «URL de producción» vacía (0 de 256), con «Planes y suscripciones» y «Pagos (legacy)» marcados. El historial oficial de avisos de la aplicación está vacío y `mp_webhook_events` tiene **0 filas** en toda su historia.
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

- **C1. Credenciales de prueba en producción** (3.2). Corrección: credenciales productivas de la aplicación Cita Suite, `MP_ENVIRONMENT=production` y el precio de 90.000. La clave secreta del webhook es una sola por aplicación y la del Worker ya es la correcta (sección 5, pasos 1 y 2): falta sólo el token productivo, que Juan carga él mismo, sin pasar por el chat.
- **C2. Webhook productivo sin dirección** (3.2). **Corregido el 18-nov** con el conector (sección 5, paso 2): `https://app.cita-suite.com.ar/api/mercadopago/webhook`, para producción y para prueba, con los tópicos `payment`, `subscription_preapproval` y `subscription_authorized_payment`. Al pasar a credenciales productivas, la dirección de prueba conviene apuntarla a un entorno de prueba: si sigue en producción, los avisos de prueba llegarían a producción y quedarían como eventos con atención.

- **C3. La búsqueda de cobros pide `limit=50` y Mercado Pago responde siempre 400** (el máximo es 15; sección 5, paso 9). `mercadopago.ts:198-205`, desde el 6 de julio. La confirmación al volver de Mercado Pago, la conciliación cada 6 horas y el asentado antes de cancelar **nunca pudieron acreditar un cobro**: sólo el aviso acredita, y el aviso productivo no tenía dirección (C2).

Gravedad alta:

- **A5. El pagador tiene que escribir en Mercado Pago exactamente el correo con el que entra a Cita Suite** (sección 5, paso 7). Con otro correo, Mercado Pago rechaza con «Tu e-mail no coincide con el de la suscripción… contactá al vendedor». La app nunca le dice qué correo usar.
- **A1. Nunca se probó de punta a punta** contra Mercado Pago real. Resuelto en parte el 18-nov (sección 5): los avisos de suscripción y de pago llegan firmados, y los pagos traen la referencia del consultorio. Falta el cobro aprobado (C1). Quedan sin verificar:
  - si los avisos de suscripción llegan firmados: la documentación de Argentina dice que la configuración por «Tus integraciones» no está disponible para Suscripciones y a la vez lista sus tópicos ahí;
  - si los pagos de la suscripción traen la referencia del consultorio;
  - si el correo del pagador tiene que coincidir con la cuenta de Mercado Pago que autoriza;
  - si un reintento de aviso conserva la firma original.
- **A2. Gracia de 5 días contra 10 días de reintentos** de Mercado Pago (documentación oficial: hasta 4 reintentos en 10 días, y cancelación tras 3 cuotas rechazadas). `20260704130000_mp_billing_hardening.sql:173`. Si la tarjeta se recupera entre el día 6 y el 10, el consultorio queda restringido de 1 a 5 días, con la reserva pública cerrada, y no puede volver a suscribirse porque la suscripción sigue autorizada.
- **A3. 30 días fijos por cobro mensual.** `mercadopago.ts:12`, función `grant_business_access`. La cabecera (`commercial-access.ts:234-240`, `+layout.svelte:407-417`) no mira si hay suscripción automática. Simulado: un suscripto puntual ve «La suscripción vence… Regularizá el pago» en 9 de 12 meses y «La suscripción está vencida» en 5 de 12.

- **A4. Un correo de dueño con «+» o de un dominio sin correo impide suscribirse para siempre.** Mercado Pago responde 400 «User bad request» al crear la suscripción (sección 5, paso 5). La app muestra «Probá de nuevo en unos minutos», que nunca va a funcionar, y registra sólo el código de estado, no el motivo (`suscripcion/+page.server.ts:399-404`).

Gravedad media:

- **M1.** La alerta de doble débito se emite una sola vez por consultorio en toda su historia (`mercadopago.ts:501`, `logMpWebhookEventOnce`). Los eventos con atención se conservan para siempre y nada los resuelve.
- **M2.** Los eventos que piden atención no se pueden marcar como resueltos; el panel maestro muestra los últimos 20.
- **M3.** Bloqueo permanente al suscribirse si una solicitud pendiente ya no existe en Mercado Pago (`suscripcion/+page.server.ts:277-282`). Con las 4 pendientes de julio, se dispara al pasar a credenciales productivas.
- **M4.** La firma tolera 10 minutos (`mercadopago.ts:19`) y Mercado Pago reintenta cada 15. Si el reintento conserva la marca de tiempo, se rechaza.
- **M5.** «Suscripción activada» según el acceso y no según la suscripción (`procesando/+page.server.ts:49`, `+page.svelte:32-33`); «unos segundos» contra «hasta una hora» (`+page.svelte:57`).
- **M6.** Un cobro mensual rechazado no avisa a nadie (`mercadopago.ts:737-743`).
- **M7.** La publicación de producción no exige ninguna clave de Mercado Pago (`scripts/lib/production-deploy.mjs`, `PRODUCTION_APP_SECRETS`).
- **M8.** El entorno y el precio están guardados como secretos: no se pueden auditar ni versionar.
- **M9.** Cuando Mercado Pago cancela una suscripción por sí mismo (tras rechazar el primer cobro) no manda aviso. La app la sigue mostrando pendiente hasta la conciliación o hasta que se vuelve a intentar suscribir.
- **M10.** La conciliación revisa cada 6 horas también las solicitudes pendientes que nadie completó: hay 4 de julio en producción. Esas solicitudes no vencen nunca.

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
- **B7.** En un consultorio que todavía no pagó, la página de suscripción dice «Vencimiento: No vence» y «Límite antes de suspensión: No vence»: `formatDateTime` usa «No vence» cuando falta la fecha (`suscripcion/+page.svelte:59-60` y 116-120). Además, el precio aparece con formatos distintos: «$ 50.000» en el bloqueo y «$ 50.000,00» en la página.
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

1. **Auditoría: terminada el 18-nov** (secciones 3 y 5). El cobro aprobado queda para después de C1, porque con las credenciales actuales ningún pago se completa.
2. **Correcciones**, cada una con una prueba que falla primero:
   - **C3 y B2:** buscar los cobros paginando de a 15 con `offset`, hasta el total y con tope de páginas, contando cada página en el presupuesto de la conciliación.
   - **A3:** cada cobro automático suma un mes calendario. Si el acceso ya venció, se suman además 2 días de margen, para que la fecha quede después del próximo débito sin acumularse. Las operaciones manuales no cambian. Con eso desaparecen los carteles «vence» y «vencida» de los meses normales: sólo aparecen si el cobro se atrasa más de un día. El texto menciona a Mercado Pago cuando el acceso viene de Mercado Pago.
   - **A2:** gracia de 10 días para los cobros automáticos, que cubre los reintentos de Mercado Pago.
   - **A4 y A5:**
     - el formulario pide el correo de la cuenta de Mercado Pago con la que se va a pagar, completado con el correo de ingreso;
     - avisa que en Mercado Pago hay que usar exactamente ese correo;
     - rechaza los correos con «+»;
     - registra el motivo que da Mercado Pago;
     - muestra un mensaje claro si Mercado Pago rechaza el correo.
   - **M1 y M2:** eventos con «resuelto» (fecha y quién), una acción «Marcar como resuelto» en el panel maestro y un panel que muestra sólo los pendientes. «Una sola vez» cuenta sólo los no resueltos. La retención conserva los que piden atención y siguen sin resolver.
   - **M3 y M10:** una solicitud pendiente que Mercado Pago ya no encuentra (404) se marca cancelada y no bloquea. La conciliación cancela en Mercado Pago las pendientes de más de 7 días y deja de revisarlas.
   - **M4:** la tolerancia de la firma pasa a 24 horas. Procesar es idempotente y siempre vuelve a consultar a Mercado Pago, así que repetir un aviso no tiene efecto.
   - **M5:** en la pantalla de retorno, el título según el estado real de la suscripción, y «puede demorar hasta una hora».
   - **M6 y M9:**
     - el último cobro de cada suscripción (estado, detalle y fecha) queda guardado;
     - un cobro rechazado genera un evento con atención, una vez por cobro;
     - la página de suscripción avisa que Mercado Pago no pudo cobrar y que hay que actualizar la tarjeta.
   - **M7 y M8:**
     - `MP_ENVIRONMENT` y `MP_SUBSCRIPTION_AMOUNT_ARS` pasan a variables versionadas en `apps/web/wrangler.jsonc`, con `production` y `90000`;
     - la publicación exige `MP_ACCESS_TOKEN` y `MP_WEBHOOK_SECRET`, además de esas dos variables con valores válidos;
     - el panel maestro muestra el entorno, el precio, el tipo de token (`TEST-` o `APP_USR-`), si hay clave de avisos y el último aviso recibido.
   - **B1:** si no se puede guardar el vínculo, se cancela la solicitud recién creada y no se manda a pagar.
   - **B3:** se acredita sólo un pago en pesos que provenga de una suscripción conocida del consultorio (`point_of_interaction.transaction_data.subscription_id`).
   - **B4:** se registran los reembolsos parciales y las disputas, y la conciliación detecta reembolsos y contracargos en la lista de cobros.
   - **B5 y B7:** textos de la página de suscripción y del historial; confirmación antes de cancelar; «Sin pago registrado» en lugar de «No vence»; un solo formato de precio.
   - **B6:** guía de Mercado Pago y documentos relacionados al día.
   - **Precio:** 90.000 en el valor por defecto del código, en la variable y en la documentación.
   - **Datos:** las 4 solicitudes pendientes de julio se cancelan en el entorno de prueba antes del cambio de credenciales.
3. **Verificar:**
   - pruebas locales en serie;
   - verificación completa en el repositorio auxiliar;
   - pantallas en las resoluciones y navegadores de `e2e/resolutions.spec.ts`.
4. **Publicar con «publicalo»,** con la secuencia de la guía de publicación:
   1. respaldo;
   2. programador sin cron;
   3. migración;
   4. borrar los dos secretos que pasan a variables;
   5. app;
   6. programador con cron.

   **Juan carga el token productivo** (`npx wrangler secret put MP_ACCESS_TOKEN --name app`, pegando el «Access Token» de «Credenciales de producción» de la aplicación Cita Suite). La clave secreta del webhook es una sola por aplicación y ya está cargada; se comprueba con el primer aviso productivo.
5. **Verificación final en producción:**
   - la página muestra 90.000, sin el cartel de modo prueba;
   - el panel maestro muestra el entorno productivo;
   - un pago real chico de punta a punta desde otra cuenta de Mercado Pago, que exige el correo de esa cuenta en el formulario: acreditación, retorno, conciliación, cancelación y reembolso desde el panel de Mercado Pago.

## 5. Prueba de punta a punta en producción en modo prueba (18 de noviembre)

Herramientas:
- `scripts/mercadopago-e2e.mjs`, que escribe en producción sólo con `--produccion`;
- `apps/web/scripts/mercadopago-e2e-navegador.mjs`, un navegador visible con perfil vacío, manejado paso a paso.

El estado privado del consultorio sintético, con correo y contraseña, está en `~/.local/share/cita-suite/mercadopago-e2e/estado.json` (permiso 600).

1. **Firma** (`firma`, `sin-firma`). Un aviso firmado con la clave del `.env` local dio HTTP 200, así que el Worker usa esa misma clave. Sin firma, con clave ajena y con firma de hace 11 minutos dieron 401.
2. **Webhook configurado con el conector** (`save_webhook`, 18-nov):
   - producción y prueba: `https://app.cita-suite.com.ar/api/mercadopago/webhook`;
   - tópicos: `payment`, `subscription_preapproval`, `subscription_authorized_payment` y, sumado solo por Mercado Pago, `subscription_preapproval_plan`;
   - el webhook existía desde el 7 de julio;
   - la clave secreta no cambió: sus 7 primeros caracteres coinciden con la del `.env` local.
3. **Consultorio sintético** `aa20ce53-03d8-442e-bd8c-7e00f81bdffa` (`prueba-mercadopago-20261118-f56d`): restringido, sin pago previo y con la reserva pública apagada.
4. **Página de suscripción en producción**, como ese dueño:
   - muestra «$ 50.000» y el cartel «Mercado Pago está en modo de prueba», que confirma `MP_ENVIRONMENT=test`;
   - en un consultorio que no pagó dice «Vencimiento: No vence» y «Límite antes de suspensión: No vence» (hallazgo B7);
   - el precio aparece como «$ 50.000» en el bloqueo y «$ 50.000,00» en la página.
5. **Suscribirse falló:** «Mercado Pago no aceptó la solicitud. Probá de nuevo en unos minutos.» Reproducido con el token de prueba local (`probar-creacion`), Mercado Pago responde HTTP 400 «User bad request» cuando el correo del pagador tiene «+» o es de `example.com`. Con `citasuite.prueba@gmail.com` crea la suscripción (201); se canceló en el acto. Hallazgo A4.
6. **Con un correo sin «+»** (`cambiar-correo`), la app creó la suscripción y llevó a la página de pago de Mercado Pago. Esa página ofrece «Ingresar con mi cuenta» o «Tarjeta» sin cuenta, y muestra «Cita Suite — Suscripción mensual $ 50.000,00».
7. **Tarjeta sin cuenta con un correo distinto del pagador** (Mastercard 5031 7557 3453 0604, «APRO», DNI 12345678): «El pago falló… Tu e-mail no coincide con el de la suscripción. Intentá nuevamente con el e-mail correcto. Si no lo recordás, contactá al vendedor.» Hallazgo A5.
8. **Lo mismo con el correo correcto**, a las 11:30 UTC: «Por motivos de seguridad, tu pago fue rechazado» (operación 189207725699). Producción recibió los avisos a los 4 segundos, **todos con firma válida**:
   - `payment` rechazado, con `live_mode` verdadero, asociado al consultorio por su referencia;
   - `subscription_authorized_payment` 7034097455, rechazado.

   Los dos se ignoraron sin pedir atención: M6 confirmado en vivo. Mercado Pago canceló la suscripción 97f4dd7a después del rechazo **y no mandó aviso de esa cancelación**: la app la vio recién al volver a suscribirse (hallazgo M9).
9. **Búsqueda de cobros** (`/authorized_payments/search`):
   - con `limit=50` responde 400 «Invalid value for limit»;
   - el máximo aceptado es 15: de 16 a 50 da 400;
   - sin límite trae 12 por página, y `offset` y el orden por fecha funcionan;
   - el `limit=50` está desde el primer commit de la integración, `c4a13fda` del 6 de julio. Hallazgo C3.
10. **Autorizar por la interfaz de programación** con un token de tarjeta creado desde el servidor: 404 «Card token service not found».
11. **Con el comprador de prueba del `.env`** (entró con usuario y contraseña, sin código) y su Mastercard 0604 guardada: «Una de las partes con la que intentás hacer el pago es de prueba».
12. **Conclusión.** Con las credenciales `TEST-` de la cuenta real ningún pago se completa:
    - con un pagador real, Mercado Pago rechaza por seguridad;
    - con un comprador de prueba, rechaza por partes mezcladas.

    Según la skill oficial `mp-test-setup`, para suscripciones las dos partes tienen que ser usuarios de prueba (un vendedor y un comprador de prueba). El cobro aprobado y su acreditación se verifican después de corregir C1: con credenciales productivas y un pago real chico desde otra cuenta de Mercado Pago, o con un entorno de prueba aparte, con vendedor de prueba.
13. **Limpieza.**
    - La suscripción pendiente acc99df8 se canceló; llegó su aviso, con firma válida.
    - El navegador se cerró.
    - La escucha de registros del Worker no mostró ningún error ni rechazo de Mercado Pago.
    - El consultorio sintético queda restringido, sin archivar, para la prueba posterior a las correcciones.

## 6. Correcciones implementadas (18 de noviembre, en `main`, sin publicar)

Cada una con su prueba. Las nuevas fallaban antes de la corrección; las de la búsqueda, contra un simulador del contrato real medido en el paso 9.

- **C3 y B2:** `searchAuthorizedPayments` pagina de a 15 con `offset`, con tope de 12 páginas. Cada página más se cuenta en el presupuesto de la conciliación, y una revisión incompleta se registra como error y se retoma en la próxima corrida.
- **A3 y A2:** `grant_business_access` v5 en `supabase/migrations/20261118010000_mercadopago_billing_fixes.sql`: un mes calendario sobre el mayor entre el vencimiento y ahora más 3 días, y 10 días de gracia, sólo para cobros automáticos.
  - Simulado: 2.232 cobros en dos calendarios posibles de Mercado Pago, con acreditación de hasta 30 horas tarde, y ningún vencimiento antes del débito.
  - Pruebas SQL: `supabase/tests/mp_monthly_credit_rule.sql` (siete casos) y `manual_access_then_mp_payment.sql` actualizada.
  - Carteles de la cabecera adaptados cuando el acceso viene de Mercado Pago.
- **A4 y A5:**
  - el formulario de suscripción y la pantalla de bloqueo piden el correo de la cuenta de Mercado Pago y explican que hay que usar ese mismo;
  - `payerEmailIssue` rechaza el «+»;
  - `isPayerRejection` traduce «User bad request»;
  - el motivo de cada rechazo de Mercado Pago queda en el registro (`MpApiResult.error`).
- **M1 y M2:** columnas `resolved_at` y `resolved_by`; «una sola vez» cuenta sólo lo no resuelto; acción `mp_resolve_event` y botón «Marcar como resuelto» en el panel maestro, que muestra sólo lo pendiente; la retención conserva lo pendiente.
- **M3:** una solicitud que Mercado Pago no encuentra (404) pasa a `not_found` y deja de bloquear, al suscribirse y en la conciliación, con una alerta.
- **M10:** la conciliación cancela en Mercado Pago las solicitudes pendientes de más de 7 días.
- **M4:** tolerancia de la firma de 24 horas.
- **M5:** pantalla de retorno con «Tu acceso sigue vigente» si no hay suscripción autorizada, y «hasta una hora».
- **M6 y M9:** `last_charge_*` en `mp_subscriptions`, alerta por cuota rechazada (aviso y conciliación, sólo las de los últimos 15 días) y aviso en la página de suscripción.
- **M7 y M8:**
  - `MP_ENVIRONMENT=production` y `MP_SUBSCRIPTION_AMOUNT_ARS=90000` en `apps/web/wrangler.jsonc`;
  - la publicación exige `MP_ACCESS_TOKEN` y `MP_WEBHOOK_SECRET`, valida las dos variables y se niega si quedan secretos con su nombre;
  - el panel maestro muestra entorno, precio, tipo de token, clave y último aviso.
- **B1:** si no se puede guardar el vínculo, se cancela la solicitud recién creada y no se manda a pagar.
- **B3:** se acredita sólo un pago en pesos de una suscripción conocida del consultorio (`point_of_interaction`), reconstruyendo el vínculo si falta.
- **B4:** alertas por reembolso parcial y disputa; la conciliación asienta reembolsos y contracargos de la lista de cobros.
- **B5 y B7:**
  - «Sin pago registrado»;
  - «Cómo continuar» según el estado;
  - confirmación antes de cancelar;
  - textos de pausa e historial;
  - nota del asiento sin el camino técnico;
  - un solo formato de precio.
- **B6:** documentación al día:
  - `docs/mercadopago-suscripciones.md` rehecha;
  - `business-access-subscription-system.md`, `tareas-automaticas.md` y `control-de-consumo.md`;
  - el punto de la auditoría previa al lanzamiento, cerrado.
- **Precio:** 90.000 en la variable, en el valor por defecto y en las pruebas.
- **Datos:** las 4 solicitudes pendientes de julio no se tocan a mano. Con el token productivo, la conciliación las marca `not_found` con una alerta cada una; si antes corre con el token de prueba, las cancela por tener más de 7 días.

**Verificación local, el 18 de noviembre:**
- app: 245 archivos y 2.203 pruebas, en serie, más las nuevas: módulo 99, suscripción 39, aviso 6 y panel maestro 12;
- `svelte-check`: 1.571 archivos, 0 errores y 0 advertencias;
- guardias de colores: 19;
- scripts: 197, incluida la guardia de identificadores;
- las pruebas SQL corren sólo en GitHub.

## 7. Traspaso: punto exacto

- **Hecho:** auditoría (secciones 3 y 5) y correcciones (sección 6), en `main`.
- **Producción modificada en esta tarea:**
  - el webhook de la aplicación Cita Suite;
  - el consultorio sintético `aa20ce53-03d8-442e-bd8c-7e00f81bdffa`, restringido y sin archivar, con su dueño de correo `citasuite.mp.e2e.20261118@gmail.com` (el original con «+» quedó deshabilitado);
  - 4 suscripciones de prueba suyas, canceladas, y sus avisos;
  - un aviso de la sonda de firma.

  No se tocó ningún otro consultorio ni el Worker.
- **En curso, verificación en el repositorio auxiliar:**
  - Corrida `44326478539`, nivel `sql`, instantánea `d85a5bc4` de `c67fa8c7`, rama `verify/mercadopago-c67fa8c7`: **falló** a los 2 minutos en `mp_monthly_credit_rule.sql`, caso «e».
    - Causa: `business_subscriptions.updated_by` tiene clave foránea a `auth.users`, y la prueba pasaba un administrador inventado (`violates foreign key constraint "business_subscriptions_updated_by_fkey"`). Defecto de la prueba, no de la función.
    - Antes, la migración se aplicó y `manual_access_then_mp_payment.sql`, ya con el mes calendario, aprobó.
    - Corrección `90a6b0bb`: la prueba crea un usuario de Auth dentro de su transacción y compara los casos manuales en segundos, como suma la función.
  - Corrida `44327568002`, nivel `sql`, instantánea `fde46093` de `90a6b0bb`, rama `verify/mercadopago-90a6b0bb`: **falló** en `security_definer_resolution.sql`, caso 9 («application privileged functions explicitly resolve temporary schemas last»).
    - Antes aprobaron `manual_access_then_mp_payment.sql` y `mp_monthly_credit_rule.sql`, con sus siete casos.
    - Causa: el `create or replace` de `grant_business_access` dejaba la ruta de búsqueda en `public` y perdía el `pg_temp` final que `20261016012000` puso en toda función privilegiada. Era una regresión de seguridad de la migración, no de la guardia.
    - Corrección `14cbfc78`: `set search_path = public, pg_temp`, la ruta que la función tiene hoy en producción. La retención ya tenía `pg_catalog,pg_temp`.
  - Corrida `44328583534`, nivel `sql`, instantánea `a5d8c7cc` de `14cbfc78`, rama `verify/mercadopago-14cbfc78`: **aprobada** en 4 min 51 s.
    - Todas las suites SQL y de concurrencia: 1.127 comprobaciones aprobadas y ninguna fallida, incluidas `mp_monthly_credit_rule.sql`, `manual_access_then_mp_payment.sql`, `security_definer_resolution.sql` y `webhook_events_retention.sql`.
    - Tipos exportados: SHA-256 `84eb23e300d991fef9f387145ae903a5c3cfbdc8ea02429d53ee395f969cac22`, idéntico al de `packages/shared/src/database.types.ts`.
  - Revisión final `8d78e04b` (sólo agrega a la guía de funciones nuevas qué es una ruta de búsqueda segura), instantánea `07567ab4689fbaa7f4c9d9dee0b24d0b4b4fd64f`, rama `verify/mercadopago-8d78e04b`:
    - verificación completa, corrida `44329615757`, nivel `full`: **falló por infraestructura**, antes de correr ninguna prueba. El espejo de Ubuntu del corredor (`us-east-2.ec2.archive.ubuntu.com`) bajó LibreOffice a pocos kilobytes por segundo y el paso «Prepare pinned native spreadsheet reader» agotó sus 10 minutos;
    - paquete, corrida `44329715862` (`staging-operations.yml`, `operation=artifact`): **aprobado**, artefacto `cloudflare-staging-07567ab4689fbaa7f4c9d9dee0b24d0b4b4fd64f` (6,8 MB, se conserva hasta el 21 de noviembre a las 15:10 UTC);
    - verificación completa relanzada, corrida `44332605807`: **falló igual**, en el mismo paso.
    - Causa medida: el corredor trae ahora primero el espejo regional de AWS (`http://us-east-2.ec2.archive.ubuntu.com/ubuntu/`, prioridad 1), a unos 130 kB/s, y el filtro del workflow sólo quitaba el de Azure. En la corrida completa aprobada del 10 de noviembre (`42936342156`) el primero era el de Azure, el filtro lo quitaba y todo bajó de `https://archive.ubuntu.com` a entre 4 y 15 MB/s: LibreOffice, 94,2 MB en 6 segundos.
    - Navegador sobre ese paquete, corrida `44332671153`: **cancelada** a propósito, porque el paquete a publicar pasa a ser el de la instantánea nueva.
  - Corrección `66ed73d0`: el paso «Use the existing official Ubuntu fallback mirror» quita cualquier espejo regional (un subdominio de `archive.ubuntu.com`) y conserva los oficiales; se sigue negando si falta el oficial. Probado en local con la lista de hoy y con una sin el oficial. Documentado en `docs/architecture/verificacion.md`.
  - **Instantánea a publicar: `7f7ff06389c506fee574812eeb090d0fe72637d1`**, de `66ed73d0`, rama `verify/mercadopago-66ed73d0`. Difiere de `07567ab4` sólo en el workflow y en la guía de verificación.
    - **verificación completa, corrida `44336625015`: APROBADA** (15:31:30 a 15:50:14 UTC, 18 min 44 s). Con el filtro nuevo, LibreOffice se instaló sin demora. Pasaron:
      - plan, inventario, tipos de los cinco paquetes, pruebas de scripts, del programador y de la evidencia, y arquitectura;
      - pruebas de servidor: 245 archivos y 2.208 pruebas; de componentes: 44 archivos y 356; exportación a planilla: 1;
      - base reconstruida con todas las migraciones, todas las suites SQL y de concurrencia sin ninguna falla, y la comparación exacta de tipos (`--check`, SHA-256 `84eb23e3…`);
      - las 82 pruebas de navegador en Chromium (9,6 min), las reservas directas de Natalia, las 3 de la demostración y la medición de la web de Natalia;
    - **paquete, corrida `44336661039`: aprobado**, artefacto `cloudflare-staging-7f7ff06389c506fee574812eeb090d0fe72637d1` (6,8 MB, se conserva hasta el 21 de noviembre a las 15:51 UTC);
    - **navegador sobre el paquete, corrida `44340532929`: aprobada, 82 de 82** (`level=browser`, `browser_grep=.`, `artifact_run=44336661039`, Chromium; 15:51:56 a 16:05:58 UTC, 10 min de pruebas). Corre la compilación de producción en el entorno de Cloudflare.
  - **Evidencia completa para publicar**, toda sobre la instantánea `7f7ff06389c506fee574812eeb090d0fe72637d1` (de `66ed73d0`): verificación completa `44336625015`, paquete `44336661039` y navegador sobre el paquete `44340532929`.
- **Publicado** el 18 de noviembre a las 14:02 hora argentina (sección 7.2). **Siguiente paso:** Juan carga el token productivo. El acceso provisorio y el precio fijo están implementados y probados en local (sección 8); faltan su verificación en el repositorio auxiliar y la autorización de Juan para publicarlos.
- **Comandos para retomar:**
  - `node scripts/check-repo-sync.mjs`
  - `node scripts/mercadopago-production-audit.mjs --puerto 6543`
  - `node scripts/mercadopago-e2e.mjs estado`
  - `cd apps/web && npx vitest run --maxWorkers=1 --no-file-parallelism src/lib/server/integrations/public/mercadopago.test.ts`
  - verificación: `node scripts/prepare-ci-snapshot.mjs` y la subida a `Juan4787/cita-suite-verificacion` (memoria `verificacion-ci-y-demo-local`)

### 7.1 Secuencia de publicación preparada

Es la de la última publicación con migración ([enlace de reserva, 10 de noviembre](enlace-de-reserva-20261110.md)), más el borrado de los dos secretos que pasaron a variables. Un paso por vez, leyendo el resultado antes del siguiente.

**Precondiciones:**
- Juan escribió «publicalo»;
- el navegador sobre el paquete (`44340532929`) aprobó: cumplida el 18 de noviembre;
- desde esta máquina responde el puerto 5432 de la base. El 18 de noviembre a las 12:40 hora argentina respondía, por la red local y sin la VPN; con la VPN encendida no responde.

```bash
# 0. El paquete probado, descargado en una carpeta nueva y vacía; nunca recompilado.
D=.verification/releases/mercadopago-7f7ff063
gh run download 44336661039 --repo Juan4787/cita-suite-verificacion --name cloudflare-staging-7f7ff06389c506fee574812eeb090d0fe72637d1 --dir "$D"
# 1. Ensayo de la transacción completa contra el esquema real; siempre se revierte.
node scripts/rehearse-production-migrations.mjs
# 2. Respaldo previo.
node scripts/backup-production.mjs
# 3. Programador sin cron mientras cambian el esquema y la app.
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs scheduler-without-crons
# 4. La migración 20261118010000, en una transacción: todo o nada.
node scripts/apply-production-migrations.mjs <directorio del respaldo del paso 2>
# 5. Los dos secretos que pasaron a variables. Si siguen, la instalación de la app se niega.
cd apps/web && npx wrangler secret delete MP_ENVIRONMENT --name app && npx wrangler secret delete MP_SUBSCRIPTION_AMOUNT_ARS --name app && cd ../..
# 6. App: el paquete exacto, y su verificación.
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs app "$D"
node scripts/verify-production-release.mjs "$D"
# 7. Programador con sus cron.
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs scheduler
```

8. En el mismo paso: `git merge -s ours --no-ff 7f7ff06389c506fee574812eeb090d0fe72637d1`; `docs/ESTADO-VIGENTE.md` con la revisión y la versión publicadas, la lista de código distinto vacía y 168 migraciones; la guía de publicación; subir a GitHub y correr `node scripts/check-repo-sync.mjs`.
9. **Juan carga el token productivo:** en `apps/web`, `npx wrangler secret put MP_ACCESS_TOKEN --name app`, pegando el «Access Token» de «Credenciales de producción» de la aplicación Cita Suite. Va después del paso 6: si se cargara antes, la versión anterior, que tiene `MP_ENVIRONMENT=test`, cobraría de verdad, a 50.000 y con su código sin corregir. Entre el paso 6 y este, nadie puede suscribirse: el control de configuración se niega con el token de prueba en producción.
10. **Comprobación en producción:**
    - `node scripts/mercadopago-production-audit.mjs --puerto 6543`: la migración `20261118010000` aplicada, la gracia de 10 días en la función y las columnas nuevas;
    - la tarjeta «Mercado Pago» del panel maestro: «Producción», «$ 90.000 por mes», «Productivo o de usuario (APP_USR-)» y «Clave de los avisos: Cargada»;
    - la página de suscripción del consultorio sintético `aa20ce53-…` muestra 90.000 y pide el correo de Mercado Pago, sin crear ninguna suscripción.
11. El pago real de punta a punta, en la forma que decida Juan (sección «Salida a producción» de la [guía de Mercado Pago](../mercadopago-suscripciones.md)).

**Vuelta atrás:** `NODE_OPTIONS=--max-old-space-size=192 pnpm --filter web exec wrangler rollback 6cf5a14c-cd2c-44e9-8389-f9d7efb38817 --name app --message "<motivo>" --yes`, la que sirve producción desde el 10 de noviembre. Funciona con el esquema nuevo: la migración sólo agrega columnas y reemplaza dos funciones con la misma firma. Sin los dos secretos borrados, esa versión no cobra a un precio equivocado: con el token productivo su control de configuración se niega a suscribir (le falta el entorno), y con el de prueba vuelve al modo prueba. **No verificado:** si la vuelta atrás de Cloudflare restaura también los secretos de esa versión. La migración no se revierte. No se ensayó.

### 7.2 Publicación: 18 de noviembre de 2026, 14:02 hora argentina (17:02 UTC)

Juan la autorizó: «Publicalo». Se siguió la secuencia de 7.1, un paso por vez. Antes, el puerto 5432 de la base respondía al saludo de PostgreSQL por la red local, sin VPN.

| Paso | Resultado |
|---|---|
| 0. Paquete | Descargado de 44336661039 en `.verification/releases/mercadopago-7f7ff063`; su manifiesto dice la revisión `7f7ff06389c506fee574812eeb090d0fe72637d1` |
| 1. Ensayo | 16:57 UTC: 167 aplicadas, 1 pendiente, sin fallas, revertido. Las diferencias de catálogo con staging son las de esta migración (6 columnas, el índice y los cuerpos de `grant_business_access` y `private.prune_webhook_events`), las de `20261110010000`, porque staging no tiene ninguna de las dos, y los 4 disparadores de almacenamiento de Supabase de siempre |
| 2. Respaldo | `~/.local/share/cita-suite/backups/production-2026-11-18T16-58-22-402Z`: 129 tablas, 4.492 filas, 167 migraciones, 26 objetos, sin fallas |
| 3. Programador sin cron | Versión `06539450-cc01-455e-aca2-86449ee3cf9b` |
| 4. Migración | `20261118010000`, SHA-256 `7a010cf0dccbd77a300854a0d72f4c40f4dadbe2bcfa8998052fdd7af0de63da`: de 167 a 168 a las 17:01:12, en 1,3 s |
| 5. Secretos | `MP_ENVIRONMENT` y `MP_SUBSCRIPTION_AMOUNT_ARS` borrados a las 17:01. Quedan 27 secretos; de Mercado Pago, `MP_ACCESS_TOKEN` y `MP_WEBHOOK_SECRET` |
| 6. App | Versión `f592843a-3592-4f19-b2fd-bf7777428179`, revisión `7f7ff063`, con `MP_ENVIRONMENT=production` y `MP_SUBSCRIPTION_AMOUNT_ARS=90000` como variables. `verify-production-release.mjs` a las 17:02:52: 152 archivos idénticos y 78 relaciones sin exposición anónima |
| 7. Programador con cron | Versión `3d3fefce-55d2-4fc7-beef-e6d7dd51765c`, con los cinco cron |
| 8. Historia | `git merge -s ours --no-ff 7f7ff063` (`ce5594ef`); registro vigente, guía de publicación, AGENTS.md y pendientes actualizados |

Los dos `/_app/version.json` (`app.cita-suite.com.ar` y `app.cita-suite.workers.dev`) dicen `7f7ff06389c506fee574812eeb090d0fe72637d1`.

## 8. Acceso provisorio, precio fijo y prueba con dinero real (18 de noviembre, después de publicar)

Decisiones de Juan en la sección 2. En `main`, sin publicar: migración `20261118020000_mercadopago_provisional_access_and_price.sql`.

### 8.1 Acceso provisorio (P2)

- **Qué hace:** cuando una suscripción creada hace 24 horas o menos queda autorizada, el consultorio puede operar un día mientras Mercado Pago procesa el primer cobro.
- **Dónde:** `upsertMpSubscription`, el único camino por el que pasan el aviso, el retorno y la conciliación. Lo da el primero que vea la autorización, con la clave `mp:provisional:{preapproval_id}`, una vez por suscripción. Si falla, la sincronización sigue y queda registrado.
- **En la base:** operación nueva `provisional_access` de `grant_business_access` v6, sólo automática y de un día como máximo. Lleva el vencimiento a ahora más un día, sin gracia, y no suma; el primer cobro parte de ahora más 3 días, así que no se acumulan.
- **Cuándo no se asienta nada:**
  - consultorio permanente, pausado o archivado;
  - acceso que ya cubre el día;
  - un provisorio anterior sin un cobro automático acreditado después. Así, cancelar antes del primer cobro y volver a suscribirse no da otro día.
- **Pantallas:** antes, la página de suscripción y la de retorno consideraban pagada toda suscripción autorizada con acceso activo; con el acceso provisorio habrían dicho «¡Pago acreditado!» y «Confirmamos el pago» sin ningún cobro. Ahora miran el último movimiento del historial: si es el provisorio, dicen hasta cuándo dura y que el acceso se extiende solo al acreditarse. Si la pantalla de retorno no puede leer el historial, sólo confirma un cobro acreditado en ese mismo retorno.

### 8.2 Precio fijo (P3)

- **Regla:** quien contrató a un precio lo conserva para siempre; un precio nuevo es sólo para quien nunca contrató. «Contratar» es tener al menos un cobro automático acreditado.
- **Lo que ya la cumplía:** la app nunca modifica el monto de una suscripción existente en Mercado Pago, y la acreditación no compara el cobro con el precio general.
- **Lo nuevo:**
  - `business_subscriptions.mp_price_ars`, que fija el primer cobro automático mensual y no cambia después. Un pago registrado a mano no lo fija;
  - suscribirse, la página de suscripción, la pantalla de retorno y la pantalla de bloqueo usan ese precio si existe;
  - una solicitud pendiente con otro monto ya no se reutiliza: se cancela y se crea otra con el precio del consultorio. Antes, la reutilización no comparaba el monto.
- **Interpretación a confirmar con Juan:** si el precio general bajara, quien contrató a uno más alto también lo conserva, por la letra de la regla.

### 8.3 Prueba con dinero real

**Lo confirmado en páginas oficiales:**
- un pago se puede devolver dentro de los 180 días desde su aprobación, y la cuenta tiene que tener saldo disponible ([reembolsos y cancelaciones](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/refunds-cancellations));
- con tarjeta de crédito el monto vuelve en el resumen de la tarjeta; con otros medios, a la cuenta de quien pagó (misma página);
- las suscripciones aceptan tarjeta de crédito, de débito y dinero disponible en Mercado Pago ([suscripciones](https://www.mercadopago.com.ar/herramientas-para-vender/suscripciones)). Esa página lista costos de 6,99 % más IVA con el dinero al instante y menos con plazos más largos; la extracción automática mezcló líneas, así que la asociación entre tasa y plazo no está confirmada;
- no hay un monto mínimo documentado para suscripciones; los ejemplos oficiales usan 10 pesos.

**Lo que no se pudo confirmar:**
- si al devolver se reintegra la comisión;
- qué pasa con impuestos y retenciones.

Las páginas de ayuda de Mercado Pago responden 403 a la lectura automática, y el control de permisos frenó leerlas con un navegador local. No se insistió por otra vía. Sólo hay indicios:
- el resumen del buscador de la página oficial [«Cómo devuelvo un pago»](https://www.mercadopago.com.ar/ayuda/devolver-un-pago_4247) dice que, al devolver, Mercado Pago no cobra el costo del pago recibido;
- la [guía de Tiendanube](https://ayuda.tiendanube.com/es_AR/122921-mercado-pago/como-devolver-el-pago-de-mi-cliente-a-traves-de-mercado-pago) dice lo mismo, y que el banco puede tardar entre 2 y 35 días en reflejar una devolución en la tarjeta.

**Decisión que resulta:** como no está confirmado que se devuelva el 100 %, la prueba se hace a precio simbólico, como pidió Juan para ese caso. El precio va sólo en el consultorio sintético, con `node scripts/mercadopago-e2e.mjs precio <pesos> --produccion`, que no admite más de 1.000 pesos ni otro consultorio. El procedimiento está en la guía de Mercado Pago, «Cómo probar». Requiere la migración `20261118020000` publicada.

### 8.4 Pruebas

- **SQL**, sólo en GitHub: `supabase/tests/mp_provisional_access_and_price.sql`, doce casos de la «a» a la «l»:
  - el día exacto sin gracia;
  - la misma clave;
  - el encadenamiento bloqueado y el permitido tras un ciclo pagado;
  - el primer cobro sin acumular y el precio fijado, que un segundo cobro no cambia;
  - un acceso que ya cubre el día;
  - consultorio pausado, archivado y permanente;
  - un provisorio manual, de otra fuente o de más de un día;
  - un precio cargado antes;
  - un pago manual;
  - un precio en cero.
- **Locales, el 18 de noviembre:**
  - servidor: 245 archivos y 2.229 pruebas, 21 nuevas;
  - componentes: 44 archivos y 356 pruebas;
  - `svelte-check`: 1.571 archivos, sin errores ni advertencias;
  - scripts y guardias: 197.
- **Las pruebas nuevas fallan sin el cambio que protegen:** por ejemplo, sin la comparación de monto, la de la solicitud pendiente con otro monto redirige a la solicitud vieja.

### 8.5 Pendiente

- Verificación en el repositorio auxiliar, sobre la instantánea `b0c64f88d68b455b62ffd898d0aa7daca276a709` de `8861ebbd`, rama `verify/mercadopago-8861ebbd`:
  - SQL, corrida `44361103527`: **aprobada** (17:39 a 17:44 UTC). 1.128 comprobaciones sin ninguna falla, incluidas `mp_provisional_access_and_price.sql` y la guardia de rutas de búsqueda; tipos exportados con SHA-256 `cc43500846fe989ef901313c7a02dc4eb2c28a51a7a8859a425855d8f4e32b1a`, idéntico al del repositorio;
  - completa, corrida `44362035616`: **aprobada** (17:44:41 a 18:03:14 UTC, 18 min 33 s). Servidor: 245 archivos y 2.229 pruebas; componentes: 44 y 356; planilla: 1; la base sin ninguna falla y la comparación exacta de tipos; las 82 de navegador en Chromium, las reservas de Natalia, las 3 de la demostración y la medición de Natalia;
  - paquete, corrida `44362068113`: **aprobado**, artefacto `cloudflare-staging-b0c64f88d68b455b62ffd898d0aa7daca276a709` (6,8 MB, se conserva hasta el 21 de noviembre a las 18:04 UTC);
  - navegador sobre el paquete, corrida `44365776635`: **aprobada, 82 de 82** (`level=browser`, `browser_grep=.`, `artifact_run=44362068113`, Chromium; 18:05:05 a 18:17:54 UTC). Corre la compilación de producción en el entorno de Cloudflare.
  - **Evidencia completa para publicar**, toda sobre la instantánea `b0c64f88d68b455b62ffd898d0aa7daca276a709`: SQL `44361103527`, completa `44362035616`, paquete `44362068113` y navegador sobre el paquete `44365776635`.
- Autorización de Juan para publicar.
- **P1:** decidir si a Natalia se le oculta la sección de Mercado Pago mientras su año pagado por transferencia esté vigente. Hoy «Configuración → Suscripción» le ofrece suscribirse a 90.000 por mes.

### 8.6 Secuencia de publicación preparada

La de 7.1, sin el paso de los secretos. Precondiciones: «publicalo» de Juan; el navegador sobre el paquete aprobado, cumplida el 18 de noviembre; el puerto 5432 de la base respondiendo desde esta máquina.

```bash
D=.verification/releases/mercadopago-b0c64f88
gh run download 44362068113 --repo Juan4787/cita-suite-verificacion --name cloudflare-staging-b0c64f88d68b455b62ffd898d0aa7daca276a709 --dir "$D"
node scripts/rehearse-production-migrations.mjs
node scripts/backup-production.mjs
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs scheduler-without-crons
node scripts/apply-production-migrations.mjs <directorio del respaldo>
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs app "$D"
node scripts/verify-production-release.mjs "$D"
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs scheduler
```

- **Ensayo esperado:** respecto de staging, además de las diferencias del 18 de noviembre a la mañana (7.2), la columna `business_subscriptions.mp_price_ars` y los cuerpos de `grant_business_access`. La restricción de operaciones cambia de definición con el mismo nombre.
- **Después:**
  - `git merge -s ours --no-ff b0c64f88d68b455b62ffd898d0aa7daca276a709`;
  - registro vigente con la revisión, la versión, 169 migraciones y la lista de código distinto vacía;
  - guía de publicación, AGENTS.md y pendientes.
- **Comprobación:**
  - la tarjeta «Mercado Pago» del panel maestro;
  - la pantalla de bloqueo y la página de suscripción del consultorio sintético, con su precio;
  - el historial sin movimientos nuevos.
- **Vuelta atrás:** `wrangler rollback f592843a-3592-4f19-b2fd-bf7777428179`, la versión publicada a las 14:02. Funciona con el esquema nuevo: no usa la operación nueva ni la columna. La migración no se revierte. No se ensayó.

### 8.7 Publicación: 18 de noviembre de 2026, 15:57 hora argentina (18:57 UTC)

Juan la autorizó: «publicalo». Antes había cargado el token productivo. Se siguió la secuencia de 8.6, un paso por vez.

| Paso | Resultado |
|---|---|
| 0. Paquete | Descargado de 44362068113 en `.verification/releases/mercadopago-b0c64f88`; su manifiesto dice la revisión `b0c64f88d68b455b62ffd898d0aa7daca276a709` |
| 1. Ensayo | 18:54 UTC: 168 aplicadas, 1 pendiente, sin fallas, revertido. Respecto del ensayo de las 16:57, sólo se suman `business_subscriptions.mp_price_ars` con su restricción y la lista ampliada de operaciones de `access_grants` |
| 2. Respaldo | `~/.local/share/cita-suite/backups/production-2026-11-18T18-54-36-619Z`: 129 tablas, 4.509 filas, 168 migraciones, 26 objetos, sin fallas |
| 3. Programador sin cron | Versión `f63e08a0-f9f0-4410-91f9-1c45441e7aa4` |
| 4. Migración | `20261118020000`, SHA-256 `1cc00cd0894e7a76a254ec8ccac22230d6664736d4f1ce50575979b056ee0ffe`: de 168 a 169 a las 18:56:27, en 1,1 s |
| 5. App | Versión `cb46bffc-35bf-439b-8115-682adfa909de`, revisión `b0c64f88`. `verify-production-release.mjs` a las 18:57:18: 152 archivos idénticos y 78 relaciones sin exposición anónima |
| 6. Programador con cron | Versión `0f77c160-ccf0-46e9-bac7-dce4051accf1`, con los cinco cron |
| 7. Historia | `git merge -s ours --no-ff b0c64f88` (`d0f34baa`); registro vigente, guía de publicación, AGENTS.md y pendientes |

**Comprobación en producción:**
- los dos `/_app/version.json` dicen `b0c64f88d68b455b62ffd898d0aa7daca276a709`;
- auditoría de lectura, ampliada para esto: las migraciones `20261118010000` y `20261118020000` aplicadas, la función con el mes calendario, los 10 días, la ruta `public, pg_temp` y la operación `provisional_access`; ningún acceso provisorio ni precio propio todavía;
- precio simbólico: `node scripts/mercadopago-e2e.mjs precio 10 --produccion` dejó 10 pesos en el consultorio sintético `aa20ce53-…`. Su pantalla de bloqueo dice «$ 10 por mes», y su página de suscripción, «$ 10 por mes» con el aviso de precio fijo. No se tocó el botón.

**Lo que se encontró en producción, sin relación con la publicación:**
- las 4 solicitudes pendientes de julio quedaron canceladas por la conciliación de las 18:17 UTC, que todavía corría con el token de prueba, por tener más de 7 días (M10). Sus 4 avisos de cancelación quedaron con atención. Son 7 avisos con atención sin resolver: estos 4 y 3 de la prueba de la mañana; se resuelven desde el panel maestro;
- a las 18:53 UTC, ya con el token productivo, se creó una solicitud **real y pendiente de 90.000 pesos para Consultorio Gimenez**, una cuenta de prueba archivada por vencimiento: alguien tocó «Activar suscripción con Mercado Pago» en esa cuenta. No hubo cobros acreditados. Mercado Pago sólo cobra si se completa el pago en su página. Si nadie lo completa, la conciliación la cancela a los 7 días.

### 8.8 Plan pagado aparte, sin Mercado Pago (P1)

- **Decisión de Juan:** «si ocultalo» (sección 2): ocultarle a Natalia la sección de Mercado Pago mientras su año pagado por transferencia esté vigente.
- **Comprobado antes de implementar**, con la auditoría de lectura y su opción nueva `--consultorio`, que no imprime nombres ni correos: el acceso de Natalia es manual, activo, no permanente, vence el 2 de noviembre de 2027 y no tiene precio propio ni suscripciones de Mercado Pago.
- **Regla general, no un caso de Natalia:** con un acceso manual (`access_source = 'manual'`) activo, la página de suscripción muestra «Tu plan está pago hasta…» en lugar de la sección de Mercado Pago, y la acción de suscribirse se niega con 409 sin llamar a Mercado Pago.
  - Al vencer, en la gracia, vuelve a ofrecerse.
  - Si ya existe una suscripción de Mercado Pago autorizada o pausada, se sigue mostrando para gestionarla.
  - Alcanza a los 4 consultorios con acceso manual activo: Natalia y 3 cuentas de prueba.
- **Pruebas:**
  - `apps/web/src/routes/odonto/configuracion/suscripcion/page.client.test.ts`, nueva, con 6 casos: el ocultamiento, la suscripción existente, la vuelta al vencer, el acceso de Mercado Pago, el acceso provisorio que no se anuncia como pago y el precio propio;
  - 2 casos más en `suscripcion.server.test.ts`.
- **Locales:**
  - servidor: 245 archivos y 2.231 pruebas;
  - componentes: 45 archivos y 362 pruebas;
  - `svelte-check`: 1.572 archivos sin errores;
  - scripts: 197.
- **Verificación** sobre la instantánea `c47c9458d8d68f7b8ab3ea2d698971229fb24a5a` de `c7dd8f9d`, rama `verify/mercadopago-c7dd8f9d`:
  - completa, corrida `44378584980`: **aprobada** (19:15:31 a 19:34:14 UTC). Servidor 2.231, componentes 362, planilla 1, la base sin fallas, Chromium 82 de 82, las reservas de Natalia, la demostración 3 de 3 y la medición de Natalia;
  - paquete, corrida `44378617547`: **aprobado**, artefacto `cloudflare-staging-c47c9458d8d68f7b8ab3ea2d698971229fb24a5a` (se conserva hasta el 21 de noviembre a las 19:35 UTC);
  - navegador sobre el paquete, corrida `44382019295`: **aprobada, 82 de 82** (19:35:46 a 19:47:39 UTC).
  - **Evidencia completa para publicar**, toda sobre la instantánea `c47c9458d8d68f7b8ab3ea2d698971229fb24a5a`: completa `44378584980`, paquete `44378617547` y navegador sobre el paquete `44382019295`.
- **Pendiente:** la autorización de Juan para publicarlo. Sin migración, los pasos son el paquete, la app, su verificación y la historia. El respaldo de las 18:54 UTC sigue sirviendo: AGENTS.md no exige otro por inercia para una entrega sin cambios de base. El programador no cambia.

## 9. Fallas que vio Juan el 18 de noviembre a la tarde

Pedido de Juan, literal:

> revisa que paso con el primer intento de creacion de cuenta que dio un error generico, use el email [correo omitido: el de una cuenta nueva, que no se copia al repositorio], primero fallo despues no

y después, con capturas:

> Si, creando cuenta... me parece correcto, pero porque "revisa tu correo" no es mas util "vuelve a cargar la pagina"?.
> otro error que vi antes, al intentar entrar con cuentaprueba1@gmail.com primero dio ese error despues si me dejo. Sobre la prueba de suscripcion de mercado pago, entre en el correo que me dijiste y dio error

### 9.1 Alta de cuenta con error al primer intento

- **Evidencia,** con `scripts/diagnose-signup.mjs` (nuevo, de sólo lectura, sin correos completos). Hubo 4 intentos de registro en 80 segundos:
  - 19:52:21 UTC: este correo. **La cuenta se creó en ese segundo.**
  - 19:52:25: este correo otra vez, 4 segundos después, desde la misma conexión.
  - 19:53:10: otro correo, desde la misma conexión, que creó otra cuenta.
  - 19:53:41: este correo, desde otra conexión. Se reenvió la confirmación, que es la que vale.
- **Causa:**
  - crear la cuenta tarda unos 3 segundos, porque Supabase manda el correo de confirmación por Gmail antes de responder; en las dos cuentas creadas, la fila se actualizó 3 segundos después de crearse;
  - el botón «Crear cuenta» no se bloqueaba ni mostraba nada en ese tiempo, y el segundo clic reemplazó la respuesta buena del primero;
  - para Supabase la cuenta ya existía con un correo enviado hacía segundos, y no reenvía antes de 60 segundos.

  Los registros del Worker no se conservan y el conector de Supabase estaba desconectado, así que el mensaje exacto del segundo clic no quedó confirmado: pudo ser «Hay demasiados intentos de registro» o el genérico.
- **Corrección, en `main`:**
  - el botón se bloquea con «Creando tu cuenta…» o «Ingresando…», un segundo envío no sale, y vuelve a estar disponible si el navegador restaura la página con «Atrás»;
  - si Supabase responde «For security purposes, you can only request this…», la cuenta existe y su correo salió hace menos de un minuto: la app lleva a «Revisá tu correo», la misma pantalla que recibe un registro nuevo. El límite general de correos de Auth sigue mostrando el aviso de demasiados intentos.
- **Por qué «Revisá tu correo» y no «volvé a cargar la página»** (pregunta de Juan):
  - la cuenta ya está creada y lo único que falta es tocar el enlace del correo;
  - recargar la página reenvía el formulario, que vuelve a chocar con el límite de 60 segundos, o deja la pantalla de ingreso, donde no se puede entrar sin confirmar el correo;
  - «Revisá tu correo» es la pantalla que habría mostrado el primer clic, y ofrece reenviar el correo pasado el minuto.
- **Estado:** la cuenta de este correo existe y no está confirmada; la otra cuenta de las 19:53:10 tampoco.

### 9.2 «Cross-site POST form submissions are forbidden» al cerrar la otra sesión

- **Causa:**
  - `/confirmar-correo` usaba `Referrer-Policy: no-referrer`, en el encabezado y en una etiqueta de la página;
  - su botón «Cerrar sesión e ingresar», que aparece al confirmar un correo con otra cuenta abierta, es un formulario nativo, y con esa política el navegador manda `Origin: null`;
  - el control propio de formularios entre sitios (`apps/web/src/lib/server/platform/cross-site-form.ts`) lo rechazaba siempre con ese mensaje, también con JavaScript. Después se entraba por `/login`, y por eso «después sí me dejó».

  La lista de pendientes lo tenía como una falla de gravedad baja, sólo sin JavaScript.
- **Corrección:** la pantalla usa `FORM_PAGE_REFERRER_POLICY` (`same-origin`), que tampoco manda nada a otros sitios y conserva el origen en los formularios propios. El envío por JavaScript de la confirmación ya funcionaba: un `fetch` manda el origen real.
- **Pruebas:**
  - la de navegador mostraba el botón pero nunca lo tocaba. La nueva, en `e2e/email-confirmation.spec.ts`, lo toca con una cuenta abierta propia, porque el cierre de sesión es global, y exige 303, `/login` y la sesión cerrada;
  - una prueba unitaria de `hooks.server.ts` exige la política nueva.

### 9.3 Mercado Pago rechaza la suscripción de 10 pesos

- Reproducido con la transmisión en vivo de los registros del Worker: Mercado Pago respondió **400**. El registro de la app guarda sólo el código, porque no guarda datos del proveedor a propósito.
- **Prueba del monto,** con el mismo pagador: con 15 pesos Mercado Pago aceptó y llevó a su página de pago, a las 20:15 UTC. El mínimo no está documentado: los ejemplos oficiales usan 10, que rechaza. El consultorio sintético quedó en **15 pesos**.
- Quedó una solicitud pendiente de 15 pesos a nombre del correo del consultorio sintético. Se cancela sola al volver a suscribirse con otro correo (9.4), o a los 7 días.

### 9.4 Solicitud pendiente reutilizada con otro pagador

- La app reutilizaba una solicitud pendiente reciente (15 minutos) con el mismo monto **sin comparar el correo del pagador**. Mercado Pago sólo deja pagar con el correo de la solicitud: quien escribía otro correo terminaba en un pago imposible.
- **Corrección:** se reutiliza sólo si coinciden el monto y el correo; si no, se cancela y se crea otra.

### 9.5 Pruebas y pendiente

- **Locales:**
  - servidor: 245 archivos y 2.235 pruebas;
  - componentes: 46 archivos y 365 pruebas, con las nuevas del botón de ingreso;
  - `svelte-check`: 1.573 archivos sin errores, y los tipos de las pruebas de navegador;
  - scripts: 197.
- **Verificación:**
  - completa, corrida `44391294596`, instantánea `3d13cc89` de `c22c12d7`: **falló sólo la prueba nueva** de 9.2, después de comprobar lo que importa: el cierre respondió 303, llevó a `/login` y cerró la sesión. Antes habían pasado las 2.235 pruebas de servidor, las 365 de componentes, la base y 75 de navegador. Falló el control de salud del final, que exige una región principal, y la pantalla de ingreso no la tiene;
  - corrección: el control de salud se mide antes del clic, en la pantalla de confirmación.
  - revisión corregida `bf7cc2ab`, instantánea `189ea81fe9029341ab475d016500480bf2aaa5c8`, rama `verify/cuenta-y-pagos-bf7cc2ab`:
    - completa `44395433577`: **aprobada** (20:51:43 a 21:10:14 UTC). Servidor 2.235, componentes 365, planilla 1, la base sin fallas, Chromium **83 de 83** con la prueba nueva, las reservas de Natalia, la demostración 3 de 3 y la medición de Natalia;
    - paquete `44395466254`: **aprobado**, artefacto `cloudflare-staging-189ea81fe9029341ab475d016500480bf2aaa5c8` (se conserva hasta el 21 de noviembre a las 21:11 UTC);
    - navegador sobre el paquete `44398954906`: **aprobado, 83 de 83** (21:12 a 21:25 UTC).
- **Evidencia completa para publicar**, sobre la instantánea `189ea81f`: incluye el ocultamiento para Natalia (8.8) y las correcciones de 9.1, 9.2 y 9.4. Sin migración: paquete, app, verificación e historia; el programador no cambia.
- **Publicado** el 18 de noviembre a las 18:27 hora argentina (sección 9.6).

### 9.6 Publicación: 18 de noviembre de 2026, 18:27 hora argentina (21:27 UTC)

Juan la autorizó: «publicalo». Incluye el plan pagado aparte (8.8) y las correcciones de 9.1, 9.2 y 9.4. Sin migración: las 169 del repositorio son las de producción, así que no hubo ensayo ni respaldo nuevo. Sirve el de las 18:54 UTC, de dos horas y media antes; AGENTS.md no exige otro por inercia para una entrega sin cambios de base. El programador no cambió.

| Paso | Resultado |
|---|---|
| 0. Paquete | Descargado de 44395466254 en `.verification/releases/cuenta-y-pagos-189ea81f`; su manifiesto dice la revisión `189ea81fe9029341ab475d016500480bf2aaa5c8` |
| 1. App | Versión `3d6d34af-b35b-40de-8fca-ecacbae95d72`, a las 21:27 UTC |
| 2. Verificación | `verify-production-release.mjs` a las 21:27:40: 152 archivos idénticos y 78 relaciones sin exposición anónima |
| 3. Historia | `git merge -s ours --no-ff 189ea81f` (`6ca774df`); el código de `main` quedó igual al publicado |

**Comprobación en producción:** los dos `/_app/version.json` dicen `189ea81fe9029341ab475d016500480bf2aaa5c8`, y `/confirmar-correo` responde con `referrer-policy: same-origin` y su etiqueta `<meta name="referrer" content="same-origin">`.

**Vuelta atrás:** `cb46bffc-35bf-439b-8115-682adfa909de`, la de las 15:57, con el mismo esquema.

## 10. La prueba con dinero real: el correo del pagador (18 de noviembre, noche)

### 10.1 Lo que pasó

- **Primer intento** (18:27 hora argentina, «Mark»). En la página de pago de Mercado Pago, con dinero disponible y con la Visa, el botón «Confirmar» quedaba bloqueado. Juan, literal: «no me deja, investiga la causa raiz».
  - **Causa, comprobada en la base sin mostrar correos:** la solicitud tenía como pagador el **correo de ingreso del consultorio de prueba**, el que el formulario proponía, y en Mercado Pago estaba abierta la cuenta «Mark». Mercado Pago sólo deja confirmar a la cuenta de ese correo.
- **Segundo intento** (18:54), con el correo de «Mark». La app canceló la solicitud anterior y **Mercado Pago rechazó crear la nueva**: «Mercado Pago no aceptó la solicitud». Con cualquier otro correo la creó sin problema: el de prueba, dos veces, y el de Consultorio Gimenez, con el mismo monto. Además, el campo volvió a mostrar el correo anterior.
- **Dato de Juan, literal:** «pero yo me habia comprado la suscripcion de nutritrack con la misma cuenta». Juan pegó además una investigación de otro asistente: no encontró una prohibición documentada de que el vendedor se suscriba a su propio servicio en producción, y sí la exigencia de cuentas distintas en el entorno de pruebas.
- **La diferencia,** leyendo el código de Nutri Track en esta máquina (`apps/web-svelte/src/routes/api/checkout/mercadopago/+server.ts`):
  - Nutri Track usa un **plan** (`preapproval_plan`): manda a la página del plan con el correo agregado a la dirección, y Mercado Pago no valida ese correo antes de la página de pago;
  - Cita Suite **crea la suscripción por la API** con el correo del pagador, y es esa creación la que rechazó el correo de «Mark».
- **Hipótesis principal, sin confirmar:** «Mark» es la cuenta dueña de las dos aplicaciones, la que cobra, y la creación por la API no acepta que el pagador sea esa misma cuenta. La app no guardaba el motivo del rechazo, así que no hay texto de Mercado Pago que lo confirme.

### 10.2 Correcciones, en `main` (pedido de Juan: «SI corregi todo eso junto e intentemos descifrar que pasa con esto»)

- **El campo del correo del pagador empieza vacío y es obligatorio,** en la pantalla de bloqueo y en la página de suscripción, con la aclaración de que puede ser distinto del de Cita Suite. La acción ya no completa el correo de ingreso.
- **Todo error posterior conserva el correo escrito.**
- **Cada rechazo de Mercado Pago se clasifica** (`mpRejectionKind`): pagador no reconocido, pagador que es la cuenta que cobra, monto, credenciales u otro.
  - La pantalla lo dice en palabras simples.
  - El registro guarda la categoría y los códigos de `cause`, saneados, nunca el texto, que puede traer el correo del pagador. Las causas se leen ahora del error de Mercado Pago.
- **Una solicitud pendiente muestra para qué correo es** y que se confirma entrando con esa cuenta.
- **Sincronizar una respuesta sin correo,** como la de una cancelación, ya no borra el correo guardado: las solicitudes canceladas del 18 de noviembre lo habían perdido.
- **Pruebas nuevas:**
  - módulo: la clasificación, las causas, los códigos y el correo guardado;
  - página: el correo exigido, los cuatro rechazos y que el registro no tenga el texto;
  - vista: el campo vacío, el correo de la solicitud pendiente y lo escrito después de un error.
- **Locales:**
  - servidor: 245 archivos y 2.242 pruebas;
  - componentes: 46 archivos y 368 pruebas;
  - `svelte-check`: 1.573 archivos, sin errores;
  - scripts: 197.

### 10.3 Cómo descifrarlo

- **Con esta versión publicada:** repetir el intento con el correo de «Mark». La pantalla va a decir la categoría, y la transmisión en vivo de los registros (`npx wrangler tail app`) va a mostrar la categoría y los códigos.
- **Sin publicar, con las credenciales de prueba:** Juan puede correr en su terminal `node scripts/mercadopago-e2e.mjs probar-creacion --produccion --pagador <correo de «Mark»> --monto 15`. Muestra el texto completo de Mercado Pago y cancela en el acto lo que se haya creado. No le pasa a nadie el correo. Es el entorno de prueba, así que confirma la regla, no el comportamiento de producción.
- **Intentos:** el consultorio de prueba usó 8 de sus 10 intentos diarios de suscripción.

### 10.4 Verificación de las correcciones

- **Primera instantánea:** `verify/pagador-a5db8462` (commit `a5db8462`, instantánea `12f22c51356647137c4d9ddad27212de8e41af68`). Su paquete, la corrida 44409720114, aprobó.
- **Verificación completa:** la corrida 44409688705 falló en una prueba ajena a estos cambios, `e2e/clinical-entry-date.spec.ts:96`. El botón «+ Registrar consulta» de la ficha del paciente siguió deshabilitado durante los 10 segundos de espera: la página nunca terminó de cargar su código.
  - **No viene de estos cambios:** el único cambio en el navegador está en la pantalla de bloqueo, que esa ficha no muestra; el resto es código del servidor.
  - **Evidencia:** el registro de diagnóstico del navegador no tiene ningún error de JavaScript, ningún pedido fallido ni ninguna respuesta de error en la ficha. En las cinco corridas completas anteriores la misma prueba tardó entre 1,1 y 1,4 segundos.
- **Qué hacía la prueba:** para comprobar que el botón llega deshabilitado antes de hidratar, retenía todos los scripts con una ruta de Playwright, iba a la ficha, liberaba los scripts y **quitaba la ruta en el mismo instante**, mientras la página empezaba a pedir sus módulos. Las otras cuatro pruebas que retienen scripts quitan la ruta recién con la página lista, o no la quitan.
- **Reproducción local**, con el servidor de desarrollo en modo de demostración, sin ninguna base real:
  - **con el servidor arrancado en frío,** como en la primera visita a la ficha en CI, la secuencia de la prueba falló **una vez en 37 arranques**. Quedó un solo pedido sin respuesta durante 15 segundos: el módulo de entrada de la aplicación, `.svelte-kit/generated/client/app.js`, pedido justo cuando se quitaba la ruta;
  - **con el servidor ya compilado no falló nunca:** 15 repeticiones de la secuencia, 30 quitando la ruta cuando la página pide su primer script, 40 moviendo ese instante entre 0 y 40 milisegundos, y 10 abandonando la agenda con módulos a medio bajar.
- **Lo que se descartó, y cómo:**
  - **que Chromium deje colgado un pedido pausado al apagarse la intercepción,** con un experimento directo: lo libera. El código de Chromium que lo hace (`InterceptionJob::Detach`) también arranca los pedidos que todavía se estaban preparando;
  - **que se pierda en Playwright,** leyendo su código (versión 1.60): en todos los caminos el pedido se continúa;
  - **que el optimizador de dependencias de Vite haya recompilado y recargado,** porque no dejó mensajes ni en la corrida fallida ni en la aprobada;
  - **que un módulo abortado al dejar la agenda deje tomada la caché del navegador,** frenando la red para abortarlos a propósito: 0 fallas en 10.
- **Causa:** la prueba dependía de interceptar pedidos durante el arranque de la página, y eso tiene dos efectos:
  - mientras hay una ruta activa, Playwright desactiva la caché del navegador. La página vuelve a bajar de Internet la hoja de Google Fonts, que según el estándar demora el script de arranque hasta terminar de bajar;
  - quitar la ruta mientras la página pide sus módulos dejó, con el servidor en frío, el módulo de entrada sin respuesta.

  El mecanismo exacto de ese pedido sin respuesta **no quedó identificado**: ocurrió una vez en 37 arranques y no se repitió en los 34 siguientes, cinco de ellos con el registro completo del protocolo entre Playwright y Chromium.
- **Corrección** (commit `e8f54dba`): la prueba ya no intercepta pedidos.
  - Lee el HTML del servidor con el transporte del navegador (`browserRequest`) y lo analiza con `DOMParser`, que no corre sus scripts. Exige exactamente un botón «+ Registrar consulta» y que esté deshabilitado. Después navega normalmente y exige el botón habilitado.
  - **La comprobación detecta el defecto que protege:** con el botón habilitado a propósito en el servidor, la lectura devolvió `[false]`, y la prueba falla. Se restauró el archivo.
  - Tipos de las pruebas de navegador: sin errores.
  - Regla nueva en `docs/architecture/verificacion.md`, sección de sesiones en las pruebas de navegador.
- **Segunda instantánea:** `verify/pagador-e8f54dba` (commit `e8f54dba`, instantánea `0e1730ae48e7d3e5f9cb9e6a851a879bb19a0b6e`). Su paquete, la corrida 44438391167, aprobó.
- **Juan autorizó la publicación** mientras corría esta verificación: «publicalo».
- **Verificación completa 44438357100:** la prueba de la fecha clínica ya corregida aprobó en 1,75 segundos, y 81 de 83 aprobaron. Falló otra prueba ajena a estos cambios, `e2e/roles-agenda-regression.spec.ts:875`: al abrir «Reprogramar» en un turno, esperaba el pedido de horarios (`/turnos/<id>/slots`) y no salió en 15 segundos.
  - **Causa, en la página del turno:** la sección es un `<details bind:open>`, y los horarios se piden cuando Svelte ve que se abrió. La prueba hacía clic apenas cargaba la página. Un `<summary>` se abre sin JavaScript, pero al hidratar Svelte 5 impone su estado inicial cerrado (`bind_property` asigna `element.open = false`). La sección se volvía a cerrar y nadie pedía los horarios.
  - **Afecta a personas reales:** en un teléfono lento, quien toque «Reprogramar» mientras la página termina de cargar la ve abrirse y cerrarse sola. La guía del proyecto exige que los controles que necesitan JavaScript estén deshabilitados hasta hidratar, y este no lo estaba.
  - **Corrección:** la sección llega `inert` hasta que la página está lista (`createClientReadiness`). Comprobado en un navegador: el clic de Playwright espera a que se quite `inert` y se hace una sola vez, así que la prueba no cambia.
  - **Prueba nueva, primero en rojo:** `page.ssr.test.ts`, al lado de la página, dibuja la página del turno con `svelte/server` y exige la sección inerte. Falló con el código anterior, que mandaba `<details id="reprogramar" class="ux-disclosure">`, y aprobó con la corrección. Los datos del turno pasaron a `page-fixture.ts`, compartido con la prueba de componente.
  - **Locales:** la prueba nueva, 1 de 1; la de componente del turno, 34 de 34; `svelte-check`, 1.575 archivos sin errores; el control de dependencias, 1.019 módulos sin violaciones.
- **Tercera instantánea:** `verify/pagador-f147d127` (commit `f147d127`, instantánea `68cc273385c169e02e22504a7d0d00b2ed532b85`). Las tres verificaciones aprobaron:
  - completa 44442511625: 2.243 pruebas de servidor en 246 archivos, 368 de componentes en 46 archivos, todas las suites SQL, Chromium con 83 de 83, las reservas de Natalia, la demostración y la medición de Natalia;
  - paquete 44442536738;
  - Chromium sobre el paquete 44445038985, con 83 de 83.

### 10.5 Publicación: 18 de noviembre de 2026, 23:47 hora argentina (02:47 UTC del 19)

Juan la autorizó: «publicalo». Sin migración: las 169 del repositorio son las de producción, así que no hubo ensayo ni respaldo nuevo. Sirve el de las 18:54 UTC. El programador no cambió: empaqueta sólo `apps/scheduler/` y `packages/shared/src/scheduled-jobs.ts`.

| Paso | Resultado |
|---|---|
| 0. Paquete | Descargado de 44442536738 en `.verification/releases/pagador-68cc2733`; su manifiesto dice la revisión `68cc273385c169e02e22504a7d0d00b2ed532b85`, con 240 archivos |
| 1. App | Versión `ef410385-86de-46b7-a804-80ba592a2a9c`, a las 02:47 UTC |
| 2. Verificación | `verify-production-release.mjs` a las 02:47:26: 152 archivos idénticos y 78 relaciones sin exposición anónima |
| 3. Historia | `git merge -s ours --no-ff 68cc2733` (`f49995d1`); el código de `main` quedó igual al publicado |

**Comprobación en producción:** los dos `/_app/version.json` dicen `68cc273385c169e02e22504a7d0d00b2ed532b85`.

**Vuelta atrás:** `3d6d34af-b35b-40de-8fca-ecacbae95d72`, la de las 18:27, con el mismo esquema.

### 10.6 El rechazo con el correo de «Mark», descifrado (19 de noviembre, 00:19 hora argentina)

- Juan repitió el intento en el consultorio de prueba con el correo de «Mark». La transmisión en vivo de los registros de producción (`wrangler tail app --format json`, filtrada a esa línea) mostró: **«Mercado Pago rechazó el preapproval: payer_is_seller»**, sin códigos de causa.
- **Qué significa:** el texto de Mercado Pago, que la app no guarda, coincidió con la categoría de pagador igual a la cuenta que cobra (`mpRejectionKind`). Esa categoría también incluye el mensaje «invalid users», que Mercado Pago usa además cuando se mezclan cuentas de prueba con cuentas reales. «Mark» es una cuenta real, la dueña de la aplicación «Cita Suite» en Mercado Pago, así que el caso es el primero: **una cuenta no puede suscribirse a sí misma.** Confirma la hipótesis de 10.1.
- **Por qué Nutri Track funcionó con esa misma cuenta:** usa un plan (`preapproval_plan`) y no crea la suscripción por la API con el correo del pagador. Además, no está verificado que su cuenta cobradora sea «Mark».
- **Para los consultorios reales no cambia nada:** pagan con sus propias cuentas, distintas de la que cobra.
- **Intentos:** el consultorio de prueba usó 9 de sus 10 intentos diarios de suscripción.
- **Punto exacto:** la prueba con dinero real necesita pagar desde **otra cuenta de Mercado Pago**, con otro correo, por ejemplo la de un familiar o una segunda cuenta de Juan. En el consultorio de prueba se escribe el correo de esa cuenta, se entra a Mercado Pago con esa cuenta y se paga el precio simbólico de 15 pesos.
