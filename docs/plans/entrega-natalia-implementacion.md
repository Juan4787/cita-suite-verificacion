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
| Estado | **Todo lo ejecutable sin datos externos pendientes de Natalia/Juan quedó implementado, verificado, publicado y comprobado en producción el 29 de noviembre de 2026:** Lotes 0–3, **Web de Natalia publicada y verificada en vivo** (`https://natalia-frutos.vercel.app/`, commit `6018be65`), **configuración confirmada aplicada en «Dra. Natalia Frutos»** (`5d1e4dc6…`) **+ espejo 100 % operativo en «Dra. Natalia Frutos — PRUEBA»** (`fd5826cd…`), **Paso 4 (origen `import` y lotes reversibles, migración #176)** publicado (`8a827f45`, Worker `app` `2eb6fbea-e725-4fa5-978a-d4e356d6240c`, `cita-suite-scheduler` `368251d8-585b-4e5e-b570-2e6027f3ccde`), y **Paso 5 (herramienta interna de consola `scripts/importar-planilla.py`, prueba viva sintética `aplicar`/`deshacer` sobre PRUEBA y ensayo privado de sólo lectura `informe-ensayo-20261129.md`)** |
| Orden de Juan para empezar | Lotes 0–3 (27–29 nov). Web de Natalia: 29-nov 04:20 AR. **Cambio de reglas para el 29 de noviembre** (sección 1.4): «nuevo cambio de reglas aplicable para el dia de hoy 29 de noviembre, continua todo hasta terminarlo, sin esperar mi aprobacion tras cada paso. Documentalo» |
| Ejecutor | Gemini (Juan, 27–29 de noviembre). Conector de Gmail activo para `citasuite@gmail.com` (`AGY_ACCOUNT=citasuite@gmail.com`); `gh` autenticado en `Juan4787` (activo) y `juan-altamira` (`web-natalia`) |
| Lote en curso | **Ninguno (todos los bloques técnicos del plan están completados y verificados en vivo).** Sólo restan entregas externas de Natalia/Juan |
| Siguiente paso exacto | 1) Entregar a Natalia y Aye el informe privado `docs/clientes/natalia-frutos/planilla/informe-ensayo-20261129.md` para limpiar los 12 turnos rechazados, confirmar la leyenda de colores y revisar duplicados; 2) Completar los 6 datos faltantes de Natalia (datos de transferencia cargados por Juan/Natalia en el panel + activar seña, **y el operador prende el interruptor general `private.deposit_automation.enabled`, hoy apagado: sin él ninguna reserva pide seña ni se cancela sola** (auditoría del 29-nov), correo de Aye, enlace fijo de Meet, enlace de reseñas de Google, texto de cancelación y aranceles vigentes confirmados). Antes de activar la seña tiene que aprobar la fase 0 del [plan de experiencia de uso](auditoria-experiencia-de-uso.md), la revisión del dinero de la seña; si los conocidos están listos antes, la prueba arranca sin seña; 3) Ejecutar prueba con conocidos en «Dra. Natalia Frutos — PRUEBA» (pasando temporalmente WhatsApp al de Natalia e invitando a Natalia/Aye). La fase A de la [auditoría de experiencia de uso](auditoria-experiencia-de-uso.md) empieza antes, sin esperar a los conocidos; durante la prueba se los observa y se publican las correcciones de la fase B. En los 7 días anteriores al arranque no se publica nada, salvo un hallazgo crítico; 4) Renovar crédito de Zoho antes del 3 de diciembre; 5) Viernes a la noche previo al arranque, con orden de Juan y planilla re-exportada, correr `scripts/importar-planilla.py aplicar` sobre el consultorio real de Natalia y verificar antes del lunes; 6) Lunes: arrancar y archivar el consultorio de prueba |
| Candidata y corridas de GitHub | **Cita Suite en producción (Paso 4 — origen `import`, migración #176):** **`8a827f45cc9724a451177c6e735098250c0746ac`** (Worker `app` **`2eb6fbea-e725-4fa5-978a-d4e356d6240c`**, `cita-suite-scheduler` **`368251d8-585b-4e5e-b570-2e6027f3ccde`**, 176 migraciones; vuelta atrás válida: `9ef671b6-2e8e-4a27-bb8f-d5a328d903b4` / `1382eda3`). Certificada en 6 corridas secuenciales sobre `verify/entrega-natalia-importacion`: `level=sql` `46281705893` (`4m35s`, 176 migraciones, 129 suites incluyendo `origen_importacion.sql` `22/22`), `operation=artifact` `46282261924` (`1m03s`), `level=full` `46282400741` (`20m48s`, `17/17`), Chromium `46284447334` (`89/89`), Firefox `46286242628` (`89/89`) y WebKit `46288120378` (`87/89 + 2 declaradas`). **Web de Natalia en vivo (`https://natalia-frutos.vercel.app/`):** commit **`6018be65f1583eb0ed84b148cc958e91d00a293a`** en `juan-altamira/web-natalia` `main` (`34/34` archivos exactos, vuelta atrás intacta en `rollback/` desde `8ac6dfee` / `dpl_2Xtgk4uEqhRumxb4t3Fc4dqdR6sU`) |
| Archivos tocados sin commit | Ninguno (`main` sincronizada con `origin/main` y validada por `check-repo-sync.mjs`) |
| Última actualización | 29 de noviembre de 2026, 14:45 hora argentina (17:45 UTC) |

### Escrituras vivas en producción

Todo lo que se crea en producción y todavía no se limpió, con estas columnas: qué es, dónde está, sus identificadores, su estado y su evidencia.
- Se anota **antes** de crearlo, y los identificadores apenas existen.
- Al limpiarlo pasa a «Limpiada», con su evidencia.

| Qué | Dónde | Identificadores | Estado | Evidencia |
|---|---|---|---|---|
| Consultorio de prueba «Dra. Natalia Frutos — PRUEBA» (remitente `turnos@prueba-correo.cita-suite.com.ar`, WhatsApp `NUMERO_DE_SOPORTE`, cuenta dueña sintética `citasuite+prueba-natalia-duena@gmail.com`) | Producción (Supabase + `app.cita-suite.com.ar`) | Consultorio `c121c69c-f90b-4248-89a9-cd6e5bed6163` (`slug: natalia-frutos-prueba`), dueña sintética `5582dd85-0faa-43e0-bc8d-a62362dacee9`, integración `0665b8b2-ceb5-4c2b-9bf2-6d50580b10f7`, remitente `turnos@prueba-correo.cita-suite.com.ar` (`1c7a829ff1127`) | **Activo** (limpio de turnos/pacientes/señas/créditos/políticas/ajustes temporales de Lotes 0, 1, 2A, 2B y 3; se conserva para la prueba con conocidos; se archiva al arranque) | `.verification/entrega-natalia-implementacion/lote-0/evidencia/consultorio-prueba.json` y `.verification/entrega-natalia-implementacion/lote-3/evidencia/cleanup-lote3-data.json` |
| Turnos, pacientes, entregas y tokens sintéticos del Lote 0 dentro de «Dra. Natalia Frutos — PRUEBA» (D1 presencial/virtual, D2 baja vencida, D3 con/sin correo) | Producción (dentro de `natalia-frutos-prueba` únicamente) | Turnos D1 `76b232ae-900c-46ba-acdd-ef57d3d88f9c` (presencial) y `a81089b3-7a20-410e-b8bd-24b734a92d9c` (virtual); turnos D3 `85c00947-d611-45cd-bbf8-3e4a2d4eaa45` y `97fe66f3-71a0-454c-9769-bd04d54bde13`; 4 pacientes sintéticos y 1 token vencido | **Limpiada** (`2026-11-28T00:01:20Z`: `appointments: 0`, `patients: 0`, `deliveries: 0`, `tokens: 0`, `senderReady: true`) | `.verification/entrega-natalia-implementacion/lote-0/evidencia/cleanup-lote0-data.json` |
| Pruebas en vivo del Lote 1 dentro de «Dra. Natalia Frutos — PRUEBA» (ajustes temporales de horizonte 365 días, arancel con ajuste mensual, enlace Meet en `video_instructions`, correo de contacto y 1 turno virtual real hacia `citasuite@gmail.com`) | Producción (dentro de `natalia-frutos-prueba` únicamente) | Turno virtual `58c1b279-6a17-4a49-b8e0-03cb4eb19e23`, paciente `1ca7e334-d1ff-4a19-8ad2-3bc2b796b0f5`, regla domingo temporal `6c2be3c5-c9aa-4092-8453-9553dbc5e5d0`, política de arancel temporal `8792f487-2480-4a2b-b855-9894321ba278` | **Limpiada** (`2026-11-28T07:13:38Z`: `appointments: 0`, `patients: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `bookingAttempts: 0`, `pricePolicies: 0`, `sundayRules: 0`, configuración previa restaurada y `senderReady: true`) | `.verification/entrega-natalia-implementacion/lote-1/evidencia/cleanup-lote1-data.json` |
| Pruebas en vivo del Lote 2A dentro de «Dra. Natalia Frutos — PRUEBA» (ajustes temporales de `self_management_cutoff_hours = 48`, política de señas 168/48/24 con cancelación automática, pacientes y turnos sintéticos para P5, P2 con correo real de cancelación a `citasuite@gmail.com`, P2 sin correo y P3) | Producción (dentro de `natalia-frutos-prueba` únicamente; `private.deposit_automation.enabled` temporal en `true` sin políticas en otros consultorios) | Regla domingo `a65222b6-669c-4761-8018-d44b49e95989`; pacientes `e640cb4f-05a8-4720-b326-e1344de67b3c` (`citasuite@gmail.com`), `2cb9a029-4c91-4dfd-9c2f-2e45547f906f` (sin correo), `653366d0-0be3-4663-8eff-6d9e386737d1` (exento P3); turnos `b8f688c7-6226-441a-92c6-14aa31001a2f` (baja automática con correo real), `f9839fba-8795-43e2-98f6-6f6a5796fff1` (baja sin correo), `212dc8e1-9cfd-4312-94b1-489237ae5f65` (ventana P5 cerrada), `629b2c0a-127d-40db-a71d-ae20e0c505d2` (borde P3) | **Limpiada** (`2026-11-28T14:29:51Z`: `appointments: 0`, `patients: 0`, `deposits: 0`, `depositRequirements: 0`, `depositEvents: 0`, `depositPolicies: 0`, `otherDepositPolicies: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `bookingAttempts: 0`, `sundayRules: 0`, `selfManagementCutoffHours: null`, `depositAutomationEnabled: false`, `senderReady: true`) | `.verification/entrega-natalia-implementacion/lote-2a/evidencia/cleanup-lote2a-data.json` |
| Pruebas en vivo del Lote 2B dentro de «Dra. Natalia Frutos — PRUEBA» (política temporal de señas con aviso 24 h + corte P4 48 h, paciente sintético `citasuite@gmail.com`, turnos para correo real `deposit_expiring_reminder`, flujo «Ya transferí» / «No llegó el pago» / «Registrar pago», cancelación a tiempo con correo real `cancellation_receipt` de seña a cuenta, ficha, «Aplicar» / «Deshacer» y cancelación tardía por fuerza mayor) | Producción (dentro de `natalia-frutos-prueba` únicamente; `private.deposit_automation.enabled` temporal en `true` tras comprobar `otherDepositPolicies = 0`) | Paciente `13057739-1953-457e-a90a-61fa09419bf5` (`citasuite@gmail.com`); turnos `b620eab7-5147-4ca6-a85e-3c99b7e776b0` (aviso de seña por vencer), `bc805dd0-622f-404e-b84a-f99462ec9cd2` (flujo P1 + cancelación a tiempo P4), `b3fee5e1-e050-47a5-be0b-731260bfd8e1` (seña a cuenta aplicada + deshacer + fuerza mayor `< 48h`); entregas reales confirmadas `delivered` `77bc2482-7261-499d-8486-355cca7c86d2`, `2f59e3bc-2e7a-4291-91be-b797a8550b89` y `bd58f100-569a-4e65-acc1-2f08c2c2fe51` | **Limpiada** (`2026-11-28T22:54:37Z`: `appointments: 0`, `patients: 0`, `deposits: 0`, `depositRequirements: 0`, `depositEvents: 0`, `depositCredits: 0`, `depositPolicies: 0`, `otherDepositPolicies: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `depositAutomationEnabled: false`, `senderReady: true`) | `.verification/entrega-natalia-implementacion/lote-2b/evidencia/cleanup-lote2b-data.json` y `.verification/entrega-natalia-implementacion/lote-2b/evidencia/lote2b-live-ids.json` |
| Pruebas en vivo del Lote 3 dentro de «Dra. Natalia Frutos — PRUEBA» (política temporal de arancel dual `$ 40.000` particular / `$ 15.000` obra social + 10 % mensual + redondeo `$ 1.000`, reserva pública real hacia `citasuite@gmail.com`, reprogramación diciembre→enero, `comprobante.pdf`, comparación del personal a febrero, exportación Excel y cancelación desde el enlace del correo) | Producción (dentro de `natalia-frutos-prueba` únicamente) | Política de arancel `b897b164-3d6d-418d-aa95-af0a551d7ce1`, paciente `1d816170-1444-4c6d-952c-931bcc076636` (`citasuite@gmail.com`), turno `de483a65-b1f6-49ea-a84b-a19c6a5b8135`; entregas reales confirmadas `delivered` `df8c33af-c062-4c41-984a-1cdeb283eb79` (`reschedule_receipt`, Gmail ID `1a22614d7201d402`) y `5fd58125-160c-40bf-bc2e-6db89b6bb879` (`cancellation_receipt`, Gmail ID `1a2261dfa0209705`) | **Limpiada** (`2026-11-29T07:09:13Z`: `appointments: 0`, `patients: 0`, `pricePolicies: 0`, `pricePolicyVersions: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `bookingAttempts: 0`, `senderReady: true`) | `.verification/entrega-natalia-implementacion/lote-3/evidencia/cleanup-lote3-data.json` y `.verification/entrega-natalia-implementacion/lote-3/evidencia/lote3-live-ids.json` |
| Reserva real de comprobación sobre el espejo igualado «Dra. Natalia Frutos — PRUEBA» (29-nov) | Producción (dentro de `natalia-frutos-prueba` únicamente) | Reserva virtual con formulario de 24 obras sociales y `video_instructions`, correo real recibido en `citasuite@gmail.com` (**Gmail ID `1a227de94a6ea925`**, `INBOX`/`CATEGORY_UPDATES`, sin `Reply-To`) | **Limpiada** (`appointments: 0`, `patients: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `bookingAttempts: 0`, `senderRow: 1`) | `.verification/entrega-natalia-implementacion/configuracion/evidencia/gmail-1a227de94a6ea925.json` y `prueba-mirror-email-y-limpieza.json` |
| Prueba viva sintética de `scripts/importar-planilla.py aplicar` y `deshacer` dentro de «Dra. Natalia Frutos — PRUEBA» (29-nov) | Producción (dentro de `natalia-frutos-prueba` únicamente; `deposit_policies.enabled` y `private.deposit_automation.enabled` activados temporalmente durante la prueba) | Lote sintético `8ecd8c32-ea5a-49bf-aa7c-7dbd37a54372` (`6` pacientes inventados, `5` turnos `source = 'import'`, `1` seña pagada, `1` contexto `video`, `1` bloqueo rojo `2026-12-08 08:00..10:00`) | **Limpiada** (deshecho atómicamente vía `private.undo_spreadsheet_import_batch` + repetición idempotente + borrado de fila de lote + restauración de `deposit_policies.enabled = false` y `private.deposit_automation.enabled = false`; `0` en los 11 contadores; martes `2026-12-08` restaurado a `08:00, 09:00, 10:30, 11:30`) | `.verification/entrega-natalia-implementacion/importacion/evidencia/prueba-viva-aplicar-deshacer.json` |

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

**Cambio de reglas aplicable para el 29 de noviembre de 2026 (Juan, literal):**

> «nuevo cambio de reglas aplicable para el dia de hoy 29 de noviembre, continua todo hasta terminarlo, sin esperar mi aprobacion tras cada paso. Documentalo»

Durante el 29 de noviembre de 2026, el ejecutor está autorizado a publicar cada entrega verificada y encadenar los pasos restantes de la sección 10 sin detenerse a pedir confirmación paso a paso, manteniendo intactos todos los controles de verificación, respaldo, privacidad y límites estrictos del plan (sin inventar datos faltantes de Natalia, sin que un agente cargue datos de transferencia bancaria y sin ejecutar la carga definitiva de la planilla sobre la agenda real fuera del viernes previo al arranque).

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

**Decisiones de producto de Juan (28 de noviembre de 2026, 12:28 AR):**
1. **Reprogramación hecha por el personal con menos horas que el corte de P4, o de un turno pasado, con la seña pagada:** la pantalla pregunta de forma obligatoria y sin opción marcada «¿Quién pidió el cambio?». Si fue «El paciente», la seña se pierde y se pide una nueva si corresponde. Si fue «El consultorio o fuerza mayor», la seña queda a cuenta (con la nota de diferencia si cambió el monto). La respuesta queda registrada.
2. **Reprogramar con las horas del corte o más:** la seña pagada cubre el horario nuevo sin pedir una segunda, aunque haya cambiado el monto, con la misma nota de diferencia que «Aplicar». Con P4 cargado, no se aplica `require_deposit_on_reschedule`.
3. **Volver a cancelar a tiempo un turno con seña aplicada:** vuelve a cuenta el monto realmente pagado.
4. **«Deshacer» sobre una seña aplicada:** el crédito vuelve a la ficha del paciente, queda registrado quién lo hizo, y una misma seña a cuenta nunca puede quedar aplicada a dos turnos a la vez.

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

- [x] Lotes 0, 1, 2A, 2B y 3 aprobados.
- [x] Web de Natalia publicada con sus cambios (`juan-altamira/web-natalia` `6018be65`, `34/34` archivos exactos en `https://natalia-frutos.vercel.app/`, `AF1-P04` y `AF1-017` cerrados en vivo).
- [ ] Configuración de Natalia cargada y comprobada. *(Toda la configuración confirmada ya está cargada y comprobada en vivo con foto antes/después `b5d8ab13…` → `5d1e4dc6…`; faltan únicamente los 6 datos externos de Natalia: alias/CBU/titular —cargados por Juan/Natalia en el panel— para activar seña, correo de Aye, enlace fijo de Meet, enlace de reseñas de Google, texto de cancelación y aranceles vigentes confirmados.)*
- [x] Consultorio de prueba igualado a esa configuración y limpio de las comprobaciones de los lotes (`fd5826cd…`, paridad 100 % en las 7 secciones operativas, comprobado con reserva y correo real `1a227de94a6ea925` y limpiado a `0`; cuando lleguen los 6 datos faltantes de Natalia se reflejan aquí también antes de abrir a conocidos).
- [ ] Auditoría final cerrada, según su propio plan.
- [ ] Prueba con conocidos hecha en el consultorio de prueba.
- [ ] Ensayo de la importación hecho al menos una semana antes del lanzamiento, con la planilla limpiada por ellas. Puede correr en paralelo con la prueba. *(Origen `import` / migración #176 publicada y verificada en vivo; herramienta interna de consola `scripts/importar-planilla.py` + pruebas sintéticas + prueba viva `aplicar`/`deshacer` sobre PRUEBA + ensayo de sólo lectura sobre `planilla-turnos-20261127.xlsx` ya completados con informe privado listo en `docs/clientes/natalia-frutos/planilla/informe-ensayo-20261129.md`; falta que Natalia y Aye revisen ese informe, confirmen la leyenda de colores y limpien la planilla.)*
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

### 2026-11-28 04:19–en curso hora argentina (07:19 UTC) — Lote 2A (P5, P2, P3): matriz de correos previa, implementación y verificación pre-publicación

#### A. Arranque según sección 7.1 y alcance
- **Orden de Juan:** 28 de noviembre de 2026, 04:19 AR (07:19 UTC): «arranca» (autoriza ejecutar y verificar Lote 2A; publicar requiere orden expresa aparte según sección 1.4).
- `node scripts/check-repo-sync.mjs`: OK (`main` en `f343aa38`, sincronizada con `origin/main` y producción `268b3b1c`, `0` cambios sin commitear).
- Lectura completa del plan vigente, `AGENTS.md`, `docs/ESTADO-VIGENTE.md`, `docs/architecture/correos-al-paciente.md`, `docs/architecture/permisos-y-capacidades.md`, `docs/architecture/verificacion.md`, `docs/architecture/control-de-consumo.md`, `docs/architecture/publicacion-y-reversion.md` y `apps/web/DESIGN.md`. Sin preguntas de producto abiertas; sin escrituras en producción durante esta fase.

#### B. Matriz completa de correos (requisito obligatorio de la sección 5, escrita antes de implementar el Lote 2A)

Convenciones de cobertura:
- **S:** `apps/web/src/lib/server/integrations/public/appointment-email-content.test.ts` (contenido HTML/texto, botones, bloques y motivos).
- **DB-0/1:** `supabase/tests/entrega_natalia_lote0.sql` y `supabase/tests/entrega_natalia_lote1.sql` (D1, D2, D3, P6, P7).
- **DB-E:** `supabase/tests/appointment_email_delivery.sql` y `supabase/tests/appointment_email_operations.sql` (despacho, cortes, supresiones, ventanas y concurrencia).
- **DB-2A:** `supabase/tests/entrega_natalia_lote2a.sql` (P5 bordes y snapshot de correos, P2 plazos y cancelación automática, P3 exención).
- **DB-2B / S-2B:** implementadas en el Lote 2B (`supabase/tests/entrega_natalia_lote2b.sql`, `apps/web/src/lib/server/scheduling/public/lote2b-p1-p4.test.ts` y `apps/web/src/lib/components/appointments/Lote2B.client.test.ts`), cubriendo `deposit_expiring_reminder`, el registro/limpieza de «Ya transferí» y el resultado de seña a cuenta en cancelaciones/reprogramaciones.
- **DB-IMP:** suite planificada de la importación (origen `import` sin comprobante ni seña, con recordatorios 72/24 h).

##### 1. Matriz de comportamiento por tipo de correo y condición (bloques, botones y envío)

| Tipo de correo (`purpose`) | Presencial vs. Virtual (D1 / P7) | Con seña pendiente vs. Sin seña (P2) | Paciente con marca P3 (`exempt_from_deposit_auto_cancel`) | Aviso de pago registrado («Ya transferí», P1 — Lote 2B) | Ventana de autogestión P5 (fuera vs. dentro de las últimas `N` h) | Sin correo / correo inválido | Dado de baja o suprimido (`email_suppressions`) | Remitente no listo (`!email_sender_ready`) o correos apagados | Origen «importación» (etapa de importación) | Reserva tardía P2 (vence a `< 24 h` del turno o después del plazo normal) |
|---|---|---|---|---|---|---|---|---|---|---|
| **1. Comprobante de reserva** (`booking_receipt`) | **Sale.** Presencial: dirección, indicaciones para llegar, mapa y dirección en pie (sin bloque online). Virtual: «Modalidad: virtual», enlace/indicaciones online vigentes (`https://` clicable) y nota de enlace vigente en página del turno (sin dirección ni mapa). **Cob:** `S`, `DB-0`, `DB-1`. | **Sale.** Sin seña (o pagada/eximida): sin bloque de seña. Con seña `pending`: bloque con monto, fecha y hora exactas (`describeDepositDeadline`), frase de cancelación automática sólo si `auto_cancel = true`, y datos de transferencia. **Cob:** `S`, `DB-2A`. | **Sale.** Con seña pendiente: muestra monto, fecha/hora límite y datos de transferencia, pero **omite** toda frase de cancelación automática (`auto_cancel = false`). **Cob:** `S`, `DB-2A`. | **Sale** (si corresponde al crear/corregir correo). Si ya registró «Ya transferí» (Lote 2B), no anuncia cancelación automática y refleja aviso registrado. **Cob:** `S-2B`, `DB-2B`. | **Sale.** Fuera de ventana (`now <= starts_at - N h`): botones «Ver mi turno», «Reprogramar» (si aplica), «Cancelar» (si aplica), `.ics`. Dentro de ventana (`now > starts_at - N h`): **omite** «Reprogramar» y «Cancelar», conserva «Ver mi turno» y `.ics`, y agrega aviso para escribir por WhatsApp del consultorio. **Cob:** `S`, `DB-2A`. | **No sale** (no se encola / se descarta `missing_contact`). Queda cubierto por gestión manual y «Recordatorios» (D3). **Cob:** `DB-E`, `DB-0`. | **No sale** (se descarta `suppressed`). Nunca ignora una baja previa. **Cob:** `DB-E`, `DB-0`. | **No sale** (no crea evento ni entrega; `sender_not_ready` / `policy_disabled`). **Cob:** `DB-E`, `DB-0`. | **No sale** (el disparador omite origen `import`; tampoco crea seña). Sólo sale si luego el personal agrega correo a un paciente importado. **Cob:** `DB-IMP`. | **Sale.** Usa fecha/hora exacta calculada por `deposit_schedule` (máximo entre plazo normal y reserva + `late_booking_payment_hours`, tope `starts_at`). Si queda a `< 24 h` del turno (`auto_cancel = false`), da fecha/hora límite **sin** prometer cancelación automática. **Cob:** `S`, `DB-2A`. |
| **2. Comprobante de cambio** (`reschedule_receipt`) | **Sale.** Mismas reglas estrictas D1/P7 según modalidad vigente + aviso de actualizar el `.ics`. **Cob:** `S`, `DB-0`, `DB-1`. | **Sale.** Refleja el estado vigente de la seña del horario nuevo (`describeDepositDeadline` con hora de reprogramación como base P2). **Cob:** `S`, `DB-2A`. | **Sale.** Si queda seña pendiente tras reprogramar, **sin** frase de cancelación automática (`auto_cancel = false`). **Cob:** `S`, `DB-2A`. | **Sale.** En Lote 2B, reprogramar descarta el aviso «Ya transferí» viejo; si aplica nuevo aviso luego, no anuncia auto-cancelación. **Cob:** `S-2B`, `DB-2B`. | **Sale.** Evalúa la ventana P5 del horario nuevo al reclamar el envío: si el turno reprogramado nace dentro de las últimas `N` h, **omite** «Reprogramar» y «Cancelar» y muestra aviso de WhatsApp. **Cob:** `S`, `DB-2A`. | **No sale** (`missing_contact`). **Cob:** `DB-E`. | **No sale** (`suppressed`). **Cob:** `DB-E`. | **No sale** (`sender_not_ready` / `policy_disabled`). **Cob:** `DB-E`. | **Sale** sólo si un turno ya importado se reprograma posteriormente (es un evento de cambio posterior a la importación). **Cob:** `DB-IMP`. | **Sale.** El nuevo horario recalcula vencimiento usando la hora de reprogramación como hora de reserva; si queda a `< 24 h` del nuevo turno, `auto_cancel = false` y sin frase de auto-cancelación. **Cob:** `S`, `DB-2A`. |
| **3A. Cancelación por el paciente** (`cancellation_receipt` — `cancelled_by_deposit_expiry = false`) | **Sale.** Nunca incluye dirección, indicaciones para llegar, mapa ni indicaciones online; sólo fecha/hora original y aviso de quitar el evento del calendario. Botón «Reservar otro turno» si `new_booking_allowed = true` y enlace de baja. Nunca lleva «Ver mi turno», «Cancelar», «Reprogramar» ni `.ics`. **Cob:** `S`, `DB-0`. | **Sale.** Sin bloque de pago de seña (turno ya cancelado). En Lote 2B (P4), si tenía seña pagada, informa si quedó a cuenta o se perdió según las horas. **Cob:** `S`, `S-2B`, `DB-2B`. | **Sale** igual que cualquier cancelación manual del paciente (la marca P3 no impide cancelar voluntariamente). **Cob:** `S`, `DB-2A`. | **Sale** igual (cancelación manual del paciente prevalece). **Cob:** `S-2B`, `DB-2B`. | **No aplicable por autogestión** dentro de ventana P5 (la base rechaza la cancelación online del paciente con `APPOINTMENT_SELF_MANAGEMENT_WINDOW_CLOSED`). Fuera de ventana: sale normalmente sin botones de gestión. **Cob:** `DB-2A`, `S`. | **No sale** (`missing_contact`). **Cob:** `DB-E`. | **No sale** (`suppressed`). **Cob:** `DB-E`. | **No sale** (`sender_not_ready` / `policy_disabled`). **Cob:** `DB-E`. | **Sale** si luego el paciente cancela un turno importado. **Cob:** `DB-IMP`. | **Sale** normalmente si el paciente cancela antes del cierre de autogestión (fuera de ventana P5). **Cob:** `S`, `DB-2A`. |
| **3B. Cancelación por el personal** (`cancellation_receipt` — `cancelled_by_deposit_expiry = false`) | **Sale.** Igual que 3A: fecha/hora original, aviso de calendario, «Reservar otro turno» (si permitido) y enlace de baja; sin dirección ni Meet ni gestión. **Cob:** `S`, `DB-0`. | **Sale.** Sin bloque de pago. En Lote 2B (P4), detalla si la seña pagada quedó a cuenta (incluyendo excepción por fuerza mayor) o se perdió. **Cob:** `S`, `S-2B`, `DB-2B`. | **Sale.** El personal siempre puede cancelar manualmente un turno de paciente con marca P3. **Cob:** `S`, `DB-2A`. | **Sale.** El personal puede cancelar manualmente aunque exista aviso de pago. **Cob:** `S-2B`, `DB-2B`. | **Sale** en cualquier momento (el personal no tiene restricción P5); nunca lleva botones de gestión. **Cob:** `S`, `DB-2A`. | **No sale** (`missing_contact`). **Cob:** `DB-E`. | **No sale** (`suppressed`). **Cob:** `DB-E`. | **No sale** (`sender_not_ready` / `policy_disabled`). **Cob:** `DB-E`. | **Sale** si luego el personal cancela manualmente un turno importado (no al omitir cancelados en la carga). **Cob:** `DB-IMP`. | **Sale** normalmente (incluyendo cuando la secretaria decide cancelar una reserva tardía cuya seña venció sin auto-cancelación). **Cob:** `S`, `DB-2A`. |
| **3C. Cancelación automática por seña impaga** (`cancellation_receipt` — `cancelled_by_deposit_expiry = true` / `deposit.status = 'expired'`) | **Sale.** Sin dirección, mapa ni indicaciones online; muestra fecha/hora original y **explica expresamente el motivo**: «se canceló automáticamente porque no se registró la seña antes del \<fecha y hora exacta\>». Botones: «Reservar otro turno» (si permitido) y enlace/botón de **WhatsApp del consultorio** (si está configurado) para consultar o avisar si ya transfirió, más enlace de baja. **Cob:** `S`, `DB-2A`, correo real en `citasuite@gmail.com`. | **Sólo ocurre con seña vencida y `auto_cancel = true`.** Sin seña o con seña pagada/eximida nunca se dispara. **Cob:** `DB-2A`, `S`. | **No ocurre.** La marca P3 suprime `auto_cancel` y bloquea `expire_deposit_if_still_due` incluso en el borde del vencimiento; el turno pasa a «Vencidas sin cancelar: decidir». **Cob:** `DB-2A`. | **No ocurre** (Lote 2B). Un aviso «Ya transferí» registrado bloquea la cancelación automática en el borde del vencimiento y lleva el turno a «Avisó que pagó: verificar». **Cob:** `DB-2B`. | **No lleva botones de gestión** (turno ya cancelado). Si la seña vence a `>= 24 h` del turno (corte P2), el correo explica el motivo y muestra WhatsApp del consultorio y «Reservar otro turno». **Cob:** `S`, `DB-2A`. | **No sale** (`missing_contact`). En `/odonto/senas` el turno cancelado sin correo queda marcado con alerta explícita «Sin correo: avisar por WhatsApp» y el botón armado «Avisar a la persona». **Cob:** `DB-2A`, `deposits.test.ts`, E2E. | **No sale** (`suppressed`). **Cob:** `DB-E`, `DB-2A`. | **No sale** (`sender_not_ready` / `policy_disabled`). El turno se cancela igual si `auto_cancel = true` y aparece en `/odonto/senas` («Canceladas por falta de seña») con WhatsApp armado. **Cob:** `DB-E`, `DB-2A`. | **No ocurre** (turnos importados nacen sin seña). **Cob:** `DB-IMP`. | **No ocurre si vence a `< 24 h` del turno** (corte P2: `auto_cancel = false`, decide la secretaria). **Sí ocurre** si se reservó tarde respecto del plazo normal pero el vencimiento quedó a `>= 24 h` del turno (ej.: reserva a 4 días → vence a las 48 h, 2 días antes) y no se registró pago. **Cob:** `DB-2A`, `S`. |
| **4. Recordatorio de 72 horas** (`reminder_72h`) | **Sale** si ventana 72 h abierta y `schedule_changed_at < starts_at - 72 h`. Reglas estrictas D1/P7 (presencial vs. virtual). **Cob:** `S`, `DB-0`, `DB-1`, `DB-E`. | **Sale.** Si la seña sigue `pending`, incluye bloque de seña con `describeDepositDeadline` (misma fecha/hora que el resto). Si no hay seña o está pagada/eximida, sin bloque. **Cob:** `S`, `DB-2A`. | **Sale.** Si hay seña pendiente, **sin** frase de cancelación automática (`auto_cancel = false`). **Cob:** `S`, `DB-2A`. | **Sale.** En Lote 2B, si hay aviso «Ya transferí», sin frase de cancelación automática. **Cob:** `S-2B`, `DB-2B`. | **Sale.** Si `self_management_cutoff_hours <= 72` (ej. Natalia: 48 h), a las 72 h todavía está fuera de ventana → lleva «Reprogramar» y «Cancelar». Si el consultorio configura un corte `> 72 h` (ej. 96 h), a las 72 h ya está dentro de ventana → **omite** «Reprogramar» y «Cancelar» y muestra aviso de WhatsApp. **Cob:** `S`, `DB-2A`. | **No sale** (`missing_contact`). **Cob:** `DB-E`. | **No sale** (`suppressed`). **Cob:** `DB-E`. | **No sale** (`sender_not_ready` / `policy_disabled`). **Cob:** `DB-E`. | **Sí sale** para turnos importados activos con `starts_at > now + 72 h`, paciente con correo y canal listo (decisión de Juan del 27-nov). **Cob:** `DB-IMP`. | **No sale** si el turno se reservó o cambió con menos de 72 h de anticipación (`schedule_changed_at >= starts_at - 72 h`). Si se reservó entre 72 h y 168 h antes, sale normalmente con el vencimiento calculado por P2. **Cob:** `DB-E`, `DB-2A`. |
| **5. Recordatorio de 24 horas** (`reminder_24h`) | **Sale** si ventana 24 h abierta y `schedule_changed_at < starts_at - 24 h` (y no cubierto por comprobante reciente). Reglas estrictas D1/P7. **Cob:** `S`, `DB-0`, `DB-1`, `DB-E`. | **Sale.** Si la seña sigue `pending` (por ejemplo corte `< 24 h`, P3 o sin auto-cancelación), muestra fecha/hora límite sin prometer auto-cancelación si `auto_cancel = false`. **Cob:** `S`, `DB-2A`. | **Sale.** Sin frase de cancelación automática si hay seña pendiente. **Cob:** `S`, `DB-2A`. | **Sale.** En Lote 2B, sin frase de cancelación automática si hay aviso «Ya transferí». **Cob:** `S-2B`, `DB-2B`. | **Sale.** Con corte P5 `> 24 h` (ej. Natalia: 48 h), a las 24 h está **dentro de la ventana** → **omite** «Reprogramar» y «Cancelar», mantiene «Ver mi turno» y `.ics`, y agrega nota de escribir por WhatsApp del consultorio. Con corte vacío o `<= 24 h` (en el borde exacto 24 h): lleva los botones según política. **Cob:** `S`, `DB-2A`. | **No sale** (`missing_contact`). Turno aparece en `/odonto/recordatorios` y aviso de `/odonto/agenda` (D3). **Cob:** `DB-0`, `DB-E`. | **No sale** (`suppressed`). Turno vuelve a `/odonto/recordatorios` (D3). **Cob:** `DB-0`, `DB-E`. | **No sale** (`sender_not_ready` / `policy_disabled`). Turno aparece en `/odonto/recordatorios` (D3). **Cob:** `DB-0`, `DB-E`. | **Sí sale** para turnos importados activos con `starts_at > now + 24 h`, paciente con correo y canal listo; los sin correo quedan en «Recordatorios» (D3). **Cob:** `DB-IMP`, `DB-0`. | **Sale** si se reservó con `> 24 h` de anticipación (ej. reserva a 50 h: a las 24 h recuerda el turno y, si la seña sigue pendiente con `auto_cancel = false`, no anuncia auto-cancelación). Si se reservó con `<= 24 h`, no sale (ya salió comprobante). **Cob:** `DB-E`, `DB-2A`. |
| **6. Pedido de seña** (`deposit_request`) | **Sale** sólo si la seña sigue `pending` sin vencer y no hubo comprobante (`booking_receipt`/`reschedule_receipt`) no descartado en esa revisión. Reglas D1/P7. **Cob:** `S`, `DB-0`, `DB-1`, `DB-E`. | **Sólo sale con seña `pending` vigente.** Sin seña o ya pagada/eximida/vencida se descarta. Usa `describeDepositDeadline`. **Cob:** `S`, `DB-E`, `DB-2A`. | **Sale** si aplica (la marca P3 sigue pidiendo la seña), **sin** frase de cancelación automática (`auto_cancel = false`). **Cob:** `S`, `DB-2A`. | **Se descarta / no promete auto-cancelación** en Lote 2B si ya registró «Ya transferí». **Cob:** `S-2B`, `DB-2B`. | **Sale.** Respeta `can_cancel` y `can_reschedule` del snapshot al reclamar el envío: dentro de ventana P5 omite botones de cancelar/reprogramar y agrega aviso de WhatsApp. **Cob:** `S`, `DB-2A`. | **No sale** (`missing_contact`). **Cob:** `DB-E`. | **No sale** (`suppressed`). **Cob:** `DB-E`. | **No sale** (`sender_not_ready` / `policy_disabled`). **Cob:** `DB-E`. | **No ocurre** (turnos importados nacen sin seña). **Cob:** `DB-IMP`. | **Sale** (si no hubo comprobante) con la fecha/hora exacta de P2 y **sin** prometer auto-cancelación cuando `auto_cancel = false` (corte `< 24 h`). **Cob:** `S`, `DB-2A`. |
| **7. Aviso de seña por vencer** (`deposit_expiring_reminder`, **P1 — Lote 2B**) | **Sale en Lote 2B** `24 h` o `48 h` antes de `due_at` (según configuración del consultorio; desactivable; un solo aviso por seña). Reglas D1/P7 de modalidad. **Cob:** `S-2B`, `DB-2B`, correo real en `citasuite@gmail.com`. | **Sólo sale con seña `pending` vigente** y antes de `due_at`. Lleva fecha/hora exacta (`describeDepositDeadline`), monto, datos de transferencia y botón principal **«Pagar la seña y avisar»** hacia la tarjeta de seña en `/turno/[token]`. **Cob:** `S-2B`, `DB-2B`. | **Sale en Lote 2B** (se sigue pidiendo la seña), con los datos de transferencia y el botón «Pagar la seña y avisar», pero **sin** la frase de cancelación automática (`auto_cancel = false`). **Cob:** `S-2B`, `DB-2B`. | **No sale / se descarta en Lote 2B** si el paciente ya registró «Ya transferí» antes del envío. **Cob:** `DB-2B`. | **Sale en Lote 2B.** Respeta P5 al momento de envío: si ya está dentro de la ventana P5 omite botones secundarios de cancelar/reprogramar (conserva «Pagar la seña y avisar» / «Ver mi turno» y aviso de WhatsApp). **Cob:** `S-2B`, `DB-2B`. | **No sale** (`missing_contact`). Queda la lista `/odonto/senas` con botón de WhatsApp. **Cob:** `DB-2B`. | **No sale** (`suppressed`). Queda la lista `/odonto/senas`. **Cob:** `DB-2B`. | **No sale** (`sender_not_ready` / `policy_disabled`). Queda `/odonto/senas`. **Cob:** `DB-2B`. | **No ocurre** (turnos importados nacen sin seña). **Cob:** `DB-IMP`. | **Sale en Lote 2B** únicamente si al reservar/reprogramar todavía no pasó la hora del aviso (`due_at - lead_hours`) ni `due_at`; si ya pasó (ej. reserva en el día), no se crea. Si el turno no tiene auto-cancelación (`< 24 h`), omite la frase de cancelación automática. **Cob:** `S-2B`, `DB-2B`. |

##### 2. Regla transversal de desactivación y consistencia
- **Cortes transversales verificados en los 7 tipos:** `email_producer_enabled = false`, `email_paused_until > now`, cupo diario agotado, `!email_sender_ready(business_id)`, `appointment_email_policies.email_enabled = false`, correo faltante/inválido y supresión activa (`unsubscribe`, `hard_bounce`, `complaint`).
- **Fuente única de vencimiento de seña (`describeDepositDeadline`):** tanto el resumen previo a reservar (paso 5), la confirmación, la página del turno (`/turno/[token]` y `/embed/v1/.../turno/[token]`), el comprobante (`booking_receipt`/`reschedule_receipt`), los recordatorios/pedido de seña y el próximo aviso `deposit_expiring_reminder` (Lote 2B) consumen el mismo cálculo y el mismo formateador en la zona horaria del consultorio.
- **Fuente única de ventana de autogestión (`private.appointment_self_management_open`):** el rechazo en BD (`APPOINTMENT_SELF_MANAGEMENT_WINDOW_CLOSED`), la página del turno (`PatientManagementPanel` / `PublicAppointmentPage`) y los correos al reclamar el trabajo (`claim_appointment_email_batch` → `appointment_management_snapshot`) evalúan exactamente la misma función SQL con el reloj del servidor.

#### C. Decisiones técnicas, alternativas descartadas y caminos cubiertos (migración #173 + backend + interfaz)
- **Migración #173:** `supabase/migrations/20261128020000_entrega_natalia_lote2a.sql` (retrocompatible con el Worker vivo del Lote 1 `aaec6637-eb68-479f-b580-71e3a5068790`):
  - **P5 — Límite de horas para cancelar o reprogramar:**
    - Columna `public.appointment_email_policies.self_management_cutoff_hours` (`integer`, rango `1..720`, `null` = sin límite, preservando sin cambios a todos los consultorios existentes).
    - Funciones únicas `private.appointment_self_management_cutoff_at` y `private.appointment_self_management_open` evaluadas con reloj del servidor.
    - `public.save_appointment_email_policy` acepta payloads de 6 claves (Worker del Lote 1, preservando `self_management_cutoff_hours`) o 7 claves, con revalidación triple OP02.
    - `public.apply_patient_appointment_management` toma `for share` sobre `appointment_email_policies` y rechaza `cancel` y `reschedule` dentro de la ventana con `APPOINTMENT_SELF_MANAGEMENT_WINDOW_CLOSED`; `confirm` y todas las acciones del personal quedan siempre sin límite.
    - `private.appointment_management_snapshot` expone `self_management_cutoff_hours`, `self_management_cutoff_at`, `self_management_window_closed` y `cancelled_by_deposit_expiry`, garantizando una sola regla entre BD, `/turno/[token]`, `/gestion/[token]`, `/embed/v1/.../turno/[token]` y los correos al reclamar cada entrega (`claim_appointment_email_batch`).
    - *Alternativa descartada:* ocultarlo sólo en la interfaz; se descartó porque un envío HTTP directo o una pestaña abierta antes del corte igualmente habría permitido cancelar/reprogramar.
  - **P2 — Plazo para reservas tardías, corte de 24 h, ejemplos dinámicos, motivo en correo de baja y botón de soporte:**
    - Columnas `public.deposit_policies.late_booking_payment_hours` (`1..168`, default `null`), `public.appointment_deposits.late_booking_payment_hours` y `auto_cancel_suppressed_by_patient_exemption`.
    - `private.deposit_schedule` con sobrecarga de 7 argumentos (conservando la de 6 argumentos delegada con `null` para compatibilidad de pruebas SQL existentes y reversión): calcula `due_at` como el mayor entre el vencimiento habitual y `booked_at + late_booking_payment_hours` (tope `starts_at`), y fija `auto_cancel = (p_starts_at - due_at >= interval '24 hours')` cuando la regla está activa.
    - `public.save_deposit_policy` acepta 11 claves (Worker del Lote 1, preservando `late_booking_payment_hours`) o 12 claves (OP02 triple). `private.appointment_reschedule_financial_terms` conserva exactamente **23 claves JSON** para compatibilidad estricta con el parser del Lote 1.
    - Fuente única de textos `describeDepositDeadline` en `apps/web/src/lib/scheduling/deposits.ts` (cubriendo paso 5 de reserva Cita Suite y Natalia, confirmación, `/turno/[token]`, `/embed/v1/.../turno/[token]` y correos; validado por `deposit-deadline-consistency.test.ts`).
    - Acordeón vivo `[data-deposit-examples-accordion]` en `/odonto/configuracion/senas` (`apps/web/src/lib/scheduling/deposit-examples.ts`) que calcula los 3 escenarios con el mismo algoritmo a medida que se editan los campos.
    - Botón condicional «¿Te quedan dudas?» (`apps/web/src/lib/server/platform/support-whatsapp.ts`) leyendo únicamente `env.SUPPORT_WHATSAPP_PHONE` (nunca escrito en el código ni en el repositorio; si falta o es inválido, se oculta por completo).
    - En `/odonto/senas`: filas canceladas automáticamente de pacientes sin correo muestran el aviso explícito «Sin correo: avisar por WhatsApp» junto al botón armado «Avisar a la persona».
    - En `appointment-email-content.ts`: `cancellation_receipt` cuando `cancelled_by_deposit_expiry = true` explica expresamente el motivo con fecha y hora exactas del vencimiento e incluye el botón de WhatsApp del consultorio si está habilitado.
    - **Análisis de ventana de 24 h en `private.expire_deposit_if_still_due`:** `pg_cron` ejecuta cada 5 minutos y saltea vencimientos con más de 24 h de atraso (`due_at <= p_now - interval '24 hours'`) como salvaguarda operativa deliberada ante una caída prolongada para evitar cancelaciones sorpresivas en masa sin revisión humana; los turnos vencidos quedan visibles en `/odonto/senas` («Vencidas sin cancelar: decidir»). Documentado también en `docs/architecture/control-de-consumo.md`.
  - **P3 — Marca «No cancelar sus turnos por seña impaga» en la ficha del paciente:**
    - Columnas en `public.patients`: `exempt_from_deposit_auto_cancel` (`boolean not null default false`), `_updated_at`, `_updated_by` y `_updated_by_name`.
    - Guardar `_updated_by_name` en `public.patients` permite que `readPatientDetail` cargue toda la auditoría de P3 dentro de la misma lectura existente (`0` subpedidos HTTP adicionales al Worker, preservando las aserciones de `patient-detail.test.ts`).
    - RPC autenticada `public.set_patient_deposit_auto_cancel_exemption(p_business_id, p_patient_id, p_exempt)` con `REVOKE ALL` de `PUBLIC`/`anon`/`service_role` y `GRANT EXECUTE` exclusivo a `authenticated`, revalidación triple OP02 (`owner`, `admin`, `reception` con operación comercial vigente), bloqueo ordenado `patients` → `deposit_policies` → `appointments order by id` → `appointment_deposits`, supresión/restauración selectiva de `auto_cancel` (nunca reactivando bajas en turnos tardíos `< 24 h` ni vencidos), y doble registro en `audit_logs` y `patient_profile_change_events`.
    - Defensa en profundidad en `expire_deposit_if_still_due` y `expire_unpaid_deposits`, y función `private.merge_patient_deposit_exemption(boolean, boolean)` (`OR`) lista para preservar la marca en futuras unificaciones de fichas (hoy no existe una RPC de fusión en producción).

#### D. Ciclo TDD (rojo → verde → break-proof) y justificación de pruebas existentes actualizadas
- **TDD Rojo (antes de implementar):**
  - Cliente (`.verification/entrega-natalia-implementacion/lote-2a/evidencia/tdd-red-client.log`): `6 failed (6) | 7 failed | 68 passed (75)`.
  - Servidor (`.verification/entrega-natalia-implementacion/lote-2a/evidencia/tdd-red-server.log`): `1 failed (1) | 10 failed | 2 passed (12)` en `patient-deposit-exemption.test.ts` antes de editar `patient-permissions.ts`.
- **TDD Verde (`.verification/entrega-natalia-implementacion/lote-2a/evidencia/tdd-green.log`):**
  - Servidor: `18 passed (18) | 266 passed (266)` (luego ampliado a `9/9` en `patient-management-page.test.ts` tras la corrección P5 de WhatsApp).
  - Cliente: `7 passed (7) | 77 passed (77)` (y `12/12` en `PatientProfilePanel.client.test.ts`).
- **Break-Proof (`.verification/entrega-natalia-implementacion/lote-2a/evidencia/tdd-breakproof.log`):**
  - **`6/6` mutaciones deliberadas detectadas y restauradas limpiamente:** `P5-cutoff-load-range` (la primera corrida detectó un hueco en `email-policy.test.ts` que se cerró agregando casos `0`, `721`, `1.5`, `'48'`), `P5-email-closed-note`, `P2-24h-cutoff`, `P2-auto-cancel-email-reason`, `P2-support-whatsapp-hidden` y `P3-role-permissions`.
- **Justificación exacta de pruebas existentes modificadas (sección 5 — ninguna aserción se debilitó ni eliminó):**
  1. `apps/web/src/lib/server/scheduling/public/deposits.test.ts` (línea 113): el payload esperado de `save_deposit_policy` pasó de 11 claves (`min_payment_hours: 24, transfer_details: ''`) a 12 claves agregando `late_booking_payment_hours: null`, reflejando el nuevo campo P2 opcional.
  2. `apps/web/src/lib/server/scheduling/public/email-policy.test.ts` (líneas 57–64): el objeto devuelto por `loadPublicBookingPolicy` pasó de `{ requireEmail, reschedulePolicy }` a `{ requireEmail, reschedulePolicy, selfManagementCutoffHours }` (`null` y `48`), y se amplió la lista de filas mal formadas rechazadas por `loadAppointmentEmailPolicy` con `0`, `721`, `1.5` y `'48'`.
  3. `apps/web/src/lib/components/patients/PatientClinicalEntry.client.test.ts` (línea 67), `PatientProfileDialog.client.test.ts` (línea 35) y `PatientProfilePanel.client.test.ts` (línea 24): se agregó el nuevo booleano requerido `canManageDepositAutoCancelExemption` al fixture `PatientPermissions`, manteniendo intactas todas las aserciones originales (en `PatientProfilePanel.client.test.ts` se sumaron además 2 pruebas nuevas de P3 a las 10 existentes).
  4. `apps/web/src/routes/odonto/configuracion/senas/page.client.test.ts` (línea 123): se agregó `lateBookingPaymentHours: ''` al fixture `FormValues` de rechazo de guardado, manteniendo todas las aserciones previas y sumando pruebas de P2.
  5. En el resto de archivos de pruebas existentes tocados (`PublicBookingFlow.client.test.ts`, `PatientManagementPanel.client.test.ts`, `PublicAppointmentPage.client.test.ts`, `deposits.test.ts`, `appointment-email-content.test.ts`, `deposit-policy-form.test.ts`, `patient-management-page.test.ts`, `patient-management.test.ts`, `configuracion/correo/page.client.test.ts`, `senas/page.client.test.ts`), los cambios fueron exclusivamente **adiciones** de nuevos casos de prueba.

#### E. Revisión propia y hallazgos resueltos antes de certificar
1. **Revisión del diff local:** detectó que una escritura previa había reemplazado los 10 tests originales de `PatientProfilePanel.client.test.ts`; se restauraron desde `HEAD` y se anexaron los 2 casos P3 (`12/12`). También se resolvieron 5 advertencias `state_referenced_locally` de `svelte-check` en `odonto/configuracion/senas/+page.svelte` (`0` errores y `0` avisos).
2. **Corrida `level=sql` `46125788832` / `46126087761` (fallas de fixture en `entrega_natalia_lote2a.sql`):** las 173 migraciones y 125 suites previas pasaron de entrada; se completaron `industry`, `owner_id`, `reschedule_enabled`, comillado `$inner$` en 5 `throws_ok` y se sumaron 2 aserciones de aislamiento y consultorio restringido (`49/49` en `46126460278`).
3. **Corridas `level=full` `46126846152` y `46129131852` (hallazgos reales en E2E):**
   - `applyThemeInPage` dejaba `.ux-input` y `.ux-choice` a mitad de su transición CSS de 150 ms al medir contraste con `axe`; se cambió `entrega-natalia-lote2a.spec.ts` a `chooseTheme` + navegación `GET` limpia (`page.goto`), probando SSR oscuro real y evitando el reenvío de `POST` (`409`) al recargar `/odonto/configuracion/senas`.
   - En `320px`, el contrato `layoutIssues` detectó que un teléfono sin espacios (`+5493415550201`) se partía en 2 líneas en `PatientProfilePanel.svelte` al compartir fila con los 2 botones de icono; se corrigió con `flex-wrap` y grupo `shrink-0` para los botones.
4. **Hallazgo real detectado al inspeccionar visualmente las capturas de `46130189706` (`p5-turno-ventana-cerrada-dark-320.jpg`):** cuando un turno dentro de la ventana cerrada P5 tiene además una **seña pendiente**, `buildTurnWhatsAppNotices` devuelve `practiceWhatsApp: null` (para no duplicar la tarjeta de seña) y el bloque «Gestionar mi turno» terminaba ocultando el botón «Escribir al consultorio por WhatsApp». Se corrigió en `apps/web/src/lib/server/scheduling/public/patient-management-page.ts` usando `buildPracticeWhatsAppNotice(appointment, { created: false })` para `management.practiceWhatsApp`, se agregó prueba unitaria en `patient-management-page.test.ts` (`9/9`) y aserción E2E en `entrega-natalia-lote2a.spec.ts`, y se volvió a verificar completo en `46132461847` e inspeccionar visualmente las nuevas capturas.

#### F. Documentación al día (sección 6.4), búsqueda obligatoria y auditoría de secretos
- **Búsqueda obligatoria en todo el repositorio** (`.verification/entrega-natalia-implementacion/lote-2a/evidencia/busqueda-documental-lote2a.log`, `chmod 600`): términos `self_management`, `ventana de gestión`, `autogestión`, `cancelar o reprogramar`, `late_booking`, `plazo.*seña`, `cancelación automática`, `exento/a`, `seña impaga`, `72 y 24 horas`, `comprobante de su turno`, `SUPPORT_WHATSAPP` sobre `apps/web/src/`, `AGENTS.md`, `docs/architecture/`, `docs/plans/pendientes-vigentes.md`, `docs/ESTADO-VIGENTE.md` y `docs/plans/etapa-e-correo-autogestion.md`.
- **Archivos actualizados en el mismo cambio:** `docs/architecture/correos-al-paciente.md` (P5 y P2 en principios, tabla y pruebas), `docs/architecture/permisos-y-capacidades.md` (tabla de roles + sección Lote 2A P5/P2/P3), `docs/architecture/control-de-consumo.md` (0 correos nuevos, 0 subpedidos extra en ficha y salvaguarda 24 h de `expire_deposit_if_still_due`), `docs/plans/pendientes-vigentes.md`, `AGENTS.md`, `apps/web/src/routes/privacidad/+page.svelte` (agregado explícito «las cancelaciones» y fecha `2026-11-28`) y `docs/ESTADO-VIGENTE.md` (`codigo-distinto-de-produccion` exacto de 56 archivos). Se revisó `apps/web/src/routes/terminos/+page.svelte` sin contradicciones.
- **Verificación de secretos (`NUMERO_DE_SOPORTE`):** `0` coincidencias en todos los archivos nuevos y modificados del Lote 2A (`LOTE2A_CHANGED_FILES_HITS: 0`).

#### G. Verificación local y corridas secuenciales en GitHub CI (`Juan4787/cita-suite-verificacion`, rama `verify/entrega-natalia-lote-2a`)
- **Local (`pnpm verify:fast`, `.verification/entrega-natalia-implementacion/lote-2a/evidencia/verify-fast-local.log`):** aprobado (`0` errores y `0` avisos en `svelte-check`, `astro check`, `check:e2e`, `shared`, `scheduler`; `197/197` guardias Node, `11/11` scheduler, `2329/2329` servidor antes de la prueba extra de `patient-management-page.test.ts` → `2330/2330` en CI, `393/393` cliente).
- **Instantánea final certificada:** **`16493ccb4e57dc173442728f80d7127eb256f82b`** (árbol `447cc764…`, `sourceDigest: 515c7a2d…`, `1479` archivos). Todas las corridas ejecutadas **de a una por vez**:
  1. **`level=sql` — corrida `46126460278`** (`1624d4ac`, `3m48s`, verde): 173 migraciones, 126 suites SQL (incluyendo `entrega_natalia_lote2a.sql` **`49/49`**), concurrencia y generación reproducible de `packages/shared/src/database.types.ts` (`sha256: d5c255a84a432c2b5df9900e088b02ce70eb12a24975d4dbe9d38f8f4eb00e9e`, importado byte a byte en `main`). Evidencia: `.verification/entrega-natalia-implementacion/lote-2a/ci/sql-46126460278/`.
  2. **`level=full` — corrida `46132461847`** (`16493ccb`, `19m33s`, verde): 17/17 etapas en `status: 0` (`verify:fast` con `2330/2330` servidor, `393/393` cliente, `197/197` guardias, `11/11` scheduler; `1/1` LibreOffice; línea base Natalia; 173 migraciones + 126 suites SQL + concurrencia; `supabase:types --check` exacto `d5c255a8…`; Chromium dev **`87/87`**; demo **`3/3`**; reserva nativa Natalia). Evidencia: `.verification/entrega-natalia-implementacion/lote-2a/ci/full-46132461847/` (`834` archivos, `SHA-256 8cbdf52f…`).
  3. **`operation=artifact` — corrida `46134090247`** (`16493ccb`, `1m12s`, verde): artefacto **`15259336829`** (`cloudflare-staging-16493ccb4e57dc173442728f80d7127eb256f82b`, `6.946.335` bytes, `digest: sha256:c73ca79d55da72da5019733810efae75aa62490480e184a1f312d7308f699b09`, `bundleSha256: 8de425fe83b23552a75bb2d769a779ed5206a8f5db913e263250a03ca505375b`).
  4. **Chromium completo sobre artefacto exacto — corrida `46134233406`** (`browser_grep=.`, `artifact_run=46134090247`, `13m3s`, verde): **`87/87`** (`0` omitidas, `0` fallas, `0` inestables). Evidencia: `.verification/entrega-natalia-implementacion/lote-2a/ci/chromium-46134233406/` (`792` archivos, `SHA-256 0124e377…`).
  5. **Firefox completo sobre artefacto exacto — corrida `46135322214`** (`browser_grep=.`, `artifact_run=46134090247`, `21m46s`, verde): **`87/87`** (`0` omitidas, `0` fallas, `0` inestables). Evidencia: `.verification/entrega-natalia-implementacion/lote-2a/ci/firefox-46135322214/` (`785` archivos, `SHA-256 035d6fc9…`).
  6. **WebKit completo sobre artefacto exacto — corrida `46137063329`** (`browser_grep=.`, `artifact_run=46134090247`, `23m23s`, verde): **`85/87`** ejecutadas + `2` omisiones declaradas de WebKit en Linux (`DECLARED_SKIPS`), `0` fallas, `0` inestables. Evidencia: `.verification/entrega-natalia-implementacion/lote-2a/ci/webkit-46137063329/` (`814` archivos, `SHA-256 f057b72c…`).
- **Inspección visual de capturas:** revisadas visualmente las capturas de las 6 vistas (`p2-config-senas-acordeon`, `p2-p5-cita-suite-4d`, `p2-p5-natalia-4d`, `p3-ficha-paciente`, `p2-senas-sin-correo` y `p5-turno-ventana-cerrada`) en modo claro y oscuro, en `320px` y `1280px`, en Chromium, Firefox y WebKit: cero texto cortado, cero desbordes, cero problemas de contraste y botón «Escribir al consultorio por WhatsApp» verificado visible dentro de la ventana P5 incluso con seña pendiente.

#### H. Vuelta atrás válida y pasos pendientes tras la orden «publicalo»
- **Vuelta atrás válida documentada:** Worker `app` **`aaec6637-eb68-479f-b580-71e3a5068790`** (Lote 1, `268b3b1c`), compatible con la migración #173 (6 claves en `save_appointment_email_policy`, 11 claves en `save_deposit_policy`, 23 claves exactas en `appointment_reschedule_financial_terms`, sobrecarga de 6 argumentos en `private.deposit_schedule`, y columnas nuevas con default/null).

### 2026-11-28, 11:09–11:33 AR (14:09–14:33 UTC) — Lote 2A (P5, P2, P3 + migración #173): publicación en producción, comprobación en vivo con correo real de baja automática, limpieza y cierre

- **Autorización expresa de Juan:** 28 de noviembre de 2026, 11:09 AR (14:09 UTC): «publicalo».
- **Secuencia de publicación (sin secretos en salidas ni registros):**
  1. **Artefacto exacto descargado y validado:** `.verification/entrega-natalia-implementacion/lote-2a/artifact-46134090247` (`revision: 16493ccb4e57dc173442728f80d7127eb256f82b`, `filesCount: 242`, `bundleSha256: 8de425fe83b23552a75bb2d769a779ed5206a8f5db913e263250a03ca505375b`, permisos `700`/`600`).
  2. **Secreto de soporte en Cloudflare:** `SUPPORT_WHATSAPP_PHONE` cargado en Worker `app` desde `.env` local (`NUMERO_DE_SOPORTE`) sin imprimir dígitos (`28` secretos totales).
  3. **Ensayo y copia de respaldo:** `node scripts/rehearse-production-migrations.mjs` (`applied: 172, pending: 1, failures: 0`) y `node scripts/backup-production.mjs` → `/home/usuario/.local/share/cita-suite/backups/production-2026-11-28T14-12-19-883Z` (`129` tablas, `4.941` filas, `172` migraciones, `26` objetos de Storage, `objectFailures: 0`). Log: `.verification/entrega-natalia-implementacion/lote-2a/publicacion/01-rehearse-and-backup.log`.
  4. **Pausa de programador:** `node scripts/deploy-production-workers.mjs scheduler-without-crons` → versión `85d71332-a586-4a0a-a076-ecce938eef46` (`crons: []`).
  5. **Migración #173 aplicada:** `node scripts/apply-production-migrations.mjs /home/usuario/.local/share/cita-suite/backups/production-2026-11-28T14-12-19-883Z` → `20261128020000_entrega_natalia_lote2a.sql` (`sha256: 94128d9369ead979623f0dcf64057aa63ea19a9f06a83245cd49de207d9f04db`), `before: 172`, `after: 173`, `durationMs: 2482`, `finishedAt: 2026-11-28T14:16:00.782Z`. Log: `.verification/entrega-natalia-implementacion/lote-2a/publicacion/02-apply-migration.log`.
  6. **Despliegue de `app`, verificación y restauración del programador:**
     - `node scripts/deploy-production-workers.mjs app .verification/entrega-natalia-implementacion/lote-2a/artifact-46134090247` → Worker `app` versión **`0832777f-4aa0-4149-9e28-d5104aaaa57b`** (`revision: 16493ccb4e57dc173442728f80d7127eb256f82b`, `52` activos nuevos/modificados, startup `31 ms`).
     - `node scripts/verify-production-release.mjs .verification/entrega-natalia-implementacion/lote-2a/artifact-46134090247` → `at: 2026-11-28T14:16:53.428Z`, `clientFiles: 154` idénticos, `anonymousRelations: 78`, `exposed: []`, CSP exacta hacia `yjzferwuzbtgpmdnzlcb.supabase.co`, `app.cita-suite.com.ar` `301` y `workers.dev` `308`.
     - `node scripts/deploy-production-workers.mjs scheduler` → preflight `legacyEntrypointsDisabled: true`, `401`/`410`, versión **`d9d84086-ad05-41df-9e21-310d98e6ff2d`** con los 5 crons activos.
     - Ambos `/_app/version.json` (`app.cita-suite.com.ar` y `app.cita-suite.workers.dev`) devuelven `16493ccb4e57dc173442728f80d7127eb256f82b`. Log: `.verification/entrega-natalia-implementacion/lote-2a/publicacion/03-deploy-verify-scheduler.log`.
- **Comprobación en vivo en producción sobre «Dra. Natalia Frutos — PRUEBA» (`c121c69c-f90b-4248-89a9-cd6e5bed6163`, estado previo guardado en `prueba-config-antes.json`):**
  - **Hallazgo operativo constatado:** en producción `private.deposit_automation.enabled` estaba en `false` y ningún otro consultorio tenía filas en `public.deposit_policies` (`otherDepositPolicies: 0`). Se activó temporalmente sólo durante la comprobación en «Dra. Natalia Frutos — PRUEBA» y se restauró a `false` al cerrar. Al configurar a Natalia (luego del Lote 3) habrá que habilitar `private.deposit_automation.enabled = true`.
  - **P5 en vivo:** guardado `self_management_cutoff_hours = 48` en `/odonto/configuracion/correo`; en `/reservar/natalia-frutos-prueba` paso 5 a 4 días avisa límite de 48 h antes y a 1 día advierte que no se podrá cancelar ni reprogramar online; en `/turno/[token]` dentro de 48 h (turno `212dc8e1-9cfd-4312-94b1-489237ae5f65`, incluso con seña pendiente) oculta Cancelar y Reprogramar y muestra el aviso junto a **«Escribir al consultorio por WhatsApp»**; envío directo `POST ?/cancel` con revisión exacta rechazado por BD con HTTP `409` («Ya pasó el límite para cancelar o reprogramar este turno online…», estado `reserved` intacto) y `POST ?/confirm` dentro de las 48 h aceptado (`status = confirmed`). Evidencia: `live-lote2a-p5-post.json` y `p5-prod-turno-cerrado-390.png`.
  - **P2 en vivo + correo real de baja automática en `citasuite@gmail.com`:**
    - Configurada política `168h`/`48h`/`24h`, `auto_cancel_enabled = true`, `applies_to_manual = true` en `/odonto/configuracion/senas`; acordeón vivo verificado con los 3 ejemplos y botón **«¿Te quedan dudas?»** visible y operativo con el secreto `SUPPORT_WHATSAPP_PHONE` y mensaje prearmado con el nombre del consultorio (`p2-prod-config-senas-1280.png`, `p2-prod-config-senas-390.png`).
    - Paso 5 de reserva: turno a 4 días promete cancelación automática con fecha/hora límite exacta (`p2-p5-prod-step5-4d-390.png`); turno a 1 día informa vencimiento sin prometer cancelación automática (`p2-p5-prod-step5-1d-390.png`).
    - **Correo real de cancelación automática (`b8f688c7-6226-441a-92c6-14aa31001a2f`):** tras vencer la seña y correr `private.expire_deposit_if_still_due`, `booking_receipt` se descartó limpiamente (`discard_reason: "appointment_cancelled"`) y el cron de producción entregó `cancellation_receipt` (entrega `2cb84748-b942-458f-b1f1-dfefe7767d20`, confirmada `delivered` por webhook de Zoho a las `14:23:43 UTC`). Verificado vía Gmail CLI (ID **`1a2228a79e4b6d3a`**): en `INBOX` (`CATEGORY_UPDATES`, no spam), `SPF=pass`, `DKIM=pass`, `DMARC=pass`, sin `Reply-To`, con `List-Unsubscribe` + `List-Unsubscribe-Post`, cuerpo explícito («se canceló automáticamente porque no se registró la seña antes del sábado, 28 de noviembre a las 11:17»), botón «Reservar otro turno» (`HTTP 200`), botón «Escribir al consultorio por WhatsApp» y enlace de baja (`HTTP 200`). Captura HTML inspeccionada visualmente en `p2-email-autocancelacion-real.png` y recibo en `p2-gmail-autocancelacion.json`.
    - **Paciente sin correo (`f9839fba-8795-43e2-98f6-6f6a5796fff1`):** en `/odonto/senas` aparece en canceladas con el aviso **«Sin correo: avisar por WhatsApp»** y el botón **«Avisar a la persona»** (`p2-prod-senas-sin-correo-1280.png`).
  - **P3 en vivo:** sobre paciente `653366d0-0be3-4663-8eff-6d9e386737d1` (`/odonto/pacientes/...?tab=datos`), activada la marca «No cancelar sus turnos por seña impaga», persistida tras recarga con auditoría visible (`Último cambio: 28 de noviembre de 2026 a las 11:24 · citasuite+prueba-natalia-duena@gmail.com`) y entrada en «Últimos cambios» (`p3-prod-ficha-paciente-1280.png`); la seña pendiente del turno `629b2c0a-127d-40db-a71d-ae20e0c505d2` pasó a `auto_cancel = false` (`suppressed = true`), `private.expire_deposit_if_still_due` devolvió `false` en el borde vencido dejando el turno `reserved` y visible en `/odonto/senas` («Vencidas sin cancelar: decidir»).
- **Limpieza y control de sólo lectura sobre Natalia:**
  - «Dra. Natalia Frutos — PRUEBA» y `private.deposit_automation` limpiados y restaurados (`cleanup-lote2a-data.json`: `0` turnos, `0` pacientes, `0` señas/requisitos/eventos/políticas, `0` entregas/eventos/capacidades/tokens/intentos/reglas domingo, `self_management_cutoff_hours = null`, `depositAutomationEnabled = false`, `senderReady = true`).
  - Consultorio real de Natalia (`c488f625-cb9a-41ec-8526-b7ec03c4646b`, sólo lectura): `foto-natalia-post-lote2a.json` confirma **`0` diferencias de filas en las 78 tablas**, **19/20 secciones de configuración con SHA-256 bit a bit idéntico** al baseline `75bb96cd…`, y en la única sección con cambio de hash (`appointmentEmailPolicies`) la fila conserva `revision = 1` y `updated_at = 2026-11-06T07:39:13.738434+00:00` intactos cambiando exclusivamente por la nueva columna de esquema `self_management_cutoff_hours: null` de la migración #173 (nueva huella base: `b5d8ab13d808f622aa5d7457a24775ef79fc23f664492bf7c4483b6bc7bfcb43`). Turnero público (`turnero-natalia-post-lote2a.json`): **`24/24` controles aprobados**, `0` diferencias.
- **Evidencia privada (permisos 700/600):** `.verification/entrega-natalia-implementacion/lote-2a/evidencia/` (`prueba-config-antes.json`, `lote2a-live-ids.json`, `live-lote2a-p5-post.json`, `p2-gmail-autocancelacion.json`, `cleanup-lote2a-data.json`, `foto-natalia-post-lote2a.json`, `turnero-natalia-post-lote2a.json` y 8 capturas PNG inspeccionadas visualmente).
- **Cierre en Git:** instantánea publicada `16493ccb4e57dc173442728f80d7127eb256f82b` integrada en `main` (`a527626b`), cierre documentado en `9e8736fb` y sincronizado en `origin/main` con `node scripts/check-repo-sync.mjs` aprobado. **Lote 2A cerrado.**

### 2026-11-28, 11:55–19:15 AR (14:55–22:15 UTC) — Lote 2B (P1 y P4, migración #174): decisiones de producto, implementación, hallazgos corregidos y verificación completa pre-publicación

#### A. Arranque, alcance y decisiones de producto de Juan (28 de noviembre, 12:28 AR)
- **Orden de Juan:** 28 de noviembre de 2026, 11:55 AR («avanza con el Lote 2B (P1 y P4)»), sin iniciar Lote 3 y deteniéndose antes de publicar para esperar la orden expresa «publicalo» (sección 1.4).
- **Decisiones literales de producto sobre P4 cerradas por Juan (28 de noviembre, 12:28 AR; registradas también en sección 3 P4):**
  1. **Reprogramación hecha por el personal con menos horas que el corte de P4, o de un turno pasado, con la seña pagada:** la pantalla pregunta de forma obligatoria y sin opción marcada **«¿Quién pidió el cambio?»**. Si fue **«El paciente»**, la seña se pierde y se pide una nueva si corresponde. Si fue **«El consultorio o fuerza mayor»**, la seña queda a cuenta (con la nota de diferencia si cambió el monto). La respuesta queda registrada.
  2. **Reprogramar con las horas del corte o más:** la seña pagada cubre el horario nuevo sin pedir una segunda, aunque haya cambiado el monto, con la misma nota de diferencia que «Aplicar». Con P4 cargado, no se aplica `require_deposit_on_reschedule`.
  3. **Volver a cancelar a tiempo un turno con seña aplicada:** vuelve a cuenta el monto realmente pagado (`coalesce(actual_paid_amount, amount)`), sin inflar ni recortar y sin tope de reutilizaciones.
  4. **«Deshacer» sobre una seña aplicada:** el crédito vuelve a la ficha del paciente (`status = 'available'`), queda registrado quién lo hizo, y una misma seña a cuenta nunca puede quedar aplicada a dos turnos a la vez.

#### B. Decisiones técnicas, alternativas descartadas y compatibilidad de vuelta atrás (migración #174)
- **Migración #174:** `supabase/migrations/20261128030000_entrega_natalia_lote2b.sql` (100 % retrocompatible con el Worker vivo del Lote 2A `0832777f-4aa0-4149-9e28-d5104aaaa57b`):
  - **P1 — Aviso de seña por vencer (`deposit_expiring_reminder`) y registro de «Ya transferí»:**
    - `public.deposit_policies.expiring_reminder_hours` (`integer default 24`, valores válidos `null | 24 | 48`) y 7.º propósito `deposit_expiring_reminder` en `appointment_email_events` / `appointment_email_deliveries` / `plan_appointment_email_work` / `claim_appointment_email_batch`.
    - `plan_appointment_email_work` crea como máximo **1 aviso por requisito de seña** (clave idempotente por `deposit_requirement_id`) sólo cuando `due_at - expiring_reminder_hours <= now < due_at`, `created_at < due_at - expiring_reminder_hours`, la seña sigue `pending` y `patient_payment_notice_at is null`; si al reclamar se desactivó (`expiring_reminder_disabled`), el paciente registró «Ya transferí» (`payment_notice_recorded`), cambió de estado (`deposit_not_pending`) o se reprogramó (`superseded_schedule`), se descarta limpiamente.
    - Columnas de aviso en `public.appointment_deposits` (`patient_payment_notice_at`, `auto_cancel_suppressed_by_payment_notice`), con auditoría de «No llegó el pago» en `public.appointment_deposit_events` (`payment_notice_cleared`, `actor_id`).
    - RPC pública `public.report_appointment_deposit_payment(p_token, p_legacy)` (solo `service_role`, limitada por IP y por token en `consume_server_rate_limits`): idempotente (conserva la primera marca de tiempo), pausa la baja automática sin prórroga ni temporizador (verificado también en `expire_deposit_if_still_due` y `expire_unpaid_deposits`), descarta cualquier `deposit_expiring_reminder` pendiente y registra evento de seña.
    - RPC autenticada `public.clear_appointment_deposit_payment_notice(p_business_id, p_appointment_id, p_expected_revision)` (`owner`, `admin`, `reception` con OP02 triple): quita el aviso «No llegó el pago», devuelve el turno al circuito normal (decidir o baja automática si todavía corresponde) y audita al actor.
    - En `/turno/[token]` (`PublicAppointmentPage.svelte`): el botón «Ya transferí: enviar el comprobante» pide una confirmación breve en el lugar, ejecuta `?/report_deposit_payment` antes de abrir WhatsApp (con enlace de respaldo visible si el navegador bloquea la ventana emergente), conserva la tarjeta de seña arriba y quita toda frase de cancelación automática.
    - En `/odonto/senas`: nueva sección prioritaria **«Avisó que pagó: verificar»** (`payment_reported`), con tiempo transcurrido (`formatElapsed`), «Registrar pago» y «No llegó el pago»; alerta correspondiente en `/odonto/agenda`.
    - *Alternativa descartada:* dar una prórroga con temporizador al tocar «Ya transferí»; se descartó explícitamente por requisito del plan (sin prórroga ni temporizador, decide la secretaria).
  - **P4 — Seña a cuenta al reprogramar o cancelar y las 4 decisiones de Juan:**
    - `public.deposit_policies.deposit_credit_cutoff_hours` (`integer`, rango `1..720`, `null` = conserva comportamiento previo sin alterar consultorios existentes).
    - Tabla `public.patient_deposit_credits` (RLS sólo lectura para equipos autorizados; escritura exclusiva vía funciones de negocio) + columna calculada `public.patient_available_deposit_credits(public.patients)` para leer créditos en la misma consulta de ficha, lista de señas y detalle de turno (**0 subpedidos HTTP extra**).
    - Índice único parcial `appointment_deposits_unique_applied_credit` sobre `applied_credit_id where status = 'paid' and applied_credit_id is not null` + orden fijo de bloqueos (`patients` → `appointments` → `appointment_deposit_requirements` → `appointment_deposits` → `patient_deposit_credits`) garantizando que un mismo crédito nunca pueda quedar aplicado a dos turnos simultáneamente (decisión #4).
    - Columna `actual_paid_amount` + `amount_difference_note` en `appointment_deposits` y `patient_deposit_credits`: tanto «Aplicar» (`public.apply_patient_deposit_credit`) como la reprogramación a tiempo o por fuerza mayor arrastran el **monto realmente pagado** y generan la misma nota de diferencia (falta cobrar o saldo a favor) si cambió el importe del nuevo turno (decisiones #2 y #3).
    - «Deshacer» (`public.undo_appointment_deposit_resolution`): si la seña estaba cubierta por un crédito a cuenta, devuelve el crédito a `status = 'available'` en la ficha del paciente, registra `last_released_by` / `last_released_at` y audita en `audit_logs`, `appointment_deposit_events` y `patient_profile_change_events` (decisión #4).
    - Sobrecarga compatible de gestión del personal: se conserva `public.apply_staff_appointment_management` (11 parámetros) intacta para el Worker del Lote 2A, y se agrega `public.apply_staff_appointment_management_with_deposit_decision` (13 parámetros: `p_keep_deposit_as_credit`, `p_reschedule_requester`) delegando ambas a `private.apply_staff_appointment_management_core`. Al reprogramar un turno con `< cutoff` horas (o pasado) y seña pagada, exige `p_reschedule_requester` en `('patient', 'practice_or_force_majeure')` y rechaza con `APPOINTMENT_RESCHEDULE_REQUESTER_REQUIRED` si falta (decisión #1).
    - Compatibilidad estricta de contratos previos: `public.save_deposit_policy` acepta 11, 12 o 14 claves preservando campos omitidos; `private.appointment_reschedule_financial_terms` mantiene exactamente **23 claves JSON**.
    - `private.appointment_management_snapshot` expone `cancellation_deposit_outcome` para que `cancellation_receipt` y `/turno/[token]` informen al paciente si la seña realmente pagada quedó a cuenta (a tiempo o por fuerza mayor) o se perdió.
    - En `/odonto/configuracion/correo`, cuando `deposit_credit_cutoff_hours` está cargado, «Seña al reprogramar» informa la regla horaria vigente con enlace directo a `/odonto/configuracion/senas` y conserva campos ocultos para no romper el guardado.

#### C. Ciclo TDD (rojo → verde → break-proof) y justificación exacta de pruebas existentes modificadas
- **TDD Rojo (antes de implementar):**
  - Servidor (`.verification/entrega-natalia-implementacion/lote-2b/evidencia/tdd-red-server.log`): `9/9` pruebas fallidas en `lote2b-p1-p4.test.ts`.
  - Cliente (`.verification/entrega-natalia-implementacion/lote-2b/evidencia/tdd-red-client.log`): `5/5` pruebas fallidas en `Lote2B.client.test.ts`.
- **TDD Verde (`.verification/entrega-natalia-implementacion/lote-2b/evidencia/tdd-green.log`):**
  - `apps/web/src/lib/server/scheduling/public/lote2b-p1-p4.test.ts`: **`9/9`** aprobadas.
  - `apps/web/src/lib/components/appointments/Lote2B.client.test.ts`: **`7/7`** aprobadas (ampliada con confirmación de «Ya transferí» en `PublicAppointmentPage` y pregunta obligatoria sin opción premarcada «¿Quién pidió el cambio?» en `/odonto/turnos/[appointmentId]`).
  - Suites existentes afectadas aprobadas (`deposits.test.ts` x2, `senas.server.test.ts`, `email-policy.test.ts`, `public-booking-page.test.ts`, `agenda-day.server.test.ts`, `patient-detail.test.ts`, `turno/[token]/page.client.test.ts` `64/64`, `configuracion/senas/page.client.test.ts` `10/10`).
- **Break-Proof (`.verification/entrega-natalia-implementacion/lote-2b/evidencia/tdd-breakproof.log`):**
  - **`7/7` mutaciones deliberadas detectadas y restauradas limpiamente:** `M1` (omitir ancla `#sena-del-turno` en botón «Pagar la seña y avisar»), `M2` (ignorar `patient_payment_notice_at` al clasificar `/odonto/senas`), `M3` (no validar `expiring_reminder_hours`), `M4` (omitir `cancellation_deposit_outcome` en `cancellation_receipt`), `M5` (ignorar `depositCreditCutoffHours` en `bookingReschedulePolicyNotice`), `M6` (premarcar `patient` en «¿Quién pidió el cambio?» dentro del `$effect`), `M7` (ocultar la casilla `keep_deposit_as_credit` en `StaffCancelPanel`).
- **Justificación exacta de pruebas existentes modificadas (sección 5 — ninguna aserción debilitada ni eliminada):**
  1. `apps/web/src/lib/scheduling/deposits.test.ts` (línea 275): `DEPOSIT_SECTIONS` ahora encabeza la lista con `'Avisó que pagó: verificar'` (`payment_reported`), requerido por P1; el resto de secciones permanece intacto.
  2. `apps/web/src/lib/server/scheduling/public/deposits.test.ts` (línea 113): el payload esperado de `save_deposit_policy` pasa de 12 a 14 claves sumando `expiring_reminder_hours: 24` y `deposit_credit_cutoff_hours: null`.
  3. `apps/web/src/routes/odonto/senas/senas.server.test.ts` (línea 144): `sections` ahora comienza con `'payment_reported'` en el índice `0`, desplazando `'to_request'` y `'due_soon'` a los índices `1` y `2` sin eliminar ninguna comprobación.
  4. `apps/web/src/routes/turno/[token]/page.client.test.ts` (líneas 1229, 1242, 1260): en estado pendiente, «Ya transferí: enviar el comprobante» pasa de enlace directo a botón que pide confirmación breve antes de registrar el aviso y abrir WhatsApp (P1); el test de enlace WhatsApp Web verifica `'Enviar comprobante por WhatsApp'` cuando ya hay aviso registrado y `'Voy a pagar la seña más adelante'` cuando está pendiente.
  5. `apps/web/e2e/appointment-deposits.spec.ts` (línea 122): el selector cambia de `getByRole('link', { name: 'Ya transferí: enviar el comprobante', exact: true })` a `getByRole('button', { name: 'Ya transferí: enviar el comprobante', exact: true })` para reflejar el nuevo botón con confirmación de P1.

#### D. Documentación al día (sección 6.4), búsqueda obligatoria y auditoría de secretos
- **Búsqueda obligatoria en todo el repositorio** (`.verification/entrega-natalia-implementacion/lote-2b/evidencia/busqueda-documental-lote2b.log`, `chmod 600`): verificadas todas las referencias a correos, permisos, consumo, privacidad, términos, «Ya transferí» y señas a cuenta; **`LOTE2B_CHANGED_FILES_SUPPORT_HITS: 0`** (cero secretos o teléfonos en archivos cambiados).
- **Archivos actualizados en el mismo cambio:** `docs/architecture/correos-al-paciente.md` (7.º propósito `deposit_expiring_reminder`, registro de «Ya transferí», `cancellation_deposit_outcome` de P4 y suites), `docs/architecture/permisos-y-capacidades.md` (tabla completa del Lote 2B con los 5 roles y RPCs), `docs/architecture/control-de-consumo.md` (impacto explícito de `deposit_expiring_reminder` en crédito de Zoho y cupo diario, 0 subpedidos extra y límites de tasa de «Ya transferí»), `apps/web/src/routes/privacidad/+page.svelte` (incorporado «los avisos de vencimiento de seña»; revisado `terminos/+page.svelte` sin contradicciones), `AGENTS.md` y `docs/plans/pendientes-vigentes.md`.

#### E. Revisión propia y hallazgos reales resueltos antes de certificar
1. **Compilación local (`verify:fast`):**
   - `odonto/turnos/[appointmentId]/+page.server.ts`: proyectado `patientSummary` excluyendo la columna calculada `patient_available_deposit_credits` (ya normalizada en `availableDepositCredits`) para evitar doble serialización y mantener `svelte-check` en `0` errores / `0` avisos sin tocar fixtures existentes.
   - `odonto/configuracion/correo/+page.server.ts`: extraído `loadDepositCreditCutoffHours` defensivo (dato informativo secundario; nunca provoca HTTP 503 si falla la lectura de política de señas).
2. **Corridas `level=sql` (`46165543779`–`46167697610` → verde en `46173476940`):**
   - `appointment_deposits_applied_credit_pair_check`: compatibilizado con `ON DELETE SET NULL` sobre `patient_deposit_credits` (`applied_credit_id is null or applied_credit_amount is not null`) + rango positivo.
   - `appointment_deposit_requirements.created_at`: asignado explícitamente con `clock_timestamp()` (`v_now`) en `synchronize_deposit_requirement` y en las inserciones de reprogramación para que `r.created_at >= v_enabled_at` no falle cuando la activación del productor ocurrió en la misma transacción (`stamp_email_producer_activation` usa `clock_timestamp()`).
   - Unificación de motivos de descarte de `deposit_expiring_reminder` entre SQL, servidor y documentación: `payment_notice_recorded` y `expiring_reminder_disabled`.
   - Corrección real de reprogramación tardía con `late_booking_payment_hours`: en `apply_patient_appointment_management` (migración #174), las 21 claves fijas de términos financieros se comparan estrictamente y sólo se tolera un corrimiento horario positivo acotado (`[0, +15 minutos]`) sobre `due_at`/`request_from` cuando `late_booking_payment_hours is not null`, evitando falsos `APPOINTMENT_FINANCIAL_TERMS_CHANGED` entre la vista previa y la confirmación.
   - `public.consume_server_rate_limits` endurecida a `set search_path = pg_catalog, pg_temp` (detectado por `security_definer_resolution.sql`, `23/23`).
   - **Corrección de carrera preexistente en arnés de pruebas (`supabase/tests/run_patient_management_concurrency.sh`):** la función `race()` lanzaba en segundo plano la redirección a `holder.log` sin truncarlo antes en el proceso padre, por lo que `wait_marker` podía leer el marcador `PATIENT_HOLDER_READY` de la carrera previa antes de que el hijo truncara el archivo; se agregó truncado sincrónico `: >"$task_directory/holder.log"` y `: >"$task_directory/other.log"` antes del `fork`.
3. **Maquetado `320px` (`46174065814` → verde en `46176092126`):** `layoutIssues` detectó dos `split-quantity` en `320px` (`"48 horas)."` y `"$ 10.000 d"`); resuelto con espacios no separables (`&nbsp;` / `$\u00a0`) en `odonto/configuracion/correo/+page.svelte`, `odonto/configuracion/senas/+page.svelte` y `odonto/turnos/[appointmentId]/+page.svelte`.
4. **Hallazgo real de UX detectado al inspeccionar visualmente las 32 capturas de `46176092126` (`p4-senas-aplicar`):**
   - Antes de tocar **«Aplicar»**, el recuadro de seña a cuenta disponible en `/odonto/senas` y `/odonto/turnos/[appointmentId]` invocaba `describeCreditDifference(..., 'credit_applied')` y mostraba en tiempo pasado *«Se aplicó la seña a cuenta de $ 40.000. Falta cobrar $ 10.000 de diferencia.»*, pudiendo confundir a la secretaria y hacerle omitir el clic en «Aplicar».
   - Corregido incorporando el contexto `'preview'` en `describeCreditDifference` (*«Si la aplicás, falta cobrar $ 10.000 de diferencia.»* / *«Si la aplicás, queda $ … de saldo a favor.»*), alineados todos los botones móviles (`w-full sm:w-auto`) en `/odonto/senas/+page.svelte`, agregadas 2 pruebas unitarias en `deposits.test.ts` y aserciones negativas contra regresiones en `Lote2B.client.test.ts` y `entrega-natalia-lote2b.spec.ts`.
5. **Carrera de navegación E2E en Firefox (`46184840670` → `87/88`, única falla en `health.assertAndAttach`):**
   - En `entrega-natalia-lote2b.spec.ts`, tras enviar `use:enhance` (`?/report_deposit_payment` y `?/update_status`), el test llamaba `page.goto(...)` antes de que concluyera la invalidación `GET __data.json` de SvelteKit; Firefox abortaba el `fetch` en vuelo y SvelteKit registraba `handleError(TypeError)` (`JSHandle@object`), con `failedResponses: []` y `networkFailures: []`.
   - Corregido exclusivamente en `apps/web/e2e/entrega-natalia-lote2b.spec.ts` (esperas explícitas de `GET __data.json` en `use:enhance`, `waitForEvent('load')` + `networkidle` en formularios HTML `POST`, y `/slots` al abrir «Reprogramar»), verificado primero en diagnósticos dirigidos Firefox (`46187548660`, `3m13s`) y WebKit (`46187898547`, `4m3s`) y luego en la batería certificadora completa.

#### F. Verificación local y corridas secuenciales en GitHub CI (`Juan4787/cita-suite-verificacion`, rama `verify/entrega-natalia-lote-2b`)
- **Local (`pnpm verify:fast`, `.verification/entrega-natalia-implementacion/lote-2b/evidencia/verify-fast-local.log`, `chmod 600`):** aprobado al 100 % tras el ajuste visual (`0` errores y `0` avisos en `svelte-check`, `astro check`, `check:e2e`, `shared` y `scheduler`; `197/197` guardias Node, `11/11` scheduler, `2341/2341` servidor en `257` archivos, `400/400` cliente en `52` archivos).
- **Instantánea final certificada:** **`a356a561975974a3d6578aa3d3dab4619165b54c`** (árbol `8845ae0f…`, `sourceDigest: 0dcae770…`, `1484` archivos). Todas las corridas ejecutadas **de a una por vez**:
  1. **`level=sql` — corrida `46173476940`** (`a78e32a8`, migración #174 y `database.types.ts` idénticos a `a356a561`, `3m54s`, verde): 174 migraciones, 127 suites SQL (incluyendo `entrega_natalia_lote2b.sql` **`49/49`** y `security_definer_resolution.sql` **`23/23`**), concurrencia completa y generación reproducible de `packages/shared/src/database.types.ts` (`sha256: a9ad739bdcba60e6d0103593888863e466c3fdfd689664ca429647c73ad9db58`, importado byte a byte en `main`). Evidencia: `.verification/entrega-natalia-implementacion/lote-2b/ci/sql-46173476940/` (`4` archivos, `SHA-256 ef65c470…`).
  2. **`operation=artifact` — corrida `46187418506`** (`a356a561`, `1m20s`, verde): artefacto **`15279963543`** (`cloudflare-staging-a356a561975974a3d6578aa3d3dab4619165b54c`, `7.005.718` bytes, `digest: sha256:0a4dffe7bbbf07bd8792ea6726c94c775f1efb1951d31f1b7184992e0fc9156e`, `242` archivos, `_worker.js` SHA-256 **`830b9c17608f8b11fbd9ca6bc1a15e0faf3966c01b4769c1b4670f12f64826a5`**). Descargado en `.verification/entrega-natalia-implementacion/lote-2b/artifact-46187418506/`.
  3. **`level=full` — corrida `46188337082`** (`a356a561`, `20m13s`, verde): **`17/17`** etapas en `status: 0` (`verify:fast` completo, `1/1` LibreOffice, línea base Natalia, 174 migraciones + 127 suites SQL + concurrencia, `supabase:types --check` exacto `a9ad739b…`, Chromium dev **`88/88`**, demo y reserva nativa Natalia). Evidencia: `.verification/entrega-natalia-implementacion/lote-2b/ci/full-46188337082/` (`868` archivos, `SHA-256 142dd3fc…`).
  4. **Chromium completo sobre artefacto exacto — corrida `46190191076`** (`browser_grep=.`, `artifact_run=46187418506`, `14m2s`, verde): **`88/88`** (`0` omitidas, `0` fallas, `0` inestables). Evidencia: `.verification/entrega-natalia-implementacion/lote-2b/ci/chromium-46190191076/` (`824` archivos, `SHA-256 405f9aba…`).
  5. **Firefox completo sobre artefacto exacto — corrida `46191501427`** (`browser_grep=.`, `artifact_run=46187418506`, `20m39s`, verde): **`88/88`** (`0` omitidas, `0` fallas, `0` inestables). Evidencia: `.verification/entrega-natalia-implementacion/lote-2b/ci/firefox-46191501427/` (`823` archivos, `SHA-256 b1214c11…`).
  6. **WebKit completo sobre artefacto exacto — corrida `46193354329`** (`browser_grep=.`, `artifact_run=46187418506`, `23m4s`, verde): **`86/88`** ejecutadas + `2` omisiones declaradas de WebKit en Linux (`DECLARED_SKIPS`), `0` fallas, `0` inestables. Evidencia: `.verification/entrega-natalia-implementacion/lote-2b/ci/webkit-46193354329/` (`847` archivos, `SHA-256 fc56bad2…`).
- **Inspección visual de capturas:** revisadas visualmente todas las 8 vistas del Lote 2B (`lote2b-config-senas`, `lote2b-config-correo`, `p1-turno-confirmacion`, `p1-turno-aviso-registrado`, `p1-senas-aviso-pago`, `p4-ficha-sena-a-cuenta`, `p4-senas-aplicar`, `p4-turno-decision-y-fuerza-mayor`) en claro y oscuro, `320px` y `1280px`, en Chromium, Firefox y WebKit: cero texto cortado, cero desbordes, cero fallas de contraste, texto previo a «Aplicar» corregido (*«Si la aplicás, falta cobrar $ 10.000 de diferencia.»*) y botones móviles de `/odonto/senas` alineados al 100 % del ancho.

#### G. Vuelta atrás válida y publicación + comprobación en vivo en producción (28 de noviembre de 2026, 19:24–20:03 AR / 22:24–23:03 UTC)
- **Orden expresa de Juan:** «publicalo» (28 de noviembre, 19:24 AR).
- **Vuelta atrás válida:** Worker `app` **`0832777f-4aa0-4149-9e28-d5104aaaa57b`** (Lote 2A, `16493ccb`), 100 % compatible con la migración #174 (`save_deposit_policy` acepta 11/12/14 claves, `apply_staff_appointment_management` de 11 argumentos preservada intacta, `appointment_reschedule_financial_terms` mantiene exactamente 23 claves JSON, y columnas/tabla nuevas son aditivas).
- **Secuencia de publicación ejecutada sin incidentes (`.verification/entrega-natalia-implementacion/lote-2b/publicacion/`):**
  1. **Ensayo de migración (`01-rehearse-and-backup.log`):** `node scripts/rehearse-production-migrations.mjs` → `applied: 173`, `pending: 1`, `failures: 0`.
  2. **Respaldo completo previo:** `/home/usuario/.local/share/cita-suite/backups/production-2026-11-28T22-26-22-980Z` (`129` tablas, `4.966` filas, `173` migraciones, `26` objetos en Storage, `objectFailures: 0`, `144,6 s`).
  3. **Pausa del scheduler (`02-apply-migration.log`):** `scheduler-without-crons` → versión **`0d7d440a-7902-4525-910f-a83f1bc80208`**.
  4. **Migración #174 aplicada (`02-apply-migration.log`):** `20261128030000_entrega_natalia_lote2b.sql` (`sha256: e90b8e25a084c99bf61d689aff08f3b2ac50abfb92e2689e8fd0f15fec4502c6`), `before: 173` → `after: 174`, `durationMs: 6666`, `finishedAt: 2026-11-28T22:30:00.654Z`.
  5. **Despliegue de Worker `app` desde el artefacto exacto `46187418506` (`03-deploy-verify-scheduler.log`):** versión **`e6057161-9ab5-4363-80f0-d499c760ee11`** (`revision: a356a561975974a3d6578aa3d3dab4619165b54c`, `51` archivos nuevos/modificados, arranque `19 ms`).
  6. **Verificación de publicación (`verify-production-release.mjs`):** `at: 2026-11-28T22:30:46.580Z`, `clientFiles: 154`, `anonymousRelations: 79`, `exposed: []`, CSP exacta sobre `yjzferwuzbtgpmdnzlcb.supabase.co`, redirecciones `301`/`308` verificadas.
  7. **Restauración de `cita-suite-scheduler` (`03-deploy-verify-scheduler.log`):** preflight `legacyEntrypointsDisabled: true` (`401`/`410`), versión **`e34278da-9a8e-45a8-b28f-11fe7a92ea6e`** con los 5 crons activos. Ambos `/_app/version.json` (`app.cita-suite.com.ar` y `app.cita-suite.workers.dev`) devuelven `{"version":"a356a561975974a3d6578aa3d3dab4619165b54c"}`.
- **Comprobación en vivo sobre «Dra. Natalia Frutos — PRUEBA» (`c121c69c-f90b-4248-89a9-cd6e5bed6163`, evidencia en `.verification/entrega-natalia-implementacion/lote-2b/evidencia/`):**
  - Foto previa de configuración guardada en `prueba-config-antes.json` (`otherDepositPolicies: []`, `depositAutomation.enabled: false`). Activación temporal de `private.deposit_automation.enabled = true` únicamente con política de prueba y `0` políticas en otros consultorios.
  - **P1 comprobado en vivo (`live-lote2b-phase1.json`, `live-part2.log`):** guardado `expiring_reminder_hours = 24` en `/odonto/configuracion/senas`; confirmación breve en el lugar de «Ya transferí» en `/turno/[token]` (`p1-prod-turno-confirmacion-390.png`), registro de `patient_payment_notice_at` (`p1-prod-turno-aviso-390.png`) pausando la baja automática sin prórroga ni temporizador (verificado con `expire_deposit_if_still_due = false` en `ROLLBACK`); alerta visible en `/odonto/agenda` y sección prioritaria **«Avisó que pagó: verificar»** en `/odonto/senas` (`p1-prod-senas-aviso-1280.png`); botón **«No llegó el pago»** auditado en `appointment_deposit_events` (`payment_notice_cleared` con `actor_id` de la dueña).
  - **P4 comprobado en vivo (`live-lote2b-phase1.json`, `live-part2.log`):** guardado `deposit_credit_cutoff_hours = 48` en `/odonto/configuracion/senas` (`lote2b-prod-config-senas-1280.png`) y regla de 48 h con enlace visible en `/odonto/configuracion/correo` (`lote2b-prod-config-correo-1280.png`); confirmación de seña de `$ 40.000` y cancelación a tiempo (`>= 48 h`) generando seña a cuenta visible en la ficha del paciente (`p4-prod-ficha-credito-1280.png`); tras subir la política a `$ 50.000`, vista previa exacta en `/odonto/senas` (*«Si la aplicás, falta cobrar $ 10.000 de diferencia.»*, `p4-prod-senas-aplicar-1280.png`); **«Aplicar»** y **«Deshacer»** devolviendo el crédito a `available` con `last_released_by` auditado; al reaplicar y abrir un turno dentro de las 48 h, pregunta obligatoria **«¿Quién pidió el cambio?»** sin opción marcada por defecto (`p4-prod-turno-decision-1280.png`) y cancelación por fuerza mayor devolviendo a cuenta el monto realmente pagado (**`$ 40.000`**, `reason = 'force_majeure'`).
  - **Inspección visual de las 8 capturas en vivo de producción:** todas revisadas visualmente sin textos cortados, desbordes ni errores de redacción.
  - **Correos reales salidos por cron productivo, confirmados `delivered` por webhook de Zoho y revisados en la bandeja de `citasuite@gmail.com` (`live-phase2.log`, `gmail-*.json` y 3 capturas visuales `p1-email-sena-por-vencer-real.png`, `p4-email-cancelacion-a-tiempo-real.png`, `p4-email-cancelacion-fuerza-mayor-real.png`, remitente `turnos@prueba-correo.cita-suite.com.ar` → `citasuite@gmail.com`):**
    - `deposit_expiring_reminder` (P1, turno `b620eab7…`): entrega Zoho **`77bc2482-7261-499d-8486-355cca7c86d2`**, **Gmail ID `1a22454323f649a8`** (`INBOX`, `CATEGORY_UPDATES`, cero spam; `SPF=pass`, `DKIM=pass`, `DMARC=pass`, sin `Reply-To`; asunto *«Tu seña está por vencer: turno del miércoles, 02 de diciembre a las 19:40»*, monto `$ 40.000`, fecha/hora límite, datos de transferencia, botón principal **«Pagar la seña y avisar»** con ancla `#sena-del-turno`, Reprogramar, Cancelar, calendario, mapa y baja).
    - `cancellation_receipt` (P4 cancelación a tiempo `>= 48 h`, turno `bc805dd0…`): entrega Zoho **`2f59e3bc-2e7a-4291-91be-b797a8550b89`**, **Gmail ID `1a22458c31127d4c`** (`INBOX`, clasificado por Gmail en `CATEGORY_PROMOTIONS`, cero spam; `SPF=pass`, `DKIM=pass`, `DMARC=pass`, sin `Reply-To`; texto literal *«Tu seña de $ 40.000 quedó a cuenta para un próximo turno.»*, botón **«Reservar otro turno»** verificado `HTTP 200`, pie sin respuestas y baja).
    - `cancellation_receipt` (P4 fuerza mayor `< 48 h`, turno `b3fee5e1…`): entrega Zoho **`bd58f100-569a-4e65-acc1-2f08c2c2fe51`**, **Gmail ID `1a22458c6d22c092`** (`INBOX`, `CATEGORY_UPDATES`, cero spam; `SPF=pass`, `DKIM=pass`, `DMARC=pass`, sin `Reply-To`; texto literal *«Tu seña de $ 40.000 quedó a cuenta para un próximo turno por excepción del consultorio.»*, botón **«Reservar otro turno»** `HTTP 200`, pie sin respuestas y baja).
    - Las 3 capturas renderizadas del HTML real recibido en Gmail fueron revisadas visualmente sin errores de maquetado ni texto cortado.
  - **Limpieza completa del consultorio de prueba (`cleanup-lote2b-data.json`, `2026-11-28T22:54:37Z`):** `appointments: 0`, `patients: 0`, `deposits: 0`, `depositRequirements: 0`, `depositEvents: 0`, `depositCredits: 0`, `depositPolicies: 0`, `otherDepositPolicies: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `depositAutomationEnabled: false`, `senderReady: true`.
- **Comprobación de sólo lectura del consultorio real de Natalia (`c488f625-cb9a-41ec-8526-b7ec03c4646b`):**
  - `foto-natalia-post-lote2b.json`: huella de configuración **`b5d8ab13d808f622aa5d7457a24775ef79fc23f664492bf7c4483b6bc7bfcb43`** **100 % idéntica** a la foto post-Lote 2A (`0` diferencias de filas en las 78 tablas existentes, `0` diferencias en las 28 secciones de configuración, `extraCounts` idénticos) y consulta explícita de sólo lectura confirmando `0` filas en la nueva 79.ª tabla `public.patient_deposit_credits` (`deposit_policies: 0`, `appointment_deposits: 0`).
  - `turnero-natalia-post-lote2b.json`: **`24/24`** controles aprobados (`ok: true`, `mismatches: []`, presencial 8 días `2026-11-30`..`2026-12-10` en `[1, 2, 3, 4]`, online 2 días `2026-12-02`..`2026-12-09` en `[3]`).
- **Cierre en Git:** instantánea publicada `a356a561` integrada en `main` (`2216d95b`), documentación actualizada, `origin/main` sincronizado y `node scripts/check-repo-sync.mjs` aprobado. **Lote 2B cerrado; detenido antes del Lote 3 (P8) hasta autorización de Juan.**

### 2026-11-28 / 2026-11-29 — Lote 3 (P8: precio con obra social y particular, migración #175): implementación, verificación integral en 3 navegadores y parada previa a publicación

#### A. Alcance ejecutado (autorizado por Juan el 28 de noviembre, 21:32 AR — «avanza»)
- **P8 — Segundo importe opcional «con obra social» por prestación:**
  - En la carga de aranceles por profesional y prestación (`PricePolicyEditor.svelte` y `pricing.ts`), cada prestación admite un segundo importe opcional **«con obra social»** (importe adicional a la orden; `0` es un valor válido distinto de vacío/`null`), que comparte mes de referencia, porcentaje mensual, cambios puntuales o «desde este mes en adelante» y unidad de redondeo (`1`, `100`, `500`, `1000`) con el importe particular.
  - Cuando existe el segundo importe, se muestra como **«Con obra social: orden + $X · Particular: $Y»** (en tarjetas estrechas o comparaciones de reprogramación, dos líneas apiladas sin separador colgante); cuando falta, todo sigue exactamente igual con un único importe.
  - Cobertura de punta a punta: reserva pública (pasos 1, 4 y 5), `/turno/[token]`, `/gestion/[token]`, `/embed/v1/[key]/turno/[token]`, detalle del turno en `/odonto/turnos/[appointmentId]`, solapa Servicios del profesional (`currentPriceLabels`), comprobante PDF (`comprobante.pdf`), correos activos no cancelados (`booking_receipt`, `reschedule_receipt`, `deposit_request`, `deposit_expiring_reminder`, `reminder_72h`, `reminder_24h` — omitiendo nombre de prestación/profesional por privacidad clínica y omitido en `cancellation_receipt` y turnos sin arancel), exportación Excel del consultorio (hoja `Turnos` con columnas **`Arancel particular`** y **`Arancel con obra social`**), e historial de aranceles (`service_price_policy_versions.configuration`) y foto del turno (`appointments.price_quote_snapshot`).
  - **Coherencia con P6:** la leyenda de valores estimados usa plural cuando hay dos importes ajustados, singular con un importe ajustado, y se omite cuando `adjusted = false`.
  - **Seña por porcentaje:** sigue calculándose sobre el importe **particular** (`amount`), con aclaración explícita en `/odonto/configuracion/senas`.
  - **Reprogramación de paciente y del personal:** compara ambos importes antes de confirmar, actualiza `appointments.price_quote_snapshot` de forma atómica al confirmar, y rechaza reprogramaciones desactualizadas del paciente con `PRICE_QUOTE_CHANGED` si cambió cualquiera de los dos importes entre la vista previa y la confirmación.

#### B. Decisiones técnicas, alternativas descartadas y compatibilidad de vuelta atrás (migración #175)
- **Migración #175:** `supabase/migrations/20261128040000_entrega_natalia_lote3.sql` (100 % aditiva y retrocompatible con el Worker vivo del Lote 2B `e6057161-9ab5-4363-80f0-d499c760ee11`):
  - Extiende el cálculo de cotización en `private.quote_service_price_policy` para emitir `insurance_amount` (`integer | null`, opcional dentro del mismo contrato JSON de `service_price_policy_versions.configuration` y `appointments.price_quote_snapshot`), preservando sin cambios todas las claves previas (`amount`, `currency`, `adjusted`, `base_month`, `quote_month`, etc.).
  - Agrega sobrecarga aditiva `public.apply_patient_appointment_management_with_price` (con `p_expected_price_quote_hash`) dejando intacta `public.apply_patient_appointment_management` para el Worker del Lote 2B y conservando idempotencia + recuperación vía `public.recover_patient_appointment_management`.
  - Agrega RPC autenticada `public.get_staff_service_price_quote` (`owner`, `admin`, `reception`, `professional`, `security definer`, `set search_path = pg_catalog, pg_temp`, **`VOLATILE`** para compatibilidad con `FOR SHARE` de `private.business_operation_actor` bajo PostgREST) llamada en paralelo desde `/odonto/turnos/[appointmentId]/slots/+server.ts`.
  - Actualiza `private.apply_staff_appointment_management_core` para recalcular y persistir `appointments.price_quote_snapshot` al reprogramar, y extiende la consulta de exportación de pacientes (`public.export_practice_patients_dataset`) con `quoted_particular_amount` y `quoted_insurance_amount`.
  - *Alternativa descartada:* crear una segunda política independiente de aranceles por obra social o cambiar el formato de `appointments.price_quote_snapshot` rompiendo claves previas; se descartó porque compartir la misma política de meses/porcentajes/redondeo y sumar `insurance_amount` opcional en el mismo JSON es mucho más simple de mantener, garantiza atomicidad en el historial y preserva compatibilidad total de vuelta atrás.

#### C. Ciclo TDD (rojo → verde → break-proof) y justificación exacta de pruebas existentes modificadas
- **TDD Rojo (antes de implementar):**
  - Servidor (`.verification/entrega-natalia-implementacion/lote-3/evidencia/tdd-red-server.log`): `7/7` pruebas fallidas en `lote3-p8.test.ts`.
  - Cliente (`.verification/entrega-natalia-implementacion/lote-3/evidencia/tdd-red-client.log`): `5/5` pruebas fallidas en `Lote3P8.client.test.ts`.
- **TDD Verde (`.verification/entrega-natalia-implementacion/lote-3/evidencia/tdd-green.log`):**
  - `apps/web/src/lib/server/scheduling/public/lote3-p8.test.ts`: **`7/7`** aprobadas.
  - `apps/web/src/lib/booking/Lote3P8.client.test.ts`: **`5/5`** aprobadas.
  - Suites relacionadas locales aprobadas (`55/55` servidor + `16/16` cliente + `7/7` `agenda/page.client.test.ts`).
- **Break-Proof (`.verification/entrega-natalia-implementacion/lote-3/evidencia/tdd-breakproof.log`):**
  - **`6/6` mutaciones deliberadas detectadas y restauradas limpiamente con SHA-256 verificado antes y después:** `M1` (`formatQuotedPriceSummary` ignora `insurance_amount`), `M2` (`quotedPriceEstimateNotice` ignora plural en cotización dual), `M3` (`comparePriceQuotes` ignora `insuranceChanged`), `M4` (`appointment-email-content` omite bloque de arancel), `M5` (`workbook` omite columna `Arancel con obra social`), `M6` (`PatientManagementPanel` omite `reschedule_price_quote_hash`).
- **Justificación exacta de pruebas/fixtures existentes modificados (sección 5 — ninguna aserción debilitada ni eliminada):**
  1. `apps/web/src/lib/patient-export/test-fixtures.ts` (líneas 116–117): agrega `quoted_particular_amount: null` y `quoted_insurance_amount: null` a la fila de turno del fixture para cumplir el nuevo contrato de exportación de 17 columnas.
  2. `apps/web/src/lib/patient-export/workbook.test.ts` (líneas 74–75): actualiza el encabezado esperado de la hoja `Turnos` sumando las columnas nuevas `'Arancel particular'` y `'Arancel con obra social'` (sin quitar ni relajar ninguna otra columna).
  3. `apps/web/src/lib/server/patients/public/patient-exports.test.ts` (líneas 264–265): agrega `quoted_particular_amount: '44000'` y `quoted_insurance_amount: '16500'` a la aserción estricta de la lista permitida de campos exportables de turnos (pasa de 15 a 17 campos).

#### D. Documentación al día (sección 6.4), búsqueda obligatoria y auditoría de secretos
- **Búsqueda obligatoria en todo el repositorio** (`.verification/entrega-natalia-implementacion/lote-3/evidencia/busqueda-documental-lote3.log`, `chmod 600`): verificadas referencias a aranceles, correos, exportación Excel, permisos, consumo y publicación; **`SUPPORT_HITS=0`** (cero secretos o teléfonos en archivos cambiados).
- **Archivos actualizados en el mismo cambio:** `docs/architecture/disponibilidad-y-aranceles.md`, `docs/architecture/correos-al-paciente.md`, `docs/architecture/permisos-y-capacidades.md`, `docs/architecture/control-de-consumo.md`, `docs/architecture/publicacion-y-reversion.md`, `docs/plans/pendientes-vigentes.md` y `AGENTS.md` (revisados `privacidad/+page.svelte` y `terminos/+page.svelte` sin contradicciones).

#### E. Revisión propia y hallazgos reales resueltos antes de certificar
1. **PostgREST `STABLE` + `FOR SHARE` (`46214167087`):** `public.get_staff_service_price_quote` había quedado marcada `STABLE` llamando a `private.business_operation_actor` (`FOR SHARE`), fallando bajo transacciones de sólo lectura de PostgREST (aunque pasaba en `psql` `READ WRITE`). Se quitó `STABLE` en la migración #175 y se agregó registro explícito de fallas (`logServerFailure`) en `/odonto/turnos/[appointmentId]/slots/+server.ts`, validado de inmediato en `level=sql` (`46215174852`, `33/33`) y en los 3 navegadores.
2. **Maquetado en `320px` del editor y comparaciones (`46213601312`, `46214718423`, `46217165152`):**
   - Tabla de vista previa de 3 columnas en `PricePolicyEditor.svelte`: corregidos quiebres internos de palabra (`overflow-wrap: normal` con salto limpio entre `orden +` y el monto).
   - Placeholder en `PricePolicyEditor.svelte`: acortado a `"Opcional, ej. 15000"` con aclaración en el texto de ayuda para eliminar `clipped-placeholder` en `320/344/360px`.
   - Comparación de aranceles en `PatientManagementPanel.svelte` y `/odonto/turnos/[appointmentId]/+page.svelte`: reemplazada la línea única con `·` por dos líneas apiladas (`insuranceLine` + `particularLine`) eliminando `dangling-separator`.
3. **Dos defectos reales de `320px` detectados por `resolutions.spec.ts` en corridas completas (`46218864585` y `46223312128`):**
   - `/odonto/turnos/[appointmentId]/+page.svelte`: el encabezado `Horarios · {selectedDayLabel}` + `Buscando…` carecía de `flex-wrap` y `shrink-0 whitespace-nowrap`, partiendo `Buscando…` en dos líneas a `320px` cuando `/slots` seguía en vuelo; corregido.
   - `apps/web/src/lib/components/agenda/DayFilterPicker.svelte`: al cambiar el calendario de sábado a domingo (`Hoy · Dom, 29 nov`), «Dom» superó en ~2 px el espacio libre a `320px` en Firefox y partió el botón en dos líneas; corregido ajustando padding e ícono móvil (`px-3`, `gap-1.5`/`gap-2`, `h-4 w-4` bajo `640px`, intacto en `sm:`), verificado en Chromium, Firefox y WebKit.

#### F. Verificación local y 6 corridas secuenciales en GitHub CI (`Juan4787/cita-suite-verificacion`, rama `verify/entrega-natalia-lote-3`)
- **Local (`.verification/entrega-natalia-implementacion/lote-3/evidencia/verify-fast-local.log`, `chmod 600`):** `@cita-suite/shared check`, `web check:e2e`, `natalia check` (`0/0/0`), `scheduler check`, `check:architecture` (`0` violaciones sobre `1052` módulos), `lote3-p8.test.ts` (`7/7`), `Lote3P8.client.test.ts` (`5/5`), `agenda/page.client.test.ts` (`7/7`) y suites relacionadas (`55/55` servidor + `16/16` cliente); el `verify:fast` completo corrió en GitHub CI por límite de RAM libre local (`~2,1 GB`).
- **Instantánea final certificada:** **`1382eda34c495b2538dc3262501ad7924daa3353`** (árbol `348ef61c…`, `sourceDigest: 14c72d96…`, `1489` archivos, `13.820.337` bytes). Todas las corridas ejecutadas **estrictamente de a una por vez**:
  1. **`level=sql` — corrida `46215174852`** (`7b8e3e53`, SQL, migración #175 y `database.types.ts` 100 % idénticos a `1382eda3`, `4m01s`, verde): 175 migraciones, 128 suites SQL (`entrega_natalia_lote3.sql` **`33/33`**, `security_definer_resolution.sql` **`23/23`**), concurrencia y generación reproducible exacta de `packages/shared/src/database.types.ts` (`sha256: 71b212d184c41e864d34a378de825ae943002b63ba009e6fb172cd4073840027`, `215.260` bytes). Evidencia: `.verification/entrega-natalia-implementacion/lote-3/ci/sql-46215174852/` (`4` archivos, `SHA-256 4e2071d7…`).
  2. **`operation=artifact` — corrida `46225700417`** (`1382eda3`, `1m12s`, verde): artefacto **`15296116614`** (`cloudflare-staging-1382eda34c495b2538dc3262501ad7924daa3353`, `7.028.237` bytes, `digest: sha256:98d8f97d65e04a4f9c2e39b51bd437b23ae97bb9a55cc142efcba9efab17ae38`, `243` archivos, `_worker.js` SHA-256 **`67a2b725967b5fd2fdce146f81c95a67341a56ff9bd7df6e0c393d95055ced78`**). Descargado en `.verification/entrega-natalia-implementacion/lote-3/artifact-46225700417/`.
  3. **`level=full` — corrida `46226714193`** (`1382eda3`, `26m07s`, verde): **`17/17`** etapas en `status: 0` (`verify:fast` completo con `2348/2348` servidor en `258` archivos, `405/405` cliente en `53` archivos, `1/1` LibreOffice nativo, 175 migraciones + 128 suites SQL + `supabase:types --check` exacto `71b212d1…`, Chromium dev **`89/89`**, demo **`3/3`** y línea base Natalia). Evidencia: `.verification/entrega-natalia-implementacion/lote-3/ci/full-46226714193/` (`893` archivos, `SHA-256 2ea2496e…`).
  4. **Chromium completo sobre artefacto exacto — corrida `46228658851`** (`browser_grep=.`, `artifact_run=46225700417`, `14m31s`, verde): **`89/89`** (`0` omitidas, `0` fallas, `0` inestables). Evidencia: `.verification/entrega-natalia-implementacion/lote-3/ci/chromium-46228658851/` (`853` archivos, `SHA-256 158e0609…`).
  5. **Firefox completo sobre artefacto exacto — corrida `46229758300`** (`browser_grep=.`, `artifact_run=46225700417`, `18m30s`, verde): **`89/89`** (`0` omitidas, `0` fallas, `0` inestables). Evidencia: `.verification/entrega-natalia-implementacion/lote-3/ci/firefox-46229758300/` (`844` archivos, `SHA-256 7fb5a7c5…`).
  6. **WebKit completo sobre artefacto exacto — corrida `46231096991`** (`browser_grep=.`, `artifact_run=46225700417`, `21m02s`, verde): **`87/89`** ejecutadas + `2` omisiones declaradas de WebKit en Linux, `0` fallas, `0` inestables. Evidencia: `.verification/entrega-natalia-implementacion/lote-3/ci/webkit-46231096991/` (`872` archivos, `SHA-256 029c3c8f…`).
- **Inspección visual de capturas en los 3 motores:** revisadas visualmente todas las 6 vistas nuevas del Lote 3 (`p8-editor-aranceles`, `p8-senas-porcentaje`, `p8-reserva-publica-dual`, `p8-turno-publico-dual`, `p8-reprogramar-paciente`, `p8-turno-personal-comparacion`) en modo claro y oscuro, `320px` y `1280px`, en Chromium, Firefox y WebKit: tabla de 3 columnas limpia sin quiebres de palabra, comparaciones apiladas sin separadores sueltos, leyendas P6 en plural, contraste correcto y cero desbordes.

#### G. Vuelta atrás válida y publicación + comprobación en vivo en producción (29 de noviembre de 2026, 03:23–04:12 AR / 06:23–07:12 UTC)
- **Orden expresa de Juan:** «publicalo» (29 de noviembre, 03:00 AR).
- **Vuelta atrás válida:** Worker `app` **`e6057161-9ab5-4363-80f0-d499c760ee11`** (Lote 2B `a356a561`), 100 % compatible con la migración #175 (todas las columnas/claves JSON y sobrecargas RPC son aditivas; `apply_patient_appointment_management` y las firmas previas quedan intactas).
- **Secuencia de publicación ejecutada sin incidentes (`.verification/entrega-natalia-implementacion/lote-3/publicacion/`):**
  1. **Ensayo de migración (`01-rehearse-and-backup.log`):** `node scripts/rehearse-production-migrations.mjs` → `applied: 174`, `pending: 1`, `failures: 0`.
  2. **Respaldo completo previo:** `/home/usuario/.local/share/cita-suite/backups/production-2026-11-29T06-23-52-269Z` (`130` tablas, `4.987` filas, `174` migraciones, `26` objetos en Storage, `objectFailures: 0`, `91,4 s`).
  3. **Pausa del scheduler (`02-apply-migration.log`):** `scheduler-without-crons` → versión **`ef9f98be-c7b9-4c36-921c-e4781bb36cbc`**.
  4. **Migración #175 aplicada (`02-apply-migration.log`):** `20261128040000_entrega_natalia_lote3.sql` (`sha256: 22756f80baaec32d9d02e1120358e299146d9bbaad8d4a4291f6166c103f9b8c`), `before: 174` → `after: 175`, `durationMs: 2617`, `finishedAt: 2026-11-29T06:26:10.840Z`.
  5. **Despliegue de Worker `app` desde el artefacto exacto `46225700417` (`03-deploy-verify-scheduler.log`):** versión **`9ef671b6-2e8e-4a27-bb8f-d5a328d903b4`** (`revision: 1382eda34c495b2538dc3262501ad7924daa3353`, `57` archivos nuevos/modificados, arranque `17 ms`).
  6. **Verificación de publicación (`verify-production-release.mjs`):** `at: 2026-11-29T06:27:30.941Z`, `clientFiles: 154`, `anonymousRelations: 79`, `exposed: []`, CSP exacta sobre `yjzferwuzbtgpmdnzlcb.supabase.co`, redirecciones `301`/`308` verificadas.
  7. **Restauración de `cita-suite-scheduler` (`03-deploy-verify-scheduler.log`):** preflight `legacyEntrypointsDisabled: true` (`401`/`410`), versión **`f5ebcceb-863b-4e13-832f-c4b17caad28c`** con los 5 crons activos. Ambos `/_app/version.json` (`app.cita-suite.com.ar` y `app.cita-suite.workers.dev`) devuelven `{"version":"1382eda34c495b2538dc3262501ad7924daa3353"}`.
- **Comprobación en vivo sobre «Dra. Natalia Frutos — PRUEBA» (`c121c69c-f90b-4248-89a9-cd6e5bed6163`, evidencia en `.verification/entrega-natalia-implementacion/lote-3/evidencia/`):**
  - Foto previa guardada en `prueba-config-antes.json` (`appointments: 0`, `pricePolicies: 0`, `senderReady: true`).
  - **Editor, Servicios y Señas (`live-phase1.log`):** guardada política dual `b897b164-3d6d-418d-aa95-af0a551d7ce1` (`$ 40.000` particular / `$ 15.000` obra social, `10 %` mensual, redondeo `$ 1.000`, `p8-prod-editor-aranceles-1280.png` y `390.png`), comprobado historial `service_price_policy_versions`, etiqueta dual en solapa Servicios y aclaración de seña por porcentaje en `/odonto/configuracion/senas` (`p8-prod-senas-porcentaje-1280.png`).
  - **Reserva pública, `/turno/[token]`, vista embebida y PDF (`live-phase1b.log`):** reserva real `de483a65-b1f6-49ea-a84b-a19c6a5b8135` (`patientId: 1d816170-1444-4c6d-952c-931bcc076636`) para el `2026-12-10` con arancel dual ajustado (`$ 17.000` / `$ 44.000`) y leyenda P6 en plural en pasos 1/4/5 (`p8-prod-reserva-dual-390.png`), `/turno/[token]` (`p8-prod-turno-publico-390.png`), vista embebida y `p8-prod-comprobante.pdf` real (inspeccionado visualmente y con `pdftotext`).
  - **Reprogramación, comparación del personal y Excel (`live-phase2.log`, `live-phase2b.log`, `live-lote3-excel.json`):** reprogramación del paciente vía `/gestion/` a `2027-01-14` mostrando comparación `orden + $ 17.000 / $ 44.000` → `orden + $ 18.000 / $ 48.000` (`p8-prod-reprogramar-paciente-390.png`), actualización atómica de `appointments.price_quote_snapshot` (`48000` / `18000`) y `p8-prod-comprobante-reprogramado.pdf`; detalle `/odonto/turnos/[id]` y comparación del personal a febrero 2027 (`$ 20.000` / `$ 53.000`, `p8-prod-turno-personal-1280.png`); y archivo real `p8-prod-exportacion.xlsx` descargado desde `/odonto/exportar-datos` e inspeccionado con `openpyxl` confirmando las 8 hojas y en `Turnos` las columnas **`Arancel particular` (`48000`)** y **`Arancel con obra social` (`18000`)**.
  - **Correos reales salidos por cron productivo, confirmados `delivered` por webhook de Zoho y revisados en `citasuite@gmail.com` (`live-email-reschedule.log`, `live-email-cancel.log`, `gmail-1a22614d7201d402.json`, `gmail-1a2261dfa0209705.json`, capturas `p8-email-reprogramacion-real.png` y `p8-email-cancelacion-real.png`):**
    - `reschedule_receipt` (entrega Zoho **`df8c33af-c062-4c41-984a-1cdeb283eb79`**, **Gmail ID `1a22614d7201d402`**): en `INBOX`/`CATEGORY_UPDATES`, cero spam, `SPF/DKIM/DMARC pass`, sin `Reply-To`, 5/5 enlaces `HTTP 200`, texto literal *«Arancel para la fecha del turno: Con obra social: orden + $ 18.000 · Particular: $ 48.000»* + leyenda P6 en plural, sin exponer nombre de prestación ni profesional.
    - `cancellation_receipt` (disparado al cancelar desde el enlace real del correo anterior; entrega Zoho **`5fd58125-160c-40bf-bc2e-6db89b6bb879`**, **Gmail ID `1a2261dfa0209705`**): en `INBOX`/`CATEGORY_UPDATES`, cero spam, `SPF/DKIM/DMARC pass`, sin `Reply-To`, enlaces `HTTP 200`, omitiendo por completo el bloque de arancel y datos clínicos.
    - *(Nota operativa: el `booking_receipt` inicial `7cb7d5de-a460-4508-a085-2fa7a155afa7` recibió un error 500 transitorio `GE_101` de Zoho ZeptoMail y quedó protegido correctamente en `uncertain` sin reintento duplicado).*
    - Las 6 capturas en vivo de pantallas, las 2 capturas del HTML real recibido en Gmail y los 2 PDFs fueron revisados visualmente sin defectos.
  - **Limpieza completa del consultorio de prueba (`cleanup-lote3-data.json`, `2026-11-29T07:09:13Z`):** `appointments: 0`, `patients: 0`, `pricePolicies: 0`, `pricePolicyVersions: 0`, `deliveries: 0`, `events: 0`, `capabilities: 0`, `unsubTokens: 0`, `bookingAttempts: 0`, `senderReady: true`.
- **Comprobación de sólo lectura del consultorio real de Natalia (`c488f625-cb9a-41ec-8526-b7ec03c4646b`):**
  - `foto-natalia-post-lote3.json`: huella de configuración **`b5d8ab13d808f622aa5d7457a24775ef79fc23f664492bf7c4483b6bc7bfcb43`** **100 % idéntica** a la foto post-Lote 2B (`0` diferencias de filas en las 78 tablas, y consulta de sólo lectura confirmando `0` filas en `patient_deposit_credits`, `service_price_policies` y `service_price_policy_versions`).
  - `turnero-natalia-post-lote3.json`: **`24/24`** controles aprobados (`ok: true`, `mismatches: []`, presencial 9 días `2026-11-30`..`2026-12-14` en `[1, 2, 3, 4]`, online 2 días `2026-12-02`..`2026-12-09` en `[3]`).
- **Cierre en Git:** instantánea publicada `1382eda3` integrada en `main` (`da3c0df7`), documentación actualizada, `origin/main` sincronizado y `node scripts/check-repo-sync.mjs` aprobado. **Lote 3 (P8) cerrado y verificado en producción; todos los lotes de producto (0, 1, 2A, 2B y 3) completados.**

### 2026-11-29 04:20–05:20 hora argentina (07:20–08:20 UTC) — Web de Natalia (`apps/natalia`): implementación, verificación completa y empaquetado pre-publicación

#### A. Arranque y alcance
- Orden de Juan (29 de noviembre, 04:20 AR): «¿Queda algo? continua. Si no queda nada dame un resumen». Siguiendo el orden estricto de la sección 10, tras aprobar los lotes 0–3 corresponde la **Web de Natalia** (`apps/natalia` → `juan-altamira/web-natalia` / Vercel), sin modificar la maqueta histórica «Web Natalia» ni escribir en `web-natalia` ni en el consultorio real de Natalia hasta la orden expresa «publicalo».
- `node scripts/check-repo-sync.mjs`: OK (`main` en `ced18ec5`, producción `1382eda3`, `0` cambios sin commit).
- Lectura completa de todos los componentes, estilos, scripts de contrato (`check-build.mjs`, `check-public.mjs`, `test-public-browser.mjs`, `write-discovery.mjs`), `scripts/prepare-natalia-publication.mjs`, `scripts/measure-natalia-baseline.mjs`, `scripts/lib/natalia-declared-changes.json` y el catálogo público de sólo lectura de Natalia (`Primera consulta` y `Consulta de seguimiento`, ambas de 60 min).

#### B. Cambios aplicados y fundamento
1. **Dos consultas activas sin «Honorarios de referencia» (`AF1-P04`):**
   - `apps/natalia/src/lib/reference-content.ts`: se reemplazan las 4 consultas heredadas de la maqueta por únicamente las 2 prestaciones reales que Natalia aprobó («B: que la web muestre sólo las dos que se reservan»): **«Primera consulta»** (`/consultas/primera-consulta`, `60 min`) y **«Consulta de seguimiento»** (`/consultas/consulta-seguimiento`, `60 min`), quitando por completo la propiedad `price` de los datos editoriales y actualizando `referenceArticles["1"].serviceTarget` de `3` a `1`.
   - `apps/natalia/src/components/ServiceCards.astro` y `ServiceDetail.astro`: eliminados los bloques de precio/«Honorarios de referencia» y las menciones a «valores de la maqueta»; cada tarjeta y detalle muestra modalidad, duración (`60 min`) y remite a la agenda para disponibilidad, modalidades y aranceles vigentes.
   - `apps/natalia/src/components/Consultations.astro` y `Questions.astro`: alineados los textos con «Primera consulta», duración de 60 minutos y aranceles vigentes (con obra social y particular) y condiciones de seña desde la agenda, eliminando toda contradicción con tarjetas sin precio.
   - Cursos y notas quedan intactos (fuera de alcance según `PRODUCT.md` y `pendientes-vigentes.md`).
2. **Correo de contacto público de P9 (`contact.email`):**
   - `apps/natalia/src/scripts/public.ts`: `renderContact` valida `contact.email` de forma estricta (longitud `<= 254`, sin caracteres de control, espacios ni delimitadores de esquema/consulta `? # & < > ' "`), lo renderiza con `document.createElement` + `textContent` (sin `innerHTML`) como enlace `<a class="contact-email-link" href="mailto:...">` en `#contacto`, `#contact-dialog` y `/contacto/`, funciona incluso cuando sólo el correo está publicado y no imprime mensajes ficticios de «pendiente» sobre campos vacíos cuando otro canal está configurado (conservando el aviso de teléfono inválido que exige el contrato `invalid-phone`).
   - `apps/natalia/src/components/ContactChannels.astro`: texto de respaldo actualizado para mencionar teléfono, correo y dirección, y retirada la frase contradictoria «El correo y los horarios de atención directa están pendientes de confirmación».
   - `apps/natalia/src/styles/public.css`: `overflow-wrap: anywhere` y subrayado legible en `.contact-email-link` / `[data-public-contact] a` para que direcciones largas no desborden en `320px`.
3. **Corrección de contraste `AF1-017` (`.mini-tag` sobre fondo oscuro en modo claro):**
   - *Causa raíz:* `.section--night` mantiene fondo oscuro `#241E18` también en modo claro, pero heredaba `--mustard: #C38B25` (tono de modo claro), produciendo `4.01:1 < 4.5:1` sobre `.course-mini-card .mini-tag`.
   - *Solución:* se declara `--mustard: #E0AE4E;` (el mismo token nocturno ya definido en `html.dark`) dentro de `.section--night` (`public.css:224`), elevando el contraste por encima de `4.5:1` en modo claro y oscuro sin salir de la paleta.
4. **Contratos y documentación (`6.4`):**
   - `apps/natalia/scripts/check-public.mjs`: actualizado de `4` → `2` consultas (`service-card: 2`, `public-dialog: 10`), con aserciones explícitas prohibiendo «Honorarios de referencia», precios editoriales en consultas, slugs retirados y texto viejo de correo pendiente.
   - `apps/natalia/scripts/test-public-browser.mjs`: corregida la normalización de `compiledBase` (antes asumía sólo `workers.dev`) y ampliada la suite a **12 escenarios** (se suma `email-only` en `320x568`, validación de `mailto:` en `#contacto`, `/contacto/` y `#contact-dialog`, rechazo XSS de correo malformado y medición directa del contraste de `.mini-tag >= 4.5:1`).
   - `scripts/lib/natalia-declared-changes.json`: actualizado con el nuevo paquete JS `PublicLayout.astro_astro_type_script_index_0_lang.BJTd-2fa.js` (`6.647` bytes, `sha256: b36bf47e…`, conservando la base `c0129e49`).
   - Actualizados `apps/natalia/README.md` y `apps/natalia/DESIGN.md` (búsqueda documental completa sin menciones obsoletas a 4 consultas ni honorarios de referencia).

#### C. Verificación TDD, visual, accesibilidad, GitHub CI y preparación de publicación
- **TDD rojo (`.verification/entrega-natalia-implementacion/web-natalia/evidencia/tdd-red.log`):** antes de cambiar `src/`, `check:public` falló (`service-card 4 !== 2`) y `test:browser` falló (`#contacto a[href="mailto:…"] 0 !== 1`).
- **TDD verde (`.verification/entrega-natalia-implementacion/web-natalia/evidencia/tdd-green.log`):** `astro check` (`0` errores, `0` advertencias, `0` pistas), `12` páginas construidas en `1,18 s`, presupuestos cumplidos (`htmlBytes: 57.535 <= 90.000`, `javascriptBytes: 6.750 <= 8.192`, `cssBytes: 46.590 <= 50.000`, `fontBytes: 157.308 <= 180.000`), `check:public` OK y `test:browser` `12/12` OK. Hash JS idéntico entre compilación de producción y fixture local (`BJTd-2fa.js`, `6.647 B`).
- ***Break-proof* (`tdd-breakproof.log`):** `3/3` mutaciones deliberadas detectadas y revertidas limpiamente (reintroducir «Honorarios de referencia», ocultar `contact.email`, revertir `--mustard` de `AF1-017`).
- **Auditoría visual y WCAG 2.2 AA (`visual-axe-report.json` + capturas en `capturas/`):** `12/12` combinaciones (`light`/`dark` × `320, 360, 390, 430, 768, 1280 px`), **`0` violaciones `axe-core` WCAG 2.2 AA** en `/`, `/consultas/primera-consulta/` y `/contacto/`, navegación por teclado en diálogos verificada, e inspección visual de 9 capturas (`areas`, `cursos`, `contacto-sec`, `contacto-page`, `dialog-primera-consulta`, `dialog-contacto`) sin defectos.
- **`pnpm verify:fast` local (`verify-fast-local.log`):** OK (`0` errores/advertencias en los 4 paquetes, `197/197` guardias, `11/11` scheduler, `2.348/2.348` servidor, `405/405` cliente).
- **GitHub CI secuencial sobre instantánea `4e2463d391d5cd411e1a030575354d0d1b482a48` (`verify/entrega-natalia-web`, desde `main` `f4a4901e`):**
  1. `operation=artifact` — corrida **`46239387658`** (`1m18s`, verde): artefacto descargado en `.verification/entrega-natalia-implementacion/web-natalia/artifact-46239387658/` (`238` archivos totales, `34` archivos en `natalia-production`, `12` páginas HTML con `noindex` y enlaces a `app.cita-suite.com.ar` / `aa46a991730483b855ae11445c95b9bf`).
  2. `level=full` — corrida **`46239534692`** (`26m00s`, verde): **`17/17`** etapas en `status: 0` (`natalia-types` OK, `natalia-performance` OK con HTML reducido de `67.211 B` a `57.407 B` y `0` islas de hidratación, `native-booking` OK en escritorio y móvil con reserva nativa real sin SDK/iframe). Evidencia recuperada en `.verification/entrega-natalia-implementacion/web-natalia/ci/full-46239534692/` (`893` archivos, `SHA-256 ada69825…`).
- **Comprobación del paquete exacto `46239387658` en los 3 motores (`three-engines-artifact-check.json`):** Chromium, Firefox y WebKit en `320px` y `1280px` (`6/6`): `2` consultas, cero «Honorarios de referencia», `mailto:` visible, `0` violaciones de contraste `axe-core`, `0` errores JS y `0px` de desborde en todas las secciones modificadas (`#areas`, `#cursos`, `#contacto`, `/consultas/primera-consulta/`, `/contacto/`). *(Observación transparente: en `320px` de Firefox y WebKit persiste un volado tipográfico preexistente de `3 px` en `#sobre-mi` que no se tocó y queda contenido por `overflow-x: hidden`.)*
- **Paquete de publicación preparado localmente (sin publicar todavía):** `node scripts/prepare-natalia-publication.mjs` generó `.verification/natalia-publication-4e2463d` (`34` archivos en `site/` + `vercel.json`, `expectedHead: 8ac6dfee28121e6f5abc7bf4e9d5608e68ab0d0a`, `expectedTree: e4069303bb0b9eba19e829ae4f793cd5319bda5f`, `previousProductionDeployment: dpl_2Xtgk4uEqhRumxb4t3Fc4dqdR6sU`, estado `prepared-only`). Detenido a la espera de la orden «publicalo» de Juan para subir a `juan-altamira/web-natalia`.

### 2026-11-29 11:50–14:45 hora argentina (14:50–17:45 UTC) — Cambio de reglas del 29-nov: publicación Web de Natalia, configuración confirmada + espejo de prueba, paso 4 (origen `import`, migración #176) y paso 5 (importador por consola, prueba viva sintética y ensayo privado)

#### A. Cambio de reglas y publicación en vivo de la Web de Natalia (`https://natalia-frutos.vercel.app/`)
- Cambio de reglas documentado literalmente en la sección 1.4 (Juan, 29-nov): autorización expresa para publicar cada entrega verificada y continuar encadenando todos los pasos ejecutables del plan sin detenerse tras cada paso, conservando intactos todos los controles de privacidad, respaldo y límites del plan.
- **Publicación en `juan-altamira/web-natalia` `main` → Vercel:** empuje directo desde `.verification/natalia-publication-4e2463d`, commit **`6018be65f1583eb0ed84b148cc958e91d00a293a`** (árbol **`1660e1a0f6a530f7f0cf36d11b1a5de10beb0373`**) sobre base `8ac6dfee` / árbol `e4069303`, conservando el `site/` previo intacto dentro de `rollback/` (`dpl_2Xtgk4uEqhRumxb4t3Fc4dqdR6sU`). Cuenta `gh` devuelta inmediatamente a `Juan4787`.
- **Verificación en vivo (`.verification/entrega-natalia-implementacion/web-natalia/evidencia/publicacion-en-vivo.json` y capturas en vivo):** `34/34` archivos exactos servidos byte a byte (`compareServed`), ruta de consulta retirada devuelve `HTTP 404`, tarjetas activas `["Primera consulta", "Consulta de seguimiento"]`, `hasRefFees: false`, `0` violaciones WCAG 2.2 AA en vivo (`AF1-017` cerrado) y `0` errores JS.

#### B. Configuración confirmada de «Dra. Natalia Frutos» + espejo 100 % operativo en «Dra. Natalia Frutos — PRUEBA»
- **Fotos antes/después (`.verification/entrega-natalia-implementacion/configuracion/evidencia/`):**
  - `foto-natalia-antes.json` (`configSha256 = b5d8ab13…`) → `foto-natalia-despues.json` (`configSha256 = 5d1e4dc6bc6f26391a514907bc4241ab4db4004b5723f7036e85298d59814590`, `0` turnos, `0` pacientes).
  - `foto-prueba-despues.json` (`configSha256 = fd5826cd32bbc128984e4a1f2f9797849b9883b5739b67d4a7a90ad9456015c8`).
- **Valores confirmados aplicados de forma idéntica a ambos consultorios** (transaccionalmente vía `productionPsql`):
  - `businesses`: `allow_same_day_booking = true`, `min_booking_notice_minutes = 60`, `max_booking_days_ahead = 365`, `public_contact_enabled = true`, `patient_documents_enabled = true` (el correo de Natalia ya coincidía con el formulario).
  - `booking_integrations`: `modality_windows` con lun/mar/jue/vie en `in_person` + `video` y miércoles estrictamente `00:00–16:30 in_person` (`13:00, 14:00, 15:00`) + `16:30–17:30 video` (`16:30`); `video_instructions` con el texto confirmado de orden/token por WhatsApp (listo para sumar el enlace fijo de Meet cuando llegue).
  - `appointment_email_policies`: `self_management_cutoff_hours = 48` (P5), `previous_deposit_disposition = 'credit'`.
  - `deposit_policies`: pre-cargada con las reglas numéricas confirmadas (`fixed` `$ 40.000`, `7 d`, `168 h`, `24 h` corte, `48 h` tardías, `24 h` aviso, `48 h` a cuenta, `auto_cancel_enabled = true`, `applies_to_manual = true`), dejando **`enabled = false` y `transfer_details = null`** (ningún agente carga datos bancarios ni enciende cobros sin alias/CBU/titular reales).
  - En `Dra. Natalia Frutos — PRUEBA` se igualaron además `specialty`, ambos `services` (descripciones e `patient_instructions`), las `8` `availability_rules` y el formulario de `24` obras sociales, conservando su identidad, remitente `turnos@prueba-correo.cita-suite.com.ar` y WhatsApp `NUMERO_DE_SOPORTE`.
- **Verificación en vivo:** paridad directa Postgres `100 %` en las 7 secciones operativas; `/api/public/contacto/aa46a991730483b855ae11445c95b9bf` devuelve `200` con teléfono, correo, dirección y WhatsApp; `https://natalia-frutos.vercel.app/contacto/` comprobado en Chromium mostrando `tel:`, `mailto:` y `https://wa.me/`; turnero vivo de Natalia verificado en lun/mar/jue (ambas modalidades), mié (`13:00, 14:00, 15:00` presencial y `16:30` virtual), vie cerrado (`0`), día 364 abierto y día 366 cerrado (`0`); reserva virtual real sobre el espejo `natalia-frutos-prueba` comprobando el formulario de 24 obras sociales y correo real recibido en `INBOX`/`CATEGORY_UPDATES` de `citasuite@gmail.com` (**Gmail ID `1a227de94a6ea925`**, sin `Reply-To`), seguido de limpieza total a `0` (`prueba-mirror-email-y-limpieza.json`).

#### C. Paso 4 — Origen «importación» (`source = 'import'`) y lotes reversibles (migración #176)
- **Decisión de arquitectura (sin panel para el consultorio):** la importación y el deshacer son únicamente herramientas internas de consola para el equipo de Cita Suite. Las tablas y la función de deshacer viven en `private` (`private.spreadsheet_import_batches`, `private.spreadsheet_import_records`, `private.undo_spreadsheet_import_batch`) con **cero privilegios** para `public`, `anon`, `authenticated` y `service_role`. `public.create_appointment_with_patient_identity` mantiene su restricción de orígenes públicos/staff para que ningún cliente web pueda falsificar `'import'`.
- **Migración #176 (`supabase/migrations/20261129010000_origen_importacion.sql`, `sha256: d74252b8…`):** amplía `appointments_source_check` y `appointments_ignore_break_source_check` con `'import'`; actualiza `private.record_appointment_email_event()` para omitir `booking_receipt` sólo en `INSERT` con `new.source = 'import'` (conservando `reschedule_receipt`, `cancellation_receipt` y los recordatorios `72h`/`24h`); actualiza `private.deposit_terms()` devolviendo `{"required": false}` para `p_source = 'import'`; y crea los lotes reversibles + `private.undo_spreadsheet_import_batch(uuid)` (borrado atómico en orden inverso, preservando fichas que ganen turnos o historia clínica posterior ajena al lote e idempotente al repetir).
- **Caminos de aplicación cubiertos (5/5 archivos donde se enumeraba `appointments.source`):** `appointments.ts`, `odonto/turnos/[appointmentId]/+page.svelte`, `patient-export/contract.ts`, `patient-export/workbook.ts` y `patients/public/patient-exports.ts`. Documentación 6.4 actualizada en el mismo cambio (`docs/architecture/correos-al-paciente.md` y `docs/architecture/control-de-consumo.md`; búsqueda de coherencia sobre `privacidad`, `terminos`, `configuracion/correo` y `AGENTS.md`).
- **TDD rojo/verde/*break-proof* y `verify:fast` local (`.verification/entrega-natalia-implementacion/importacion/evidencia/`):**
  - Rojo (`tdd-red-server.log`): `3/3` fallas en `import-origin.test.ts`.
  - Verde (`tdd-green-server.log`): `25/25` (`3/3` `import-origin.test.ts`, `14/14` `patient-exports.test.ts`, `8/8` `workbook.test.ts`).
  - *Break-proof* (`tdd-breakproof.log`): `3/3` mutaciones atrapadas y restauradas.
  - `pnpm verify:fast` (`verify-fast.log`): `0` errores/advertencias, `2.351/2.351` servidor, `405/405` cliente, `176` migraciones, `129` suites SQL.
- **6 corridas secuenciales en GitHub CI sobre instantánea `8a827f45cc9724a451177c6e735098250c0746ac` (`verify/entrega-natalia-importacion`):**
  1. `level=sql` **`46281705893`** (`4m35s`, verde; tras un timeout transitorio de 5 s de runner en `run_deposit_expiry_concurrency.sh` en la corrida `46281287287` donde ya habían pasado `129/129` suites pgTAP): `176` migraciones, `129/129` suites SQL incluyendo `origen_importacion.sql` **`22/22`** y `security_definer_resolution.sql` **`23/23`**, concurrencia completa y `database.types.ts` exacto. Evidencia: `ci/sql-46281705893/` (`SHA-256 725a6d03…`).
  2. `operation=artifact` **`46282261924`** (`1m03s`, verde): descargado en `artifact-46282261924/cloudflare-staging-8a827f45cc9724a451177c6e735098250c0746ac`.
  3. `level=full` **`46282400741`** (`20m48s`, verde): **`17/17`** etapas aprobadas. Evidencia: `ci/full-46282400741/` (`890` archivos, `SHA-256 37fad4bd…`).
  4. Chromium completo sobre artefacto exacto **`46284447334`** (`18m24s`, verde): **`89/89`** (`0` omitidas/fallas/inestables; `852` archivos, `SHA-256 84aa3515…`).
  5. Firefox completo sobre artefacto exacto **`46286242628`** (`19m19s`, verde): **`89/89`** (`0` omitidas/fallas/inestables; `849` archivos, `SHA-256 16272e85…`).
  6. WebKit completo sobre artefacto exacto **`46288120378`** (`19m56s`, verde): **`87/89`** ejecutadas + `2` omisiones declaradas en Linux (`0` fallas/inestables; `872` archivos, `SHA-256 8650020d…`).
- **Publicación segura en producción (29-nov, 14:31–14:36 AR / 17:31–17:36 UTC):**
  1. Ensayo (`rehearse-production-migrations.mjs`): `applied: 175`, `pending: 1`, `failures: 0`.
  2. Respaldo previo: `/home/usuario/.local/share/cita-suite/backups/production-2026-11-29T17-32-07-377Z` (`130` tablas, `5.014` filas, `175` migraciones, `26` objetos, `objectFailures: 0`, `92,7 s`).
  3. Scheduler pausado (`0d588324-4ef4-4a78-abdc-fb1e391c04c2`).
  4. Migración #176 aplicada (`175` → `176` en `1,62 s`).
  5. Worker `app` desplegado desde paquete exacto `46282261924`: versión **`2eb6fbea-e725-4fa5-978a-d4e356d6240c`** (`revision: 8a827f45cc9724a451177c6e735098250c0746ac`).
  6. `verify-production-release.mjs --natalia`: **`154/154`** app + **`34/34`** web Natalia (`https://natalia-frutos.vercel.app`), `79` relaciones sin exposición anónima, CSP y `301`/`308` verificados.
  7. `cita-suite-scheduler` restaurado (**`368251d8-585b-4e5e-b570-2e6027f3ccde`**, preflight `401`/`410`, 5 crons activos).
  8. Instantánea `8a827f45` integrada en `main` (`39c32e38`). Consultorio real de Natalia verificado intacto (`foto-natalia-post-paso4.json`, huella idéntica `5d1e4dc6bc6f26391a514907bc4241ab4db4004b5723f7036e85298d59814590`, `0` turnos, `0` pacientes).

#### D. Paso 5 — Herramienta interna de consola (`scripts/importar-planilla.py`), prueba viva sintética y ensayo privado sobre planilla real
- **Herramienta interna (sin PII en el código, 100 % consola):** `scripts/importar-planilla.py` (`openpyxl` 3.1.5 + `psql` en una única transacción atómica) con tres subcomandos: `ensayo` (sólo lectura, nunca escribe en BD), `aplicar` (requiere `--confirmar-aplicar`, crea pacientes con `origin = 'import'` y correo en el `INSERT` sin `UPDATE`, turnos activos desde `--desde` con `source = 'import'`, contextos `video` para turnos online, señas `paid` explícitas y bloqueos rojos consolidados en `availability_exceptions`, y aborta con `ROLLBACK` si se detectara cualquier evento/entrega de correo o seña pendiente antes del `COMMIT`) y `deshacer` (`private.undo_spreadsheet_import_batch`).
- **Suite sintética (`scripts/test-importar-planilla.py`):** `2/2` pruebas automáticas en verde (`0,069 s`) cubriendo pestaña pasada + activa, cierre matemático de cuentas, normalización de teléfonos almacenados como `float` de Excel, bloqueos rojos contiguos, rojo con texto, colores sin confirmar, superposiciones, online fuera de ventana, viernes sueltos, seña pagada, notas amarillas y duplicados ortográficos.
- **Prueba viva sintética de `aplicar` + turnero vivo + `deshacer` en producción sobre «Dra. Natalia Frutos — PRUEBA» (`prueba-viva-aplicar-deshacer.json`):** con `deposit_automation = true`, `deposit_policies.enabled = true`, `applies_to_manual = true`, `email_producer_enabled = true` y remitente verificado activos:
  - `aplicar` (lote `8ecd8c32-ea5a-49bf-aa7c-7dbd37a54372`): creó `6` pacientes inventados, `5` turnos `source = 'import'`, `1` contexto `video`, `1` seña `paid` sincronizada (`deposit_reqs_applied = 1`), `1` bloqueo rojo (`2026-12-08 08:00..10:00`), **`0` eventos/entregas de correo**, **`0` eventos de contacto** y **`0` señas pendientes**.
  - Turnero vivo SSR del martes `2026-12-08`: antes `["08:00", "09:00", "10:30", "11:30"]` → durante el bloqueo rojo `["10:30", "11:30"]` (`08:00` y `09:00` ocultos al público) → tras `deshacer` `["08:00", "09:00", "10:30", "11:30"]`.
  - `deshacer`: borró exactamente `1` seña, `5` turnos, `1` bloqueo y `6` pacientes (`skipped: 0`); repetición idempotente (`already_undone: true`); consultorio de prueba devuelto a `0` exacto en todos los contadores y política/interruptor restaurados; consultorio real de Natalia intacto (`5d1e4dc6…`).
- **Ensayo de sólo lectura sobre la planilla real `planilla-turnos-20261127.xlsx` (corte `--desde 2026-12-07`, cero escrituras en base, cero PII en Git/stdout):**
  - Informes privados guardados con permisos `600` fuera de Git: `docs/clientes/natalia-frutos/planilla/informe-ensayo-20261129.md` (`39 KB`) y `informe-ensayo-20261129.json` (`106 KB`).
  - **Cuentas cerradas al 100 %:** `1.181` filas de turno detectadas en `21` pestañas = `99` turnos activos a importar desde `2026-12-07` + `1.070` salteados por pasados + `0` cancelados + `12` rechazados para revisión (`5` hora faltante/ilegible, `4` color sin confirmar, `2` fecha de bloque sin determinar, `1` celda roja con texto); `974` fichas únicas de pacientes (`105` con turno futuro + `869` sólo historial pasado; `11` unificaciones automáticas y `148` pares de posibles duplicados ortográficos para revisar); `26` bloqueos rojos consolidados; `14` celdas rojas con texto; `8` celdas con color sin confirmar; `0` superposiciones (ni internas ni contra la base real de Natalia); casos especiales listados: `8` online fuera de ventana pública, `4` viernes sueltos, `13` horarios fuera de grilla, `45` señas marcadas pagadas/verde, `53` tipo de consulta deducido y `3` notas amarillas. La carga definitiva NO se ejecutó: queda reservada para el viernes a la noche previo al arranque con la planilla re-exportada y la orden de Juan.
