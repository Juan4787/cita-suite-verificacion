# Entrega a Natalia: plan de implementación de lo que falta construir

> **Origen:** plan escrito el 27 de noviembre de 2026, con las decisiones de Juan del 26 y el 27 de noviembre, para que lo ejecute otro agente.
>
> **Qué reemplaza:** las propuestas del 26 de noviembre (commit `e6591970`), que siguen en la historia de Git.
>
> **Qué fija y qué no:**
> - fija **qué** tiene que quedar resuelto, **cómo se trabaja** y **con qué criterios se aprueba** cada cosa;
> - no dice cómo programar cada cosa: eso lo decide el ejecutor, con su fundamento escrito;
> - las rutas de código que aparecen son contexto, para saber dónde está hoy cada cosa, y no instrucciones.
>
> **De dónde sale:**
> - las respuestas de Natalia del 24 de noviembre, con el texto literal y el análisis en `docs/clientes/natalia-frutos/`, que es privado y está fuera de Git;
> - la revisión del código de producción `b6c3a8ae`.
>
> **Lugar en la entrega:** los pasos 0, 1 y 2 están hechos ([pendientes vigentes](pendientes-vigentes.md)).
> - Este plan cubre lo que falta antes de entregar: los lotes 0 a 3, los cambios en la web de Natalia, el consultorio de prueba, la configuración de su consultorio y la importación de su planilla.
> - La auditoría final y el paso 3 tienen sus propios planes.

## 0. Punto de control

Es el único lugar con el estado exacto. Se actualiza antes y después de cada paso con efectos.

| Dato | Valor |
|---|---|
| Estado | **Lote 1 (P6, P7, P9, P10) aprobado, publicado y comprobado en producción** (28 de noviembre, 03:53–04:14 AR / 06:53–07:14 UTC). Producción sirve `268b3b1c` (Worker `app` `aaec6637-eb68-479f-b580-71e3a5068790`, `cita-suite-scheduler` `24f7ceef-d9c1-48c4-b886-5fb7125554a1`, 172 migraciones). Lote 0 y Lote 1 cerrados; listo para iniciar Lote 2A cuando Juan lo indique |
| Orden de Juan para empezar | Lote 0: 27-nov 16:40 AR (publicado 20:24 AR). **Lote 1:** 27-nov 23:53 AR («si avanza») y **28 de noviembre de 2026, 03:48 AR (06:48 UTC): «publicalo»** |
| Ejecutor | Gemini (Juan, 27–28 de noviembre). Conector de Gmail activo para `citasuite@gmail.com`, comprobado con correo virtual real de Lote 1 el 28 de noviembre |
| Lote en curso | **Lote 1 cerrado** — siguiente lote: **Lote 2A (P5, P2, P3)** (no iniciado; espera indicación de Juan) |
| Siguiente paso exacto | Iniciar el **Lote 2A (P5 autogestión hasta N horas, P2 plazo de seña para reservas tardías + claridad + explicación desplegable con soporte, P3 marca «No cancelar sus turnos por seña impaga»)** cuando Juan lo indique, empezando por la matriz completa de correos requerida por la sección 5 |
| Candidata y corridas de GitHub | **Lote 1 (publicado):** instantánea `268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab` (`verify/entrega-natalia-lote-1`), paquete `46111629145` (`cloudflare-staging-268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab`, `bundleSha256=4f289ef7e60e305fca7eadcf317dc457cbbc26e6a49cfe921730358bc1102d9a`, zip SHA-256 `f4d0dbb734cea26f100249a226018ecda45e38cb93bc78876a98dbc769be1546`): `level=sql` `46103796129` (**OK**, 4m10s, 172 migraciones, 125 suites SQL, `entrega_natalia_lote1.sql` 13/13 y tipos exactos byte a byte); `level=full` `46110017393` (**OK**, 19m33s, `86/86` Chromium dev + `3/3` demo + LibreOffice + Natalia + 172 migraciones + 125 SQL + tipos exactos); `operation=artifact` `46111629145` (**OK**, 1m8s); **Chromium completo** `46111733581` (**OK**, 12m56s, **`86/86`**, 0 omitidas, 0 inestables); **Firefox completo** `46114155114` (**OK**, 18m36s, **`86/86`**, 0 omitidas, 0 inestables); **WebKit completo** `46115593778` (**OK**, 19m37s, **`84/86`**, 2 omitidas declaradas de WebKit en Linux, 0 inestables); Worker `app` **`aaec6637-eb68-479f-b580-71e3a5068790`**, vuelta atrás válida `7a4648b2-11ff-405f-8d5f-df4406e7d6ab` (`3bad70e8`, Lote 0) |
| Archivos tocados sin commit | Ninguno (`main` sincronizada con `origin/main` y producción `268b3b1c`, `check-repo-sync.mjs` OK) |
| Última actualización | 28 de noviembre de 2026, 04:15 hora argentina (07:15 UTC) |

### Escrituras vivas en producción

Todo lo que se crea en producción y todavía no se limpió, con estas columnas: qué es, dónde está, sus identificadores, su estado y su evidencia.
- Se anota **antes** de crearlo, y los identificadores apenas existen.
- Al limpiarlo pasa a «Limpiada», con su evidencia.

| Qué | Dónde | Identificadores | Estado | Evidencia |
|---|---|---|---|---|
| Consultorio de prueba «Dra. Natalia Frutos — PRUEBA» (remitente `turnos@prueba-correo.cita-suite.com.ar`, WhatsApp `NUMERO_DE_SOPORTE`, cuenta dueña sintética `citasuite+prueba-natalia-duena@gmail.com`) | Producción (Supabase + `app.cita-suite.com.ar`) | Consultorio `c121c69c-f90b-4248-89a9-cd6e5bed6163` (`slug: natalia-frutos-prueba`), dueña sintética `5582dd85-0faa-43e0-bc8d-a62362dacee9`, integración `0665b8b2-ceb5-4c2b-9bf2-6d50580b10f7`, remitente `turnos@prueba-correo.cita-suite.com.ar` (`1c7a829ff1127`) | **Activo** (limpio de turnos/pacientes/ajustes temporales de Lotes 0 y 1; se conserva para Lotes 2A–3 y prueba con conocidos; se archiva al arranque) | `.verification/entrega-natalia-implementacion/lote-0/evidencia/consultorio-prueba.json` y `.verification/entrega-natalia-implementacion/lote-1/evidencia/cleanup-lote1-data.json` |
| Turnos, pacientes, entregas y tokens sintéticos del Lote 0 dentro de «Dra. Natalia Frutos — PRUEBA» (D1 presencial/virtual, D2 baja vencida, D3 con/sin correo) | Producción (dentro de `natalia-frutos-prueba` únicamente) | Turnos D1 `76b232ae-900c-46ba-acdd-ef57d3d88f9c` (presencial) y `a81089b3-7a20-410e-b8bd-24b734a92d9c` (virtual); turnos D3 `85c00947-d611-45cd-bbf8-3e4a2d4eaa45` y `97fe66f3-71a0-454c-9769-bd04d54bde13`; 4 pacientes sintéticos y 1 token vencido | **Limpiada** (`2026-11-28T00:01:20Z`: `appointments: 0`, `patients: 0`, `deliveries: 0`, `tokens: 0`, `senderReady: true`) | `.verification/entrega-natalia-implementacion/lote-0/evidencia/cleanup-lote0-data.json` |
| Pruebas en vivo del Lote 1 dentro de «Dra. Natalia Frutos — PRUEBA» (ajustes temporales de horizonte 365 días, arancel con ajuste mensual, enlace Meet en `video_instructions`, correo de contacto y 1 turno virtual real hacia `citasuite@gmail.com`) | Producción (dentro de `natalia-frutos-prueba` únicamente) | Turno virtual `58c1b279-6a17-4a49-b8e0-03cb4eb19e23`, paciente `1ca7e334-d1ff-4a19-8ad2-3bc2b796b0f5`, regla domingo temporal `6c2be3c5-c9aa-4092-8453-9553dbc5e5d0`, política de arancel temporal `8792f487-2480-4a2b-b855-9894321ba278` | **Limpiada** (`2026-11-28T07:13:38Z`: `appointments: 0`, `patients: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `bookingAttempts: 0`, `pricePolicies: 0`, `sundayRules: 0`, configuración previa restaurada y `senderReady: true`) | `.verification/entrega-natalia-implementacion/lote-1/evidencia/cleanup-lote1-data.json` |

### Conexiones y requisitos previos (comprobado el 27 de noviembre)

**Disponible:**
- **GitHub:**
  - las cuentas `Juan4787` (la activa) y `juan-altamira`, las dos con permisos de repositorio y de flujos;
  - el repositorio de verificación responde por la clave secundaria.
- **Base de producción:** responde una consulta de sólo lectura por el puerto 6543. Ese día también respondía el 5432. Si la VPN vuelve a bloquearlo, hay que pausarla para la copia y las migraciones.
- **Cloudflare** (`wrangler`): sesión con permiso de escritura sobre los Workers y sus secretos. Los registros DNS se cargan desde el panel.
- **Zoho:**
  - la consulta autenticada funciona;
  - los remitentes de Natalia y de Ramírez están verificados.
- **Bandeja de `citasuite@gmail.com`:** se puede revisar con el conector de Gmail: dónde quedó cada correo y qué dice.
- **BrowserStack:** cuenta activa, con plan gratuito, para probar en teléfonos reales.
- **Web de Natalia:**
  - se publica con la cuenta `juan-altamira`, que administra el repositorio. La cuenta activa sólo puede leerlo;
  - Vercel publica solo al subir a `main`.

**Decidido o resuelto el 27 de noviembre:**
- **Crédito de Zoho:** vence el 3 de diciembre de 2026. Juan decidió que no frena el avance: se sigue igual.
- **Número de WhatsApp de soporte:** está en el `.env` local, como `NUMERO_DE_SOPORTE`, fuera de Git. Al implementar P2 se carga en la configuración del Worker. Nunca va al código ni al repositorio.
- **Lectura de la planilla con sus colores:**
  - la biblioteca `openpyxl` 3.1.5 quedó instalada en un entorno privado, `~/.local/share/cita-suite/importacion/venv`;
  - la planilla exportada como Excel va en `docs/clientes/natalia-frutos/planilla/`, que es privada y está fuera de Git.
- **Planilla recibida el 27 de noviembre:** está en `docs/clientes/natalia-frutos/planilla/planilla-turnos-20261127.xlsx`, con permisos 600. Al lado está `resumen-planilla-20261127.json`, con su estructura y sin datos de pacientes.
  - Tiene 21 pestañas, una por mes, de septiembre de 2025 a mayo de 2027. En la reunión se dijo «hasta julio», pero manda el archivo.
  - Los estados son rellenos fijos de color, sin formato condicional, así que se pueden leer.
  - Hay 37 colores distintos y 9.814 celdas pintadas. Muchos colores pueden ser de diseño, como encabezados y días, y no estados.
  - Esta exportación es para el ensayo. El viernes de la carga se exporta de nuevo.
- **Alcance de la importación** (Juan, 27 de noviembre):
  - **turnos:** sólo los activos, desde el lunes de arranque, sin turnos pasados ni cancelados;
  - **pacientes:** se crean las fichas de todos los que aparecen en la planilla, también de los que sólo figuran en meses pasados, con toda la información disponible.
- **Reserva pública del consultorio de Natalia:** queda abierta. Juan decidió el 27 de noviembre que no hace falta cerrarla, porque Natalia no compartió su web con nadie.
- **Paneles de Zoho y Cloudflare:** ya no hacen falta para el consultorio de prueba. Si algún paso futuro los necesita, rige la regla de la sección 7.2.
- **Staging:**
  - **credenciales:** están en `~/.config/cita-suite/staging/` (`connection.env`, `api-keys.json` y `worker-secrets.json`, con permisos 600), y los scripts de staging las leen de ahí;
  - **conexión:** desde esta computadora responde por el puerto 6543; por el 5432, la conexión se cuelga. GitHub llega a los dos;
  - **está atrasado:** tiene 166 migraciones, la última del 9 de noviembre, contra 170 de producción. Antes de usarlo se migra desde GitHub, con `staging-operations.yml` y la operación `migrations`;
  - **dominio:** se publica en `workers.dev`, que no es un dominio oficial, así que no sirve para la prueba con los conocidos.

**Falta:**
- ~~**Un consultorio de prueba que mande correos reales y cuya configuración se pueda cambiar:**~~ **Creado y comprobado en producción el 27 de noviembre de 2026** al cerrar el lote 0:
  - nombre **«Dra. Natalia Frutos — PRUEBA»** (`c121c69c-f90b-4248-89a9-cd6e5bed6163`) y dirección de reserva `natalia-frutos-prueba`;
  - remitente `turnos@prueba-correo.cita-suite.com.ar` (`1c7a829ff1127`, sin dirección de respuesta), comprobado con 2 correos reales entregados en la bandeja principal de `citasuite@gmail.com`;
  - WhatsApp configurado con el número de soporte durante la verificación de los lotes (al iniciar la prueba con los conocidos se cambia al de Natalia y se invita a Natalia y a su secretaria con sus cuentas reales).
  - Limpio de los registros sintéticos del lote 0 (`0` turnos, `0` pacientes, `0` entregas, `0` tokens) y listo para los lotes 1–3.
- **Confirmar la leyenda de colores:** se dedujo del archivo el 27 de noviembre, y está en `docs/clientes/natalia-frutos/planilla/leyenda-deducida-20261127.md`.
  - En los meses que se importan sólo aparecen el rojo (días u horarios sin turnos), el verde (lo ya hecho) y el amarillo (notas), más 9 celdas sueltas.
  - Natalia o su secretaria la confirman al revisar el informe del ensayo. No hace falta un formulario aparte.
- **Datos de Natalia,** que sólo hacen falta para su configuración: los datos de transferencia, el correo de la secretaria, el enlace de Meet, el enlace de reseñas y el texto de las condiciones de cancelación.

## 1. Pedido y decisiones de Juan

### 1.1 Regla para cada implementación nueva (26 de noviembre, literal)

«En cada nueva implementacion dame tu mejor propuesta y como se resolveria cada edge case. priorizar soluciones escalables que puedan servir a otros consultorios y elegir la solucion mas facil de mantener cuando resuelva exactamente lo mismo. En caso de que una solucion que resuelva CASI lo mismo pero sea muchisimo mas sencilla que la que lo resuelve solo un poco mejor, presentame ambas. Si un problema solo puede resolverse con una implementacion complicada y consideras que no aporta comercialmente demasiado, decimelo.»

### 1.2 Decisiones del 26 de noviembre

- **Aviso de seña por vencer:** es un correo al paciente que lo lleva a Cita Suite, con todos los datos para pagar y el mensaje de WhatsApp armado para avisarle al consultorio que pagó.
- **Correo del paciente:** sigue obligatorio. Si fuera voluntario, muchos no lo completarían y no recibirían los avisos.
- **Seña:** conserva su monto. Lo único nuevo es el vencimiento: una semana antes del turno.
- **Turnos para el mismo día:** la anticipación mínima queda en 60 minutos.
- **Formulario y transcripción:** si no coinciden, manda lo que Natalia escribió en el formulario.
- **Reservas hechas con menos de una semana:** el turno vence si el paciente no transfiere en 48 horas.
- **Importación:** la planilla se carga el viernes a la noche anterior al lunes de arranque. Va al final.
- **Defecto D1:** queda anotado para corregir.

### 1.3 Decisiones del 27 de noviembre (literales)

**P10:**

> «Vamos con un punto medio mejor que mostrar WhatsApp solo en el error y mejor que poner un botón llamativo al lado del campo. Si el WhatsApp aparece solo al fallar el envío, una persona mayor sin correo ni familiar a mano asume que no puede avanzar y cierra la página antes de apretar confirmar, así que nunca ve el error. Por otro lado, si mostramos un botón verde de WhatsApp a la vista todo el tiempo, pacientes que sí tienen correo lo usan como atajo y le trasladan trabajo manual a la secretaria (además de perder el enlace /turno/[token] al cerrar la pestaña). La solución queda así. El campo de correo sigue obligatorio (sin agregar la palabra «(obligatorio)» si los demás campos obligatorios no la llevan, explicando debajo para qué sirve). Debajo del campo agregamos un enlace de texto sobrio y subrayado que diga «¿No tenés correo?», con tamaño legible (14 a 16 px, buen contraste y buena área táctil pensando en presbicia, pero sin fondo ni color verde llamativo). Al tocarlo no sale de la página ni borra lo ya elegido, sino que despliega ahí mismo dos salidas en orden, primero la sugerencia de usar el correo de un familiar que lo ayude y debajo el botón «Pedir turno por WhatsApp» con el mensaje prearmado trayendo tipo de consulta, fecha, hora y nombre si ya lo escribió. Como respaldo, si alguien intenta enviar el formulario con el correo vacío sin haber tocado el enlace, el mensaje de error muestra esa misma salida.»

**Reservas tardías (P2):**

> «Confirmado el corte de 24 horas antes del turno. Como la regla da 48 horas para pagar y 48 más 24 da 72, toda reserva hecha con menos de 72 horas sigue pidiendo la seña pero no se cancela sola y decide la secretaria. Cancelar automáticamente dentro de las últimas 24 horas casi nunca permite cubrir ese horario y genera conflictos con pacientes que ya se organizaron para asistir. Además, hay que reforzar dos cosas en este punto.
>
> Claridad total para el paciente. En el resumen previo a reservar, en la confirmación, en la página del turno y en el correo de aviso tiene que quedar explícito con fecha y hora exacta cuánto tiempo tiene para pagar antes de que el turno se cancele automáticamente (y verificar que, si llega a cancelarse solo por vencimiento, se le envíe el correo de cancelación para que nunca vaya a la consulta creyendo que su turno sigue vigente).
>
> Explicación desplegable en el panel del consultorio. En el apartado de configuración de señas agregar una sección desplegable hacia abajo (tipo acordeón) que explique en lenguaje sencillo y con ejemplos concretos cuándo vence la seña y cuándo se cancelan automáticamente los turnos (cubriendo reserva con más de una semana, reserva entre 3 y 7 días y reserva con menos de 72 horas), cerrando al final con un botón «¿Te quedan dudas?» que lleve a mi WhatsApp de soporte (tomado desde una configuración centralizada de soporte, con un mensaje prearmado).»

**Importación:**

> «Confirmado, sin correo de presentación masivo. Alcanza con los recordatorios automáticos de 72 y 24 horas antes de cada turno. Así evitamos consumir crédito de Zoho de golpe, evitamos una ráfaga de rebotes por direcciones viejas que perjudique la reputación del remitente y no confundimos a pacientes que tienen turno dentro de varios meses.»

**Prueba con conocidos:**

> «Se hace en un consultorio de prueba separado (o en staging con la misma configuración de Natalia), nunca sobre la agenda de producción. Mientras la agenda real siga en la planilla de Google Drive, probar en producción mostraría libres horarios ya ocupados y chocaría contra la importación definitiva del viernes a la noche. En un entorno separado pueden probar reservas, señas, «Ya transferí», cancelaciones e historias clínicas con libertad mientras el consultorio de producción queda limpio para la importación.»

**Este plan:**

> «No implementes, actualiza el plan de implementacion detallado, con criterios estrictos de aprobacion. En el plan tambien debe pedir actualizar la documentacion relacionada, porque esta propuesta agrega una condicion mas de envio de correo electronico, es importante no dejar documentacion desactualizada o contradicotoria en esta app»

Las demás versiones de este plan salen de la revisión de las contrapropuestas del 27 de noviembre, que Juan tomó como base al pedir este plan.

### 1.4 Publicación

**Publicar** necesita una orden expresa de Juan en la conversación en curso, **lote por lote**, por ejemplo «publicalo». La orden de empezar no incluye publicar.

## 2. Objetivo

Dejar el consultorio de Natalia listo para arrancar con todo lo que pidió, sin errores conocidos. Cada solución tiene que ser:
- **estructural:** ataca la causa, no el síntoma;
- **escalable:** sirve a cualquier consultorio, no sólo al de Natalia;
- **configurable por consultorio:** si un consultorio no configura algo nuevo, se comporta exactamente como hoy;
- **la más fácil de mantener** entre las que resuelven lo mismo;
- **verificada en forma exhaustiva** y **documentada sin contradicciones**.

## 3. Qué tiene que quedar

Cada punto tiene el requisito, los casos límite que tiene que resolver y sus **criterios de aprobación**: un punto está aprobado sólo si cumple todos.

«Hoy» quiere decir producción `b6c3a8ae`.

### Lote 0. Defectos

#### D1. Los correos de un turno virtual muestran las indicaciones para llegar

**Hoy:** `apps/web/src/lib/server/integrations/public/appointment-email-content.ts`, línea 168, agrega `business.address_instructions` sin mirar la modalidad del turno.

**Requisito:**
- las indicaciones para llegar aparecen sólo en los correos de turnos presenciales;
- en los de turnos virtuales aparecen las indicaciones de la consulta online (ver P7);
- vale para todo correo que muestre los detalles del turno.

**Aprobación:**
1. Hay pruebas que fallaban antes del cambio, para cada tipo de correo con detalles del turno, en las dos modalidades.
2. Ningún correo de un turno virtual contiene la dirección ni las indicaciones para llegar, y ningún correo de un turno presencial contiene las indicaciones online.
3. Se revisó en `citasuite@gmail.com` un correo real de cada modalidad.

#### D2. La página de baja vencida pide responder un correo que nadie lee

**Hoy:** `apps/web/src/routes/correo/baja/[token]/+page.svelte`, línea 15, dice «respondé uno de los mensajes del consultorio». Pero los correos no tienen dirección de respuesta y su pie avisa que no se contestan.

**Requisito:** la página indica que la baja se le pide al consultorio por WhatsApp o por teléfono.
- Si el enlace permite saber de qué consultorio es, muestra sus datos de contacto públicos.
- Si no lo permite, por ejemplo con un enlace inválido, muestra un texto general.

**Aprobación:**
1. Hay pruebas con un enlace vencido, uno inválido y una falla temporal.
2. Una búsqueda en todo el código confirma que ningún texto de la app le pide al paciente responder un correo.

#### D3. La lista «Recordatorios» no cuenta el recordatorio por correo

**Hoy:**
- `apps/web/src/lib/server/scheduling/public/reminders.ts` considera cubierto un turno con calendario, notificación confirmada o envío automático de WhatsApp, pero no con correo;
- el planificador (`private.plan_appointment_email_work`, migración 170) crea el recordatorio de 24 horas recién en la media hora que empieza 24 horas antes del turno, y no lo crea si el turno se reservó o se cambió después de esa ventana;
- el resultado es que la lista y el aviso de la agenda marcan como «sin recordatorio» a pacientes que sí lo reciben.

**Requisito:**
- **Cuándo un turno está cubierto por correo:** cuando va a recibir el recordatorio, o ya lo recibió. Es decir: el paciente tiene correo, el consultorio tiene remitente listo y los correos activos, el paciente no se dio de baja, y la ventana del recordatorio no venció antes del último cambio del turno.
- **El comprobante también cuenta** si salió después del momento en que habría salido el recordatorio.
- **Si la entrega falla, rebota o vence sin salir,** deja de contar, y el turno vuelve a la lista.
- **Una sola definición:** la regla vive en la base y la usan tanto el planificador como la lista. La lista la consulta con los permisos del usuario, a través de una función que controla el consultorio y el rol.

**Aprobación:**
1. Hay una prueba que reproduce el defecto de hoy: a la mañana, un turno de mañana a la tarde con correo aparece sin cobertura. Esa prueba falla antes del cambio y pasa después.
2. Están cubiertos todos estos casos: sin correo, baja, remitente no listo, correos apagados, reserva dentro de la ventana con comprobante, entrega fallida, rebote, entrega vencida y reprogramación.
3. Una prueba compara, sobre la misma serie de casos, lo que decide el planificador con lo que muestra la lista, y no admite diferencias.
4. El aviso de la agenda («turnos de mañana sin recordatorio») cuenta exactamente lo mismo que la lista.

### Lote 1. Mejoras chicas

#### P6. Reservar hasta un año

**Hoy:** `apps/web/src/lib/server/sites/public/booking-settings.ts` acepta de 1 a 90 días.

**Requisito:**
- el tope pasa a 365 días, con la opción «Hasta un año» en la pantalla;
- **leyenda de valor estimado:** siempre que el arancel mostrado incluya ajustes futuros, se aclara que es un valor estimado que puede actualizarse;
- ningún texto sobre el arancel registrado al reservar contradice esa leyenda: ni el de la página del turno, ni el de los correos, ni los de P8.

**Casos límite:**
- el día 365 se puede reservar y el 366 no, en todos los caminos que validan el horizonte;
- el turnero muestra la disponibilidad por tramos, así que no calcula el año entero de una vez;
- la reprogramación respeta el mismo tope.

**Aprobación:**
1. Hay pruebas en el borde (días 365 y 366) en cada camino que valida el horizonte.
2. La leyenda aparece cuando el arancel incluye ajustes futuros, y no aparece cuando no los incluye.
3. Está medido y documentado el tiempo de respuesta del turnero con 365 días en la infraestructura de producción.

#### P7. Enlace de Google Meet

**Requisito:**
- **Dónde va el enlace:** el consultorio carga un enlace fijo de Meet en las indicaciones de la consulta online.
- **Dónde se ve:** esas indicaciones salen en todos los correos de los turnos virtuales, junto con D1, y en la página del turno. Nunca aparecen en los turnos presenciales.
- **Si cambia el enlace:** el correo aclara que el enlace vigente está siempre en la página del turno.

**Casos límite:**
- con las indicaciones vacías, no se muestra el bloque;
- el texto se escapa, y un enlace sólo se vuelve clicable si empieza con `https://`.

**Aprobación:**
1. Hay pruebas de contenido por modalidad y una prueba de escape del texto.
2. Llegó a `citasuite@gmail.com` un correo real de un turno virtual con el enlace.

#### P9. Correo de contacto

**Hoy:** el contacto público devuelve teléfono, dirección y WhatsApp, pero no correo (`parsePublicContact` en `apps/web/src/lib/sites/catalogue.ts`, función de base `get_public_practice_contact`).

**Requisito:**
- un campo opcional «Correo de contacto» en la configuración del consultorio, con validación de formato;
- sale en el contacto público con el mismo interruptor que el teléfono y la dirección;
- la web de Natalia lo muestra (ver «La web de Natalia», más abajo).

**Natalia:** su correo queda visible, como pidió. Juan le avisa que en la reunión dijo que casi no revisa esa casilla, y le sugiere reenviarla a la que mira todos los días. Ese aviso no lo hace el ejecutor.

**Aprobación:** hay pruebas del contacto público con el interruptor prendido y apagado, con el campo vacío y con un correo inválido.

#### P10. Pacientes sin correo

**Requisito:** el texto literal de Juan (sección 1.3) es el requisito. En resumen:
- **el campo:** el correo sigue obligatorio. Sólo lleva «(obligatorio)» si los demás campos obligatorios lo llevan, y debajo explica para qué sirve;
- **el enlace:** debajo del campo, un enlace de texto subrayado y sobrio, «¿No tenés correo?»:
  - de 14 a 16 px, con contraste suficiente;
  - con un área táctil de al menos 44 por 44 px;
  - sin fondo ni verde;
- **al tocarlo:** se despliega en el mismo lugar, sin salir de la página ni perder lo elegido, y muestra dos salidas en este orden:
  - la sugerencia de usar el correo de un familiar que ayude al paciente;
  - el botón «Pedir turno por WhatsApp», con el mensaje armado: tipo de consulta, fecha, hora, el nombre si ya lo escribió y la modalidad si ya la eligió;
- **como respaldo:** si alguien envía el formulario con el correo vacío sin haber tocado el enlace, el error muestra esas mismas dos salidas.

**Casos límite:**
- **consultorio sin WhatsApp configurado:** se muestran la sugerencia y, si es público, el teléfono. Nunca un botón que no funciona;
- **todavía no eligió horario:** el mensaje pide un turno sin fecha;
- **horario no reservado:** el despliegue avisa que el horario no queda reservado hasta que el consultorio lo confirme;
- **reserva dentro de la web del consultorio** (`embed/v1`): WhatsApp se abre sin romper la página;
- **accesibilidad:** el despliegue se anuncia y se maneja con el teclado, y el error queda asociado al campo;
- **privacidad:** el mensaje armado lleva sólo lo que el paciente escribió o eligió;
- **la secretaria** ya puede cargar un turno sin correo, y ese turno entra en «Recordatorios» el día anterior (D3).

**Aprobación:**
1. Hay pruebas de componente y de navegador del despliegue, del error y del mensaje armado.
2. Lo elegido no se pierde al desplegar.
3. Hay capturas en anchos de 320, 360, 390, 414 y 430 px, en tableta y en computadora, en modo claro y oscuro, en la reserva de Cita Suite y en la de la web de Natalia.
4. Están medidos el tamaño, el contraste y el área táctil.

### Lote 2A. Plazos, autogestión y excepciones

#### P5. El paciente cancela o reprograma solo hasta cierta cantidad de horas antes

**Requisito:**
- **La configuración:** un campo configurable por consultorio (48 horas para Natalia). Vacío, el paciente puede hasta que empieza el turno, como hoy.
- **Dónde se aplica:**
  - **en la base:** se rechaza el pedido del paciente dentro de la ventana, con un código de error propio;
  - **en la página del turno:** en lugar de los botones, un aviso para escribirle al consultorio por WhatsApp;
  - **en los correos que salen dentro de la ventana:** no llevan los botones de cancelar ni de reprogramar.
- **Confirmar asistencia** sigue permitido siempre.
- **El personal** no tiene límite.

**Casos límite:**
- **correo viejo abierto tarde:** el servidor decide con su propia hora;
- **turno reservado dentro de la ventana:** nace sin autogestión, y la confirmación lo dice;
- **reprogramación a un horario dentro de la ventana:** el turno nuevo respeta las reglas de reserva, ya no se puede cambiar solo, y se le avisa al paciente.

**Aprobación:**
1. Hay pruebas en el borde exacto: un minuto antes y un minuto después de las 48 horas, en la base.
2. Están cubiertos las páginas y los correos, dentro y fuera de la ventana.
3. Con el campo vacío, las pruebas existentes siguen en verde.

#### P2. Plazo de la seña para las reservas tardías, claridad para el paciente y explicación para el consultorio

**Hoy:**
- `private.deposit_schedule` vence la seña `deadline_hours` antes del turno;
- si al reservar ese momento ya pasó, el turnero pide transferir enseguida y el turno no se cancela solo;
- la cancelación automática (`private.expire_deposit_if_still_due`) cancela el turno y guarda el motivo «Seña no registrada antes del …», pero el correo de cancelación no lo dice.

**Requisito de cálculo:**
- **Plazo para reservas tardías:** un campo configurable con las horas para pagar si se reserva después del plazo normal (48 para Natalia). Vacío, todo queda como hoy.
- **Vencimiento:** el más tardío entre dos momentos, el plazo normal antes del turno y 48 horas después de reservar. Nunca puede ser posterior al comienzo del turno.
- **Corte de 24 horas,** confirmado por Juan: si el vencimiento queda a menos de 24 horas del turno, la seña se pide pero el turno no se cancela solo, y decide la secretaria. Con los valores de Natalia, eso equivale a toda reserva hecha con menos de 72 horas.

| Cuándo reserva (Natalia: 168 horas normales, 48 de plazo y corte de 24) | Vence | ¿Se cancela solo? |
|---|---|---|
| 10 días antes | 7 días antes del turno | Sí |
| 8 días antes | 48 horas después de reservar, 6 días antes del turno | Sí |
| 4 días antes | 48 horas después de reservar, 2 días antes del turno | Sí |
| Exactamente 72 horas antes | 24 horas antes del turno | Sí |
| 50 horas antes | 2 horas antes del turno | No: decide la secretaria |
| El mismo día | Antes de que empiece el turno | No: decide la secretaria |

**Requisito de claridad para el paciente:**
- **Dónde se ven la fecha y la hora exactas** para pagar antes de que el turno se cancele solo: en el resumen previo a reservar, en la confirmación, en la página del turno, en el comprobante y en el aviso de seña (P1).
- **Un solo cálculo:** todos esos textos salen de los mismos términos de la seña, así nunca se contradicen.
- **Turnos que no se cancelan solos** (por el corte, por P3 o por un aviso de pago registrado de P1): los textos dan la fecha límite, y no prometen ni anuncian una cancelación que no va a ocurrir.
- **Si el turno se cancela solo:**
  - el paciente recibe el correo de cancelación, que dice el motivo (la seña no se registró antes de la fecha) y cómo pedir otro turno, con el WhatsApp del consultorio;
  - si el paciente no tiene correo, el turno cancelado le aparece a la secretaria, con el WhatsApp armado, para avisarle.

**Requisito de explicación para el consultorio:**
- **Desplegable en la configuración de señas:** explica en lenguaje sencillo, con ejemplos concretos, cuándo vence la seña y cuándo se cancela solo un turno. Cubre una reserva con más de una semana, una entre 3 y 7 días y una con menos de 72 horas.
- **Los ejemplos se calculan con la configuración vigente** del consultorio: no son texto fijo, así que nunca contradicen la regla.
- **Al final, el botón «¿Te quedan dudas?»:** abre el WhatsApp de soporte con un mensaje armado que nombra el consultorio y el tema.
- **WhatsApp de soporte:**
  - sale de una única configuración de la plataforma, no de cada consultorio;
  - no se repite en el código ni se guarda en el repositorio, porque el de verificación es público;
  - si no está configurado, el botón no aparece;
  - sirve para futuros botones de ayuda.

**Casos límite:**
- **reprogramación con seña nueva:** la hora de la reprogramación cuenta como hora de reserva;
- **turnos de la secretaria:** se aplica la misma regla, si la política vale para esos turnos;
- **zona horaria:** todos los textos usan la del consultorio, también a medianoche;
- **cambio de configuración:** las señas ya creadas conservan su vencimiento, porque son condiciones que el paciente ya vio;
- **cuándo corre hoy la cancelación automática:** sólo para turnos «reservados» y dentro de las 24 horas posteriores al vencimiento. Se documenta, y se decide con fundamento si alcanza;
- **con P5:** la confirmación muestra a la vez el vencimiento de la seña y el límite para hacer cambios, cada uno calculado con su propio dato.

**Aprobación:**
1. Hay pruebas de base con la tabla de casos, en los bordes exactos (168, 72, 48 y 24 horas) y con la medianoche en hora local.
2. Una prueba comprueba que la fecha y la hora del vencimiento son idénticas en los cinco lugares.
3. Llegó a `citasuite@gmail.com` un correo real de cancelación automática con su motivo.
4. El desplegable muestra ejemplos correctos con al menos dos configuraciones: la de Natalia y la que queda sin configurar.
5. Sin la configuración de soporte, el botón no aparece, y una búsqueda confirma que el número no está en el repositorio.
6. Con el campo vacío, las pruebas existentes de la seña siguen en verde.

#### P3. Pacientes a los que no se les cancela el turno por seña impaga

**Requisito:**
- en la ficha del paciente, la marca «No cancelar sus turnos por seña impaga»;
- la pueden poner o sacar el dueño, la administración y la recepción, y queda registrado quién y cuándo;
- a esos pacientes se les sigue pidiendo la seña;
- si la seña vence, el turno va a «Vencidas sin cancelar: decidir».

**Casos límite:**
- **al activar la marca:** las señas pendientes de ese paciente dejan de cancelarse solas;
- **al desactivarla:** las recuperan sólo si todavía queda el tiempo mínimo para pagar;
- **reserva online:** antes de reservar ve la regla general, y la página del turno muestra la real;
- **paciente nuevo:** nace sin la marca;
- **unificar dos fichas:** la marca se conserva si cualquiera de las dos la tenía;
- **cancelar a mano:** siempre se puede;
- **textos:** los de P2 y P1 no llevan la frase de cancelación.

**Aprobación:**
1. Hay pruebas de permisos con los cinco roles.
2. Queda el registro de quién puso o sacó la marca.
3. Una prueba demuestra que la cancelación automática no corre en el borde del vencimiento.

### Lote 2B. Aviso de seña por vencer y seña a cuenta

#### P1. Aviso de seña por vencer y «Ya transferí»

**Hoy:**
- la página del turno (`PublicAppointmentPage.svelte`) tiene la tarjeta «Seña del turno», con los datos para transferir y el WhatsApp armado (`practice-whatsapp.ts`);
- el botón «Ya transferí» no queda registrado;
- el correo `deposit_request` sale sólo si el turno no tuvo comprobante.

**Requisito del correo:**
- **El tipo de correo:** uno nuevo para el paciente, «aviso de seña por vencer», que sale un tiempo antes del vencimiento.
- **Cuánto antes:** lo elige el consultorio entre «Desactivado», «24 horas antes» y «48 horas antes». Por omisión, 24 horas.
- **Qué lleva:** la fecha y la hora límite, el monto, los datos para transferir y el botón «Pagar la seña y avisar», que abre la página del turno en la tarjeta de la seña.
- **La configuración** se lee al momento de enviar.
- **Un solo aviso por seña pedida,** aunque cambie la configuración. Sigue el mismo patrón que `deposit_request`.

**Requisito del registro de «Ya transferí»:**
- El botón pide una confirmación breve, registra el aviso en el servidor y abre WhatsApp con el mensaje armado.
- Con el aviso registrado, la cancelación automática no corre, sin prórroga ni temporizador.
- El turno pasa a la lista de la secretaria «Avisó que pagó: verificar», que muestra hace cuánto avisó cada paciente.
- La secretaria tiene dos acciones:
  - «Registrar pago»;
  - «No llegó el pago», que borra el aviso y devuelve el turno al circuito normal: decidir, o la cancelación automática si todavía corresponde.

**Casos límite:**
- **la seña se pagó o se eximió, o el turno se canceló antes del envío:** el aviso se descarta;
- **el turno se reprograma:** el aviso viejo se descarta;
- **al reservar, ya pasó la hora del aviso o el vencimiento:** no se crea;
- **paciente sin correo, dado de baja o consultorio sin remitente listo:** no sale. Queda la lista de señas con WhatsApp;
- **paciente con la marca de P3:** el aviso va sin la frase de cancelación;
- **toca el botón varias veces:** se guarda el primer aviso;
- **toca el botón sin haber pagado:** decide la secretaria;
- **el registro del aviso** tiene límite de intentos, como los demás puntos públicos.

**Aprobación:**
1. Hay pruebas de base del planificador para cada caso límite.
2. Llegó a `citasuite@gmail.com` un aviso real.
3. Una prueba demuestra que un aviso registrado impide la cancelación automática en el borde del vencimiento.
4. Hay pruebas de permisos de la lista y de sus dos acciones.
5. Hay una prueba de navegador del botón con su confirmación.

#### P4. La seña queda a cuenta o se pierde según las horas

**Requisito:**
- **La configuración:** un campo configurable con las horas (48 para Natalia). Vacío, todo queda como hoy.
- **Al reprogramar:** con esas horas o más, la seña queda a cuenta; con menos, se pierde. Si el campo está cargado, esto reemplaza la elección fija de hoy (`previous_deposit_disposition`).
- **Al cancelar con esas horas o más y la seña pagada:**
  - queda a cuenta, en la ficha del paciente;
  - cuando reserva otro turno, la lista de señas lo muestra y ofrece «Aplicar», que cubre la seña nueva en un solo paso;
  - si el monto cambió, una nota muestra la diferencia: lo que falta cobrar si subió, o el saldo a favor si bajó.
- **Al cancelar con menos:** la seña se pierde, y el correo de cancelación lo dice.
- **Excepción por fuerza mayor:** la secretaria puede dejar la seña a cuenta al cancelar.
- **Ausencia sin aviso:** la seña se pierde.
- **Devoluciones:** siguen a mano.
- **Sin límite** de reutilizaciones.

**Casos límite:**
- el borde exacto de las horas;
- la reprogramación hecha por el personal y la hecha por el paciente;
- un turno cancelado solo por seña impaga no deja nada a cuenta;
- pacientes unificados;
- con varias señas a cuenta, se aplica una por turno;
- la pantalla «Seña al reprogramar» (Configuración → Correo) muestra la regla por horas cuando el campo está cargado.

**Aprobación:**
1. Hay pruebas de base en los bordes.
2. Hay pruebas de la lista y de «Aplicar», con las notas de diferencia.
3. El correo de cancelación dice qué pasó con la seña.
4. Con el campo vacío, las pruebas existentes siguen en verde.

### Lote 3. P8. Precio con obra social y particular

**Hoy:** cada prestación tiene un solo importe (`service_price_policies.base_amount`), con ajuste mensual y redondeo.

**Requisito:**
- **Un segundo importe por prestación,** «con obra social», que es lo que se suma a la orden. Comparte el mes base, el porcentaje mensual y el redondeo del particular.
- **Dónde se ven los dos,** para la fecha del turno: en el turnero, la confirmación, la página del turno y los correos.
- **Qué guarda el sistema:** el historial de precios y el arancel registrado al reservar guardan los dos.
- **Seña por porcentaje:** se calcula sobre el particular, con una aclaración.
- **Exportación:** lleva las dos columnas.
- **Reprogramación:** compara los dos importes.

**Casos límite:**
- sin segundo importe, se muestra uno solo;
- los textos son coherentes con la leyenda de P6;
- los consultorios existentes no cambian.

**Aprobación:**
1. Hay pruebas de cotización con los dos importes, en meses futuros y con redondeo.
2. Hay pruebas de textos y de exportación.
3. Las pruebas existentes de precios siguen en verde.

### La web de Natalia

**Dónde está:** la web se edita en `apps/natalia` y se publica en el repositorio `juan-altamira/web-natalia`, en Vercel, con el procedimiento de [publicación y reversión](../architecture/publicacion-y-reversion.md) (`scripts/prepare-natalia-publication.mjs`). La carpeta «Web Natalia» es la maqueta vieja de octubre: no se toca.

**Requisito:**
- sacar «Honorarios de referencia» (`src/components/ServiceDetail.astro` y los precios de `src/lib/reference-content.ts`);
- mostrar sólo «Primera consulta» y «Consulta de seguimiento»;
- mostrar el correo de contacto de P9.

**Aprobación:**
1. Pasan sus controles de compilación y de contenido público.
2. Está publicada con la orden de Juan y comprobada en vivo en `natalia-frutos.vercel.app`.

### Consultorio de prueba para los conocidos

**Requisito:**
- **Separado:** es un consultorio aparte, nunca la agenda de Natalia.
- **Cuándo:** se crea al empezar el lote 0, porque también lo necesitan las comprobaciones con correos reales de cada lote. Antes de la prueba con los conocidos, se iguala a la configuración de Natalia y se limpian los datos de esas comprobaciones.
- **Datos concretos:** los de la recomendación de la sección 0.
- **Dónde:** en producción, como confirmó Juan el 27 de noviembre. Producción tiene la misma versión y no obliga a mantener staging. Staging se publica en `workers.dev`, que no es un dominio oficial, y está atrasado (sección 0).
- **Configuración:** la misma que la de Natalia, salvo la identidad.
- **Remitente:** `turnos@prueba-correo.cita-suite.com.ar`, que ya está verificado. Con él, los conocidos reciben correos reales. Sólo se registra en la base.
- **WhatsApp:** el número de soporte mientras se verifican los lotes, y el de Natalia durante la prueba con los conocidos.
- **Registro:** se anota en «Escrituras vivas».
- **Datos de los conocidos:** son personas reales, así que sus datos se cuidan como reales y se borran o se archivan al terminar. Las historias clínicas de prueba llevan contenido inventado.
- **Al final:** se archiva después del arranque.

**Aprobación:**
1. La herramienta de foto muestra la misma configuración que la de Natalia, salvo la identidad.
2. Antes de abrirlo a los conocidos, se hizo una reserva completa con correo real.

### Configuración del consultorio de Natalia

Se carga con la autorización de Juan, después de publicados los lotes. Los valores están en el análisis privado (`docs/clientes/natalia-frutos/analisis-respuestas-20261124.md`, secciones 1 y 7):
- **turnos para el mismo día:** sí, con 60 minutos de anticipación;
- **horizonte:** hasta un año;
- **contacto público:** teléfono y dirección visibles, y el correo de contacto (P9);
- **indicaciones para llegar:** ya están cargadas. Con su visto bueno, se corrigen la tilde y la mayúscula;
- **modalidad:**
  - lunes, martes y jueves, presencial u online;
  - miércoles, igual que hoy;
  - viernes, a demanda, desde el panel;
- **consulta online:** el enlace fijo de Meet, que lo crea Natalia, y el texto de que la orden y el token se mandan por WhatsApp;
- **precios:** los valores vigentes, que confirma Natalia, con ajuste mensual y redondeo, y el importe con obra social (P8);
- **seña:**
  - activada, con el monto fijo, igual para las dos consultas y para online;
  - vence una semana antes del turno, con cancelación automática;
  - también en los turnos de la secretaria;
  - 48 horas para las reservas tardías (P2), aviso 24 horas antes (P1) y seña a cuenta con 48 horas (P4);
- **autogestión del paciente:** hasta 48 horas antes (P5). El correo ya es obligatorio;
- **condiciones de cancelación:** el texto que manda Natalia;
- **secretaria:** con el rol de administración, cuando llegue su correo;
- **adjuntar orden y estudios:** activado, comprobándolo;
- **reseñas de Google:** cuando Natalia mande el enlace;
- **datos de transferencia:** los cargan Juan o Natalia en el panel, nunca un agente;
- **reserva pública:** queda abierta, porque Natalia no compartió su web con nadie (Juan, 27 de noviembre). Si igual aparece un turno reservado por ahí, la importación lo detecta como superposición y queda en el informe.

**Aprobación:**
1. Hay una foto de la configuración antes y otra después, con la herramienta del paso 0.
2. Cada valor coincide con el análisis.
3. El turnero ofrece lo esperado en días, modalidades y horizonte.

### Importación de la planilla

**Requisito:**
- **La herramienta** se prepara y se ensaya antes del viernes de la carga.
- **Cómo lee la planilla:** con formato, como archivo Excel o por la interfaz de Google Sheets, nunca en CSV, porque los estados están marcados con colores.
- **Los colores:** la herramienta usa la leyenda deducida, que está en el archivo privado, y el texto de cada celda. Natalia o su secretaria confirman esa leyenda por escrito al revisar el informe del ensayo, antes de la carga definitiva. Nada que dependa de un color sin confirmar se carga como dato.
- **El origen «importación»:** un origen nuevo de turno, que es el único mecanismo para dos cosas. Los turnos importados no reciben comprobante por el disparador de turnos (`private.record_appointment_email_event`) y no exigen seña.
- **Qué se importa** (Juan, 27 de noviembre):
  - **turnos:** sólo los activos, desde el lunes de arranque;
  - **fichas de pacientes:** las de todos los que aparecen en la planilla, también los que sólo figuran en meses pasados, con toda la información disponible. Lo que no tenga un campo propio en la ficha va como nota;
  - **turnos pasados:** no se cargan.
- **Los pacientes:** se crean con su correo en el alta y no se actualizan durante la importación. El otro camino que manda comprobantes, el evento de contacto (`20261103120000_patient_email_contact_authority.sql`), se dispara cuando se actualiza el correo de un paciente.
- **Lo que sí sale:** los recordatorios de 72 y 24 horas.
- **Sin correo de presentación,** por decisión de Juan.
- **Privacidad:** los datos reales de la planilla nunca van al repositorio, a la verificación de GitHub (que es pública) ni a los registros.
  - El ensayo con la planilla real lee y arma el informe en esta computadora, sin escribir en ninguna base.
  - La carga y el deshacer se prueban con datos inventados que tienen la misma forma.
- **El ensayo,** al menos una semana antes del lanzamiento, arma un informe de conflictos para que ellas limpien la planilla con tiempo: nombres escritos distinto, turnos fuera de la grilla, superposiciones, teléfonos faltantes, primera vez o seguimiento, modalidad y colores sin significado confirmado.
- **La carga definitiva** es el viernes a la noche, con la orden de Juan, en una operación marcada para poder deshacerla, y se verifica antes del lunes.

**Casos límite:**
- los días y horarios sin turnos, marcados en rojo, se cargan como bloqueos de agenda, para que la reserva pública no los ofrezca;
- los turnos marcados como pagados se registran con la seña pagada;
- las superposiciones se rechazan y quedan en el informe;
- los turnos online fuera de las ventanas públicas y los viernes sueltos se cargan igual, y quedan listados;
- los pacientes sin correo quedan cubiertos por «Recordatorios» (D3);
- **comportamiento que ya existe y se acepta:** si después se le agrega el correo a un paciente importado, le llega un comprobante por cada turno futuro.

**Aprobación:**
1. Una prueba automática con datos inventados demuestra que la carga crea cero entregas de correo y cero señas.
2. Deshacer la carga funciona, probado en una base de prueba.
3. Las cuentas cierran:
   - cada turno de la planilla queda importado, salteado (por pasado o cancelado) o rechazado con su motivo;
   - cada paciente queda con su ficha creada, o unificado con otra ficha y con la razón anotada.
4. Natalia o su secretaria revisaron el resultado.

## 4. Requisitos generales de toda solución

- **Causa, no síntoma.** Para cada defecto se establece con evidencia por qué pasa, antes de cambiar nada.
- **Todos los caminos.** Una regla se cumple en todos los que escriben o muestran ese dato: pantallas, funciones de la base, tareas programadas, puntos públicos, correos, panel maestro y scripts. El registro lista esos caminos y cómo quedó cubierto cada uno.
- **Configurable y sin regresiones.** Un consultorio que no configura algo nuevo se comporta igual que hoy, y lo demuestran las pruebas existentes. El consultorio de Natalia no cambia hasta su configuración.
- **Una sola fuente de verdad por regla.** El vencimiento, la elegibilidad del recordatorio y los textos de la seña salen de un único cálculo. Ningún texto repite a mano una regla.
- **Coherente con lo que existe.** Reutiliza el motor de correos, la deduplicación y los términos de la seña. Respeta `apps/web/DESIGN.md`, con los colores sólo desde la paleta. No deja código muerto ni atajos.
- **Seguridad intacta.** Los puntos públicos nuevos funcionan con el enlace del turno y tienen límite de intentos. Las funciones nuevas de la base tienen permisos explícitos. No hay datos personales ni secretos en el código ni en el repositorio.
- **Correos honestos.** Ningún correo ni pantalla promete o anuncia algo que el sistema no hace. Cada condición nueva de envío se documenta en el mismo cambio (sección 6.4).
- **Errores a la vista.** Nada falla en silencio.
- **Textos** en español rioplatense, desde el lado de quien usa la pantalla, con contraste, tamaño legible y uso por teclado.
- **Publicación recuperable.** Cada cambio en la base tiene una vuelta atrás válida documentada.
- **Decisiones nuevas de producto,** o casos límite que este plan no resuelve: se le presentan a Juan con la regla de la sección 1.1, en pocas líneas y sin frenar lo demás. No se implementan antes de su respuesta.

## 5. Verificación estricta

- **Prueba que falla primero.** Cada defecto y cada regla nueva empiezan con una prueba que falla.
- **La prueba detecta el defecto.** Se demuestra rompiendo la corrección a propósito: la prueba tiene que volver a fallar.
- **Matriz de correos.** Antes del lote 2A, el ejecutor escribe en la bitácora una matriz: para cada tipo de correo y cada condición, si sale o no, qué botones lleva y qué bloques muestra, y qué prueba cubre cada celda.
  - **Tipos de correo:** comprobante de reserva, de cambio y de cancelación (hecha por el paciente, por el personal o automática por seña), recordatorios de 72 y 24 horas, pedido de seña y aviso de seña por vencer.
  - **Condiciones:** presencial o virtual, con o sin seña, paciente con la marca de P3, aviso de pago registrado, dentro o fuera de la ventana de autogestión, sin correo, baja, remitente no listo, origen «importación» y reserva tardía.
  - Toda celda está cubierta.
- **Relojes.** Las pruebas de plazos usan una hora fija en cada borde, en la zona del consultorio, incluida la medianoche.
- **Pruebas existentes** en verde: unitarias, de componentes, de base de datos y de navegador.
  - Ninguna se debilita, se saltea ni se reintenta hasta que pase.
  - Cada prueba existente que cambie se justifica en la bitácora, con la versión vieja y la nueva.
- **Navegadores.** En cada publicación con cambios de pantalla, corre la verificación de navegador completa en Chromium, Firefox y WebKit, sobre el paquete exacto.
  - La evidencia anota cuántas pruebas corrieron en cada navegador.
  - Sólo se escribe «completa» si lo fue.
- **Pantallas nuevas o cambiadas:**
  - en teléfonos de 320 a 430 px, en tableta y en computadora;
  - en modo claro y oscuro, con contraste medido y uso por teclado;
  - sin desbordes ni errores en la consola;
  - en la reserva de Cita Suite y en la de la web de Natalia.
- **Correos reales.** Cada tipo nuevo o cambiado se manda a `citasuite@gmail.com` desde un consultorio de prueba con remitente, y se revisa en la bandeja:
  - que esté en la bandeja de entrada y no en spam. Gmail suele ponerlo en «Notificaciones», y así llegaron los del paso 2;
  - que la autenticación sea correcta;
  - que los enlaces funcionen.

  Se guarda la captura.
- **Revisión propia.** Antes de verificar en GitHub, el ejecutor relee completo su cambio, le hace una revisión de código y resuelve lo que encuentre.
- **Producción, después de cada publicación.** Cada requisito se comprueba en un consultorio de prueba. El de Natalia sólo se lee, y su foto tiene que quedar idéntica, hasta el momento de su configuración.
- **Intermitencias.** Toda falla intermitente se investiga hasta su causa.
- **Nada sin evidencia.** Lo que no se pueda comprobar se dice, con su motivo.

## 6. Documentación y evidencia

### 6.1 Bitácora

Cada paso con efectos lleva su entrada en la sección 11:
- fecha y hora argentina, y hora universal cuando importe;
- qué se hizo y el comando exacto, sin secretos;
- el resultado, con cantidades;
- los identificadores del commit, de la instantánea y de las corridas;
- la ruta de la evidencia.

### 6.2 Por cada punto

- la causa, si es un defecto;
- la solución elegida, por qué, y qué alternativas se descartaron;
- los caminos cubiertos;
- la prueba antes y después, con su salida, y la demostración de que detecta el defecto;
- las capturas, cuando corresponda;
- la comprobación en producción.

### 6.3 Evidencia privada

- Va en `.verification/entrega-natalia-implementacion/`, con permisos 700 y 600.
- Los datos reales de la planilla y los de los conocidos nunca van al repositorio, a GitHub ni a registros públicos.

### 6.4 Documentación al día: obligatoria y parte de la aprobación de cada lote

Este plan agrega condiciones de envío de correo:
- el aviso de seña por vencer;
- los correos sin botones dentro de la ventana de autogestión;
- el motivo en la cancelación automática;
- las indicaciones online en los correos virtuales;
- los turnos importados sin comprobante.

También cambia reglas de la seña y de la autogestión. En el mismo cambio que modifica cada hecho, se actualiza:

- **Catálogo único de correos al paciente.** Se crea `docs/architecture/correos-al-paciente.md` como la única fuente:
  - cada correo, cuándo sale y cuándo no;
  - qué bloques y botones lleva;
  - cómo se corta: baja, remitente o el interruptor `email_producer_enabled`;
  - qué pruebas lo cubren.

  Los demás documentos remiten a él en lugar de repetir la lista.
- **Especificación de E** (`docs/plans/etapa-e-correo-autogestion.md`, fila «Mensajes»): una aclaración fechada que remite al catálogo.
- **`AGENTS.md`:** la sección de la entrega a Natalia y la de E, donde dice «comprobantes y recordatorios 72/24 h».
- **`docs/architecture/permisos-y-capacidades.md`:** la marca de P3, la lista «Avisó que pagó», «Aplicar» y quién puede hacer cada cosa.
- **`docs/architecture/control-de-consumo.md`:** los correos nuevos por turno y su efecto sobre el crédito de Zoho y el tope diario.
- **`docs/architecture/publicacion-y-reversion.md` y `docs/ESTADO-VIGENTE.md`:** en cada publicación.
- **`docs/plans/pendientes-vigentes.md`:** cada punto, al cerrarse.
- **Textos de la app que describen correos o reglas:**
  - Configuración → Correo, que hoy dice «Los recordatorios se envían 72 y 24 horas antes del turno» y explica «Seña al reprogramar»;
  - Configuración → Señas, con el desplegable de P2;
  - la página de privacidad, que hoy enumera los correos que recibe el paciente;
  - los términos, si mencionan cancelaciones o señas.
- **Búsqueda obligatoria antes de cerrar cada lote:** en todo el repositorio (código, textos de pantallas y documentos) se buscan las menciones de los correos que se envían, los plazos de la seña, la cancelación automática, la autogestión y el horizonte de reserva, y se deja todo coherente. La bitácora lista los términos buscados y los archivos revisados.
- **La historia no se reescribe.** Los registros, bitácoras y traspasos fechados quedan como están. Si confunden, se les agrega una aclaración fechada.

### 6.5 Informe a Juan al cerrar cada lote

Va en español completo y sin términos técnicos sin explicar:
- qué cambió y cómo se comprobó;
- el efecto para Natalia y para los demás consultorios;
- los riesgos que quedan.

## 7. Forma de trabajar

### 7.1 Al empezar cada sesión

1. Correr `node scripts/check-repo-sync.mjs`. Si falla, eso se resuelve primero.
2. Leer:
   - `AGENTS.md`;
   - `docs/ESTADO-VIGENTE.md`;
   - este plan completo;
   - `docs/architecture/verificacion.md`;
   - `docs/architecture/permisos-y-capacidades.md`;
   - la sección vigente de `docs/architecture/publicacion-y-reversion.md`;
   - el catálogo de correos, cuando exista;
   - el análisis privado de Natalia, sólo para su configuración.
3. Seguir desde «Siguiente paso exacto».

### 7.2 Reglas

- **Un solo agente** trabaja en el repositorio a la vez, en `main`.
- **Un lote por vez, en orden:** 0, 1, 2A, 2B y 3.
  - Cada lote tiene su propia candidata, su verificación y su publicación.
  - No se adelanta trabajo de otro lote.
  - La web de Natalia, el consultorio de prueba, la configuración y la importación van después, en el orden de la sección 10.
- **Decisiones:** las técnicas las toma el ejecutor y anota su fundamento. Las de producto siguen la última regla de la sección 4.
- **Pasos que necesitan un panel** (Zoho o Cloudflare), regla de Juan del 27 de noviembre:
  - si la extensión de Chrome no está conectada, se le pide a Juan en una línea que la conecte, y se espera;
  - el paso no se saltea;
  - si la extensión está conectada, se avanza sin detenerse a preguntar.
- **Crédito de Zoho:** que venza no frena el avance (Juan, 27 de noviembre).
- **Memoria de esta computadora:** es muy limitada. Las pruebas corren en serie y nunca hay dos procesos pesados a la vez. Las pruebas completas de base de datos y de navegador corren en GitHub.
- **Verificación en GitHub:**
  - una instantánea de `main` por candidata, subida al repositorio de verificación;
  - si hay cambios en la base, primero el nivel de base de datos;
  - después la verificación completa, el paquete y los navegadores sobre ese mismo paquete;
  - **de a una corrida.**

  El procedimiento está en `docs/architecture/verificacion.md`, y los comandos, en la sección 4.6 del [plan de la auditoría](auditoria-final-noviembre-fase-1.md).
- **Publicación de cada lote, sólo con la orden de Juan:**
  - se sigue la secuencia para cambios con migraciones ([plan de Mercado Pago, 7.1](cobros-mercadopago-20261118.md));
  - la instantánea publicada entra a `main` sin cambios;
  - en el mismo paso se actualiza `docs/ESTADO-VIGENTE.md`, con la vuelta atrás válida, se sube a GitHub y se corre la comprobación de sincronización.
- **Producción:**
  - las escrituras de prueba van sólo en consultorios de prueba, anotados en «Escrituras vivas»;
  - el consultorio de Natalia no se toca hasta su configuración, y sólo con la autorización de Juan.
- **Git:** commits en español, con el autor que tiene configurado el repositorio, Juan Altamira. **Nunca líneas de coautoría ni marcas de una herramienta,** aunque el entorno las pida.
- **Si la conversación se resume:** este archivo manda sobre cualquier resumen.
  - Se releen la sección 0, las secciones 3 a 7 y la última entrada de la bitácora.
  - Se comprueban las escrituras vivas.
  - Se sigue desde el paso exacto.

## 8. Información de contexto

- **Producción:** al escribir este plan sirve `b6c3a8ae`, con 170 migraciones. Manda `docs/ESTADO-VIGENTE.md`.
- **Pacientes reales:** todavía no hay. Llegan con la importación. Los conocidos de la prueba son personas reales.
- **El consultorio de Natalia es real** (`c488f625-cb9a-41ec-8526-b7ec03c4646b`):
  - manda correos reales desde el 21 de noviembre;
  - su web reserva en él;
  - las herramientas de foto y de turnero están en `.verification/entrega-natalia-20261121/herramientas/` y en `.verification/auditoria-final-noviembre-fase-1/herramientas/`.
- **Ramírez** tiene remitente propio y manda correos reales, sólo a `citasuite@gmail.com`. Su configuración no se cambia.
- **Consultorios de prueba nuevos:** se crean desde el panel maestro, se anotan y al terminar se archivan.
- **Dónde está hoy cada cosa** (contexto, no instrucciones):
  - **seña:** la política (`deposit_policies`), el cálculo (`private.deposit_schedule` y `private.deposit_terms`), la cancelación automática (`private.expire_deposit_if_still_due`, cada 5 minutos) y las acciones del personal (`public.set_appointment_deposit`: pagada, eximida o pendiente);
  - **correos:**
    - el disparador de cada turno nuevo o cambiado (`private.record_appointment_email_event`, que no distingue el origen);
    - el evento de contacto, sólo en actualizaciones de pacientes;
    - el planificador (`private.plan_appointment_email_work`);
    - el contenido (`appointment-email-content.ts`);
    - el patrón de deduplicación de `deposit_request`;
  - **origen de los turnos:** hoy admite `public_booking`, `manual`, `whatsapp_bot` y `admin`;
  - **pantallas:** Configuración → Correo y → Señas (`apps/web/src/routes/odonto/configuracion/`), y la lista de señas (`apps/web/src/lib/scheduling/deposits.ts`).
- **Accesos guardados:**
  - la base de producción, con las claves del `.env`: por el puerto 6543 para leer. La VPN bloquea el 5432, que hace falta para la copia y las migraciones: si no responde, se le pide a Juan que la pause;
  - `wrangler` desde `apps/web`;
  - `gh` con las cuentas de Juan;
  - Playwright con los tres navegadores. WebKit necesita limpiar las variables del snap de VS Code (sección 4.5 del plan de la auditoría);
  - el estado comprobado de cada conexión, y lo que falta, están en la sección 0.
- **Límites:**
  - 5 ingresos con contraseña por correo cada 15 minutos;
  - el tope diario de correos de la app;
  - el crédito de Zoho vence el 3 de diciembre de 2026 y lo compra Juan. Sin crédito no sale ningún correo, pero Juan decidió que eso no frena el avance;
  - la reserva pública tiene límites de intentos.
- **Google Calendar:** la verificación del permiso quedó aprobada, según lo visto el 26 de noviembre.

## 9. Fuera de alcance, con su motivo

- **Recordatorios automáticos por WhatsApp a través de Meta:** costo por mensaje y verificación del negocio.
- **Enlace de Meet distinto por turno:** su mantenimiento no compensa el beneficio.
- **Importe con obra social fijo, separado del ajuste:** hoy nadie lo necesita. Si aparece la demanda, se agrega como una columna.
- **Saldo a cuenta con pagos parciales, y límite de reutilizaciones:** descartados.
- **Horizonte de más de un año.**
- **AF1-011, AF1-020 y AF1-008:** van en el paso 3.
- **La auditoría final:** tiene su propio plan.
- **La carga definitiva de la planilla sin la orden de Juan.**

## 10. Cuándo está terminado

### Puerta de aprobación de cada lote

Un lote se aprueba sólo si se cumplen todas estas condiciones:
1. Cada punto del lote cumple todos sus criterios de aprobación, con la evidencia de las secciones 5 y 6.
2. Cada defecto y cada regla nueva tienen una prueba que falló primero, y la demostración de que la prueba detecta el defecto.
3. En GitHub, sobre la misma instantánea que se publica, pasaron:
   - el nivel de base de datos, si hubo migración;
   - la verificación completa y el paquete;
   - los tres navegadores completos sobre el paquete, con las cantidades anotadas por navegador.
4. Está publicado con la orden de Juan y comprobado en producción en un consultorio de prueba, y el de Natalia sigue intacto según su foto.
5. La documentación está al día según 6.4, con la búsqueda documentada y sin contradicciones.
6. `node scripts/check-repo-sync.mjs` da OK y no quedan archivos sin commit.
7. No quedan errores conocidos, y lo no comprobado está dicho.
8. Juan recibió el informe del lote.

### Entrega completa, en este orden

- [ ] Lotes 0, 1, 2A, 2B y 3 aprobados.
- [ ] Web de Natalia publicada con sus cambios.
- [ ] Configuración de Natalia cargada y comprobada.
- [ ] Consultorio de prueba igualado a esa configuración y limpio de las comprobaciones de los lotes.
- [ ] Auditoría final cerrada, según su propio plan.
- [ ] Prueba con conocidos hecha en el consultorio de prueba.
- [ ] Ensayo de la importación hecho al menos una semana antes del lanzamiento, con la planilla limpiada por ellas. Puede correr en paralelo con la prueba.
- [ ] Importación definitiva hecha el viernes a la noche, con informe y revisión.
- [ ] Arranque el lunes, y consultorio de prueba archivado.

## 11. Bitácora

### 2026-11-27 16:40–20:20 hora argentina (19:40–23:20 UTC) — Lote 0 (D1, D2, D3): implementación, documentación 6.4 y verificación completa pre-publicación

#### A. Arranque según sección 7.1 y comprobaciones previas
- `node scripts/check-repo-sync.mjs`: OK (`rama main en 9a881867 | GitHub 9a88186 | producción b6c3a8a | cambios sin commitear 0`).
- Lectura completa del plan vigente, `AGENTS.md`, `docs/ESTADO-VIGENTE.md`, `docs/architecture/verificacion.md`, `docs/architecture/permisos-y-capacidades.md`, `docs/architecture/publicacion-y-reversion.md`, `docs/plans/entrega-natalia-paso-1.md`, `docs/plans/entrega-natalia-paso-2.md`, `docs/plans/pendientes-vigentes.md`, `docs/plans/etapa-e-correo-autogestion.md`, `docs/architecture/control-de-consumo.md` y migraciones de correo/snapshot (`20261105030000`, `20261106010000`, `20261109010000`, `20261121010000`).
- Conector de Gmail verificado sobre `citasuite@gmail.com` (`gmail readonly read "from:natalia-frutos"`), confirmando los correos reales del Paso 2 (incluido el correo virtual donde se reprodujo D1).
- Sin decisiones de producto sin resolver por el plan en D1, D2 ni D3. Sin escrituras en producción (la orden de inicio no autoriza publicar según sección 1.4).

#### B. Causa raíz, solución elegida, alternativas descartadas y caminos cubiertos por punto

1. **D1 — Correos de turnos virtuales con indicaciones para llegar**
   - *Causa raíz (doble capa):*
     1. En SQL, `private.appointment_management_snapshot` devolvía `business.address_instructions` sin filtrar por modalidad (y en versiones previas se mezclaba el campo físico).
     2. En TypeScript, `apps/web/src/lib/server/integrations/public/appointment-email-content.ts` (antigua línea 168) agregaba `business.address_instructions` en `detailLines` sin verificar `virtual`, y no leía `snapshot.integration.video_instructions_snapshot`.
   - *Solución elegida:* separación estricta de responsabilidades en ambas capas:
     - Migración #171 (`supabase/migrations/20261127010000_entrega_natalia_lote0.sql`): `private.appointment_management_snapshot` devuelve `business.address_instructions` únicamente cuando `c.modality is distinct from 'video'` (igual que `address` y `maps_url`), dejando las indicaciones online únicamente en `integration.video_instructions_snapshot`.
     - `appointment-email-content.ts`: en turnos presenciales (`!virtual`) muestra `address`, `address_instructions` y `maps_url` (nunca `video_instructions_snapshot`); en turnos virtuales (`virtual`) muestra `Modalidad: virtual` y `integration.video_instructions_snapshot` (nunca dirección, indicaciones físicas ni mapa). Aplica a los cinco propósitos con detalles del turno (`booking_receipt`, `reschedule_receipt`, `deposit_request`, `reminder_72h`, `reminder_24h`) y mantiene limpio `cancellation_receipt`.
   - *Alternativa descartada:* filtrar sólo en TypeScript dejando el snapshot de BD con `address_instructions` cargado en turnos virtuales (dejaba el defecto latente en el contrato SQL para cualquier consumidor futuro).
   - *Caminos cubiertos:* snapshot SQL (`private.appointment_management_snapshot`), constructor HTML y texto plano de los 6 tipos de correo (`appointment-email-content.ts`), y compatibilidad comprobada con `patient-management.ts` del Worker previo `b6c3a8ae` (que ya lee `integration.video_instructions_snapshot`).
   - *Pendiente de producción (tras orden «publicalo»):* envío e inspección en `citasuite@gmail.com` de 1 correo presencial y 1 correo virtual reales desde «Dra. Natalia Frutos — PRUEBA».

2. **D2 — Página de baja vencida pedía responder un correo que nadie lee**
   - *Causa raíz:* tanto `apps/web/src/routes/correo/baja/[token]/+page.svelte` (antigua línea 15) como el `fail(400)` en `+page.server.ts` (antigua línea 32) indicaban al paciente «respondé uno de los mensajes/correos del consultorio», contradiciendo el diseño sin respuesta (`no-reply`, migración 166). Además, `public.get_email_unsubscribe(text)` devolvía `null` indistintamente para enlace vencido o inválido.
   - *Solución elegida:*
     - Migración #171: se conserva `public.get_email_unsubscribe(text)` intacto (retrocompatibilidad con el Worker `b6c3a8ae` y pruebas SQL vigentes) y se crea `public.get_email_unsubscribe_state(p_token text)` (exclusiva `service_role`), que distingue `'active'`, `'expired'` (exponiendo `business_name` y `contact` únicamente si el consultorio está activo y respetando `public_contact_enabled` y `whatsapp_contact_enabled`) e `'invalid'` (sin revelar ningún dato).
     - `apps/web/src/routes/correo/baja/[token]/+page.server.ts`: consulta `get_email_unsubscribe_state`, normaliza WhatsApp con `normalizeArgentineWhatsAppPhone` / `buildWaMeUrl` / `buildWhatsAppWebUrl` con mensaje prearmado para pedir la baja, y actualiza el error POST de enlace vencido/inválido para remitir a WhatsApp o teléfono.
     - `apps/web/src/routes/correo/baja/[token]/+page.svelte`: ante enlace vencido muestra «Este enlace venció», el nombre del consultorio y los accesos públicos disponibles (botón «Pedir la baja por WhatsApp» adaptado por dispositivo y/o enlace `tel:` con `.ux-link whitespace-nowrap`); ante enlace inválido muestra texto general sin revelar consultorio; ante falla temporal pide volver a intentar; en ningún estado sugiere responder un correo.
   - *Alternativa descartada:* modificar la firma o retorno de `public.get_email_unsubscribe(text)` en el lugar (rompería la compatibilidad de reversión con el Worker `b6c3a8ae` si hubiera que volver atrás tras migrar).
   - *Caminos cubiertos:* RPC SQL, `+page.server.ts` (`load` y `actions.default`), `+page.svelte` (activo, dado de baja, vencido con/sin contacto público, inválido, falla temporal), RFC 8058 one-click y compatibilidad sin JS.

3. **D3 — La lista «Recordatorios» y el aviso de Agenda no contaban el recordatorio por correo**
   - *Causa raíz:* `apps/web/src/lib/server/scheduling/public/reminders.ts` evaluaba sólo calendario, notificación push confirmada y WhatsApp manual; además, `private.plan_appointment_email_work` recién encola `reminder_24h` al abrir la ventana de 24 h, por lo que a la mañana todos los turnos de mañana a la tarde aparecían como «sin recordatorio».
   - *Solución elegida (una sola fuente de verdad en la base):*
     - Migración #171 crea los predicados compartidos `private.appointment_email_channel_ready(uuid, uuid)` (reutilizado por `private.appointment_email_reminders_active`), `private.appointment_email_reminder_eligible(uuid, uuid, interval, timestamptz)` (compartido por `private.plan_appointment_email_work` y por cobertura), `private.appointment_email_receipt_covers_due(...)` (compartido por `public.claim_appointment_email_batch` para `covered_by_receipt` y por cobertura) y `private.appointment_email_reminder_24h_covered(uuid, uuid, timestamptz)`.
     - Se expone `public.list_appointment_email_reminder_coverage(p_business_id uuid, p_appointment_ids uuid[], p_now timestamptz default null)` (`VOLATILE SECURITY DEFINER`, permiso exclusivo a `authenticated`), que verifica `private.deposit_actor(p_business_id, array['owner', 'admin', 'reception'])`, aísla estrictamente por `p_business_id` y acota el lote a 500 turnos.
     - `reminders.ts`: agrega `has_email_reminder` a `classifyReminderCoverage`, consulta la RPC autenticada por bloques de hasta 500 IDs (con comportamiento *fail-closed* si falla o devuelve datos malformados) dentro de `collectReminderItems` — fuente única usada por `loadReminderList`, `loadReminderCandidates` y `countTomorrowUncovered`.
     - `apps/web/src/routes/odonto/agenda/+page.server.ts`: guarda `reminderCountPromise` con `DEPOSIT_ROLES.has(business.role) && business.access.canUseBusiness` (igual que `depositAlertsPromise`), evitando `APPOINTMENT_MANAGEMENT_FORBIDDEN` en roles sin permiso operativo.
     - `apps/web/src/routes/odonto/recordatorios/+page.svelte` y `apps/web/src/routes/odonto/agenda/+page.svelte`: actualizan el criterio visible («Sin aviso por correo», resumen de «Ya tienen aviso automático» y aviso «turno(s) de mañana sin recordatorio automático»).
   - *Alternativa descartada:* duplicar en TypeScript la lógica de elegibilidad leyendo tablas privadas o agregando llamadas con `service_role` (violaba el requisito de regla única en BD y el control con permisos del usuario).
   - *Caminos cubiertos:* planificador (`plan_appointment_email_work`), despachador (`claim_appointment_email_batch`), RPC autenticada (`list_appointment_email_reminder_coverage`), `reminders.ts`, `/odonto/recordatorios` y el aviso de `/odonto/agenda`.

#### C. Pruebas TDD (rojo -> verde -> *break-proof*) y justificación de pruebas existentes modificadas
- **Rojo inicial (antes de implementar):**
  - Servidor (`tdd-red-server.log`): `16 failed | 83 passed (99)` en `appointment-email-content.test.ts`, `unsubscribe.server.test.ts`, `reminders.test.ts` y `agenda-day.server.test.ts`.
  - Cliente (`tdd-red.log`): `4 failed | 1 passed (5)` en `correo/baja/[token]/page.client.test.ts` y `odonto/recordatorios/page.client.test.ts`.
- **Verde tras implementar (`tdd-green.log`):** `99/99` servidor y `5/5` cliente en verde.
- ***Break-proof* (`tdd-breakproof.log`):** `5/5` mutaciones deliberadas detectadas y revertidas limpiamente (D1 contenido, D2 error servidor, D2 encabezado cliente, D3 cobertura en `reminders.ts`, D3 guardia de rol en `agenda/+page.server.ts`).
- **Pruebas existentes modificadas (sección 5, con versión vieja y nueva):**
  1. `apps/web/src/routes/correo/baja/[token]/unsubscribe.server.test.ts`:
     - *Versión vieja:* esperaba la llamada `['get_email_unsubscribe', { p_token: TOKEN }]`, retorno `{ available: true, businessName, unsubscribed }` sin `contact`, y para enlace vencido esperaba `data: null` -> `{ available: false, unavailableReason: 'expired' }` sin revelar consultorio.
     - *Versión nueva:* verifica el nuevo contrato D2 (`['get_email_unsubscribe_state', { p_token: TOKEN }]`), que expone `contact` público sólo en `active`/`expired` (con `public_contact_enabled`/`whatsapp_contact_enabled`) y mantiene opacidad total en `invalid` (`{ available: false, unavailableReason: 'invalid' }`), más el mensaje de error POST sin «respondé».
  2. `apps/web/src/lib/server/scheduling/public/reminders.test.ts`:
     - *Versión vieja:* `makeSupabase(queues)` simulaba sólo `.from(...)` sin método `.rpc(...)`.
     - *Versión nueva:* `makeSupabase(queues, rpcQueues = {})` agrega `.rpc(fn, args)` (por defecto devuelve `{ data: [], error: null }` cuando no se inyecta cobertura de correo) para permitir ejecutar todas las pruebas existentes intactas y sumar los casos nuevos de D3 (mañana con correo cubierto, error *fail-closed*, coincidencia con `countTomorrowUncovered`). Ninguna aserción previa fue debilitada.
  3. `apps/web/e2e/email-public-routes.spec.ts`:
     - *Versión vieja:* un único `test('email routes: ...')` de compatibilidad.
     - *Versión nueva:* conserva íntegro el `test('email routes: ...')` original (sin `@candidate-behavior`, preservando la cobertura de reversión) y añade un segundo `test('@candidate-behavior D2: ...')` para enlace vencido (6 anchos `320..1280px`, claro/oscuro, contraste, layout, teclado) e inválido.

#### D. Búsqueda documental obligatoria y actualización según sección 6.4
- **Evidencia:** `.verification/entrega-natalia-implementacion/lote-0/evidencia/busqueda-documental-y-d2.log`.
- **Términos buscados en todo el repositorio (`apps/web/src`, `apps/natalia/src`, `packages/shared/src`, `docs/`, `AGENTS.md`):**
  - Respuestas a correos (`respondé`, `responder`, `contestá`, `contestar` junto a `correo`/`mensaje`/`email`): **0** textos de la app le piden al paciente responder un correo (la única coincidencia `respondé este mensaje` en `apps/web/src/lib/scheduling/deposits.ts:263` corresponde a un borrador de WhatsApp).
  - Envíos de correo, plazos de seña, cancelación automática, autogestión y horizonte (`72 y 24`, `recordatorios 72`, `comprobantes y recordatorios`, `address_instructions`, `video_instructions`, `get_email_unsubscribe`, `sin recordatorio`, `aviso automático`).
- **Archivos revisados y actualizados en el mismo cambio:**
  - Creado `docs/architecture/correos-al-paciente.md` (catálogo único fuente de verdad de correos al paciente: los 6 tipos vigentes, bloques por modalidad D1, cortes/bajas D2, cobertura D3 y pruebas).
  - Actualizados `docs/README.md`, `docs/plans/etapa-e-correo-autogestion.md` (aclaración fechada en fila «Mensajes»), `AGENTS.md`, `docs/architecture/permisos-y-capacidades.md` (`get_email_unsubscribe_state` y `list_appointment_email_reminder_coverage`), `docs/architecture/control-de-consumo.md`, `docs/plans/pendientes-vigentes.md` y `docs/ESTADO-VIGENTE.md`.
  - Revisadas `apps/web/src/routes/odonto/configuracion/correo/+page.svelte` y páginas de privacidad/términos: sin contradicciones con Lote 0 (no se cambian aún cantidades ni tipos nuevos de correo, que entran en Lote 2B).

#### E. Verificación local y en GitHub CI (secuencial, de a una corrida)
- **Local (`pnpm verify:fast`, `.verification/entrega-natalia-implementacion/lote-0/evidencia/verify-fast-local.log`):** OK (`0` errores y `0` advertencias en `svelte-check`, `astro check`, `tsc` shared/e2e/scheduler; `197/197` node-guards, `11/11` scheduler, `2.275/2.275` servidor en 250 archivos, `379/379` cliente en 51 archivos, `0` omitidos).
- **GitHub CI (`Juan4787/cita-suite-verificacion`, rama `verify/entrega-natalia-lote-0`):**
  - *Incidentes resueltos durante el ciclo CI (todos en fixtures de pruebas nuevas, cero cambios en la app):*
    - `46065867458` (`level=sql`, `20bf0841`): falló por `entry_point='embed'` en lugar de `'embedded'` en el fixture de `entrega_natalia_lote0.sql`. Corregido.
    - `46066571415` (`level=sql`, `b4c79215`): aprobó 25/26 de `entrega_natalia_lote0.sql`; falló en el armado del caso 26 por 7 turnos del mismo profesional en el mismo horario (`appointments_no_overlapping_active`). Corregido asignando profesionales sintéticos propios por caso.
    - `46067964930` (`level=full`, `ed74eb1b`): aprobó `verify:fast`, LibreOffice, Natalia, 171 migraciones, 124 SQL, tipos exactos y 48/48 E2E (incluyendo D2), y falló en `reminder-email-coverage.spec.ts:37` por columna ambigua `id` (`SQLSTATE 42702`). Corregido con `v.id`, `v.patient_id`, `v.starts`.
    - `46070698833` (`level=full`, `cc0d7bdd`): aprobó todas las aserciones funcionales, contraste y layout de `reminder-email-coverage.spec.ts` y falló sólo al alinear la captura por selector `h1` duplicado (cabecera móvil + `main`). Corregido con `page.getByRole('main').getByRole('heading', ...)`.
  - **Corridas finales aprobadas sobre la instantánea exacta `3bad70e896e382fc3ca98fe3d76de9f328555d4c` y el paquete `46075753631` (`bundleSha256=7061f2abbfcf6ea11f8ba9656c4428db59eadec7730bccd5d7c2e58a73f7e271`):**
    - `level=sql` `46067263127` (3m55s, mismo SQL y tipos): **OK** — 171 migraciones, 124 suites SQL (`entrega_natalia_lote0.sql` 26/26 con paridad 10/10 planificador-lista), concurrencia y `database.types.ts` (206.060 B, coincidencia byte a byte). Evidencia: `.verification/entrega-natalia-implementacion/lote-0/ci/sql-46067263127/`.
    - `level=full` `46073307195` (20m25s): **OK** — `verify:fast`, LibreOffice Calc, Natalia baseline, 171 migraciones, 124 suites SQL + concurrencia, `supabase:types --check`, **`85/85`** Chromium dev (`0` omitidas, `0` inestables), demo y reserva nativa de Natalia. Evidencia: `.verification/entrega-natalia-implementacion/lote-0/ci/full-46073307195/` (SHA-256 `2088a4f1…`, 794 archivos).
    - `operation=artifact` `46075753631` (1m14s): **OK** — `cloudflare-staging-3bad70e896e382fc3ca98fe3d76de9f328555d4c`.
    - **Chromium completo sobre paquete** `46075948345` (12m17s, `browser_grep=.`): **OK — `85/85` aprobadas, `0` omitidas, `0` inestables** (40 archivos, `workerd`). Evidencia: `.verification/entrega-natalia-implementacion/lote-0/ci/chromium-46075948345/` (SHA-256 `0e3057c1…`, 752 archivos).
    - **Firefox completo sobre paquete** `46077621062` (20m25s, `browser_grep=.`): **OK — `85/85` aprobadas, `0` omitidas, `0` inestables** (40 archivos, `workerd`). Evidencia: `.verification/entrega-natalia-implementacion/lote-0/ci/firefox-46077621062/` (SHA-256 `1d8ef7ac…`, 751 archivos).
    - **WebKit completo sobre paquete** `46079782260` (17m01s, `browser_grep=.`): **OK — `83/85` aprobadas, `2` omitidas declaradas de WebKit en Linux (`DECLARED_SKIPS`), `0` inestables** (40 archivos, `workerd`). Evidencia: `.verification/entrega-natalia-implementacion/lote-0/ci/webkit-46079782260/` (SHA-256 `12b58859…`, 772 archivos).
- **Inspección visual de capturas:** revisadas 12 capturas reales generadas en CI (`baja-vencida-{light,dark}-{320,1280}.jpg` y `d3-recordatorios-{light,dark}-{320,1280}.jpg` en Chromium, más `320px` en Firefox y WebKit): sin desbordes, sin texto cortado, contraste WCAG 2.2 verificado en claro y oscuro y navegación por teclado verificada.
- **Vuelta atrás válida:** la migración #171 es aditiva y retrocompatible con el Worker anterior `3cd96265-1ed2-4769-aa65-e12bd9bfe110` (`b6c3a8ae`), ya que conserva `public.get_email_unsubscribe(text)` y todas las firmas existentes.
- **Estado al cierre de esa etapa:** completado en local y CI; publicado a continuación tras la orden expresa de Juan de las 20:24 AR.

### 2026-11-27 20:24–21:05 hora argentina (23:24–00:05 UTC) — Lote 0 (D1, D2, D3): publicación en producción, verificación en vivo y cierre

#### A. Secuencia segura de publicación con migración #171
- **Orden expresa de Juan:** 20:24 hora argentina («publicalo y continua»).
- **Artefacto exacto:** descargado `cloudflare-staging-3bad70e896e382fc3ca98fe3d76de9f328555d4c` de la corrida `46075753631` en `.verification/entrega-natalia-implementacion/lote-0/artifact-46075753631` (`bundleSha256=7061f2abbfcf6ea11f8ba9656c4428db59eadec7730bccd5d7c2e58a73f7e271`).
- **Ensayo de migración (`node scripts/rehearse-production-migrations.mjs`):** `applied: 170`, `pending: 1`, `failures: 0` (conexión directa por puerto 5432 operativa).
- **Respaldo previo de producción (`node scripts/backup-production.mjs`):** `/home/usuario/.local/share/cita-suite/backups/production-2026-11-27T23-25-57-489Z` (`129` tablas, `4.948` filas, `170` migraciones, `26` objetos de Storage, `objectFailures: 0`, `dumpMs: 91834`).
- **Pausa del programador (`scheduler-without-crons`):** versión Cloudflare `60da0618-6d93-414c-893b-71cd90d98533`.
- **Migración #171 (`node scripts/apply-production-migrations.mjs`):** `20261127010000_entrega_natalia_lote0.sql` (`sha256: 6a522572ca6bc2b05eb03ad1550728df749423c0a9dc6a1c349bc8f6d5fa1268`), `before: 170` → `after: 171`, `durationMs: 1478` (`23:28:29–23:28:31 UTC`).
- **Despliegue de Worker `app` desde artefacto `46075753631`:** versión Cloudflare **`7a4648b2-11ff-405f-8d5f-df4406e7d6ab`**, sirviendo exactamente `3bad70e896e382fc3ca98fe3d76de9f328555d4c`. Vuelta atrás válida: `3cd96265-1ed2-4769-aa65-e12bd9bfe110` (`b6c3a8ae`, paso 1).
- **Verificación posterior al despliegue (`node scripts/verify-production-release.mjs`):** OK (`revision: 3bad70e896e382fc3ca98fe3d76de9f328555d4c`, `clientFiles: 152` idénticos, CSP con Supabase productivo exacto, redirecciones HTTPS `301`/`308`, `anonymousRelations: 78`, `exposed: []`).
- **Restauración del programador (`deploy-production-workers.mjs scheduler`):** versión Cloudflare **`843f7426-ef36-4d28-88b2-196de8acd5a6`** con los 5 cron (`*/5`, `1-59/5`, `2-59/5`, `3-59/5`, `17 */3`) y verificación previa `legacyEntrypointsDisabled: true` (`401`/`410`).

#### B. Creación del consultorio de prueba en producción
- Creado y registrado previamente en «Escrituras vivas en producción»: **«Dra. Natalia Frutos — PRUEBA»** (`businessId: c121c69c-f90b-4248-89a9-cd6e5bed6163`, `slug: natalia-frutos-prueba`, dueña sintética `5582dd85-0faa-43e0-bc8d-a62362dacee9` / `citasuite+prueba-natalia-duena@gmail.com` con credenciales guardadas sólo en `.verification/.../consultorio-prueba-credenciales.json` modo `600`, integración por defecto `0665b8b2-ceb5-4c2b-9bf2-6d50580b10f7` con modalidades presencial y virtual, WhatsApp configurado desde `NUMERO_DE_SOPORTE`, remitente `turnos@prueba-correo.cita-suite.com.ar` clave `1c7a829ff1127` en agente `agent_1` sin dirección de respuesta).
- Evidencia: `.verification/entrega-natalia-implementacion/lote-0/evidencia/consultorio-prueba.json`. Se conserva activo para Lotes 1–3 y prueba con conocidos (se archiva al arranque).

#### C. Comprobación en vivo en producción (D1, D2, D3), incidente transitorio de Zoho, integridad de Natalia y limpieza
1. **D1 — Correos reales presencial y virtual en `citasuite@gmail.com`:**
   - Se reservaron en vivo por `https://app.cita-suite.com.ar/reservar/natalia-frutos-prueba` un turno presencial (`76b232ae-900c-46ba-acdd-ef57d3d88f9c`) y un turno virtual (`a81089b3-7a20-410e-b8bd-24b734a92d9c`) hacia `citasuite@gmail.com`.
   - *Observación transitoria de Zoho (`23:48:41 UTC`):* en el primer intento del cron, el servidor de Zoho ZeptoMail respondió HTTP `500` (`GE_101`, `Internal server error occurred`) para ambos envíos. La app lo manejó exactamente según su diseño defensivo: clasificó ambos envíos como `uncertain` sin reenviar a ciegas ni duplicar correos, y la consulta a Zoho confirmó `0` registros enviados. Al habilitar el reintento controlado (`retry`), ambos correos salieron en 1 segundo con el mismo nombre con raya em («Dra. Natalia Frutos — PRUEBA») y el webhook de Zoho confirmó `delivered`.
   - **Correo presencial** (entrega `5b72b965-f429-43cc-b46b-c5f770454d48`, Gmail ID **`1a21f6df029a7539`**, entregado `23:53:42 UTC` / `20:53 AR`): llegó a `INBOX` (`CATEGORY_UPDATES`, `inSpam: false`), `SPF=pass`, `DKIM=pass`, `DMARC=pass`, sin `Reply-To`, con `List-Unsubscribe` y `List-Unsubscribe-Post`; muestra dirección, indicaciones para llegar («Portón verde de prueba, timbre 9Z») y enlace al mapa; cero texto de consulta online y cero «respondé»; sus 3 enlaces vivos (`Ver mi turno`, `calendario.ics`, `Dejar de recibir estos correos`) devolvieron HTTP `200`.
   - **Correo virtual** (entrega `af3ce9db-263e-4fcc-8b93-a8e1c8d0bcd0`, Gmail ID **`1a21f727cea7764d`**, entregado `23:58:42 UTC` / `20:58 AR`): llegó a `INBOX` (`CATEGORY_UPDATES`, `inSpam: false`), `SPF=pass`, `DKIM=pass`, `DMARC=pass`, sin `Reply-To`, con `List-Unsubscribe` y `List-Unsubscribe-Post`; muestra `Modalidad: virtual` y las indicaciones online de Google Meet; **cero** dirección física (ni en el pie), **cero** indicaciones para llegar, **cero** enlace al mapa y **cero** «respondé»; sus 3 enlaces vivos devolvieron HTTP `200`.
   - Evidencia e inspección visual: `.verification/entrega-natalia-implementacion/lote-0/evidencia/d1-gmail-verificacion.json` y capturas HTML reales inspeccionadas `d1-email-presencial-real.png` y `d1-email-virtual-real.png`.
2. **D2 — Baja vencida e inválida en vivo (`https://app.cita-suite.com.ar/correo/baja/[token]`):**
   - Enlace vencido en `320px` y `1280px`: encabezado «Este enlace venció», nombre del consultorio, botón «Pedir la baja por WhatsApp» y teléfono clicable `tel:`, sin desbordes ni «respondé».
   - Enlace inválido en `390px`: encabezado «Este enlace no está disponible», texto general sin revelar el consultorio, `0` enlaces y sin «respondé».
   - Evidencia y capturas inspeccionadas: `live-lote0.json`, `d2-prod-vencido-320.png`, `d2-prod-vencido-1280.png`, `d2-prod-invalido-390.png`.
3. **D3 — Lista «Recordatorios» y aviso en «Agenda» en vivo:**
   - En `https://app.cita-suite.com.ar/odonto/recordatorios?dia=manana`: el turno sin correo (`PRUEBA Lote 0 D3 Sin Correo`) aparece en «Sin recordatorio confirmado», mientras el turno cubierto por correo (`PRUEBA Lote 0 D3 Con Correo`) no aparece allí y figura dentro de «Ya tienen aviso automático (1)» al desplegarlo.
   - En `https://app.cita-suite.com.ar/odonto/agenda`: se muestra el aviso exacto **«1 turno de mañana sin recordatorio automático. Ver turnos para recordar»**.
   - Evidencia y capturas inspeccionadas: `live-lote0.json`, `d3-prod-recordatorios-360.png`, `d3-prod-recordatorios-1280.png`, `d3-prod-agenda-1280.png`.
4. **Integridad del consultorio real de Natalia (`c488f625-cb9a-41ec-8526-b7ec03c4646b`, sólo lectura):**
   - `foto-natalia-post-lote0.json`: `configSha256 = 75bb96cdbc08785c7c5a525d67df1f06da877208778c6febb67f1cff5df63552` (idéntica en las 78 tablas, `0` diferencias).
   - `turnero-natalia-post-lote0.json`: **`24/24` controles OK**, `mismatches: []`.
5. **Limpieza de los registros sintéticos del Lote 0 dentro de «Dra. Natalia Frutos — PRUEBA»:**
   - `cleanup-lote0-data.json` (`2026-11-28T00:01:20Z`): `{"appointments":0,"patients":0,"deliveries":0,"tokens":0,"senderReady":true}`. El consultorio de prueba queda limpio y activo para los lotes siguientes.
6. **Cierre en Git:** instantánea publicada `3bad70e8` integrada en `main` (`merge -s ours --no-ff`), documentación actualizada (`ESTADO-VIGENTE.md`, `publicacion-y-reversion.md`, `pendientes-vigentes.md`, `entrega-natalia-implementacion.md`), subida a `origin/main` y `node scripts/check-repo-sync.mjs` aprobado. **Lote 0 cerrado.**

### 2026-11-27 23:53 – 2026-11-28 03:35 hora argentina (2026-11-28 02:53–06:35 UTC) — Lote 1 (P6, P7, P9, P10): implementación, documentación 6.4 y verificación completa pre-publicación

#### A. Arranque según sección 7.1 y alcance
- Orden de Juan (27 de noviembre, 23:53 AR / 28-nov 02:53 UTC): «si avanza» (autoriza ejecutar el Lote 1 y verificarlo; publicar requiere orden expresa aparte según sección 1.4).
- `node scripts/check-repo-sync.mjs`: OK (`main` sincronizada con `origin/main` y producción `3bad70e8`).
- Lectura completa del plan, decisiones literales de Juan del 26 y 27 de noviembre (en especial P10), `AGENTS.md`, `docs/architecture/correos-al-paciente.md`, `docs/architecture/permisos-y-capacidades.md`, `docs/architecture/verificacion.md` y `apps/web/DESIGN.md`. Sin preguntas de producto abiertas; sin escrituras en producción durante esta fase.

#### B. Causa/contexto, solución elegida, alternativas descartadas y caminos cubiertos por punto

1. **P6 — Horizonte de reserva hasta 365 días y leyenda de arancel estimado**
   - *Contexto:* `booking-settings.ts` y `public-booking.ts` imponían un tope de `90` días, `Reserva online` ofrecía hasta `90` días, la base no tenía restricción explícita en `businesses.max_booking_days_ahead`, `apply_patient_appointment_management` usaba `make_interval(mins => max_booking_days_ahead * 1440)` en lugar de días calendario locales y las pantallas mostraban el arancel ajustado sin aclarar explícitamente que es un valor estimado sujeto a actualización.
   - *Solución elegida:*
     - Constante única `MAX_BOOKING_DAYS_AHEAD = 365` (`apps/web/src/lib/availability/windows.ts`), consumida por `booking-settings.ts`, `availability/calculate.ts` (`clampRangeToBusinessRules` por días calendario locales con `shiftAvailabilityDate`) y `public-booking.ts` (preservando la lectura paginada en ventanas de 15 fechas sin descargar los 365 días de golpe).
     - Migración #172 (`supabase/migrations/20261128010000_entrega_natalia_lote1.sql`): agrega `businesses_max_booking_days_ahead_check` (`between 1 and 365`) y actualiza `public.apply_patient_appointment_management` para validar la reprogramación en días calendario locales hasta `least(greatest(b.max_booking_days_ahead, 1), 365)`.
     - `reserva-online/+page.svelte`: suma las opciones «Próximos 180 días» (`180`) y «Hasta un año» (`365`).
     - `pricing.ts`: centraliza `ESTIMATED_PRICE_BOOKING_NOTICE`, `ESTIMATED_PRICE_REGISTERED_NOTICE` y `quotedPriceEstimateNotice(quote, context)` (devuelve la leyenda sólo cuando `quote?.adjusted === true`, nunca en meses sin ajuste), aplicada de forma coherente en paso 4 (`PublicBookingFlow.svelte`), paso 5 (`PublicBookingConfirmation.svelte`), `/turno/[token]` y `/gestion/[token]` (`PublicAppointmentPage.svelte`), vista embebida (`/embed/v1/[integrationKey]/turno/[token]/+page.svelte`) y detalle interno del turno (`/odonto/turnos/[appointmentId]/+page.svelte`).
   - *Alternativa descartada:* ampliar el tamaño de la ventana inicial de 15 días a 365 días (degradaría latencia y consumo en Supabase/Workers sin beneficio para el paciente).
   - *Caminos cubiertos:* constraint y RPC SQL (`entrega_natalia_lote1.sql`), cálculo de ventanas (`calculate.test.ts`, `public-booking.test.ts`), configuración (`booking-settings.test.ts`), leyenda de arancel (`pricing.test.ts`, `PublicBookingFlow.client.test.ts`, `PublicAppointmentPage.client.test.ts`) y flujo completo E2E día 365 vs día 366 (`entrega-natalia-lote1.spec.ts`).
   - *Pendiente de producción (tras orden «publicalo»):* medir tiempo real de respuesta al consultar el día 365 en «Dra. Natalia Frutos — PRUEBA» (criterio #3 de P6).

2. **P7 — Enlace de Google Meet clicable, seguro y actualizado en correos y página del turno**
   - *Contexto:* las indicaciones virtuales se mostraban como texto plano sin convertir URLs en enlaces y `private.appointment_management_snapshot` devolvía únicamente el snapshot histórico `c.video_instructions_snapshot`, por lo que cambiar el enlace de Meet en la configuración no actualizaba `/turno/[token]` ni recordatorios posteriores.
   - *Solución elegida:*
     - Nuevo módulo compartido `apps/web/src/lib/utils/safe-links.ts` (`splitTextWithHttpsLinks`): convierte exclusivamente URLs `https://` sintácticamente válidas en enlaces clicables (limpiando puntuación final o paréntesis sobrantes), descarta `http://`, `javascript:` y `data:`, y mantiene el resto del texto escapado (cero `{@html}` en Svelte).
     - Migración #172: `private.appointment_management_snapshot` resuelve `coalesce(nullif(trim(i.video_instructions), ''), nullif(trim(c.video_instructions_snapshot), ''))` cuando `c.modality = 'video'` (y `null` en presenciales); igual preferencia en `loadAppointmentBookingContext` (`booking-integrations.ts`).
     - `appointment-email-content.ts`: en correos virtuales no cancelados con indicaciones renderiza enlaces `https://` clicables escapados y agrega «Si cambia el enlace de conexión, el enlace vigente está siempre en la página de tu turno.» (nunca en presenciales ni cancelados).
     - `PublicAppointmentPage.svelte`, `/embed/v1/[integrationKey]/turno/[token]/+page.svelte` y `reserva-online/webs/+page.svelte`: renderizan enlaces `https://` clicables y agregan ejemplo/nota clara sobre enlace Meet vigente en configuración.
   - *Alternativa descartada:* guardar un campo de enlace separado obligatorio o generar un Meet distinto por turno (descartado en sección 9 por costo de mantenimiento sin ganancia comercial).
   - *Caminos cubiertos:* SQL snapshot en vivo + respaldo al apagar video (`entrega_natalia_lote1.sql`), parser seguro (`safe-links.test.ts`), 6 tipos de correo (`appointment-email-content.test.ts`), página del turno (`PublicAppointmentPage.client.test.ts`) y prueba E2E de actualización en vivo + escape XSS (`entrega-natalia-lote1.spec.ts`).
   - *Pendiente de producción (tras orden «publicalo»):* envío real de correo virtual con enlace de Meet a `citasuite@gmail.com` verificando enlace clicable y aclaración de enlace vigente.

3. **P9 — Correo de contacto público en configuración y página de reserva**
   - *Contexto:* `businesses.email` ya existía en BD y en `/odonto/configuracion/negocio`, pero no validaba formato en servidor ni salía en `get_public_practice_contact`, `get_public_booking_catalogue`, `parsePublicContact` ni `/reservar/[slug]`.
   - *Solución elegida:*
     - Validación de formato opcional en servidor con `validConfirmationEmail` en `/odonto/configuracion/negocio/+page.server.ts` (HTTP 400 si es inválido; admite vacío) y `maxlength="254"` + nota aclaratoria en `+page.svelte` (distinguiéndolo del correo automático de envíos).
     - Migración #172: `public.get_public_practice_contact` y `public.get_public_booking_catalogue` incluyen `contact.email` exclusivamente cuando `public_contact_enabled = true` y el correo tiene formato válido (`<= 254` caracteres); en caso contrario devuelven `null`.
     - Actualizados `parsePublicContact` (`catalogue.ts`), `PUBLIC_BUSINESS_SELECT` y sanitización (`public-booking.ts`, `public-booking-page.ts`, `booking-view.ts`), cabecera de `PublicBookingFlow.svelte` (con enlace `mailto:` y salto limpio en `320px` sin desbordes ni separadores sueltos) y etiqueta del interruptor en `/odonto/configuracion/negocio/contacto/+page.svelte`.
   - *Alternativa descartada:* crear un segundo interruptor independiente para el correo (el plan pide explícitamente el mismo interruptor de contacto público existente).
   - *Caminos cubiertos:* RPCs SQL ON/OFF/vacío/inválido (`entrega_natalia_lote1.sql`), guardado negocio (`practice-settings.server.test.ts`), `/api/public/contacto` (`contacto.server.test.ts`, `price-contracts.test.ts`), carga y cabecera pública (`public-booking-page.test.ts`, `PublicBookingFlow.client.test.ts`, `entrega-natalia-lote1.spec.ts`).

4. **P10 — Pacientes sin correo electrónico («¿No tenés correo?» según decisión literal de Juan del 27-nov)**
   - *Solución elegida:*
     - Nuevo módulo `apps/web/src/lib/booking/no-email-assistance.ts` (`buildNoEmailWhatsAppMessage`, `buildNoEmailWhatsAppLinks`): arma el mensaje de WhatsApp sólo con lo que el paciente eligió o escribió (nombre si existe, servicio, modalidad, fecha y hora).
     - `public-booking.ts` / `public-booking-page.ts`: expone `whatsapp_contact_phone` sanitizado sólo cuando `whatsapp_contact_enabled = true` (sin filtrar las columnas crudas `whatsapp_*` al cliente), pasa `device` (`classifyUserAgent`) y marca `emailMissing: true` en `fail(400)` cuando falta el correo en envío sin JS.
     - `field-validation.ts`: respeta `data-missing-error-handled="true"` ante `validity.valueMissing` para no duplicar un mensaje genérico sobre la alerta propia del campo de correo.
     - `PublicBookingConfirmation.svelte` + `patient-booking.css`: mantiene el correo obligatorio sin agregar «(obligatorio)», explica debajo «Te enviamos ahí la confirmación y los recordatorios de tu turno.» (`aria-describedby`), agrega el control sobrio y subrayado «¿No tenés correo?» (`15px`, área táctil `>= 44×44 px`, sin fondo ni verde llamativo, contraste AAA) que despliega ahí mismo sin perder lo escrito: (1) sugerencia de usar el correo de un familiar, (2) botón sobrio «Pedir turno por WhatsApp» (`ux-btn-secondary`, `target="_blank"`, mensaje prearmado) o teléfono `tel:` público si no hay WhatsApp, y aclaración de que el horario no queda reservado hasta que el consultorio lo confirme. Si el paciente envía con correo vacío sin abrir el enlace, `#patient-email-missing-error` (`role="alert"`, enlazado con `aria-describedby` y `aria-invalid="true"`) ofrece exactamente las mismas dos salidas.
   - *Alternativas descartadas:* botón verde permanente al lado del campo (induce atajos a pacientes con correo y traslada trabajo manual a recepción) o salida visible sólo tras error (deja trabadas a personas mayores sin correo que abandonan antes de tocar confirmar).
   - *Caminos cubiertos:* generador de mensaje (`no-email-assistance.test.ts`), servidor (`public-booking-page.test.ts`), componente (`PublicBookingFlow.client.test.ts`) y matriz E2E completa (`7` anchos `320, 360, 390, 414, 430, 768, 1280 px` × `2` modos claro/oscuro × `2` superficies Cita Suite y Natalia, teclado, preservación de borrador, error sin correo, `contrastViolations = []` y `layoutIssues = []`).

#### C. Pruebas TDD (rojo -> verde -> *break-proof*) y justificación de pruebas existentes modificadas
- **Rojo inicial (antes de implementar):**
  - Servidor (`.verification/entrega-natalia-implementacion/lote-1/evidencia/tdd-red-server.log`): `10 failed | 15 failed tests | 134 passed (149)`.
  - Cliente (`.verification/entrega-natalia-implementacion/lote-1/evidencia/tdd-red-client.log`): `2 failed | 5 failed tests | 23 passed (28)`.
- **Verde tras implementar (`tdd-green.log`):** `10/10` archivos servidor (`155/155`), `2/2` archivos cliente (`28/28`).
- ***Break-proof* (`tdd-breakproof.log`):** `6/6` mutaciones deliberadas detectadas y restauradas limpiamente (`P6-horizon-settings`, `P6-estimated-legend`, `P7-safe-links`, `P7-email-meet-link`, `P9-contact-email-validation`, `P10-no-email-disclosure`).
- **Pruebas existentes modificadas (sección 5, versión vieja y nueva):**
  1. `apps/web/src/lib/server/sites/public/booking-settings.test.ts`:
     - *Versión vieja:* `["91", "120"]` esperaba rechazo del día `91` porque el máximo era `90`.
     - *Versión nueva:* actualiza el fuera de rango a `["366", "120"]` y añade prueba explícita de aceptación para `365` y `1` (P6).
  2. `apps/web/src/lib/scheduling/price-contracts.test.ts`:
     - *Versión vieja:* `const contact = { phone: null, address: 'Consultorio sintético', whatsapp_phone: null, whatsapp_message: null }` no incluía `email`.
     - *Versión nueva:* añade `email: null` en el fixture, comprueba lectura de `email: 'hola@consultorio.test'` en `parsePublicContactResponse` y valida rechazo de `email` mal formado (`123`) (P9).
  3. `apps/web/src/routes/api/public/contacto/[integrationKey]/contacto.server.test.ts`:
     - *Versión vieja:* esperaba `{ phone: null, address: null, whatsapp_phone: ..., whatsapp_message: ... }` sin propiedad `email`.
     - *Versión nueva:* incluye `email: null` cuando el interruptor está apagado y suma un caso dedicado con interruptor encendido y `email` válido (P9).
  4. `apps/web/src/lib/server/scheduling/public/public-booking-page.test.ts`:
     - *Versión vieja:* el caso `AF1-010` comprobaba que `phone` y `address` quedaban `null` cuando `public_contact_enabled: false`.
     - *Versión nueva:* mantiene todas las aserciones previas, suma `email: null` al mismo caso y añade casos nuevos para P9 (correo visible con interruptor encendido) y P10 (`whatsapp_contact_phone` sanitizado y `emailMissing: true`).
  5. `apps/web/e2e/staff-delivery.spec.ts`:
     - *Versión vieja:* navegaba a `/odonto/recordatorios` y hacía clic directo en `Enviar WhatsApp` y `Marcar como enviado` sobre `reminderId` (mañana `14:00` con paciente con correo válido) asumiendo que siempre estaba fuera de `<details>` («Ya tienen aviso automático»).
     - *Versión nueva:* incorpora un helper `revealReminder()` que despliega `<details class="ux-card">` cuando la corrida ocurre entre `00:00` y `13:59` hora local (momento en que mañana `14:00` está a `> 24 h` y D3 clasifica legítimamente `reminderId` como cubierto por correo sobre el consultorio de prueba con remitente verificado). Se conservan intactas el 100 % de las aserciones y el flujo completo.

#### D. Búsqueda documental obligatoria y actualización según sección 6.4
- **Evidencia:** `.verification/entrega-natalia-implementacion/lote-1/evidencia/busqueda-documental-lote1.log`.
- **Términos buscados en todo el repositorio (`apps/web/src`, `apps/natalia/src`, `packages/shared/src`, `docs/`, `AGENTS.md`):**
  - Horizonte (`max_booking_days_ahead`, `90 días`, `1–90`);
  - Enlace Meet / indicaciones online (`video_instructions`, `video_instructions_snapshot`, `Meet`);
  - Correo de contacto público (`get_public_practice_contact`, `parsePublicContact`, `Correo de contacto`);
  - Correo del paciente / privacidad / términos (`privacidad`, `terminos`, `odonto/configuracion/correo`).
- **Archivos revisados y actualizados en el mismo cambio:**
  - `docs/architecture/correos-al-paciente.md`: documenta P7 (resolución viva de `booking_integrations.video_instructions`, enlace `https://` clicable escapado, aviso de enlace vigente y nuevas suites).
  - `docs/architecture/disponibilidad-y-aranceles.md`: actualiza el horizonte configurable de `1–90` a `1–365 días` con ventanas fijas de 15 fechas y leyenda de valor estimado.
  - `docs/booking-integration/architecture.md`: actualiza el horizonte máximo configurable a `365 días`, la resolución viva de `video_instructions` y `contact.email` en `get_public_practice_contact` / `get_public_booking_catalogue`.
  - `AGENTS.md`, `docs/plans/pendientes-vigentes.md`, `docs/ESTADO-VIGENTE.md` y este plan (`docs/plans/entrega-natalia-implementacion.md`).
  - Revisados `apps/web/src/routes/privacidad/+page.svelte`, `apps/web/src/routes/terminos/+page.svelte` y `apps/web/src/routes/odonto/configuracion/correo/+page.svelte`: sin contradicciones con P6, P7, P9 ni P10.

#### E. Verificación local, revisión propia y GitHub CI (secuencial, de a una corrida)
- **Revisión propia previa a CI (sección 5):** detectó y corrigió antes de cerrar: dos restos de mutaciones *break-proof* no revertidos (`max > 90` en `booking-settings.ts` y texto `Ayuda` en `PublicBookingConfirmation.svelte`), contrato actualizado en `price-contracts.test.ts`, salto responsivo del correo de contacto en cabecera de `PublicBookingFlow.svelte` para evitar separadores colgantes en `320px`, y ajuste de relleno móvil de `.patient-no-email-action` en `patient-booking.css`.
- **Local (`pnpm verify:fast`, `.verification/entrega-natalia-implementacion/lote-1/evidencia/verify-fast-local.log`):** OK (`0` errores y `0` avisos en `svelte-check`, `astro check`, `tsc` shared/e2e/scheduler; `197/197` node-guards en 53 archivos, `11/11` scheduler, `8/8` evidence-recovery, `0` violaciones `depcruise` en 1.035 módulos, `2.295/2.295` servidor en 252 archivos, `384/384` cliente en 51 archivos, `0` omitidos).
- **GitHub CI (`Juan4787/cita-suite-verificacion`, rama `verify/entrega-natalia-lote-1`):**
  - *Incidentes resueltos durante el ciclo CI (todos en fixtures o pruebas E2E, cero defectos en la app):*
    - `46103490624` (`level=sql`, `c238f707`): 172 migraciones y 124 suites previas en verde; `entrega_natalia_lote1.sql` falló por columna inexistente `allowed_service_ids` en `availability_rules`. Corregido en SQL y E2E.
    - `46104175889` (`level=full`, `8f6e0ddc`): columna `require_patient_email` en lugar de `require_email` en el fixture de `entrega-natalia-lote1.spec.ts`. Corregido.
    - `46105252436` (`level=full`, `1f725c27`): inserción directa de turno sintético con `source = 'public_booking'` disparó `zz_appointment_price` (`PRICE_QUOTE_CHANGED`) y la limpieza no era idempotente en `service_price_policies`. Corregido usando `source = 'manual'` (el trigger genera el `price_quote_snapshot` real) y limpieza idempotente.
    - `46106708633` (`level=full`, `a00f0a56`): P6 día 365, P7 y P9 aprobaron; falló el texto esperado para día 366 en el spec («No hay horarios para ese día. Probá con otro día.»). Corregido.
    - `46107682256` (`level=full`, `5bb5e86a`): carrera de hidratación en el spec al escribir en `/odonto/configuracion/negocio` antes de terminar `networkidle`. Corregido esperando `networkidle`, valor y respuesta POST.
    - `46108583826` (`level=full`, `e0aae783`): `entrega-natalia-lote1.spec.ts` aprobó completo; `[68/86] staff-delivery.spec.ts` falló por dependencia horaria con D3 (`01:53 AR`, mañana `14:00` a `> 24 h` plegado en «Ya tienen aviso automático»). Corregido con `revealReminder()` (detallado en apartado C.5).
    - `46112791174` (`Firefox`, `268b3b1c`): aprobó `85/86` (incluidas `entrega-natalia-lote1.spec.ts` y `staff-delivery.spec.ts`) y reprodujo únicamente la intermitencia ya documentada de Firefox en `reception-email.spec.ts` (`error loading dynamically imported module` al cerrar/navegar la ventana emergente de edición, `pendientes-vigentes.md`, corrida `42943383010`). Re-ejecutada corrida completa de Firefox sobre el mismo paquete `46111629145`, aprobando `86/86`.
  - **Corridas finales aprobadas sobre la instantánea exacta `268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab` y el paquete `46111629145` (`cloudflare-staging-268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab`, `bundleSha256=4f289ef7e60e305fca7eadcf317dc457cbbc26e6a49cfe921730358bc1102d9a`, zip SHA-256 `f4d0dbb734cea26f100249a226018ecda45e38cb93bc78876a98dbc769be1546`):**
    - `level=sql` `46103796129` (4m10s, mismo SQL y tipos): **OK** — 172 migraciones, 125 suites SQL (`entrega_natalia_lote1.sql` 13/13), concurrencia y `database.types.ts` exacto byte a byte. Evidencia: `.verification/entrega-natalia-implementacion/lote-1/ci/sql-46103796129/` (SHA-256 `153680c8…`).
    - `level=full` `46110017393` (19m33s): **OK** — `verify:fast`, LibreOffice Calc, Natalia baseline, 172 migraciones, 125 suites SQL + concurrencia, `supabase:types --check`, **`86/86`** Chromium dev (`41` archivos, `0` omitidas, `0` inestables), **`3/3`** demo y reserva nativa de Natalia. Evidencia: `.verification/entrega-natalia-implementacion/lote-1/ci/full-46110017393/` (SHA-256 `36675ab5…`, 807 archivos).
    - `operation=artifact` `46111629145` (1m8s): **OK** — artefacto ID `15248914753` (`6.898.193` B).
    - **Chromium completo sobre paquete** `46111733581` (12m56s, `browser_grep=.`): **OK — `86/86` aprobadas, `0` omitidas, `0` inestables** (`41` archivos, `workerd`). Evidencia: `.verification/entrega-natalia-implementacion/lote-1/ci/chromium-46111733581/` (SHA-256 `fc204257…`, 765 archivos).
    - **Firefox completo sobre paquete** `46114155114` (18m36s, `browser_grep=.`): **OK — `86/86` aprobadas, `0` omitidas, `0` inestables** (`41` archivos, `workerd`). Evidencia: `.verification/entrega-natalia-implementacion/lote-1/ci/firefox-46114155114/` (SHA-256 `965b3b09…`, 764 archivos).
    - **WebKit completo sobre paquete** `46115593778` (19m37s, `browser_grep=.`): **OK — `84/86` aprobadas, `2` omitidas declaradas de WebKit en Linux (`DECLARED_SKIPS`), `0` inestables** (`41` archivos, `workerd`). Evidencia: `.verification/entrega-natalia-implementacion/lote-1/ci/webkit-46115593778/` (SHA-256 `969a48d1…`, 789 archivos).
- **Inspección visual de capturas:** revisadas visualmente 16 capturas reales generadas en CI (`p10-{cita-suite,natalia}-{light,dark}-{320,1280}.jpg` en Chromium, más `320px` en Firefox y WebKit): «¿No tenés correo?» sobrio y subrayado sin verde llamativo, panel desplegado con sugerencia de familiar primero y botón «Pedir turno por WhatsApp» en una sola línea incluso a `320px`, sin desbordes, sin texto cortado y con contraste WCAG 2.2 verificado en claro y oscuro en ambos temas.
- **Vuelta atrás válida:** la migración #172 (`20261128010000_entrega_natalia_lote1.sql`) es 100 % retrocompatible con el Worker productivo vigente `7a4648b2-11ff-405f-8d5f-df4406e7d6ab` (`3bad70e8`, Lote 0): conserva todas las firmas SQL, no quita ni renombra columnas, y el nuevo campo `contact.email` es ignorado sin falla por el `parsePublicContact` anterior (ni altera ningún consultorio con `public_contact_enabled = false`, incluido el de Natalia).
- **Estado al cierre de la fase pre-publicación:** completado en local y CI (commit `6dc6ed94`); publicado a continuación tras la orden expresa de Juan de las 03:48 AR.

### 2026-11-28 03:48–04:15 hora argentina (06:48–07:15 UTC) — Lote 1 (P6, P7, P9, P10): publicación en producción, comprobación en vivo y cierre

#### A. Secuencia segura de publicación con migración #172
- **Orden expresa de Juan:** 28 de noviembre de 2026, 03:48 hora argentina («publicalo»).
- **Artefacto exacto:** descargado `cloudflare-staging-268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab` de la corrida `46111629145` en `.verification/entrega-natalia-implementacion/lote-1/artifact-46111629145` (`bundleSha256 = 4f289ef7e60e305fca7eadcf317dc457cbbc26e6a49cfe921730358bc1102d9a`, coincidencia byte a byte).
- **Ensayo de migración (`node scripts/rehearse-production-migrations.mjs`):** `applied: 171`, `pending: 1`, `failures: 0`.
- **Respaldo previo de producción (`node scripts/backup-production.mjs`):** `/home/usuario/.local/share/cita-suite/backups/production-2026-11-28T06-50-45-064Z` (`129` tablas, `4.930` filas, `171` migraciones, `26` objetos de Storage, `objectFailures: 0`, `dumpMs: 93405`).
- **Pausa del programador (`scheduler-without-crons`):** versión Cloudflare `aa763f95-99c9-4d47-88aa-35a7042d0fdf`.
- **Migración #172 (`node scripts/apply-production-migrations.mjs`):** `20261128010000_entrega_natalia_lote1.sql` (`sha256: 244a60d33ba16b15a711f9ac8be267019a1f5c08bfd26d7fe12561b16fdbf8f9`), `before: 171` → `after: 172`, `durationMs: 1038` (`06:52:53–06:52:55 UTC`).
- **Despliegue de Worker `app` desde artefacto `46111629145`:** versión Cloudflare **`aaec6637-eb68-479f-b580-71e3a5068790`**, sirviendo exactamente `268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab` en `https://app.cita-suite.com.ar` y `https://app.cita-suite.workers.dev`. Vuelta atrás válida: `7a4648b2-11ff-405f-8d5f-df4406e7d6ab` (`3bad70e8`, Lote 0).
- **Verificación posterior al despliegue (`node scripts/verify-production-release.mjs`):** OK (`06:53:28 UTC`, `revision: 268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab`, `clientFiles: 154` idénticos, CSP con Supabase productivo exacto, redirecciones HTTPS `301`/`308`, `anonymousRelations: 78`, `exposed: []`).
- **Restauración del programador (`deploy-production-workers.mjs scheduler`):** versión Cloudflare **`24f7ceef-d9c1-48c4-b886-5fb7125554a1`** con los 5 cron (`*/5`, `1-59/5`, `2-59/5`, `3-59/5`, `17 */3`) y preflight aprobado (`legacyEntrypointsDisabled: true`, `401`/`410`).

#### B. Comprobación en vivo en producción sobre «Dra. Natalia Frutos — PRUEBA» (`c121c69c-f90b-4248-89a9-cd6e5bed6163`)
1. **P6 — Horizonte 365 días, leyenda estimada y medición real de tiempo de respuesta en producción:**
   - Guardado `max_booking_days_ahead = 365` («Hasta un año») desde `/odonto/configuracion/reserva-online` y comprobado en BD (`365`).
   - Medición real HTTP sobre `https://app.cita-suite.com.ar/reservar/natalia-frutos-prueba` con `max_booking_days_ahead = 365` y política de ajuste mensual temporal (`50.000 ARS` base nov-2026, `+5 %` mensual desde dic-2026):
     - Tramo cercano (`2026-11-30`, sin ajuste): `5` corridas HTTP `200`, **`214–620 ms` (mediana `288 ms`)**, sin leyenda estimada (`hasEstimatedLegend: false`).
     - Tramo día 365 (`2027-11-28`, con ajuste): `5` corridas HTTP `200`, **`216–280 ms` (mediana `224 ms`)**, `3` horarios disponibles (`09:00`, `10:00`, `11:00`) y leyenda exacta de valor estimado visible (`hasEstimatedLegend: true`, `$ 90.000`).
     - Día 366 (`2027-11-29`, lunes con regla activa): `3` corridas HTTP `200`, **mediana `207 ms`**, `0` horarios disponibles y aviso «No hay horarios para ese día. Probá con otro día.».
   - Captura inspeccionada: `.verification/entrega-natalia-implementacion/lote-1/evidencia/p6-prod-dia365-1280.png`.
2. **P7 — Correo virtual real con enlace Meet clicable en `citasuite@gmail.com` y actualización en vivo en `/turno/[token]`:**
   - Reservado turno virtual real (`58c1b279-6a17-4a49-b8e0-03cb4eb19e23`, paciente `1ca7e334-d1ff-4a19-8ad2-3bc2b796b0f5`, martes `2026-12-01` `08:00 AR`, arancel ajustado `$ 53.000`) desde `https://app.cita-suite.com.ar/reservar/natalia-frutos-prueba` hacia `citasuite@gmail.com`.
   - En `/turno/[token]` inicial: enlace clicable `https://meet.google.com/lote1-prueba-uno`, leyenda de valor estimado para fecha ajustada y cero datos físicos (`p7-prod-turno-meet1-390.png`).
   - **Correo real entregado por cron (`cita-suite-scheduler`):** entrega `c8532580-de8b-4555-9ac3-fcb8a7558678` (`attempts: 1`, `state: delivered` a las `07:08:42 UTC` / `04:08 AR` por webhook de Zoho), Gmail ID **`1a220fc307e13647`** en `INBOX` (`CATEGORY_UPDATES`, `inSpam: false`), `SPF=pass`, `DKIM=pass`, `DMARC=pass`, sin `Reply-To`, con `List-Unsubscribe` y `List-Unsubscribe-Post`; HTML con enlace `<a href="https://meet.google.com/lote1-prueba-uno">` clicable y aviso «Si cambia el enlace de conexión, el enlace vigente está siempre en la página de tu turno.»; texto plano coherente; **cero** dirección física, **cero** indicaciones para llegar y **cero** mapa; sus 5 enlaces de `app.cita-suite.com.ar` devolvieron HTTP `200`. Captura HTML real inspeccionada: `p7-email-virtual-real.png`.
   - **Actualización en vivo del enlace Meet:** tras actualizar `booking_integrations.video_instructions` a `https://meet.google.com/lote1-prueba-dos` con `<script>alert(1)</script>` y `http://no-clicable.test`, la recarga de `/turno/[token]` mostró al instante sólo `https://meet.google.com/lote1-prueba-dos` como enlace clicable, reemplazó el enlace anterior, escapó `<script>alert(1)</script>` como texto literal y dejó `http://no-clicable.test` sin enlazar (`p7-prod-turno-meet2-390.png`).
3. **P9 — Correo de contacto público y validación:**
   - En `/odonto/configuracion/negocio`, un correo mal formado fue rechazado por el servidor con HTTP `400`, y un correo válido (`consultorio-lote1@cita-suite.com.ar`) se guardó correctamente.
   - Con `public_contact_enabled = true`: `/api/public/contacto/9a2ff100dd66f2eb7468109ea98da44b` devolvió `contact.email = "consultorio-lote1@cita-suite.com.ar"` y `/reservar/natalia-frutos-prueba` a `320px` mostró `mailto:` clicable sin desborde (`p9-prod-contacto-320.png`).
   - Con `public_contact_enabled = false`: la API devolvió `contact.email = null` y la página pública mostró `0` apariciones del correo.
4. **P10 — Ayuda «¿No tenés correo?» en vivo (`320px` y `1280px`):**
   - Etiqueta «Correo electrónico» sin `(obligatorio)`, botón sobrio y subrayado «¿No tenés correo?» medido a `320px`: `138 × 46,8 px`, `15,94 px`, fondo transparente (`rgba(0, 0, 0, 0)`), color pizarra (`rgb(71, 84, 103)`), sin verde.
   - Despliegue por teclado (`Enter`) preservando el borrador, sugerencia familiar primero, «Pedir turno por WhatsApp» (`target="_blank"`) con nombre, prestación, modalidad y fecha/hora armados, sin desborde (`p10-prod-desplegado-320.png`, `p10-prod-desplegado-1280.png`); envío con correo vacío mostró `#patient-email-missing-error` (`role="alert"`) con las mismas dos salidas (`p10-prod-error-320.png`).
   - Evidencia privada (`700`/`600`): `.verification/entrega-natalia-implementacion/lote-1/evidencia/{live-lote1.json,p7-gmail-y-live-meet.json,gmail-lote1-virtual-raw.json,p6-prod-dia365-1280.png,p9-prod-contacto-320.png,p10-prod-desplegado-320.png,p10-prod-desplegado-1280.png,p10-prod-error-320.png,p7-prod-turno-meet1-390.png,p7-email-virtual-real.png,p7-prod-turno-meet2-390.png}`.
5. **Integridad del consultorio real de Natalia (`c488f625-cb9a-41ec-8526-b7ec03c4646b`, sólo lectura):**
   - `foto-natalia-post-lote1.json`: `configSha256 = 75bb96cdbc08785c7c5a525d67df1f06da877208778c6febb67f1cff5df63552` (idéntica en las 78 tablas, `0` diferencias).
   - `turnero-natalia-post-lote1.json`: **`24/24` controles OK**, `mismatches: []`.
6. **Limpieza y restauración de «Dra. Natalia Frutos — PRUEBA»:**
   - `cleanup-lote1-data.json` (`2026-11-28T07:13:38Z`): `appointments: 0`, `patients: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `bookingAttempts: 0`, `pricePolicies: 0`, `sundayRules: 0`, `maxBookingDaysAhead: 60`, `email` y `video_instructions` originales restaurados, `senderReady: true`.
7. **Cierre en Git:** instantánea publicada `268b3b1cc93575d4d7112b2a3dbaa47fa69fdcab` integrada en `main` (`merge -s ours --no-ff`), documentación actualizada (`ESTADO-VIGENTE.md`, `publicacion-y-reversion.md`, `pendientes-vigentes.md`, `AGENTS.md`, `entrega-natalia-implementacion.md`), subida a `origin/main` y `node scripts/check-repo-sync.mjs` aprobado. **Lote 1 cerrado.**
