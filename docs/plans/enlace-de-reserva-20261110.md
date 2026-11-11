# Enlace de reserva con el nombre del consultorio (10 de noviembre de 2026)

Plan, registro y traspaso de esta tarea, en un solo documento. El traspaso del final se actualiza mientras se trabaja.

## 1. Pedido de Juan

Literal, 10 de noviembre de 2026:

> Quiero mejorar drasticamente la apariencia del link de reserva. por ejemplo, en lugar de https://app.cita-suite.com.ar/reservar/8b900b87-bcda-49b6-ad1a-6ff4e80b86dc que diga https://app.cita-suite.com.ar/reservar/consultorio-ramirez y aparezca por defecto en link limpio con el nombre del consultorio

Y a continuación:

> La idea es que el link limpio aparezca por defecto para todos los nuevos consultorios

No incluye un pedido de publicar: la publicación se pide aparte.

## 2. Diagnóstico

- **Por qué el enlace mostraba el identificador.** La página de reserva ya aceptaba la dirección (`/reservar/<dirección>`), pero redirigía siempre a `/reservar/<identificador>`. La pantalla «Reserva online» y el bot de WhatsApp también armaban el enlace con el identificador. Lo cambió Juan el 11 de junio (commit `991f5aa3`, «Actualiza marca Cita Suite y enlaces publicos»). La documentación no registra el motivo, pero los datos lo explican: las direcciones de entonces se hacían con el correo del dueño.
- **Direcciones en producción**, leídas el 10 de noviembre con una consulta de sólo lectura (nombre y dirección de los 25 consultorios):
  - 19 tienen la dirección automática del alta propia: la parte del correo del dueño antes de la arroba y los primeros ocho caracteres de su cuenta. Ramírez tiene `cuentaprueba3-855fc174`. Mostrar esas direcciones habría empeorado el enlace y publicado parte de cada correo.
  - Dos ya tienen la dirección de su nombre: `ricardo-consultorio` y `clinica-petrona`.
  - Cuatro tienen una dirección elegida o escrita por alguien: `natalia-frutos` (Natalia, la única usuaria real), `duplicado-archivado`, `verif-verif_mtmj09f8` y `production-device-a36a381aeaca`.
- **El alta propia** (`ensure_user_default_business`) sigue armando la dirección con el correo, y crea el consultorio con el nombre provisorio «Consultorio». El panel maestro (`create_business_with_owner`) ya usaba el nombre.
- **Defectos encontrados en el camino:**
  - La búsqueda por dirección distinguía mayúsculas y la caché no: `/reservar/Consultorio-Ramirez` funcionaba o no según qué se hubiera consultado antes.
  - «Reserva online» y su subpantalla de webs leían `PUBLIC_SITE_URL` del entorno privado, donde SvelteKit nunca pone las variables `PUBLIC_`. Mostraban el dominio por el que se había abierto la app: entrando por `workers.dev`, un dominio no oficial.

## 3. Decisiones, con su fundamento

1. **La dirección se arma con el nombre** (`consultorio-ramirez`), con la misma regla en la base (`private.business_slug_from_text`) y en la app (`normalizeSlug`, en `apps/web/src/lib/booking/booking-link.ts`). Las dos comparten los mismos vectores de prueba.
2. **Todo consultorio nuevo la tiene por defecto**, creado desde el panel maestro o por alta propia, y la dirección **sigue al nombre** (`businesses.slug_follows_name`). Si después cambia el nombre, cambia el enlace. Es imprescindible para el alta propia: el consultorio nace como «Consultorio» y el dueño le pone el nombre después.
3. **Ningún enlace ya compartido deja de funcionar.** El enlace con el identificador redirige a la dirección actual, y cada dirección que un consultorio deja sigue llevando a él (`private.business_slug_aliases`). Además, ningún otro consultorio puede tomarla: un paciente con un enlace viejo nunca reserva en otro lado. Esto aplica la regla del plan de refactorización: «No invalidar enlaces compartidos ni reservas vigentes para uniformar una etiqueta».
4. **Una dirección escrita a mano es una elección y se respeta:** deja de seguir al nombre. La pantalla «Datos del consultorio» la muestra; vaciar el campo vuelve a armarla con el nombre.
5. **Lo que escriben directamente un operador o un dato de prueba no cambia nunca solo.** Los scripts de producción buscan y borran sus consultorios por dirección: si se la cambiara, dejarían datos sintéticos sin borrar. Por eso la columna vale `false` por defecto y sólo las dos funciones de alta la ponen en `true`.
6. **Los consultorios existentes con dirección automática pasan al nombre**, del más antiguo al más nuevo, y quien ya tiene una dirección la conserva. Las elegidas no cambian: Natalia sigue con `natalia-frutos`.
7. **La base no rechaza una dirección con forma de identificador escrita explícitamente.** 48 archivos de prueba usan el propio identificador como dirección, y el enlace lo resuelve al mismo consultorio. Esa validación queda en la pantalla y en el cálculo automático.
8. **Redirección temporal (302), no permanente**: la dirección sigue al nombre, así que el destino de un identificador o de una dirección vieja puede cambiar.
9. **La carga de la página compara el parámetro de la ruta, nunca `url.pathname`.** SvelteKit vuelve a correr una carga que lee la dirección completa ante cualquier cambio, incluido elegir un horario. Esa optimización está documentada en el mismo archivo; hay una prueba que falla si se lee.

## 4. Implementación

### Base de datos: `supabase/migrations/20261110010000_business_booking_links.sql`

- Columna `public.businesses.slug_follows_name` (por defecto `false`).
- Tabla `private.business_slug_aliases` (dirección anterior → consultorio, se borra con el consultorio). Sin ningún permiso para los roles de la API.
- `private.business_slug_from_text`: la dirección que da un nombre.
- `private.available_business_slug`: la primera dirección libre (base, base-2, base-3…). Libre significa que ningún otro consultorio la usa ni la usó, y que no tiene forma de identificador. Toma un bloqueo por dirección, para que dos altas simultáneas no elijan la misma.
- Disparadores `businesses_assign_slug` (antes) y `businesses_keep_previous_slug` (después), los dos sobre `name, slug, slug_follows_name`. Si el segundo escuchara sólo `slug`, no se enteraría de la dirección que el primero cambia cuando sólo cambia el nombre.
- `public.resolve_public_business_slug(text)`: el consultorio que nombra una dirección, sea la actual, una anterior o la actual escrita con mayúsculas, acentos o espacios. Sólo la llama el servidor (`service_role`).
- Redefinición de `ensure_user_default_business` y `create_business_with_owner`: sólo cambia cómo se elige la dirección. La primera conserva la ruta de búsqueda endurecida el 16 de octubre (`public, auth, pg_temp`); copiarla tal cual de julio la habría deshecho. El texto se generó copiando las versiones vigentes y reemplazando sólo esos fragmentos. Los diffs muestran únicamente esos cambios.
- Paso de datos para los consultorios existentes (punto 6 de las decisiones).

### App

- `apps/web/src/lib/booking/booking-link.ts`: `normalizeSlug`, `publicBookingReference` y `publicBookingPath`. `business.ts` reexporta `normalizeSlug`.
- `public-booking.ts`: `getPublicBusinessBySlug` lee primero la dirección exacta, en una sola consulta como antes. Sólo si no la encuentra pregunta a `resolve_public_business_slug`.
- `public-booking-page.ts`: redirige a la dirección actual conservando la selección. El envío de la reserva sin integración usa la misma búsqueda.
- `messaging.ts`: el bot de WhatsApp envía el enlace con la dirección.
- «Reserva online» (`reserva-online/+page.svelte` y `+page.server.ts`): enlace con la dirección, dominio oficial (`getPublicSiteUrl`) y vínculo «Cambiar la dirección del enlace». La subpantalla de webs usa también el dominio oficial.
- «Datos del consultorio» (`negocio/+page.svelte` y `+page.server.ts`): sección «Enlace de reserva» con la dirección completa a la vista mientras se escribe. El campo vacío significa «armarla con el nombre». Mantiene la regla de la prueba de humo: ningún vínculo a `/reservar/` en esa pantalla.
- `packages/shared/src/database.types.ts`: la columna y la función nuevas, con el formato del generador.

## 5. Compatibilidad y publicación

- La migración se aplica antes que la app. **La app que hoy está en producción funciona con el esquema nuevo:** sus enlaces usan el identificador, «Datos del consultorio» devuelve la dirección que muestra y las dos funciones de alta conservan su firma. Lo único que deja de abrir en esa versión es una dirección vieja que la migración reemplazó (por ejemplo `cuentaprueba3-855fc174`, que figura en enlaces «reservar de nuevo» de correos ya enviados), hasta que se instala la app nueva, que sigue las direcciones anteriores.
- Si hubiera que volver a la versión anterior de la app (`57358b08-92ac-4218-afc8-396f3a89466e`) después de publicar, valdría lo mismo: funciona, salvo esas direcciones viejas.
- **Resultado esperado en producción**, calculado con la regla sobre los datos leídos el 10 de noviembre. Se comprueba después de publicar:
  - Ramírez pasa a `consultorio-ramirez`.
  - Otros con nombre: `consultorio-x`, `consultorio-matorelo`, `consultorio-gimenez`, `consultorio-jazmin` y `consultorio-madara`.
  - Los 13 que se llaman sólo «Consultorio» pasan a `consultorio`, `consultorio-2`… `consultorio-13`, del más antiguo al más nuevo.
  - No cambian `ricardo-consultorio`, `clinica-petrona`, `natalia-frutos`, `duplicado-archivado`, `verif-verif_mtmj09f8` ni `production-device-a36a381aeaca`.
- **Regla comprobada contra los datos reales** el 10 de noviembre a las 19:05, con una lectura de sólo consulta que calcula, por consultorio, qué condición de la migración lo reconoce. No devuelve correos y no modifica nada.
  - Los 19 con dirección hecha del correo cumplen dos condiciones a la vez: la fórmula del alta propia con el correo actual del dueño, y los ocho caracteres de la cuenta de un miembro.
  - `ricardo-consultorio` y `clinica-petrona` cumplen la del nombre: siguen al nombre sin cambiar.
  - Los cuatro elegidos o de prueba no cumplen ninguna: no cambian.
  - La normalización en la base de producción da lo mismo que en la app, por ejemplo «Consultorio de demostración» → `consultorio-de-demostracion`.
  - El más antiguo de los que se llaman sólo «Consultorio» se creó el 17 de mayo: recibe `consultorio`.

## 6. Pruebas

- **Base de datos**, sólo en GitHub:
  - `supabase/tests/business_booking_links.sql`, 17 comprobaciones: normalización, altas por las dos vías, cambio de nombre bajo la seguridad por fila del dueño, direcciones anteriores, protección contra tomar una ajena, permisos y columnas de los disparadores.
  - Par de migración `supabase/tests/migrations/20261110010000_business_booking_links.sql.before.sql` / `.after.sql`: las formas de dirección que hay en producción, incluidos casos adversos (un sufijo de 12 caracteres que no es el formato viejo, un dueño que cambió de correo y una dirección del nombre que ya tiene un consultorio más nuevo).
  - `supabase/tests/run_business_slug_concurrency.sh`: dos altas simultáneas con el mismo nombre.
- **Unitarias**, locales:
  - `booking-link.test.ts`: los vectores compartidos y el enlace.
  - `public-booking.test.ts`: seis casos de la búsqueda, con el cliente real y respuestas HTTP simuladas.
  - `public-booking-page.test.ts`: la redirección y la prueba adversa de `url.pathname`.
  - `messaging.test.ts`: el enlace del bot.
  - `practice-settings.server.test.ts`: el guardado y la carga.
- **Pruebas de las pruebas:** con tres defectos introducidos a propósito, cada prueba nueva falla (comparar `url.pathname`, volver a redirigir al identificador y quitar la búsqueda de direcciones anteriores). El código restaurado quedó idéntico.

## 7. Traspaso: punto exacto

Actualizado: 10 de noviembre de 2026, 18:50 hora argentina.

- **Hecho:** la migración, sus tres archivos de prueba, el módulo `booking-link.ts` con su prueba, los cambios de app y de tipos del apartado 4, la herramienta de capacidad (lee la página por la dirección) y los textos vigentes que decían que el enlace usaba el identificador (`docs/architecture/capacidad.md` y `docs/architecture/clave-de-servicio.md`).
- **Verificado en esta computadora:**
  - `svelte-check` de toda la app: 0 errores y 0 advertencias en 1.571 archivos.
  - Suite unitaria completa de a un proceso: 245 archivos y 2.176 pruebas. Pruebas de componentes: 44 archivos y 356 pruebas.
  - Guardias de `scripts/lib`: 196 pruebas.
  - Dependencias entre módulos: sin violaciones. Tipos del paquete compartido y del programador: sin errores.
  - Cada prueba nueva falla con su defecto introducido a propósito (apartado 6).
- **Recorrido visual** con la app en modo de demostración aislado (sin base real), con un script desechable de Playwright. «Datos del consultorio» en Chromium, Firefox y WebKit, claro y oscuro, a 320, 390, 768 y 1280 px: 56 comprobaciones por motor, sin fallas. Comprueba la vista previa inicial, que siga al nombre, la dirección escrita, el texto que la explica, que no haya desborde horizontal ni con una dirección de 120 caracteres, y que no haya vínculos a `/reservar/` en esa pantalla. Las capturas quedaron en la carpeta temporal de la sesión.
- **«Reserva online» no se pudo recorrer en la demostración:** responde 500, también con la versión publicada (se probó reponiendo esos archivos y restaurándolos idénticos). Es una limitación previa del modo de demostración, anotada en los pendientes. La cubren las pruebas de navegador de GitHub contra una base real (`odonto.smoke`, `theme-modes` y `resolutions`).
- **Commit y GitHub:** `c295f92a` en `main`, subido a GitHub, con `docs/ESTADO-VIGENTE.md` actualizado. `node scripts/check-repo-sync.mjs` aprobó a las 18:47.
- **Primera verificación, corrida `42908547130`** (instantánea `78fd13e6809506b179a1fbe7d1bc9a1f5c8297e9`, rama `verify/enlace-c295f92a`, nivel `full`): **falló en la prueba de la migración, por un defecto de la prueba, no del cambio.** Los datos dieron exactamente lo esperado: cada dirección, el orden y las direcciones anteriores. Pero `format('%s', …)` escribe un valor lógico como `t`/`f`, y la prueba esperaba `true`/`false`. Lo mismo hace `concat_ws`, usado en dos comprobaciones de `business_booking_links.sql` que todavía no habían corrido. Corrección en `3497e5b0`: cada valor lógico pasa por `::text`, que escribe `true`/`false`.
- **Segunda verificación, corrida `42910120596`** (instantánea `d458be70b291af350b1cbe191425746546545484`, rama `verify/enlace-3497e5b0`, nivel `full`). **Pasó todo lo de este cambio:**
  - la migración con su par de prueba;
  - `business_booking_links.sql`;
  - `run_business_slug_concurrency.sh` («two simultaneous practices with the same name got different addresses of their name»);
  - la comparación exacta del archivo de tipos con el generado (`--check`, reproducible).

  **Falló la cuarta prueba de navegador, `appointment-deposits.spec.ts`,** en la lista de **Señas**, que este cambio no toca. A 320 px, el aviso «Última revisión automática: hace 2 min.» quedaba con el número en un renglón y la unidad en el siguiente (regla `split-quantity`). El texto depende de cuánto tarda la prueba en llegar a esa pantalla: el 9 de noviembre pasó con otro tiempo.
  - **Causa:** `formatElapsed` (`apps/web/src/lib/scheduling/deposits.ts`) separaba número y unidad con un espacio común.
  - **Corrección:** un espacio irrompible en minutos, horas y días, como hace el resto de la app («24&nbsp;horas»). Se actualizaron las expectativas de `deposits.test.ts` y el texto fijo del modo de demostración. Las 58 pruebas de señas pasan.
- **Tercera verificación, corrida `42912585860`** (instantánea `4e43d61c7de6d8a790faa1890acdec5b65e48d9c` de `4d77ae70`, rama `verify/enlace-4d77ae70`, nivel `full`). Pasaron 54 pruebas de navegador, incluida la de señas. **Falló `resolutions.spec.ts`, y esta vez por este cambio:** en «Datos del consultorio», a 320×568, la palabra «booking» de la dirección de prueba `booking-e2e-isolated` quedó partida en dos renglones (regla `broken-word`).
  - **Causa:** Chromium no ofrece un corte de renglón después de «/» en una dirección web. «…/reservar/booking-» no entraba en 233 px, y la regla global `overflow-wrap: anywhere` partió la palabra. Firefox sí corta en la barra; por eso el recorrido local de esa tarde no lo mostró: medía desbordes, no palabras partidas.
  - **Corrección:** un `<wbr />` después de «/reservar/» y letra `text-sm` en teléfonos (`sm:text-base` desde 640 px). Así `app.cita-suite.com.ar/reservar/` entra en un renglón a 320 px y la dirección baja entera al siguiente. Se quitó `break-words`, que repetía la regla global.
  - **Comprobación local** con la demostración aislada y el dominio real en los enlaces (`PUBLIC_SITE_URL=https://app.cita-suite.com.ar`), con la misma regla de palabras partidas que el ayudante de las pruebas (`e2e/helpers/layout-usability.ts`). Ocho direcciones (la vacía, `booking-e2e-isolated`, `consultorio-ramirez`, `clinica-petrona`, `natalia-frutos`, `odontologia`, `consultorio-13` y `turnos-dra-gomez`) en seis anchos (320, 360, 375, 390, 414 y 768): 48 combinaciones por motor, sin fallas en Chromium, Firefox ni WebKit.
  - **Prueba de la prueba:** sin el `<wbr />`, la misma medición encuentra 5 fallas a 320 px en Chromium, entre ellas «booking», la de GitHub. Restaurado idéntico.
- **Cuarta verificación, corrida `42916668842`** (instantánea `61f8e20dccc587d5cd9542dc937f6c31121fa823` de `ab59f865`, rama `verify/enlace-ab59f865`, nivel `full`). Pasaron 65 pruebas de navegador, entre ellas la de resoluciones. **Falló la número 66, `staff-management.spec.ts`,** que no toca nada de este cambio: después de `page.reload()`, al abrir «Reprogramar» esperó 15 s la respuesta de `/turnos/<id>/slots` y nunca llegó.
  - **Evidencia:** captura y contexto del error, recuperados del registro con `scripts/collect-verification-evidence.py`. La sección quedó cerrada, con su título enfocado.
  - **Causa:** la sección usa `bind:open` con estado inicial cerrado, y un efecto pide los horarios al abrirla (`apps/web/src/routes/odonto/turnos/[appointmentId]/+page.svelte`). Un clic antes de que cargue el JavaScript abre la sección de forma nativa; Svelte, al tomar el control, la vuelve a cerrar y el pedido no sale. Es la intermitencia de esta prueba que los pendientes registraban «sin causa conocida».
  - **Corrección en la prueba:** espera a que la red quede quieta después de recargar, como hacen otras 13 pruebas y la de modos de color en esta misma página. El límite de la app (un clic durante la carga se pierde) queda en los pendientes, como el de Safari.
- **Quinta verificación, corrida `42921870091`** (instantánea `813fabd2985b59d1c729776e91167caef2bf7929` de `4dfbb827`, rama `verify/enlace-4dfbb827`, nivel `full`). Pasaron 68 pruebas de navegador, entre ellas `staff-management` con su espera. **Falló la número 69, `theme-modes.spec.ts`** («the account menus switch the mode at once by keyboard…»), que no toca este cambio: después de entrar a la agenda pulsó Enter sobre el botón de la cuenta y el menú nunca se abrió.
  - **Evidencia:** captura recuperada del registro: la agenda, con el menú de la cuenta cerrado.
  - **Causa:** la misma carrera que en `staff-management`. La prueba comprueba lo que ya trae el HTML del servidor y pulsa la tecla antes de que cargue el JavaScript. Ese botón no se deshabilita hasta entonces, a diferencia de «+ Nuevo turno», así que la pulsación se pierde.
  - **Corrección en las pruebas:** espera de red quieta en las cuatro entradas del archivo que interactúan enseguida: las dos de la prueba que falló (computadora y teléfono), y la entrada y la recarga final de la prueba siguiente («the selector always shows…»), que hacía clic en el mismo botón. Las otras pruebas de ese archivo ya esperaban la red quieta.
- **Sexta verificación, corrida `42925043007`** (instantánea `0548687ef1ca526f0901d371ea9bbc97027a18c7` de `2021b30b`, rama `verify/enlace-2021b30b`, nivel `full`). **Pasaron las 82 pruebas de navegador.** Falló el paso siguiente, `scripts/qa-natalia-direct-booking.mjs` (reserva directa desde la web de Natalia): al confirmar el turno de la vista de computadora, no llegó al comprobante (`/turno/<token>`) en 30 s.
  - **Lo que se sabe:** el recorrido entra por la integración (`/embed/v1/<clave>`), no por `/reservar/`. Este cambio no interviene: la redirección no aplica a la integración, y la búsqueda por dirección recibe el identificador, que lee igual que antes. La captura del formulario completo, previa a confirmar, no muestra errores. Los registros del servidor no tienen ningún error de ese envío.
  - **Lo que falta:** qué mostró la página después de confirmar; el script no guardaba nada en ese momento. Ahora, si la confirmación no llega al comprobante, guarda la dirección, los avisos visibles y una captura antes de fallar. Sin antecedentes documentados de esta falla.
- **Séptima verificación, corrida `42928619423`** (instantánea `0531263ec535c14c0848ba0eb35361c91ec2da1e` de `0bf3dbc3`, rama `verify/enlace-0bf3dbc3`, nivel `full`). Volvieron a pasar las 82 pruebas de navegador y volvió a fallar la reserva directa de Natalia. **Esta vez el diagnóstico dio la causa:** la página quedó en `/embed/v1/<clave>` sin avisos, y la captura muestra el campo «Correo electrónico» obligatorio vacío («Completá este dato para continuar»).
  - **Causa, previa a este cambio:** desde la etapa E (6 de noviembre) la reserva pública pide el correo por defecto, y `qa-natalia-direct-booking.mjs` nunca lo completa.
  - **Por qué nadie lo vio:** ese script sólo corre en los niveles `full` y `release`, no en el nivel `browser` con selección, que es el que usa el procedimiento de publicación vigente. Ninguna de las últimas 120 corridas exitosas fue del nivel `full`.
  - **Corrección:** el script completa el correo con `paciente-prueba-<perfil>@example.test`, un dominio reservado que nunca recibe correo. La demostración del navegador y la medición de Natalia, los pasos que siguen, no envían reservas.
- **Octava verificación, corrida `42932704121`** (instantánea `579389d25b37cdd2b458c953e5581ab38edbd0a9` de `1b23eb86`, rama `verify/enlace-1b23eb86`, nivel `full`). **Pasó toda la etapa de base, autenticación, almacenamiento y navegador:** las 82 pruebas y las dos reservas directas de Natalia (computadora y teléfono). **Falló el paso siguiente, `demo-browser`,** en `odonto.smoke.spec.ts` («muestra reserva pública, turno por token…»): esperaba «Necesito reprogramar» en la página del turno.
  - **Causa, previa a este cambio:** la etapa E (commit `98a48c8e`, 3 de noviembre) reemplazó ese pedido por la reprogramación autónoma. Hoy la página muestra «Gestionar mi turno» con «Confirmo que voy» y los vínculos «Reprogramar turno» y «Cancelar turno». La prueba seguía esperando el texto viejo y «Cancelar turno» como sección plegable. Como el paso sólo corre en el nivel `full`, nadie lo vio.
  - **Corrección:** la prueba comprueba los dos vínculos y sus destinos (`?accion=reprogramar` y `?accion=cancelar`), los mismos a los que redirigen los alias que la misma prueba verifica después.
  - **Comprobación local:** las tres pruebas de la demostración (`--grep 'Reserva pública - modo demo'`), contra la demostración aislada de esta computadora: 3 de 3 aprobadas.
  - **Lo que no se pudo adelantar:** el paso siguiente, `natalia-performance` (`measure-natalia-baseline.mjs`), se niega a correr fuera de GitHub. Este cambio no toca la web de Natalia.
- **Novena verificación, corrida `42936342156`: APROBADA** (instantánea `a18b7364aba6a4534f4f14e830ebe35c9c1c006f` de `e127841a`, rama `verify/enlace-e127841a`, nivel `full`, 22 min 53 s). Es la primera corrida completa exitosa en mucho tiempo: ninguna de las últimas 120 exitosas era de este nivel. Pasaron todas las etapas:
  - plan aprobado, inventario y tipos del paquete compartido, la app, las pruebas de navegador, Natalia y el programador;
  - pruebas de los scripts, del programador y de la recuperación de evidencia, y arquitectura;
  - pruebas unitarias de servidor y de componentes, y exportación a planilla;
  - base reconstruida con el par de la migración `20261110010000`, `business_booking_links.sql`, todas las suites SQL, todas las de concurrencia (incluida `run_business_slug_concurrency.sh`) y la comparación exacta de tipos;
  - las 82 pruebas de navegador y las dos reservas directas de Natalia (computadora y teléfono);
  - las 3 pruebas de la demostración y la medición de la web de Natalia contra su línea de base.
- **Paquete, corrida `42939375661`: aprobado.** Sobre la misma instantánea, artefacto `cloudflare-staging-a18b7364aba6a4534f4f14e830ebe35c9c1c006f`, que se conserva tres días.
- **Suite de navegador sobre el paquete, corrida `42939635382`: aprobada, 82 de 82** (`level=browser`, `browser_grep=.`, `artifact_run=42939375661`, 14 min 48 s). Corre la compilación de producción en el entorno de Cloudflare.
- **Evidencia completa para publicar**, toda sobre la instantánea `a18b7364aba6a4534f4f14e830ebe35c9c1c006f` (de `e127841a`): verificación completa `42936342156`, paquete `42939375661` y navegador sobre el paquete `42939635382`.
- **Juan autorizó la publicación** el 10 de noviembre: «PUBLICALO».

### Publicación: 10 de noviembre de 2026, 22:58 hora argentina (01:58 UTC del 11)

Se siguió la secuencia de abajo, un paso por vez. Antes se comprobó que el puerto 5432 del pooler respondía, con la ruta directa por la red local, sin VPN.

| Paso | Resultado |
|---|---|
| 0. Paquete | Descargado de 42939375661 en `.verification/releases/enlace-a18b7364`; su manifiesto dice la revisión `a18b7364aba6a4534f4f14e830ebe35c9c1c006f` |
| 1. Ensayo | 01:55 UTC: 166 aplicadas, 1 pendiente, sin fallas, revertido. Las diferencias de catálogo son las de la migración (5 funciones, la columna, los 2 disparadores y los cuerpos de las 2 funciones de alta) y los 4 disparadores de almacenamiento de Supabase que ya mostraba el ensayo del 9 de noviembre |
| 2. Respaldo | `~/.local/share/cita-suite/backups/production-2026-11-11T01-55-43-360Z`: 128 tablas, 4.463 filas, 166 migraciones, 26 objetos, sin fallas |
| 3. Programador sin cron | Versión `b299e2b6-2468-498a-9e2b-ec5f38aced99` |
| 4. Migración | `20261110010000`, SHA-256 `a7f7712146b3e00ecf752770a55cc7727aae7b1a04cee636a3fbf31e32ca9781`: de 166 a 167 a las 01:57:52, en 1,7 s |
| 5. App | Versión `6cf5a14c-cd2c-44e9-8389-f9d7efb38817`, revisión `a18b7364`. `verify-production-release.mjs` a las 01:58:50: 152 archivos idénticos y 78 relaciones sin exposición anónima |
| 6. Programador con cron | Versión `328b3dba-7ceb-4995-b993-befb86a48184`, con los cinco cron |
| 7. Historia | `git merge -s ours --no-ff a18b7364`, registro vigente y guía de publicación actualizados |

**Comprobación en producción:**
- **Las 25 direcciones** coinciden con las previstas en el apartado 5, leídas con una consulta de sólo lectura: los 13 «Consultorio» en `consultorio` a `consultorio-13`, Ramírez en `consultorio-ramirez`, y cada una de las 19 cambiadas con su dirección anterior guardada. Natalia, el duplicado archivado y los dos de prueba no cambiaron.
- **El identificador de Ramírez es `8b900b87-bcda-49b6-ad1a-6ff4e80b86dc`**, el del ejemplo de Juan. `/reservar/8b900b87-bcda-49b6-ad1a-6ff4e80b86dc`, `/reservar/cuentaprueba3-855fc174`, `/reservar/Consultorio-Ramirez` y `/reservar/consultorio-ramírez` responden 302 a `/reservar/consultorio-ramirez`, y la selección se conserva.
- `/reservar/consultorio-ramirez` y `/reservar/natalia-frutos` abren la página de cada consultorio.
- La integración de la web de Natalia (`/embed/v1/<su clave>`) responde con su tema y su nombre, y su web está en línea.
- **Pantallas reales**, con la cuenta de prueba de producción, que es la dueña de Consultorio Ramirez, un solo ingreso y sin guardar nada, a 390 y 1280 px:
  - «Reserva online» muestra «Agenda de Consultorio Ramirez» y el enlace `https://app.cita-suite.com.ar/reservar/consultorio-ramirez`. «Ver como paciente» lleva a esa dirección y «Cambiar la dirección del enlace» a la sección de «Datos del consultorio»;
  - «Datos del consultorio» muestra `app.cita-suite.com.ar/reservar/consultorio-ramirez`, con el campo vacío porque la dirección sigue al nombre;
  - sin desborde horizontal en ningún caso. A 390 px la vista previa corta la dirección en su guion («consultorio-» / «ramirez»), un corte que las reglas de diseño aceptan.

**Verificación posterior en los otros motores**, sobre el paquete publicado, como en las publicaciones anteriores:
- **Firefox, corrida 42943383010: 81 de 82.** Falló `reception-email.spec.ts`, que no toca este cambio. Todas sus comprobaciones funcionales pasaron, pero al final quedaron 4 errores «error loading dynamically imported module» sin un pedido cancelado que los emparejara. La prueba abre una ventana aparte y la hace navegar al guardar; Firefox puede abandonar la carga de módulos en ese momento sin informar el pedido como cancelado. **Repetida sola, corrida 42947201668: aprobada.** Queda en los pendientes como intermitencia de esa prueba.
- **WebKit, corrida 42947613261: 79 aprobadas, las 2 omisiones declaradas de siempre y 1 falla,** en `theme-modes.spec.ts` («every screen… WCAG contrast»), que no es de contraste ni de este cambio. En un paso del recorrido, la agenda a 390 px no cargó su JavaScript en 15 s: «Abrir menú», «+ Nuevo turno» y «Buscar» seguían deshabilitados, que es como la app los muestra hasta cargar. El servidor de prueba (`workerd`) registró dos «Broken pipe». **Repetida sola, corrida 42949528138: aprobada.** Queda en los pendientes, junto al límite conocido de `wrangler dev`.
- **Conclusión:** en los tres motores, todo lo que falló pasó al repetirlo solo, y nada de eso toca el enlace de reserva.

### Secuencia de publicación (ejecutada)

Es la secuencia de la etapa E ([guía](../architecture/publicacion-y-reversion.md#e--publicación-y-recuperación-compatible-5-de-noviembre)), adaptada. Un paso por vez, leyendo el resultado antes del siguiente. **Precondición:** desde esta máquina tiene que responder el puerto 5432 de la base; con la VPN encendida no responde.

```bash
# 0. El paquete probado, descargado en una carpeta nueva y vacía; nunca recompilado.
D=.verification/releases/enlace-a18b7364
gh run download 42939375661 --repo Juan4787/cita-suite-verificacion --name cloudflare-staging-a18b7364aba6a4534f4f14e830ebe35c9c1c006f --dir "$D"
# 1. Ensayo de la transacción completa contra el esquema real; siempre se revierte.
node scripts/rehearse-production-migrations.mjs
# 2. Respaldo previo.
node scripts/backup-production.mjs
# 3. Programador sin cron mientras cambian esquema y app.
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs scheduler-without-crons
# 4. La migración 20261110010000, en una transacción: todo o nada.
node scripts/apply-production-migrations.mjs <directorio del respaldo del paso 2>
# 5. App: el paquete exacto, y su verificación.
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs app "$D"
node scripts/verify-production-release.mjs "$D"
# 6. Programador con sus cron.
NODE_OPTIONS=--max-old-space-size=192 node scripts/deploy-production-workers.mjs scheduler
```

7. En el mismo paso: `git merge -s ours --no-ff a18b7364aba6a4534f4f14e830ebe35c9c1c006f`; `docs/ESTADO-VIGENTE.md` con la revisión y la versión publicadas, la lista de código distinto vacía y 167 migraciones; subir a GitHub y correr `node scripts/check-repo-sync.mjs`.
8. **Comprobación en producción:**
   - las direcciones resultantes, con una lectura de sólo consulta, contra el apartado 5;
   - `https://app.cita-suite.com.ar/reservar/consultorio-ramirez` abre la reserva de Ramírez;
   - su identificador y su dirección vieja `cuentaprueba3-855fc174` redirigen a esa dirección;
   - `https://app.cita-suite.com.ar/reservar/natalia-frutos` sigue igual;
   - «Reserva online» muestra el enlace nuevo con el dominio oficial.

**Si algo falla:** antes del paso 4 la base no cambió: se reinstala el programador con `scheduler`. Si falla el paso 4, la transacción se revierte entera. Después del paso 4, la app anterior (`57358b08-92ac-4218-afc8-396f3a89466e`) funciona con el esquema nuevo (apartado 5), así que `wrangler rollback` a esa versión es válido. Sólo las direcciones viejas reemplazadas dejan de abrir mientras esté instalada. Si fallara la comparación de tipos, recuperar el archivo generado de la evidencia (procedimiento en `docs/plans/traspaso-senas-avisos-natalia.md`, «Regenerar tipos después de cambiar la migración»).
- **Arreglos previos que encontró la verificación completa, fuera del enlace,** en el mismo `main`:
  - el tiempo transcurrido de la lista de señas, que se partía a 320 px;
  - las esperas de carga que faltaban en `staff-management` y `theme-modes`;
  - el correo que faltaba en la reserva directa de Natalia;
  - la gestión del turno de la prueba de la demostración.

  Los tres últimos venían desactualizados desde la etapa E: esos pasos sólo corren en el nivel `full`.
- **Publicación en producción, cuando Juan la autorice,** en el orden de la [guía](../architecture/publicacion-y-reversion.md#e--publicación-y-recuperación-compatible-5-de-noviembre), un paso por vez:
  1. `node scripts/rehearse-production-migrations.mjs`;
  2. `node scripts/backup-production.mjs`;
  3. `deploy-production-workers.mjs scheduler-without-crons`;
  4. `apply-production-migrations.mjs <respaldo>`, sólo la 167;
  5. `deploy-production-workers.mjs app <paquete>` y `verify-production-release.mjs <paquete>`;
  6. `deploy-production-workers.mjs scheduler`.

  Después:
  - comprobar las direcciones contra el apartado 5: Ramírez en `consultorio-ramirez`, `/reservar/<identificador>` redirigiendo y Natalia en `natalia-frutos`;
  - en el mismo paso, la instantánea entra a `main` (`git merge -s ours --no-ff`), se actualiza `docs/ESTADO-VIGENTE.md`, se sube y se corre `node scripts/check-repo-sync.mjs`.
- **Comandos para retomar:**
  - `node scripts/check-repo-sync.mjs`.
  - `cd apps/web && npx vitest run <archivo> --maxWorkers=1 --no-file-parallelism`.
  - La migración ya es la fuente. El script que la generó copiando las dos funciones vigentes quedó en la carpeta temporal de la sesión, sólo como evidencia.
