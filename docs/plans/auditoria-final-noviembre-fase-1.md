# Auditoría final de noviembre, fase 1: plan, forma de trabajo y punto de control

> Escrito el 19 de noviembre de 2026 a partir de la conversación con Juan. **Lo ejecuta otro modelo, y sólo cuando Juan lo ordena expresamente** (sección 3). Este archivo es la fuente de verdad de la fase 1. El [registro](registro-auditoria-final-noviembre-fase-1.md) guarda la bitácora, los hallazgos, los pendientes y la cobertura. Ningún resumen de conversación reemplaza a estos dos archivos.

## 0. Punto de control

Es el único lugar con el estado exacto y el paso siguiente. Se actualiza antes y después de cada paso con efectos, como manda la sección 6.

| Dato | Valor |
|---|---|
| Estado | Ejecución **en curso** |
| Orden de Juan para empezar | 19 de noviembre de 2026, 03:01 hora argentina (06:01 UTC): «Ejecutá la fase 1 de la auditoría final de noviembre; autorizo lecturas y escrituras de prueba en producción» |
| Bloque en curso | B9 (esperando el cron `09:48Z` / `06:48 AR` de `CorreoTres` para recordatorio `reminder_24h`, baja, limpieza final y cierre B11) |
| Último paso terminado | B10 completo (`B10.1` matriz de 70 `+server.ts` + acciones exactas; `B10.2` 24/24 CSRF incluidos `Origin: null`; `B10.3` XSS escapado en DOM SSR/Playwright, XLSX XML y correo; `B10.4` MIME/tamaño 5MB/bucket privado/URL firmada TTL 60s; `B10.5` topes HTTP 429 contacto `178` y reserva `4`; `B10.6` historia de los 3 repos públicos sin secretos/PII; `B10.7` `pnpm audit --prod` con `AF1-020`; `B10.8` `wrangler tail app` `7` eventos sin PII) |
| Siguiente paso exacto | Esperar cron `06:48 AR` (`09:48Z`) para verificar `reminder_24h` de `CorreoTres`, probar baja y cancelar pendientes (`B9.3`–`B9.7`), y luego ejecutar `B11` |
| Corridas de GitHub en curso | ninguna |
| Archivos tocados sin commit | ninguno (todo `B10` commiteado) |
| Hallazgos | 0 críticos, 1 alto, 6 medios, 13 bajos |
| Pendientes que necesitan a Juan, a Natalia o a terceros | 4 (`AF1-P01`, `AF1-P02`, `AF1-P03`, `AF1-P04`) |
| Última actualización | 19 de noviembre de 2026, 06:28 hora argentina (09:28 UTC) |

### Escrituras vivas en producción

Todo lo que la fase 1 crea en producción y todavía no se limpió ni se archivó. Cada fila se anota **antes** de crear el dato, con qué se crea y para qué. Los identificadores se completan apenas existen. Al limpiar, la fila pasa a «Limpiada», con la evidencia.

| Qué | Consultorio | Identificadores | Estado | Evidencia |
|---|---|---|---|---|
| Consultorio gemelo «Gemelo AF1 — no usar» + cuenta dueña `citasuite+af1-duena@gmail.com` + acceso manual 12 meses + 7 días | Gemelo AF1 (`9b15c9b9-0368-4700-bb68-505d20f118ef`) | Consultorio `9b15c9b9-0368-4700-bb68-505d20f118ef`, slug `gemelo-af1-no-usar`, dueña `5c492b1e-3066-455f-9d6b-c125325ef448` (`citasuite+af1-duena@gmail.com`), perfil profesional `931fd89b-14fd-49d4-8f80-f3dc11858f4a`, integración `698e04d5-3cfc-4566-8a40-d3e6d6cda22e` (`2c05fae1aa307b3c3e3bdad6bc0e6762`), acceso manual hasta `2027-11-21T06:14:57Z` | Activo (configurado en B6.1; se archiva en B11.1) | `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/gemelo-creado.json`, `b6-gemelo/b6-1-configuracion.json` |
| 4 invitaciones y cuentas de equipo del gemelo (`admin`, `reception`, `professional`, `readonly`) para B6.3 / B7.4 / B10 | Gemelo AF1 (`9b15c9b9-0368-4700-bb68-505d20f118ef`) | `admin` `e23846ec-465f-4616-a5a0-ab68a7948861` (mem `d0265bcb-b059-4eac-a646-79e21b66eb33`); `reception` `8e5c6938-cf64-4d70-9e5c-8e804ed22bfe` (mem `8e91a2a8-a6e0-4e5a-8f5d-14e4dcfdcf21`); `professional` `ec43265d-ad45-48a8-b648-d4e1e83712ab` (mem `05bdfdc7-a693-4975-9f08-129ceabd5522`, prof `87123b79-73c1-4153-89cb-e4173f4f8fa7` «Lic. Prueba AF1»); `readonly` `a0780a3b-f2ad-4ab1-aa01-e2eb7b345bc9` (mem `edd783c2-89b7-416d-b28a-6d56093b949f`) | Activas (en uso para B7.4 y B10; se archivan/limpian en B11.1) | `.verification/auditoria-final-noviembre-fase-1/b6-gemelo/b6-3-equipo.json` |
| 1 reserva marcada temporal (`PRUEBA Cita Suite AF Cero`, `citasuite@gmail.com`) en gemelo para validar `limpiar-pruebas.mjs` (cierre de B0.5) | Gemelo AF1 (`9b15c9b9-0368-4700-bb68-505d20f118ef`) | Paciente `5e9e2ac8-5688-4dac-a3b0-7b408dd48c8c`, turno `4341a878-95b7-491a-85b1-07ac8ea1c86c`, intento `d0408668-044c-48f8-8f77-69f50b695ad3` | **Limpia y verificada contra foto previa** (`configSha256` `9f46b903...` idéntico y 0 diffs en 78 tablas) | `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/{b0-5-limpieza-v2-aplicar.json,b0-5-foto-gemelo-despues.json}` |
| 2 reservas marcadas de paciente (`PRUEBA Cita Suite AF Uno` presencial 2026-12-07 -> reprogramada -> cancelada; `PRUEBA Cita Suite AF Dos` online 2026-12-09 -> reprogramada 2026-12-16 -> cancelada; `citasuite@gmail.com`) para B7.2 | Dra Natalia Frutos (`c488f625-cb9a-41ec-8526-b7ec03c4646b`) | Pacientes `fcdacdf4-3bb6-4767-8224-4b8ccf66fb41` (`AF Uno`), `40a5e600-d65d-4b23-bf69-d4e0ac98d96e` (`AF Dos`); turnos `c42e7b6c-1e99-4126-9eee-6db344cd90b2`, `44ab2b14-3a93-4686-83b8-083b6ca3ce1b`; intentos `2b435fb5-1721-4b56-beef-2a0315232385`, `f3964405-1e91-4f09-bbf6-d9e18be05330` | **Limpiada y verificada contra foto previa** (`configSha256` `b8ed8cd6...` idéntico, `0` diffs en `78` tablas y `24/24` controles de turnero idénticos a B1.3) | `.verification/auditoria-final-noviembre-fase-1/b7-recorridos/{b7-2-limpieza-aplicar.json,b7-2-foto-natalia-despues.json,b7-2-turnero-natalia-despues.json}` |
| Datos de prueba completos en gemelo (`PRUEBA Cita Suite AF Tres`, evolución/fecha clínica, 1 imagen PNG en almacenamiento privado, seguimiento, 2 turnos incluyendo turno pasado) para B7.3 / B7.4 / B8 / B10 | Gemelo AF1 (`9b15c9b9-0368-4700-bb68-505d20f118ef`) | Paciente `39fb494a-4ce3-476d-a5c7-8123cd3dbd30`, evolución `61ac000d-10dd-4db2-810b-df270c86f8fd`, archivo `fa210319-4a03-490b-b9ff-e7b65156e578` (`af1-test-doc.png`), seguimiento `abf625b0-69e9-427a-bf53-3320d8a860d2`, turno cancelado `692abd3a-1a30-4798-b257-b5c846cd2a91`, turno pasado `fe1dd1d1-d1b6-4873-858e-26f336d6adc2` (se limpian/archivan con el gemelo en B11.1) | **Activos en gemelo (B7.3–B10)** | `.verification/auditoria-final-noviembre-fase-1/b7-recorridos/b7-3-duena-gemelo.json` |
| 1 reserva marcada en iPhone real Safari vía BrowserStack (`PRUEBA Cita Suite AF Safari`, `citasuite@gmail.com`, presencial `2026-12-07 08:00` -> `.ics` -> reprogramación -> cancelación) para B7.6 | Gemelo AF1 (`9b15c9b9-0368-4700-bb68-505d20f118ef`) | Paciente `a21737b4-5dbe-4c86-8e22-99c7db1a8e7e`, turno `902b0872-603d-48e4-afd7-cc736f526454` (`cancelled` `2026-11-19T08:36:23Z`; se limpia con el gemelo en B11.1) | **Cancelado en B7.6 (pendiente de limpieza con gemelo en B11.1)** | `.verification/auditoria-final-noviembre-fase-1/b7-recorridos/{b7-6-browserstack-flujo.json,b7-6-browserstack-completar.json}` |
| Carreras simultáneas R2 (`PRUEBA Cita Suite AF CarreraUno..Ocho`, `citasuite@gmail.com`, `2026-12-10 14:00 AR` ganado por `afa2f8d8-087d-46ab-af6b-69213d1742c6` revocado y cancelado; y `2026-12-10 15:00 AR` ganado por `54bdeebb-f7b9-4636-9c33-9b0a0923c96c`, 2 web + 2 agenda, cancelado inmediatamente) para B8 | Gemelo AF1 (`9b15c9b9-0368-4700-bb68-505d20f118ef`) | Ganadores `afa2f8d8-087d-46ab-af6b-69213d1742c6` (enlace revocado y turno cancelado) y `54bdeebb-f7b9-4636-9c33-9b0a0923c96c` (cancelado; `0` futuros activos restantes en gemelo, todo se limpia con el gemelo en B11.1) | **Cancelados tras B8 (pendiente de limpieza con gemelo en B11.1)** | `.verification/auditoria-final-noviembre-fase-1/b8-invariantes/{b8-resultado.json,b8-suplemento.json}` |
| 3 reservas marcadas de correos E2E (`PRUEBA Cita Suite AF CorreoUno` `2026-11-22 06:00 AR` -> `reminder_72h` suprimido `covered_by_receipt` -> reprogramada -> cancelada; `PRUEBA Cita Suite AF CorreoDos` `2026-11-20 06:15 AR` -> reprogramada/baja; `PRUEBA Cita Suite AF CorreoTres` `2026-11-20 06:48 AR` a `+24h 41m` para entrega viva `reminder_24h` y cancelación posterior; `citasuite@gmail.com`) para B9 | Consultorio Ramírez (`8b900b87-bcda-49b6-ad1a-6ff4e80b86dc`) | `CorreoUno`: pac `989e0452-f7e4-45f3-a2a3-9975947cef0e`, turno `cfd006ab-06bd-47b1-b562-eb84cf55ca97`; `CorreoDos`: pac `e33cad2b-d5c8-4dbb-a56f-e1d8a1d20fc5`, turno `7fb3ecb7-1ee9-457d-a8f2-4258ddd4fa2f`; `CorreoTres`: pac `7a781f5f-fe8c-4e0f-8506-90c0383f2bbc`, turno `37b20570-366f-40da-a961-d2b96c28f9f3`; todas se cancelan antes de empezar en B9.6 | **Activas las 3 en Ramírez (`CorreoUno` espera reprogramación; `CorreoTres` espera `09:08Z`/`09:48Z`)** | `.verification/auditoria-final-noviembre-fase-1/b9-correos/{b9-2-ramirez-creados.json,b9-3-tres-creado.json}` |
| 2 reservas marcadas en gemelo para `wrangler tail app` sin PII (B10.8): `PRUEBA Cita Suite AF RegistroLog` (`33265c9d-b2cd-446c-9816-964ab001139d`, turno `585eeef9-2d3d-43d9-9e76-8b32ef46d48f` cancelado; también usado como slot bloqueado en B10.5) y `PRUEBA Cita Suite AF TailReal` (`4e96d4f5-13f4-4ff9-9bd4-f550a4852337`, turno `52772da4-4a18-482b-bf21-8692ba8f237a` cancelado tras capturar `7` eventos reales de `wrangler tail app`), se limpian en B11.1 | Gemelo AF1 (`9b15c9b9-0368-4700-bb68-505d20f118ef`) | `RegistroLog` pac `33265c9d-b2cd-446c-9816-964ab001139d`, turno `585eeef9-2d3d-43d9-9e76-8b32ef46d48f` (**cancelado**); `TailReal` pac `4e96d4f5-13f4-4ff9-9bd4-f550a4852337`, turno `52772da4-4a18-482b-bf21-8692ba8f237a` (**cancelado** tras B10.8) | **Ambas canceladas (pendientes de limpieza en B11.1)** | `.verification/auditoria-final-noviembre-fase-1/b10-seguridad/{b10-8-y-b10-5-resultado.json,b10-8-wrangler-real.json,b10-8-wrangler-tail-real.ndjson}` |
| 2 fichas sintéticas mínimas (`PRUEBA Permiso Test`) creadas en gemelo al probar `POST /odonto/pacientes?/create_patient` por `reception` y `professional` en B10.1 (se limpian en B11.1) | Gemelo AF1 (`9b15c9b9-0368-4700-bb68-505d20f118ef`) | `1a6ab185-c717-4ade-9fa6-f4057c5f1ed2` (`reception`), `3e20d77b-7553-4d22-813a-c369d477adfb` (`professional`), más evolución XSS de B10.3 en `39fb494a-4ce3-476d-a5c7-8123cd3dbd30` | **Activas en gemelo (pendientes de limpieza en B11.1)** | `.verification/auditoria-final-noviembre-fase-1/b10-seguridad/{b10-1-acciones-exactas.json,b10-1-a-4-resultado.json}` |

## 1. Pedido de Juan, textual (19 de noviembre de 2026)

En orden, en la conversación del 19 de noviembre de 2026:

1. «Estoy en la fase final de cita suite y tenia pensado hacer la auditoria final y definitiva, ya se hicieron varias auditorias puntuales a ciertas secciones, como consideras que habria que encarar esta auditoria final»
2. «se audita la entrega a natalia, no hay pacientes reales, tenes autorizacion para pruebas en produccion lecutra y escritura cuando empieces ahora estamos definiendo, asi que dime, que propones»
3. «das por hecho "no envia correos" aclaro que la idea es que envie correos tal como estaba planificado en el momento de introducir zoho, comprobantes y recordatatorios, tal como fue construida la infraestura, te lo digo para que lo sepas»
4. «que se puede auditar ahora, sin ni conexiones extra» y, enseguida, «ni datos extra»
5. «necesito que en esta fase de la auditoria no me pidas datos ni conectar nada, basicamente que no te detengas porque falta algo, necesito autonomia real de tu parte»
6. «te aviso que no te pedi que ejecutes, estamos planeando la auditoria»
7. «Esta parte la llamaremos fase 1 de la auditoria final de noviembre. Crea el plan detallado, la forma de trabajar, las reglas anti compactacion, etc. Lo ejecutara otro modelo»

El mensaje 3 quedó registrado el mismo día en `docs/ESTADO-VIGENTE.md` y en los pendientes vigentes (commit `bd5c0f39`). El consultorio de Natalia tiene que enviar comprobantes y recordatorios. Hoy no envía sólo porque falta configurar su remitente, y eso queda para la fase 2.

## 2. Objetivo y alcance

### 2.1 Objetivo

Auditar todo lo que se puede auditar de la entrega a Natalia sin conexiones nuevas ni datos nuevos. Hay que establecer, con evidencia, que Natalia, su equipo y sus pacientes pueden usar lo que se les entrega, con su configuración real:
- sin errores;
- sin fallas silenciosas;
- sin exponer datos.

El resultado tiene tres partes:
- hallazgos con evidencia y una corrección propuesta;
- pendientes, con lo que necesita cada uno;
- un veredicto sobre lo auditado (sección 9).

### 2.2 Hechos de partida, al 19 de noviembre

- **No hay pacientes reales** (Juan, mensaje 2). Natalia es la primera y única usuaria real. Su cuenta, su consultorio y su configuración son reales: no se usan como datos de prueba ni se modifican.
- **El consultorio de Natalia** tiene:
  - la dirección de reserva `natalia-frutos` y el rubro medicina;
  - dos prestaciones de 60 minutos y una pregunta de obra social de 24 opciones;
  - plan pagado aparte, así que Mercado Pago está oculto;
  - una web en Vercel que reserva en su consultorio y no se indexa.

  Todavía no tiene remitente de correo. Ya está decidido que va a enviar (mensaje 3).
- **Faltan datos de Natalia** (sección 2 de los [pendientes vigentes](pendientes-vigentes.md)): dirección, consulta online, modalidad, honorarios, seña, token, Aye, contenido de la web, anticipación y dominio. No se inventan: la fase 1 audita con lo que está cargado y anota lo que falta.
- **Producción** sirve la instantánea `68cc2733` de `main` (`f147d127`), publicada el 18 de noviembre. El código de `main` es igual al publicado. El dato vigente siempre es el de `docs/ESTADO-VIGENTE.md`.

### 2.3 Qué entra

1. **Pacientes:**
   - desde la web de Natalia hasta el turno: reserva presencial y online, obra social y ayuda del token;
   - la página del turno: agregar al calendario, avisos al celular, reprogramar, cancelar y contacto por WhatsApp;
   - qué recibe el paciente y qué no.
2. **Natalia y su equipo:**
   - ingreso, sesión y recuperación de contraseña;
   - agenda, turnos, pacientes, historia clínica, archivos, seguimientos y avisos de horarios liberados;
   - configuración, disponibilidad, prestaciones, profesionales, equipo e invitaciones;
   - exportación de datos y su plan pagado aparte.
3. **Correo:**
   - reglas y plantillas;
   - generación, envío y entrega reales, comprobados con el mismo código en el consultorio de prueba de Ramírez (B9).
4. **Producción y operación en su camino:** Cloudflare, tareas programadas, Zoho, Supabase, copias de seguridad, dominio y encabezados.
5. **Su web:** lo publicado, la indexación y los enlaces.
6. **Seguridad sobre sus datos:** permisos, abuso, historia de los repositorios públicos y bibliotecas de terceros.
7. **Verificación completa en GitHub con Firefox y WebKit** sobre la versión publicada. El 18 sólo se corrió Chromium.

### 2.4 Qué queda fuera

- La venta abierta a consultorios nuevos, Mercado Pago para ellos y el segundo consultorio. Sólo se anota su efecto sobre Natalia, si aparece.
- La verificación de Google para crecer.
- La adaptación por rubro y los turnos simultáneos, que no se empiezan sin pedido de Juan. Los textos de odontología que vea una médica sólo se listan.
- Todo lo que necesita conexiones o datos nuevos: es la fase 2 (sección 10).

### 2.5 Lo que la fase 1 no hace

- No corrige la app, no publica, no aplica migraciones.
- No cambia secretos, configuración de proveedores ni DNS.
- No configura el remitente de Natalia.
- No le pregunta nada a Juan.
- Cada hallazgo queda con una corrección propuesta. La corrección y su publicación son de la fase 2, con la orden de Juan.

## 3. Autorización, orden de inicio y autonomía

- **Autorización de producción (mensaje 2):** pruebas de lectura y escritura en producción «cuando empieces».
- **Orden de inicio:** la fase 1 empieza sólo cuando Juan lo pide expresamente en la conversación en curso. Hasta entonces, el ejecutor lee y no ejecuta nada. La orden se copia textual en la sección 0 y en la bitácora.
- **Frase recomendada para la orden:** «Ejecutá la fase 1 de la auditoría final de noviembre; autorizo lecturas y escrituras de prueba en producción».
  - **Por qué:** el control de permisos del entorno de trabajo rechazó lecturas de producción aunque estuvieran anunciadas (31 de octubre, 10 y 18 de noviembre). En cambio, dejó pasar secuencias completas cuando la conversación tenía una autorización expresa (7 y 10 de noviembre).
- **Autonomía (mensaje 5):**
  - no se le piden datos ni conexiones a Juan, y no se detiene el trabajo porque falte algo;
  - lo que falta se anota como pendiente (sección 8.2) y se sigue con lo demás;
  - las decisiones técnicas las toma el ejecutor y anota su fundamento (sección 8.3);
  - las decisiones que le corresponden a Juan quedan en la lista final del informe.
- **Si el control de permisos rechaza una acción:**
  - se reintenta una sola vez;
  - si vuelve a rechazarla, se anota en la bitácora como «frenado por el control de permisos», con la acción y la hora, y se pasa a otro paso o bloque;
  - nunca se esquiva con otro camino que haga lo mismo.

## 4. Datos fijos

Al empezar, se comparan con `docs/ESTADO-VIGENTE.md`. Si hubo una publicación posterior al 19 de noviembre, se audita lo que esté publicado y se anota el cambio como ajuste (sección 12).

### 4.1 Repositorio y producción

| Dato | Valor |
|---|---|
| Carpeta | `/home/usuario/CascadeProjects/CITA SUITE/Cita Suite App`. Todo se corre desde la raíz |
| Rama | `main`. Remoto `origin` = `github-secundaria:Juan4787/cita-suite.git`, público |
| Comprobación de sincronización | `node scripts/check-repo-sync.mjs`. Tiene que aprobar al empezar y al terminar cada sesión |
| Producción | Instantánea `68cc273385c169e02e22504a7d0d00b2ed532b85`, de `main` `f147d127`. Worker `app`, versión `ef410385-86de-46b7-a804-80ba592a2a9c`. Programador `cita-suite-scheduler`, versión `0f77c160-ccf0-46e9-bac7-dce4051accf1`, con cinco cron. 169 migraciones |
| Verificación con la que se publicó | Completa 44442511625: 2.243 pruebas de servidor, 368 de componentes, todas las suites de base de datos y Chromium con 83 de 83. Paquete 44442536738. Chromium sobre el paquete 44445038985, con 83 de 83. Rama de la instantánea en el repositorio de verificación: `verify/pagador-f147d127` |
| Interruptores | `reschedule_enabled` y `email_producer_enabled` encendidos. `GOOGLE_CALENDAR_MANAGED_ENABLED=true`. Tope diario de correo de la app: 100, con 10 reservados |
| Zoho | Crédito registrado: 9.997 correos desde el 6 de noviembre, con vencimiento el 3 de diciembre de 2026. La verificación de identidad y la compra son de Juan |

### 4.2 Direcciones

| Qué | Dirección |
|---|---|
| App, dominio oficial | `https://app.cita-suite.com.ar`. `app.cita-suite.workers.dev` es el mismo Worker, pero no es oficial |
| Reserva de Natalia | `https://app.cita-suite.com.ar/reservar/natalia-frutos` |
| Web de Natalia | `https://natalia-frutos.vercel.app`, con las páginas `/` y `/turnos`. Repositorio público `juan-altamira/web-natalia`. La copia local en `../Web Natalia` está dos cambios detrás de GitHub: se audita lo de GitHub (`origin/main`, `8ac6dfe`) |
| Landing | `https://cita-suite.com.ar` (Vercel). Está fuera de alcance, salvo los enlaces que lleguen a Natalia |

### 4.3 Consultorios

| Consultorio | Identificador | Qué se puede hacer |
|---|---|---|
| Natalia, real | `c488f625-cb9a-41ec-8526-b7ec03c4646b`, dirección `natalia-frutos` | Leer. Sólo las reservas marcadas de B7.2, con la foto previa de B0.6 y la limpieza comprobada. Nunca tocar su configuración, su cuenta ni su equipo |
| Gemelo de la auditoría | Se crea en B0.7 con el nombre «Gemelo AF1 — no usar» | Todo lo que la auditoría necesite. Al terminar se archiva, porque la base no permite borrar un consultorio que tuvo acceso asignado |
| Ramírez, de prueba | `8b900b87-bcda-49b6-ad1a-6ff4e80b86dc`, dirección `consultorio-ramirez`, remitente `turnos@ramirez.cita-suite.com.ar` | Turnos de prueba para los correos de B9. Ya se usó así el 2 y el 10 de noviembre. No cambiar su configuración |
| Cualquier otro consultorio | Por ejemplo `1a00afa2-92ad-46cf-bc4a-cd6b58e4e4b0` (duplicado archivado), `aa20ce53-03d8-442e-bd8c-7e00f81bdffa` (el de prueba de Mercado Pago), Consultorio Gimenez (tiene una solicitud real de Mercado Pago pendiente que nadie debe completar) y el consultorio de Juan, que nunca se usa como dato de prueba | Sólo leer, si hace falta. Nunca escribir |

### 4.4 Casillas y cuentas

- **Casilla de pruebas:** `citasuite@gmail.com`. Es el único destinatario permitido de los correos de prueba (autorización del 5 de noviembre, [plan integral de avisos, sección 9](plan-integral-avisos-20261105.md)). La fase 1 no puede leerla: lo que se mira en la casilla queda pendiente.
- **`citasuite+recuperacion@gmail.com`:** reservada a las pruebas de recuperación de contraseña. No se usa para otra cosa.
- **Cuenta de prueba del `.env`** (`CITA_SUITE_TEST_EMAIL`): la usan las lecturas productivas y puede que también Juan. Admite 5 ingresos con contraseña cada 15 minutos.
- **Panel maestro:** `E2E_MASTER_EMAIL` y `E2E_MASTER_PASSWORD` del `.env`, con el mismo límite de ingresos.
- **Cuentas del gemelo:** `citasuite+af1-duena@gmail.com`, `citasuite+af1-admin@gmail.com`, `citasuite+af1-recepcion@gmail.com`, `citasuite+af1-profesional@gmail.com` y `citasuite+af1-lectura@gmail.com`. Se crean con la API de administración de Supabase y el correo ya confirmado, así no sale ningún correo. Cada una tiene su propio cupo de ingresos.

### 4.5 Accesos que ya funcionan

Comprobados el 19 de noviembre. No se agrega ninguno.

- **Base de producción:**
  - `productionEnvironment` y `productionPsql` de `scripts/lib/production-database.mjs`, con el puerto cambiado a 6543 como en `scripts/mercadopago-production-audit.mjs` (líneas 12 a 23). Desde esta computadora, la VPN bloquea el puerto 5432.
  - Las claves están en el `.env`: `SUPABASE_DB_URL`, `ODONTO_SUPABASE_URL`, `ODONTO_SUPABASE_ANON_KEY` y `ODONTO_SUPABASE_SERVICE_ROLE_KEY`. Nunca se imprimen.
  - La línea de comandos de Supabase no tiene clave de administración guardada. Lo que sólo da el panel de Supabase queda pendiente.
- **Cloudflare:** `npx --no-install wrangler`, con sesión OAuth. Se corre desde `apps/web` (Worker `app`) y desde `apps/scheduler` (Worker `cita-suite-scheduler`).
- **Zoho:** `python3 scripts/zoho-cpaas.py <comando>`, con los comandos `status`, `agents`, `domains`, `logs`, `reference`, `keys`, `scopes` y `sender-show <subdominio>`. En la fase 1 no se usan `sender-add` ni `sender-verify`.
- **GitHub:** `gh`, con las cuentas `Juan4787` (activa) y `juan-altamira`. Repositorios:
  - `Juan4787/cita-suite`, público;
  - `Juan4787/cita-suite-verificacion`, público: corridas de verificación;
  - `Juan4787/cita-suite-respaldos`, privado: copias de seguridad;
  - `juan-altamira/web-natalia`, público.
- **Navegadores locales:** Chromium, Firefox y WebKit de Playwright, ya instalados. WebKit necesita limpiar las variables del snap de VS Code:

  ```
  env -u GIO_MODULE_DIR -u GTK_PATH -u GTK_EXE_PREFIX -u GDK_PIXBUF_MODULE_FILE -u GDK_PIXBUF_MODULEDIR -u LOCPATH -u GSETTINGS_SCHEMA_DIR -u GTK_IM_MODULE_FILE -u GTK_MODULES <comando>
  ```
- **Herramientas:** `dig`, `psql`, `curl`, `node`, `pnpm` y `python3`. No hay herramientas para buscar secretos (como `gitleaks`): la búsqueda se hace con un script propio (B10.6).
- **BrowserStack:** las claves `BROWSERSTACK_USERNAME` y `BROWSERSTACK_ACCESS_KEY` están en el `.env`. Se intenta usarlas una vez (B7.6). Si no anda, queda pendiente.

### 4.6 Verificación en GitHub

- **Flujo:** `refactoring-verification.yml` del repositorio de verificación.
- **Entradas:**
  - `level`: `fast`, `full`, `sql`, `browser` y otros;
  - `browser_engine`: `chromium`, `firefox` o `webkit`. Firefox y WebKit son diagnóstico: no certifican una publicación, pero sí sirven como evidencia de esta auditoría;
  - `browser_grep`: `.` para correr todo;
  - `artifact_run`: el paquete, que es opcional para un diagnóstico.
- **Concurrencia:** este flujo y `staging-operations.yml` comparten un grupo que admite una sola corrida en espera. Si se lanza otra mientras una espera, **se cancela la que esperaba**. Lanzar de a una, y sólo cuando no haya ninguna en espera ni en curso.
- **Duración medida:** Firefox completo, unos 19 minutos. WebKit, unos 16.
- **Evidencia de una corrida:**
  - `gh api repos/Juan4787/cita-suite-verificacion/actions/runs/<id>/logs > <zip>`. Hay que comprobar el tamaño: una descarga cortada no es un zip;
  - después, `python3 -I scripts/collect-verification-evidence.py <zip> <carpeta nueva>`, que trae capturas, `error-context.md` y los registros de diagnóstico de cada página.

### 4.7 Límites y presupuestos

- **Memoria de esta computadora:** muy limitada.
  - Un solo navegador por vez y pruebas en serie (`--workers=1`).
  - Nunca dos procesos pesados a la vez: navegador, compilación o pruebas.
  - Las corridas de GitHub corren afuera y pueden coincidir con trabajo local liviano.
- **Ingresos:** 5 con contraseña por correo cada 15 minutos. Ingresar una vez por cuenta y reutilizar la sesión.
- **Correos de la app:** tope de 100 por día, con 10 reservados. La fase 1 manda como máximo 15 correos en total, todos a la casilla de pruebas.
- **Correos de Supabase:** recuperación y confirmación, con un tope de 10 por hora para todos. La fase 1 manda como máximo 3.
- **Reserva pública:** tiene límites de intentos. Dejar pausas entre pedidos (como `comprobar-turnero.mjs` del 1 de noviembre) y, en las pruebas de abuso, detenerse en el primer límite.
- **BrowserStack:** nunca aceptar un cobro ni cambiar el plan.

### 4.8 Evidencia

- **Carpeta privada:** `.verification/auditoria-final-noviembre-fase-1/`, con permisos 700. `.gitignore` la excluye y nunca se publica.
  - Subcarpetas: `b0-preparacion`, `b1-configuracion`, `b2-produccion`, `b3-web`, `b4-github`, `b5-codigo`, `b6-gemelo`, `b7-recorridos`, `b8-reglas`, `b9-correos`, `b10-seguridad`, `b11-cierre` y `herramientas`.
- Los recibos se guardan con permiso 600 y no se sobrescriben: si el archivo existe, el script falla. Es el patrón de las herramientas de `.verification/natalia-configuracion-20261101/`.
- Las herramientas nuevas van en `herramientas/` y se corren desde la raíz. Así se importan los ayudantes:

  ```js
  import { productionEnvironment, productionPsql } from '../../../scripts/lib/production-database.mjs';
  const { database } = productionEnvironment(process.cwd());
  database.port = '6543';
  const salida = productionPsql(database, `begin transaction read only; … ; rollback;`, { application: 'auditoria-af1' });
  ```

## 5. Forma de trabajar

### 5.1 Al empezar cada sesión, incluida la primera

1. `node scripts/check-repo-sync.mjs`. Si falla, se resuelve antes que nada.
2. Leer la sección 0 completa.
3. Releer las secciones 3, 5 y 6 y el bloque en curso completo.
4. Leer las últimas tres entradas de la bitácora del registro.
5. Comprobar en producción, con una lectura, cada fila de «Escrituras vivas».
6. Seguir desde «Siguiente paso exacto».

### 5.2 Prohibiciones

- **No tocar el código:** no cambiar nada en `apps`, `packages`, `supabase` ni `scripts`, ni los archivos de configuración de la raíz. Las herramientas de la auditoría van en la carpeta privada.
- **No cambiar producción:** ni publicar, ni aplicar migraciones, ni cambiar secretos, variables, interruptores, configuración de Cloudflare, Zoho, Supabase o Vercel, DNS o Google.
- **Natalia:** no modificar su configuración, su cuenta ni su equipo. No crear datos en su consultorio fuera de las reservas marcadas de B7.2.
- **Correos y mensajes:** no mandar correos ni mensajes a nadie que no sea la casilla de pruebas. No disparar acciones que lleguen a una persona real.
- **Nada externo:** no usar la extensión de Chrome, no abrir sesiones de paneles, no conectar teléfonos y no pedirle nada a Juan. No comprar ni aceptar cobros.
- **Datos personales:** no imprimir en la conversación, en la bitácora ni en un commit datos personales de Natalia (los que están en `docs/clientes/natalia-frutos/informacion-20261029.md`), secretos ni claves.

### 5.3 Lecturas de producción

- Siempre dentro de `begin transaction read only` y terminadas en `rollback`, por el puerto 6543.
- Deben imprimir cantidades, estados, fechas e identificadores, nunca contenido personal.
- Cada lectura se anota en la bitácora con su propósito, la herramienta, el resultado resumido y la ruta del recibo.

### 5.4 Escrituras en producción

Sólo se permiten tres:

1. **El consultorio gemelo,** con sus cuentas y sus datos de prueba.
2. **Hasta cuatro reservas marcadas en el consultorio real de Natalia,** hechas como paciente desde su web (B7.2). Antes van la foto previa (B0.6) y la revisión de efectos secundarios (B7.2.1). Después, la limpieza comprobada.
3. **Turnos de prueba en Ramírez** para los correos (B9).

Cada escritura se anota en «Escrituras vivas» antes de hacerla. Las limpiezas siguen el patrón del 1 de noviembre:
- primero `ensayo`, que deshace todo al final (`rollback`);
- después `aplicar`, que exige un ensayo aprobado con los mismos efectos;
- por último, la comprobación de que cada tabla quedó con las mismas filas que en la foto previa.

### 5.5 Datos de prueba

- **Pacientes:** nombre «PRUEBA Cita Suite AF1 <número>».
- **Correo de los pacientes:** `citasuite@gmail.com`, si la reserva lo exige.
- **Teléfono:** uno de prueba con el formato que acepte la app. Se reutiliza el criterio de `.verification/natalia-configuracion-20261101/reservar-prueba.mjs`; nunca uno real.
- **Textos clínicos:** inventados y marcados «PRUEBA».
- **Archivos:** generados en el momento (un PDF y una imagen chicos, sin datos reales).

### 5.6 Hallazgos

- Cada uno lleva un identificador `AF1-001`, `AF1-002`, y así, con el formato de la sección 8.1, en el registro.
- **Gravedad:**
  - **Crítica:** expone datos de un consultorio o de un paciente a quien no corresponde; pierde o corrompe datos; da acceso o cobra de forma indebida; o impide sin alternativa una función central (reservar, ver la agenda, registrar una consulta, entrar).
  - **Alta:**
    - una función central falla en un caso realista;
    - un error silencioso deja un estado incorrecto;
    - un texto lleva a Natalia o a un paciente a una acción equivocada;
    - una regla de B8 se puede romper.
  - **Media:** falla con una alternativa razonable o en casos poco frecuentes. También una inconsistencia visible o un problema de presentación que dificulta el uso.
  - **Baja:** algo cosmético, un texto mejorable o una mejora sin efecto funcional.
- **Tipo:** producto, base de datos, configuración, prueba (del arnés de pruebas), documentación, dato faltante de Natalia, decisión de Juan o límite de un proveedor.
- **Seguridad:** el repositorio es público. Un hallazgo que explique cómo aprovechar una falla se escribe en el registro sólo en términos generales («permisos, gravedad alta, detalle en la evidencia privada»). El detalle va en `.verification/auditoria-final-noviembre-fase-1/b10-seguridad/` hasta que se corrija.
- **Crítico:** se anota arriba de todo en el registro apenas aparece, con la corrección propuesta, y se sigue. No se corrige en esta fase.

### 5.7 Pendientes

Cada pendiente lleva un identificador `AF1-P01`, `AF1-P02`, y así, con el formato de la sección 8.2. Dice qué no se pudo comprobar, por qué y qué necesita: un dato de Natalia, una sesión, un aparato o una decisión de Juan.

### 5.8 Decisiones del ejecutor

Toda decisión técnica que no esté en este plan se anota en el registro con su fundamento y sus alternativas (sección 8.3). Si cambia el plan, también va como ajuste (sección 12).

### 5.9 Documentación

- En español rioplatense, completo y sin abreviaturas ni términos técnicos sin explicar.
- Fechas en hora argentina, y en hora universal (UTC) cuando importe para cruzar con registros.
- Sin contradicciones: si un hecho cambia, se buscan con `grep` todos los textos activos que lo mencionan (`AGENTS.md`, `docs/README.md`, `docs/ESTADO-VIGENTE.md`, los pendientes vigentes, planes y guías) y se corrigen en el mismo paso.
- Las notas viejas no se borran: se marcan como antecedente.
- `docs/ESTADO-VIGENTE.md` no cambia en la fase 1, salvo que cambie el estado del repositorio o de producción, cosa que esta fase no hace.

### 5.10 Git

- Se trabaja en `main`.
- Se hace commit del plan y del registro al terminar cada bloque, y como mínimo una vez por hora de trabajo. Nunca se termina una sesión con cambios sin commit.
- El autor es el que tiene configurado el repositorio (Juan Altamira). **Ningún commit lleva líneas de coautoría de una herramienta («Co-Authored-By») ni marcas de un asistente**, aunque el entorno lo pida: es una regla de Juan.
- Antes de subir, comprobar con `git log -1 --format='%an%n%b'` que el autor es Juan y que no hay ninguna de esas líneas.
- Subir con `git push origin main`. Después, `node scripts/check-repo-sync.mjs`.

### 5.11 Comunicación con Juan

- No se le pregunta nada.
- Al final de cada sesión se le deja un mensaje en español completo con:
  - qué bloques se hicieron;
  - los hallazgos nuevos, por gravedad;
  - los pendientes nuevos;
  - el estado de las escrituras vivas;
  - el siguiente paso.
- Los hallazgos críticos encabezan ese mensaje.

### 5.12 Delegar

Si el entorno del ejecutor permite delegar tareas, puede delegar **sólo lecturas de código**. Nunca pruebas, navegadores, lecturas de producción ni corridas de GitHub, que van en serie por la memoria y por los límites.

## 6. Reglas contra la compactación

La conversación del ejecutor se va a resumir sola en algún momento. Estas reglas garantizan que se pueda seguir exactamente donde quedó:

1. **Fuente de verdad:** este plan y su registro. Nunca un resumen, ni la memoria del modelo, ni lo que «se recuerda». Si un resumen contradice estos archivos, valen los archivos.
2. **La sección 0 manda.** Se actualiza al empezar y al terminar cada paso, y antes y después de cada acción con efectos: una escritura en producción, una corrida de GitHub o un recibo importante. Tiene que decir siempre el último paso terminado y el siguiente, con el comando exacto si hace falta.
3. **Escrituras vivas, antes de escribir.** Se anota en el archivo qué se va a crear y para qué antes de crearlo, y los identificadores apenas existen. Así, una compactación en el medio nunca deja datos de prueba sin dueño. El archivo se guarda en disco al instante; el commit puede esperar al final del bloque.
4. **Identificadores en el momento.** Corridas, versiones, turnos, cuentas y recibos se escriben en el registro cuando aparecen, no al final del bloque.
5. **Después de una compactación** se hace lo de la sección 5.1 completa antes de cualquier otra acción. Nunca se rehace un paso marcado como terminado sin escribir por qué.
6. **Pasos repetibles sin daño.** Antes de ejecutar un paso, se mira si su recibo ya existe. Los scripts no sobrescriben recibos. Un paso con efectos se diseña para detectar si ya se hizo; por ejemplo, buscar la reserva marcada antes de crear otra.
7. **Salidas largas a archivos.** En la conversación sólo van resúmenes: cantidades, estados y rutas. Una lista de miles de líneas va a un archivo de evidencia y se resume.
8. **Casillas de cobertura.** Cada paso de la sección 7 tiene su casilla en la cobertura del registro: `[ ]` sin hacer, `[~]` en curso, `[x]` hecho con evidencia, `[!]` pendiente con su identificador. Nada se marca hecho sin una evidencia enlazada.
9. **Si el contexto se llena:** terminar el paso en curso, actualizar la sección 0 y el registro, hacer el commit y seguir. No hace falta «cerrar» nada.
10. **Antes de una espera larga,** como una corrida de GitHub, se anota su identificador y la hora en la sección 0. Se consulta su estado cada 5 minutos como mínimo, no seguido.
11. **Un bloque por vez.** Las únicas excepciones son las corridas de GitHub (B4), que corren afuera mientras se trabaja en B5, y las esperas de recordatorios de B9.
12. **Todo lo necesario está acá.** Otro modelo puede no tener la memoria del anterior: este plan reúne las reglas de esa memoria (puerto 6543, WebKit, límites, Git, autoría).

## 7. Bloques de trabajo

**Orden:** B0 → B1 → B2 → B3 → B4 (se lanza y corre afuera) → B5 → B6 → B7 → B8 → B9 → B10 → B11.

Cada paso deja su recibo en la subcarpeta del bloque y una entrada en la bitácora.

### B0. Preparación

1. **B0.1** Correr la sesión de 5.1. Copiar la orden de Juan en la sección 0 y en la bitácora. Comparar los datos de la sección 4.1 con `docs/ESTADO-VIGENTE.md`.
2. **B0.2** Crear la carpeta de evidencia con sus subcarpetas, con permisos 700.
3. **B0.3** Probar la conexión con una lectura mínima (`select now()`) por el puerto 6543. Si no conecta, revisar la ruta (`ip route get`) y el puerto. Si sigue sin conectar, todo lo que lee la base queda frenado: anotarlo y seguir con B3, B4, B5 y B10.6, que no la necesitan.
4. **B0.4** Inventariar el esquema, en sólo lectura:
   - todas las tablas de `public` y `private` con columna `business_id`;
   - las que tienen claves foráneas, directas o en cadena, hacia `appointments`, `patients`, `professionals` o `businesses`;
   - las tablas de `storage` que guardan archivos clínicos.

   Guardar `b0-preparacion/esquema.json`. Esta lista reemplaza a la lista fija de 11 tablas del 1 de noviembre: desde entonces, la etapa E agregó, entre otras, `private.appointment_email_deliveries`, `private.appointment_email_events`, `private.appointment_management_capabilities`, `private.appointment_management_operations`, `private.public_booking_email_contacts`, `private.patient_email_contact_events`, `private.email_unsubscribe_tokens`, `public.appointment_management_states`, `public.appointment_deposit_events` y `public.appointment_deposit_requirements`.
5. **B0.5** Escribir las herramientas de foto y limpieza en `herramientas/`, a partir de `.verification/natalia-configuracion-20261101/limpiar-pruebas.mjs` y `verificar-reservas-prueba.mjs`, pero usando el inventario de B0.4:
   - **foto:** cantidad de filas por tabla del consultorio, y una huella (SHA-256) de su configuración (consultorio, prestaciones, profesionales, horarios, formularios, integración, políticas, equipo y acceso), sin columnas de fecha de actualización;
   - **limpieza:** borra sólo lo que crearon las reservas marcadas (turnos y pacientes «PRUEBA Cita Suite AF1…» y todo lo que cuelga de ellos), en orden de dependencias y en una sola transacción, con modos `ensayo` y `aplicar`.

   Probar las dos herramientas **en el gemelo** antes de usarlas en Natalia.
6. **B0.6** Sacar la foto previa del consultorio de Natalia (`b0-preparacion/foto-natalia-antes.json`).
7. **B0.7** Crear el gemelo, anotándolo antes en «Escrituras vivas»:
   1. Desde el panel maestro, en un navegador local y con la cuenta maestra, crear el consultorio «Gemelo AF1 — no usar» con su dueña `citasuite+af1-duena@gmail.com`. Es el camino de `create_business_with_owner`.
   2. Crear la cuenta de la dueña con la API de administración de Supabase (`ODONTO_SUPABASE_SERVICE_ROLE_KEY`), con el correo confirmado y una contraseña generada. La contraseña se guarda sólo en la evidencia privada, con permiso 600.
   3. Recién entonces, el primer ingreso de la dueña, que toma su lugar en el consultorio. Si ingresa antes de que exista el consultorio, la app le crea uno propio (`ensure_user_default_business`): no hay que invertir el orden.
   4. Darle el mismo tipo de acceso que tiene Natalia (plan pagado aparte, leído en B1.1), desde el panel maestro.
   5. Anotar los identificadores.
8. **B0.8** Comprobar que el gemelo existe, que su reserva pública responde y que no aparece en ningún lugar visible para Natalia.

### B1. La configuración real de Natalia contra lo acordado

**Lo acordado** está en:
- la [sección 12.16 del plan de señas y avisos](propuesta-senas-avisos-natalia.md);
- el documento privado de Natalia, secciones 2, 4, 5, 6 y 7 (sin copiar datos personales);
- la sección 2 de los pendientes vigentes, que dice lo que falta;
- el turnero esperado, del encabezado de `comprobar-turnero.mjs`:
  - **presencial:** lunes y martes a las 08:00, 09:00, 10:30 y 11:30; miércoles a las 13:00, 14:00 y 15:00; jueves a las 14:00, 15:00, 16:30 y 17:30; nada viernes, sábado ni domingo;
  - **online:** sólo miércoles a las 16:30.

Pasos:

1. **B1.1** Leer toda su configuración, en sólo lectura, adaptando `.verification/natalia-configuracion-20261101/inspeccionar-modelo.mjs`:
   - consultorio, rubro, dirección de reserva y si tiene dirección física;
   - prestaciones, profesionales, horarios y formularios;
   - la integración con su web, con sus orígenes y modalidades;
   - los ajustes de reserva (anticipación, el mismo día, máximo de días);
   - la regla de correo (`appointment_email_policies`) y si tiene remitente (`private.business_email_senders`);
   - la seña, apagada;
   - el acceso: tipo de plan, fuente y hasta cuándo;
   - el equipo y las invitaciones pendientes;
   - las conexiones de Google Calendar, el WhatsApp y los avisos internos.
2. **B1.2** Comparar punto por punto con lo acordado, en una tabla «Acordado / En producción / Coincide» del registro. Toda diferencia es un hallazgo o un pendiente.
3. **B1.3** Revisar el turnero como paciente, sin sesión, adaptando `comprobar-turnero.mjs`: una semana completa por modalidad y por prestación, más la lista de días de todo el horizonte, con pausas entre pedidos.
4. **B1.4** Buscar restos: turnos, pacientes u otras filas de pruebas anteriores. Comparar con `.verification/natalia-configuracion-20261101/despues-de-limpiar.json`, teniendo en cuenta las tablas que agregó E.
5. **B1.5** Ver qué pasa cuando se acerca el vencimiento de su plan: desde qué fecha la app avisa, qué ve Natalia y qué ven sus pacientes. Para eso, leer el código de acceso (`apps/web/src/lib/server/access/`, la cabecera de `routes/odonto/+layout.svelte`) y comprobar que Mercado Pago queda oculto mientras el plan esté vigente.
6. **B1.6** Ver qué le pasa hoy al correo de un turno suyo: si se generan entregas que después se descartan por falta de remitente, y qué le dice la pantalla al paciente sobre el correo.

### B2. Producción en su camino

1. **B2.1 Cloudflare**, desde `apps/web`:
   - `npx --no-install wrangler deployments list --name app`;
   - `npx --no-install wrangler versions view <versión activa> --name app`;
   - `npx --no-install wrangler secret list --name app`, que muestra sólo nombres.

   Comprobaciones:
   - que la versión activa sea la de la sección 4.1;
   - que estén todos los secretos que el código exige (`PRODUCTION_APP_SECRETS` en `scripts/lib/production-deploy.mjs`) y ninguno sobrante sin explicación;
   - que las variables publicadas coincidan con `apps/web/wrangler.jsonc`.

   Para el programador, desde `apps/scheduler`: la versión y los cinco cron, comparados con `apps/scheduler/wrangler.jsonc` y con `docs/ESTADO-VIGENTE.md`. Si `wrangler` no muestra los cron, se usa la API de Cloudflare con la misma sesión; si tampoco, queda pendiente.
2. **B2.2 Tareas programadas**, en sólo lectura:
   - estado de `private.scheduled_job_settings` y `private.job_queue_rotation`;
   - los correos de los últimos siete días en `private.appointment_email_deliveries`, agrupados por estado y propósito, con las entregas trabadas en `sending` o vencidas;
   - los avisos al celular y los recordatorios.

   Comparar con [tareas automáticas](../architecture/tareas-automaticas.md). Todo atraso o falla sin aviso es un hallazgo.
3. **B2.3 Zoho:**
   - `python3 scripts/zoho-cpaas.py agents`, `domains`, `logs` y `sender-show ramirez`;
   - el crédito registrado en el panel maestro (`/odonto/maestro/correo`, `apps/web/src/lib/server/integrations/public/email-operations.ts`): saldo, vencimiento el 3 de diciembre, y si el aviso de vencimiento ya aparece. Avisa 14 días antes, o sea, desde el 19 de noviembre;
   - el aviso de rebotes de Zoho (`/api/zoho/webhook`): los últimos eventos en `private.email_provider_events`.
4. **B2.4 Supabase:** pedir `GET https://yjzferwuzbtgpmdnzlcb.supabase.co/auth/v1/settings` con la clave pública del `.env`, leída por un script y sin imprimirla.
   - `mailer_autoconfirm` tiene que ser `false`: la confirmación obligatoria del correo está encendida. De eso depende la seguridad de las invitaciones (`AGENTS.md`).
   - Anotar si el alta está abierta (`disable_signup`) y qué proveedores externos hay.
   - Los límites de envío y las plantillas quedan pendientes, porque necesitan el panel. Eso incluye comparar `supabase/templates/recovery.html` con lo cargado.
5. **B2.5 Copias de seguridad:**
   - `gh run list -R Juan4787/cita-suite-respaldos --limit 30`: la última copia buena, la frecuencia y el estado del control que las vigila;
   - leer el README de ese repositorio (`gh api repos/Juan4787/cita-suite-respaldos/contents/README.md`): presupuesto de minutos y flujos disponibles;
   - si hay un ensayo de restauración que no necesita la clave privada (restaurar una copia nueva, como el 26 de octubre) y el presupuesto lo permite, correrlo una vez, de a una corrida.

   Restaurar la copia cifrada de Drive queda pendiente, porque necesita la clave privada de Juan.
6. **B2.6 Dominio,** con `dig`:
   - `app.cita-suite.com.ar`;
   - los registros TXT de `cita-suite.com.ar` (SPF) y de `_dmarc.cita-suite.com.ar`;
   - los registros de `ramirez.cita-suite.com.ar`, comparados con `sender-show ramirez`.

   El SPF y el DMARC del dominio principal figuran como pendientes de Juan: confirmar su estado.
7. **B2.7 Encabezados y redirecciones,** con `curl -sSI`, en:
   - `/login`, `/reservar/natalia-frutos`, una página `/turno/` con un código falso y la integración embebida de Natalia;
   - `http://app.cita-suite.com.ar/` (tiene que redirigir a https);
   - la web de Natalia.

   Se revisa:
   - la política de seguridad de contenido, `frame-ancestors` (la reserva embebida tiene que permitir la web de Natalia y nada más), HSTS, `Referrer-Policy` y `Permissions-Policy`;
   - que las páginas con sesión tengan `Cache-Control: no-store`;
   - qué hace `app.cita-suite.workers.dev`.
8. **B2.8 Exposición de la base:** `node scripts/check-api-exposure.mjs`. Leer antes su encabezado: hace sólo pedidos GET de a lo sumo una fila. El resultado esperado es que ninguna relación responda a la clave pública.

### B3. Su web

1. **B3.1** En una carpeta nueva de evidencia, exportar `origin/main` de `juan-altamira/web-natalia` (`git -C "../Web Natalia" fetch` y `git archive origin/main`). No se toca la copia local de Juan.
2. **B3.2** Bajar cada archivo publicado en `https://natalia-frutos.vercel.app` y compararlo byte a byte (SHA-256) con el árbol de `origin/main`. El 1 de noviembre eran 36 archivos idénticos.
3. **B3.3** Indexación: que cada página tenga `noindex`, por `meta robots` o `X-Robots-Tag`, que `robots.txt` lo pida y que no haya mapa del sitio.
4. **B3.4** Enlaces:
   - las reservas tienen que ir a `app.cita-suite.com.ar`, nunca a `workers.dev`;
   - la clave de la integración tiene que ser la integración predeterminada de su consultorio (B1.1).
5. **B3.5** Contenido contra el turnero: la web presenta cuatro tipos de consulta y el turnero ofrece dos. Ya figura como pendiente con Natalia; confirmar el estado actual.

### B4. GitHub: Firefox y WebKit completos sobre la versión publicada

1. **B4.1** `gh run list -R Juan4787/cita-suite-verificacion --limit 10`: no puede haber ninguna corrida en espera ni en curso.
2. **B4.2** Lanzar Firefox:

   ```
   gh workflow run refactoring-verification.yml -R Juan4787/cita-suite-verificacion --ref verify/pagador-f147d127 -f level=browser -f browser_engine=firefox -f browser_grep=. -f artifact_run=44442536738
   ```

   Anotar el identificador de la corrida en la sección 0. Si el paquete 44442536738 ya venció y el flujo lo rechaza, lanzar sin `artifact_run` (prueba la compilación de la rama) y anotarlo.
3. **B4.3** Mientras corre, seguir con B5. Al terminar, bajar la evidencia (sección 4.6) y analizar cada falla. Para cada una, decidir si es de la app o del arnés de pruebas, contrastándola con las intermitencias conocidas: secciones 3 y 5 de los pendientes vigentes (`late-deposits`, `staff-management`, `reception-email` en Firefox, la cuenta invitada en WebKit). Una falla nueva se intenta reproducir en local, con el servidor de desarrollo arrancado en frío (`vite dev --force`).
4. **B4.4** Lanzar WebKit igual (`-f browser_engine=webkit`), recién cuando terminó Firefox. Analizarlo de la misma manera.

### B5. Lectura completa del código y de la base

Se lee de verdad, archivo por archivo, no con muestras por `grep`. En cada zona se anotan en el registro:
- los archivos leídos;
- qué supone el código y qué reglas aplica;
- qué pruebas existen y qué caminos quedan sin probar;
- los hallazgos.

En la base, se toma siempre la **última** definición de cada función y política: la del último `create or replace` en `supabase/migrations`.

| Zona | Dónde |
|---|---|
| Reserva pública | `routes/reservar/`, `routes/embed/`, `routes/api/public/`, `lib/booking/`, `lib/server/scheduling/public/`, `lib/server/sites/public/` |
| Página del turno y autogestión | `routes/turno/`, `routes/gestion/`, `routes/cancelar/`, `routes/reprogramar/`, `routes/confirmar/`, `routes/correo/`, `lib/components/appointments/PublicAppointmentPage.svelte`, el calendario y los avisos al celular (`lib/server/integrations/public/push.ts`) |
| Agenda y turnos | `routes/odonto/agenda/`, `routes/odonto/turnos/`, `routes/odonto/mis-turnos/`, `lib/server/scheduling/` |
| Pacientes e identidad | `routes/odonto/pacientes/`, `lib/server/patients/` |
| Historia clínica y archivos | `routes/odonto/pacientes/[id]/`, `lib/components/patients/ClinicalEntryDialog.svelte`, `routes/odonto/configuracion/documentos/`, las funciones y políticas de almacenamiento clínico |
| Seguimientos y horarios liberados | `routes/odonto/seguimientos/`, `routes/odonto/recordatorios/`, las funciones de horarios liberados |
| Configuración | `routes/odonto/configuracion/`, `routes/odonto/disponibilidad/`, `routes/odonto/servicios/`, `routes/odonto/profesionales/` |
| Equipo e invitaciones | `routes/odonto/configuracion/usuarios/`, `lib/server/team/` |
| Exportación | `routes/odonto/exportar-datos/`, `routes/api/odonto/exportaciones/` |
| Acceso y plan | `lib/server/access/`, `routes/odonto/pago/`, `routes/odonto/pendiente/`, los avisos de la cabecera |
| Correo | `lib/server/integrations/public/appointment-email-content.ts`, `email-operations.ts`, `lib/server/scheduling/public/email-status.ts`, `email-policy.ts`, `routes/api/zoho/webhook/`, la baja; en la base, `20261106010000_appointment_email_delivery.sql` y `20261109010000_email_no_reply.sql` |
| Ingreso y sesión | `routes/login/`, `routes/auth/`, `routes/reset/`, `routes/confirmar-correo/`, `routes/logout/`, `lib/server/platform/rate-limits.ts`, `cross-site-form.ts`, `content-security.ts` |
| Tareas internas | `routes/internal/jobs/`, `lib/server/integrations/internal/`, `lib/server/scheduling/internal/` |
| Textos por rubro | Todo texto visible en un consultorio de medicina que hable de odontología, dientes, piezas o radiografías. Se listan como hallazgos de tipo «decisión de Juan», sin corregir |

Las rutas de esta tabla son relativas a `apps/web/src/`. Los permisos esperados están en [permisos y capacidades](../architecture/permisos-y-capacidades.md).

### B6. El gemelo: configuración y equipo como los usaría Natalia

1. **B6.1** Como dueña del gemelo, desde la app y en un navegador local, cargar la misma configuración que tiene Natalia (leída en B1.1): rubro, prestaciones, horarios, pregunta de obra social, integración con presencial y online, ajustes de reserva y regla de correo. De paso, esto audita las pantallas de configuración.
2. **B6.2** Comparar, en sólo lectura, la configuración del gemelo con la de Natalia: tiene que coincidir salvo identificadores y nombres. Cada diferencia que la app no deje igualar es un hallazgo.
3. **B6.3** Equipo:
   - invitar desde «Usuarios» a administración, recepción, profesional (vinculado a un perfil) y sólo lectura;
   - crear cada cuenta con la API de administración, con el correo confirmado;
   - entrar con cada una, que toma su invitación.

   Comprobar lo conocido: si se agrega a alguien como profesional, la app crea «Consulta» y «Otro servicio» de 30 minutos, que rompen la grilla de 60. Registrarlo y ver cómo se ocultan o se borran.
4. **B6.4** Registrar todos los identificadores en «Escrituras vivas».

### B7. Recorridos completos

1. **B7.1 Matriz de pantallas:**
   - **Pantallas:** todas las que usan Natalia, su equipo y sus pacientes.
   - **Tamaños:** 320×568, 360×800, 375×667, 390×844, 412×915, 430×932, 768×1024, 1024×768, 1280×800, 1366×768, 1440×900 y 1920×1080.
   - **Modos:** claro y oscuro.

   En cada combinación, con un script de Playwright:
   - capturar la pantalla;
   - medir que no haya desborde horizontal ni texto cortado;
   - registrar los errores de JavaScript y los pedidos fallidos;
   - medir el contraste con axe. `axe-core` está entre las dependencias de `apps/web`: `e2e/helpers/theme.ts` lee `axe-core/axe.min.js` y lo inyecta en la página, y además mide el peor caso de lo que axe no decide. Reutilizar ese método.

   **Chromium** recorre la matriz completa. **Firefox y WebKit** recorren todas las pantallas en 360×800, 390×844 y 1280×800, en los dos modos. Además de las mediciones automáticas, se revisan a ojo las capturas que marcaron algún problema y una por pantalla y motor.
2. **B7.2 Paciente en el consultorio real de Natalia:**
   1. **Efectos secundarios, antes de reservar.** Con B1.1 y B5, comprobar qué dispara una reserva en su consultorio:
      - correo (sin remitente, ¿se generan entregas que se descartan?);
      - Google Calendar del consultorio, si lo tiene conectado;
      - avisos internos de horarios liberados al cancelar;
      - WhatsApp automático;
      - avisos al celular de personal.

      **Si algo puede llegarle a una persona real, incluida Natalia, ese recorrido se hace en el gemelo y no en su consultorio,** y queda anotado.
   2. Anotar en «Escrituras vivas» las reservas que se van a hacer: como máximo cuatro, con fechas a más de una semana para no ocupar horarios cercanos.
   3. Desde su web publicada, como paciente y en un teléfono emulado, hacer:
      - una reserva presencial y una online, con las dos prestaciones;
      - en la página del turno: agregar al calendario, el pedido de avisos al celular hasta el permiso del navegador, reprogramar dentro de lo permitido y cancelar.

      Adaptar `reservar-prueba.mjs`.
   4. Limpiar con las herramientas de B0.5: primero `ensayo`, después `aplicar`.
   5. Sacar la foto después y compararla con B0.6. Cada tabla tiene que quedar con las mismas filas y la configuración con la misma huella. Repetir B1.3: el turnero tiene que quedar idéntico.
3. **B7.3 La dueña en el gemelo:**
   - agenda: nuevo turno, editar, cancelar y reprogramar; y que un turno ya empezado o pasado no se pueda cancelar y la pantalla lo aclare (decisión de Juan);
   - pacientes;
   - historia clínica: crear, editar y la fecha clínica;
   - archivos: subir, ver, papelera y restaurar;
   - seguimientos y avisos de horarios liberados;
   - configuración y equipo;
   - exportación: bajarla y validarla;
   - que la sección de Mercado Pago no aparezca.
4. **B7.4 Cada rol en el gemelo** (administración, recepción, profesional y sólo lectura): qué ve y qué puede hacer, contra la tabla de [permisos y capacidades](../architecture/permisos-y-capacidades.md).
5. **B7.5 Ingreso y sesión:**
   - entrar y salir;
   - cerrar la otra sesión desde un segundo navegador;
   - el pedido de recuperación de contraseña con `citasuite+recuperacion@gmail.com`, como máximo uno;
   - la pantalla de confirmación del correo.
6. **B7.6 iPhone real:**
   1. Consultar el estado de la cuenta de BrowserStack con su API y las claves del `.env`.
   2. Si tiene sesiones disponibles sin cobrar nada, correr el recorrido del paciente (B7.2, pero sobre el gemelo) en un iPhone real con Safari.
   3. Si no, queda pendiente.

### B8. Reglas que se tienen que cumplir siempre

Para cada regla:
- se listan todos los que escriben esos datos: pantallas, funciones de la base, disparadores, tareas programadas, avisos de proveedores, panel maestro y scripts de operador;
- se comprueba con el código que cada uno la respeta;
- se la ataca con una prueba en el gemelo.

Todo queda en una matriz «regla / quién escribe / cómo la respeta / prueba / resultado» del registro.

1. **R1. Aislamiento:**
   - nadie lee ni escribe datos de otro consultorio, ni con sesión ni sin ella;
   - las políticas de acceso de la base y los controles del servidor coinciden.

   Los ataques de escritura apuntan sólo al gemelo o a Ramírez. Contra Natalia, sólo intentos de lectura.
2. **R2. Un horario, un turno:**
   - varias reservas simultáneas al mismo horario del gemelo (por la web pública y por la agenda a la vez) dan exactamente un turno;
   - identificar qué lo garantiza en la base.
3. **R3. Cambios de estado válidos:** sólo transiciones permitidas, y un turno empezado o pasado no se cancela.
4. **R4. Correos exactos:**
   - cada hecho genera exactamente las entregas que corresponden (claves que evitan duplicados), sin duplicados por reintentos;
   - el remitente correcto y el paciente correcto;
   - sin envío desde un consultorio sin remitente verificado.
5. **R5. Acceso coherente con el plan:** el plan pagado aparte no muestra Mercado Pago, avisa antes de vencer, y la restricción cierra lo que debe cerrar.
6. **R6. Horario de Buenos Aires:**
   - los horarios, recordatorios y vencimientos se calculan en la zona del consultorio;
   - fin de mes y cambio de día (el arnés ya tuvo un defecto con el mes en UTC entre las 21:00 y las 23:59 del último día).
7. **R7. Datos clínicos:** sólo los roles permitidos leen y escriben la historia y los archivos, y los archivos son privados.
8. **R8. Gestión del paciente:** el enlace de gestión sólo sirve para su turno; los vencidos y revocados no sirven; la reprogramación respeta las reglas de seña.
9. **R9. Exportación:** sólo contiene datos del consultorio que la pide.

### B9. Correos de punta a punta, en Ramírez

Ramírez es el único consultorio con remitente verificado y usa el mismo código que va a usar Natalia. Presupuesto: como máximo 15 correos en toda la fase.

1. **B9.1** Leer, en sólo lectura, la regla de correo y el remitente de Ramírez.
2. **B9.2 Comprobante:** una reserva de prueba en `/reservar/consultorio-ramirez`, con paciente «PRUEBA Cita Suite AF1…» y correo `citasuite@gmail.com`. Seguir su entrega en `private.appointment_email_deliveries`, en `python3 scripts/zoho-cpaas.py logs` y en el evento de entrega de `private.email_provider_events`.
3. **B9.3 Recordatorios sin esperar días.** Según la base (`20261106010000_appointment_email_delivery.sql`, líneas 243 a 254), un recordatorio se genera cuando se cumplen dos condiciones:
   - la hora actual está entre el inicio del turno menos 72 (o 24) horas y 30 minutos después de ese momento;
   - el turno se reservó o se cambió antes de ese momento.

   Por eso hay que reservar turnos que empiecen entre 72 horas y 5 minutos y 72 horas y 25 minutos después de la reserva, y lo mismo con 24 horas. El recordatorio sale en minutos. Si los horarios de Ramírez no tienen un turno a esa distancia, se espera el momento justo para reservar, sin cambiar su configuración.
4. **B9.4 Reprogramación, cancelación y baja:**
   - los comprobantes de reprogramación y de cancelación, desde la página de gestión;
   - el enlace de baja: queda registrada y el correo siguiente no sale.
5. **B9.5 Contenido con los datos de Natalia:** armar en local las plantillas con sus datos (`appointment-email-content.ts`) y revisar:
   - el nombre del consultorio, la fecha y la hora de Buenos Aires;
   - la dirección, que hoy falta: ¿qué muestra?;
   - los botones según su regla, el enlace de baja y que no se pueda responder.

   Guardar el HTML y el texto en la evidencia.
6. **B9.6 Limpieza:** cancelar los turnos de prueba **antes de que empiecen**, comprobar que no quede ninguna entrega pendiente y anotar los identificadores. Ramírez es de prueba: los turnos cancelados quedan.
7. **B9.7** Lo que no se puede en la fase 1 queda pendiente:
   - ver los correos en la casilla de pruebas;
   - los correos reales de Natalia, que necesitan su remitente.

### B10. Seguridad

1. **B10.1 Matriz de permisos.** Cada una de las 70 direcciones del servidor (`+server`) y cada acción de las páginas que tocan pacientes, historia, agenda, equipo o configuración se prueba:
   - sin sesión;
   - con un dueño de otro consultorio;
   - con recepción;
   - con un profesional no vinculado;
   - con sólo lectura.

   Lo esperado está en la tabla de permisos. Las escrituras se intentan contra el gemelo o Ramírez, y las lecturas también contra Natalia.
2. **B10.2 Formularios desde otro sitio:** rechazados, incluido el caso `Origin: null` (`cross-site-form.ts`).
3. **B10.3 Contenido malicioso** en nombres, respuestas de la reserva y textos clínicos del gemelo: tiene que mostrarse como texto en todas las pantallas, en los correos y en los documentos generados.
4. **B10.4 Archivos clínicos:** tipos y tamaños permitidos, que el almacenamiento sea privado y que los enlaces firmados venzan.
5. **B10.5 Abuso de la reserva pública:** reservas y contactos en cantidad contra el gemelo, deteniéndose en el primer límite. Comprobar que el límite existe y que el mensaje es claro.
6. **B10.6 Secretos y datos personales en la historia** de los tres repositorios públicos:
   - para el de verificación, un clon espejo en la evidencia (`git clone --mirror github-secundaria:Juan4787/cita-suite-verificacion.git`), recorriendo todas sus ramas;
   - buscar formatos de claves (tokens `eyJ…`, `service_role`, `APP_USR-`, `TEST-`, `-----BEGIN`, cadenas de conexión con contraseña, claves de Zoho, de BrowserStack y de cron-job.org);
   - buscar los datos personales exactos de Natalia: el script los lee del documento privado y **sólo imprime cantidades y commits, nunca los valores**.
7. **B10.7 Bibliotecas:** `pnpm audit` en la raíz, y lo equivalente en la web de Natalia si tiene dependencias.
8. **B10.8 Registros sin datos personales:** `npx --no-install wrangler tail app` mientras se hace una reserva en el gemelo. En los registros del servidor no puede aparecer ningún correo, teléfono ni nombre.

### B11. Cierre

1. **B11.1 Limpieza:**
   - las reservas de Natalia ya limpias y comprobadas en B7.2;
   - los turnos de Ramírez cancelados en B9.6;
   - el gemelo archivado desde el panel maestro, con su reserva pública apagada y sus invitaciones canceladas (archivar sólo cambia el acceso).

   Las cuentas de prueba quedan sin consultorio activo. Se borran sólo si la base lo permite sin tocar otras filas; si no, se listan para Juan.
2. **B11.2** «Escrituras vivas» tiene que quedar con todas sus filas en «Limpiada» o «Archivada», con evidencia.
3. **B11.3 El informe final, en el registro:**
   - un resumen para Juan;
   - la cobertura completa;
   - los hallazgos por gravedad, con su corrección propuesta;
   - los pendientes, agrupados por lo que necesitan;
   - las decisiones que le corresponden a Juan;
   - la propuesta de fase 2;
   - el veredicto (sección 9).
4. **B11.4 Documentos:**
   - en los pendientes vigentes, los pendientes nuevos y el enlace al informe;
   - en `AGENTS.md`, el estado de la fase 1;
   - la búsqueda de contradicciones de la sección 5.9.
5. **B11.5** Commit, subida y `node scripts/check-repo-sync.mjs`.
6. **B11.6** El mensaje final a Juan (sección 5.11).

## 8. Formatos

### 8.1 Hallazgo

```
#### AF1-0NN — <título corto>
- Gravedad: crítica | alta | media | baja
- Tipo: producto | base de datos | configuración | prueba | documentación | dato faltante | decisión de Juan | límite de proveedor
- Bloque y paso: B<n>.<m>
- Qué pasa: <hechos, sin suposiciones>
- Cómo se comprobó: <comando o recorrido; recibo en .verification/auditoria-final-noviembre-fase-1/…>
- Dónde: <archivo:línea, función de la base, pantalla>
- Efecto para Natalia o sus pacientes: <concreto>
- Corrección propuesta: <qué cambiar y cómo probarlo, con una prueba que falle primero>
- Estado: abierto
```

### 8.2 Pendiente

```
#### AF1-PNN — <qué no se pudo comprobar>
- Bloque y paso: B<n>.<m>
- Por qué: <qué falta>
- Necesita: <dato de Natalia | sesión de un panel | aparato | decisión de Juan | proveedor>
- Qué se hizo en su lugar: <si se hizo algo parcial>
```

### 8.3 Decisión del ejecutor

```
- <fecha y hora> — <decisión>. Fundamento: <por qué>. Alternativas descartadas: <cuáles y por qué>.
```

### 8.4 Entrada de la bitácora

```
### <fecha> <hora> hora argentina — B<n>.<m> <título>
- Hecho: <qué>
- Comando o herramienta: <exacto, sin secretos>
- Resultado: <resumen con cantidades>
- Evidencia: <ruta>
- Siguiente: <paso>
```

## 9. Cómo termina la fase 1

La fase termina cuando se cumplen estas cuatro condiciones:
- cada paso de la sección 7 está en `[x]` con evidencia o en `[!]` con un pendiente;
- «Escrituras vivas» está limpia;
- el informe está escrito;
- la documentación es coherente y la comprobación de sincronización aprueba.

El veredicto es sólo sobre lo auditado en la fase 1:

- **Lo auditado está listo para la entrega:** no quedan hallazgos críticos ni altos abiertos.
- **Listo con condiciones:** sin críticos, con altos que tienen una corrección clara o una alternativa aceptable. Se listan las condiciones.
- **No listo:** queda al menos un crítico, o un alto que impide usar una función central.

El veredicto no cubre lo de la fase 2: se dice así de forma explícita.

## 10. Fase 2: fuera de esta fase, con Juan

- **Remitente de Natalia:** la dirección (propuesta: `turnos@natalia-frutos.cita-suite.com.ar`), el alta en Zoho, los registros en Cloudflare y el registro en producción. Después, sus comprobantes y recordatorios reales.
- Mirar los correos en la casilla de pruebas.
- Teléfonos reales (Samsung, Xiaomi), Samsung Internet, y Safari o iPhone si BrowserStack no anduvo.
- Los límites de envío y las plantillas de Supabase, incluida la de recuperación.
- Restaurar la copia cifrada de Drive.
- La prueba final con todos los datos de Natalia y la sesión de aceptación con ella.
- Las decisiones de Juan y la corrección y publicación de los hallazgos.
- **El alta pagada de consultorios nuevos mientras Natalia comparte la infraestructura gratuita:** según el código, cualquier cuenta confirmada crea su consultorio y puede suscribirse, y desde el 18 de noviembre Mercado Pago cobra de verdad. Es una decisión de Juan.

## 11. Lecturas obligatorias antes de empezar

En este orden:

1. `AGENTS.md`, completo.
2. `docs/ESTADO-VIGENTE.md`.
3. Este plan, completo, y su registro.
4. `docs/plans/pendientes-vigentes.md`.
5. `docs/architecture/permisos-y-capacidades.md` y `docs/architecture/verificacion.md`.
6. La [especificación de E](etapa-e-correo-autogestion.md) y las secciones 4, 8 y 9 del [plan integral de avisos](plan-integral-avisos-20261105.md).
7. Las secciones 8.8, 9 y 10 del [plan de cobros con Mercado Pago](cobros-mercadopago-20261118.md): plan pagado aparte, alta de cuenta, confirmación del correo y correo del pagador.
8. La sección 7 del [enlace de reserva](enlace-de-reserva-20261110.md).
9. La sección 12.16 del [plan de señas y avisos](propuesta-senas-avisos-natalia.md).
10. `docs/clientes/natalia-frutos/informacion-20261029.md`. Es privado: no se copian sus datos.
11. Las guías de [tareas automáticas](../architecture/tareas-automaticas.md), [respaldo y recuperación](../architecture/respaldo-y-recuperacion.md), [Zoho por terminal](../architecture/zoho-cpaas-terminal.md), [dominio](../architecture/dominio.md) y la sección vigente de [publicación y reversión](../architecture/publicacion-y-reversion.md).

## 12. Ajustes al plan

Sólo crece hacia abajo. Cada ajuste lleva fecha, quién lo decidió (Juan o el ejecutor, si es técnico), el motivo y qué secciones reemplaza. Nunca se edita en silencio el texto de arriba.

- **2026-11-19 04:25 AR — Ejecutor (ajuste técnico) — Reemplaza la convención numérica de `§5.5` (`«PRUEBA Cita Suite AF1 <número>»`):** La validación de nombres de pacientes en reserva pública (`apps/web/src/lib/utils/patient-name.ts:8-30`, cliente y servidor) exige letras (`\p{L}\p{M}`) y rechaza dígitos (`0`–`9`), por lo que cualquier nombre con `AF1` o números falla en el formulario público. Para reservas marcadas vía web pública (`B0.5` y `B7.2`) se usa el prefijo sólo-letras `PRUEBA Cita Suite AF <ordinal en letras>` (`PRUEBA Cita Suite AF Cero`, `PRUEBA Cita Suite AF Uno`…`Cuatro`), y `limpiar-pruebas.mjs` verifica el prefijo `PRUEBA Cita Suite AF`.
- **2026-11-19 06:06 AR — Ejecutor (ajuste técnico) — Ventana de `B9.3` frente a `covered_by_receipt` (`20261106010000:325-329`):** Al reservar entre +5 y +25 minutos respecto de 72h y 24h (`CorreoUno` `+7m` y `CorreoDos` `+15,9m`), `claim_appointment_email_batch` descarta intencionalmente el recordatorio con `covered_by_receipt` porque el comprobante inicial se aceptó menos de 30 minutos antes de `due_at`. Para observar además el envío vivo de un recordatorio sin alterar código ni esperar horas, se suma una tercera reserva en Ramírez (`CorreoTres`, `+24h 41m`, `due_at` 39m 45s después de `accepted_at`), manteniéndose en ~6 correos totales (dentro del presupuesto de 15).
- **2026-11-19 06:16 AR — Ejecutor (ajuste técnico) — Binario local de `wrangler` en `B10.8`:** Desde la raíz del workspace `npx --no-install wrangler` falla porque `wrangler` (`4.86.0`) vive en `apps/web/node_modules/.bin/wrangler`, por lo que `B10.8` ejecuta directamente ese binario con `--config apps/web/wrangler.jsonc`.
