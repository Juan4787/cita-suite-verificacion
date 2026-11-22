# Entrega a Natalia — Paso 2: Prueba final con correos reales en producción

> **Estado:** Parcial completado y limpio (`2026-11-21` 23:47 AR / `2026-11-22` 02:47 UTC). Se probó **todo lo comprobable sin depender de las respuestas de Natalia ni de la ventana diurna de recordatorios**, y el consultorio volvió bit a bit a su línea base (`0` diferencias en las 78 tablas).
> **Consultorio destino:** Dra. Natalia Frutos (`c488f625-cb9a-41ec-8526-b7ec03c4646b`, slug `natalia-frutos`).
> **Autorización vigente de Juan (`2026-11-21 23:20 AR` / `2026-11-22 02:20 UTC`):**
> «Si, empeza la fase 2, para probar todo lo que pueda probarse ya, Natalia no se cuando respondera y no puedo depender de sus tiempos. Deja todo documentado»
> **Base de código publicada:** sin cambios de código ni migraciones — corre exactamente la versión del paso 1 (`commit b6c3a8a` en producción, Worker `app` `3cd96265-1ed2-4769-aa65-e12bd9bfe110`, Worker `cita-suite-scheduler` `11c3a192-373c-4f22-ada1-c45755b92a3c`, 170 migraciones).
> **Evidencia privada:** `.verification/entrega-natalia-paso-2/` (fuera del repositorio, modo `700`/`600`).

---

## 1. Resumen ejecutivo

| Qué se comprobó | Resultado | Evidencia privada |
|---|---|---|
| Remitente real `turnos@natalia-frutos.cita-suite.com.ar` (`reply_to_email = null`) en Zoho y BD | **OK** (`verified`, DKIM + bounce CNAME verificados, `agent_1`) | `fase3-cierre-y-zoho.json` |
| **5 correos reales** enviados por el cron `cita-suite-scheduler` a `citasuite@gmail.com` y confirmados **`delivered`** por webhook firmado de Zoho | **5/5 `delivered`** (`0` fallas, `0` rebotes, `0` supresiones) | `fase1-creados-y-entregados.json`, `fase2-reprogA-cancelB.json`, `fase3-cierre-y-zoho.json` |
| Flujo A presencial desde `/reservar/natalia-frutos` (reservar → `.ics` → reprogramar → cancelar) | **OK** (`booking_receipt`, `reschedule_receipt`, `cancellation_receipt` todos `delivered`) | `capturas/paso2-flowA-*.png` |
| Flujo B virtual desde `https://natalia-frutos.vercel.app/` → `/embed/v1/aa46a991730483b855ae11445c95b9bf` (reservar → cancelar) | **OK** (`booking_receipt` y `cancellation_receipt` virtuales `delivered`; sin dirección física ni «Cómo llegar») | `capturas/paso2-flowB-*.png` |
| Inspección visual de 7 capturas (`390×800` móvil y `1280×800` escritorio) | **OK** (`AF1-018` jerarquía primero y `max-w-3xl`, tema `natalia`, sin cortes ni desbordes) | `.verification/entrega-natalia-paso-2/capturas/` |
| Planificación de `reminder_72h` y `reminder_24h` sobre Natalia (prueba SQL en `ROLLBACK` puro) | **OK** (planifica ambos en `schedule_revision = 2` para la hora reprogramada `10:30 AR`; no planifica cuando está cancelado) | `prueba-recordatorios-rollback.json` |
| Enlace de baja (`email_unsubscribe_tokens` + `GET /correo/baja/...`) y supresiones | **OK** (5 tokens creados, 1 por envío; `GET` inválido devuelve `200` sin mutar; `0` supresiones activas para `citasuite@gmail.com`) | `fase3-cierre-y-zoho.json` |
| Limpieza transaccional (`limpiar-paso2.mjs`, `ensayo` + `aplicar`) y foto posterior | **OK** (`configSha256 = 75bb96cd…` idéntico, `0` diffs en las 78 tablas y en `extraCounts`, `otherPracticesUnchanged = true`) | `limpieza-paso2-v2-ensayo.json`, `limpieza-paso2-v2-aplicar.json`, `foto-natalia-antes.json`, `foto-natalia-despues.json` |
| Comprobación de turnero posterior (`b1-3-turnero.mjs`) | **OK** (`24/24` controles idénticos, `mismatches: []`) | `turnero-natalia-paso2-despues.json` |

---

## 2. Escrituras vivas en producción (todas limpiadas y comprobadas)

> **Regla estricta cumplida:** destinatario único `citasuite@gmail.com` (nunca el correo de Natalia ni terceros), nombres marcados con prefijo `PRUEBA Cita Suite AF`, cero modificaciones a la configuración de Natalia.

| # | Qué se escribió | Cuándo (UTC / AR) | IDs creados | Estado | Limpieza comprobada |
|---|---|---|---|---|---|
| 1 | Paciente + turno presencial `PRUEBA Cita Suite AF Dos Uno` (`Primera consulta`, `2026-11-30 09:00 AR` → reprogramado `10:30 AR` → cancelado), 3 eventos/entregas/webhooks/tokens de correo | `2026-11-22 02:29–02:44 UTC` (`2026-11-21 23:29–23:44 AR`) | Paciente `06327a46-975e-4a9e-acf1-da4b0d9ad12f`, Turno `89d435d0-e3fe-4902-96ce-64f58568b663` | **Limpiada** | `limpieza-paso2-v2-aplicar.json` (`02:46:30 UTC`), `0` diffs en 78 tablas |
| 2 | Paciente + turno virtual `PRUEBA Cita Suite AF Dos Dos` vía web de Natalia + embed (`Consulta de seguimiento`, `2026-12-02 16:30 AR` → cancelado), 2 eventos/entregas/webhooks/tokens de correo | `2026-11-22 02:30–02:39 UTC` (`2026-11-21 23:30–23:39 AR`) | Paciente `c36093e7-b81e-4ae3-97a3-93b1018a263a`, Turno `67a34f29-4f9e-4f75-8302-59d50367acc7` | **Limpiada** | `limpieza-paso2-v2-aplicar.json` (`02:46:30 UTC`), `0` diffs en 78 tablas |

*Nota de herramienta:* el primer ensayo con `limpiar-pruebas.mjs` (de Fase 1) abortó en `ROLLBACK` avisando `diff={"private.email_provider_events": 5}` porque en Fase 1 Natalia no había recibido webhooks reales de Zoho. Se creó `.verification/entrega-natalia-paso-2/herramientas/limpiar-paso2.mjs` agregando la eliminación de `private.email_provider_events` por `delivery_id` de los turnos marcados; `ensayo` y `aplicar` aprobaron con `idsGone: true`, `backToBaseline: true`, `matchesRehearsal: true` y `otherPracticesUnchanged: true`.

---

## 3. Detalle de los 5 correos reales entregados (`turnos@natalia-frutos.cita-suite.com.ar` → `citasuite@gmail.com`)

| # | Flujo / Modalidad | Propósito (`rev`) | `delivery_id` | Aceptado / Entregado (UTC) | Webhook Zoho (`delivered`) | Zoho API `reference` |
|---|---|---|---|---|---|---|
| 1 | Flujo A — Presencial (`Primera consulta`, 30-nov `09:00 AR`) | `booking_receipt` (r1) | `de4a185b-5200-4c22-a684-9cd005ff28ef` | `02:33:41Z` / `02:33:43Z` | `…w1.2a482fd0…1a2011a634d:0` (`02:34:00Z`) | `1` |
| 2 | Flujo B — Virtual desde web Natalia (`Consulta de seguimiento`, 02-dic `16:30 AR`) | `booking_receipt` (r1) | `b77278a6-b5b0-47b6-8312-1261ba0fc6f2` | `02:33:41Z` / `02:33:43Z` | `…w1.2a7d97b0…1a2011a64ab:0` (`02:33:58Z`) | `1` |
| 3 | Flujo A — Presencial reprogramado (`09:00` → `10:30 AR`) | `reschedule_receipt` (r2) | `9222bcdd-b2ca-4f25-b7cd-04f4a0260d88` | `02:38:41Z` / `02:38:42Z` | `…w1.db4d91d0…1a2011eeb6d:0` (`02:38:54Z`) | `1` |
| 4 | Flujo B — Virtual cancelado | `cancellation_receipt` (r1) | `0971f100-298e-4a1e-9577-c9d3712970ff` | `02:38:41Z` / `02:38:42Z` | `…w1.dab1ee10…1a2011ee771:0` (`02:38:54Z`) | `1` |
| 5 | Flujo A — Presencial cancelado | `cancellation_receipt` (r2) | `a28d0e1a-1484-41f9-a1c4-c6c02a0e9bf0` | `02:43:42Z` / `02:43:43Z` | `…w1.8fb49560…1a2012389b6:0` (`02:43:58Z`) | Webhook `delivered` confirmado (`provider_request_id: …881263f0…1a2012357af`; índice `logs` de Zoho aún en latencia al minuto +3) |

Al finalizar el 5º correo y antes de la limpieza:
- `pendingDeliveriesNatalia = 0`
- `unprocessedEventsNatalia = 0`
- `activeSuppressionsTestEmail = 0`

---

## 4. Comprobación de recordatorios `reminder_72h` y `reminder_24h`

El planificador en producción (`claim_appointment_email_batch`) crea las entregas `reminder_72h` y `reminder_24h` **justo al entrar en la ventana de 30 minutos** (`p_now >= starts_at - lead and p_now < starts_at - lead + 30 min`), no días antes.

- **Comprobado hoy sobre el turno real reprogramado de Natalia (`89d435d0-…`, lunes `2026-11-30 10:30 AR`, `schedule_revision = 2`) en una transacción con `ROLLBACK` puro (`prueba-recordatorios-rollback.json`):**
  - Con el turno cancelado, reclamar en ventana `-24h` no genera ningún recordatorio.
  - Con el turno activo (dentro del `ROLLBACK`), reclamar en ventana `-72h` y `-24h` planifica exactamente:
    - `reminder_72h`: `due_at = 2026-11-27T13:30:00Z` (viernes `2026-11-27 10:30 AR`), `expires_at = 2026-11-27T14:00:00Z`, `recipient_email = citasuite@gmail.com`, `schedule_revision = 2`.
    - `reminder_24h`: `due_at = 2026-11-29T13:30:00Z` (domingo `2026-11-29 10:30 AR`), `expires_at = 2026-11-29T14:00:00Z`, `recipient_email = citasuite@gmail.com`, `schedule_revision = 2`.
- **Qué queda si Juan quiere además un disparo real en vivo por cron de `reminder_24h` y `reminder_72h` desde Natalia** (sin alterar los horarios reales de Natalia ni dejar turnos colgados de noche):
  - **Ventana para `reminder_24h` real:** domingo `2026-11-22` entre `07:10` y `11:20 AR` (reservando para lunes `2026-11-23`), o lunes `2026-11-23` entre `07:10` y `11:20 AR` (reservando para martes `2026-11-24`).
  - **Ventana para `reminder_72h` real:** domingo `2026-11-22` entre `12:10` y `16:20 AR` (reservando para miércoles `2026-11-25`), o lunes `2026-11-23` entre `13:10` y `17:20 AR` (reservando para jueves `2026-11-26`).

---

## 5. Inspección visual y detalles observados

Se abrieron e inspeccionaron las 7 capturas reales en `.verification/entrega-natalia-paso-2/capturas/`:
- `paso2-flowA-creado-390.png` y `paso2-flowA-creado-1280.png` (confirmación presencial en móvil y escritorio): `Tu turno quedó reservado` primero dentro de `max-w-3xl`, `Dónde es` + `Cómo llegar`, descarga `.ics` verificada (`HTTP 200`, `BEGIN:VEVENT`).
- `paso2-flowB-video-embed-390.png` y `paso2-flowB-video-turno-390.png` (confirmación virtual desde la web de Natalia): tema cálido `natalia`, `Modalidad: Virtual`, bloque `Tu consulta virtual` sin dirección física ni «Cómo llegar».
- `paso2-flowA-reprogramado-390.png`, `paso2-flowB-cancelado-390.png`, `paso2-flowA-cancelado-390.png`: banners de estado claros, hora actualizada a `10:30`, insignia `Cancelado`, sin textos cortados ni desborde horizontal.
- **Detalle editorial menor observado (datos propios de Natalia):** en el bloque «Dónde es» figura `Presidente roca 2906` / `Porton rojo` (tal como ella lo cargó el 4 de noviembre; se puede pulir a `Presidente Roca 2906` / `Portón rojo` cuando responda el paso 0.8).

---

## 6. Qué queda pendiente para cerrar por completo la fase 2 / entrega a Natalia

1. **Revisión visual de bandeja (`AF1-P05`, a cargo de Juan):** abrir `citasuite@gmail.com` y revisar los **5 correos reales** recién entregados desde `turnos@natalia-frutos.cita-suite.com.ar` (bandeja principal vs. spam, `SPF`/`DKIM`/`DMARC PASS`, redacción presencial vs. virtual, enlaces `/turno/...` y `/correo/baja/...`).
2. **Opcional en ventana diurna:** disparo real en vivo por cron de `reminder_24h` y `reminder_72h` desde el consultorio de Natalia (en las ventanas indicadas en la sección 4; la lógica exacta de planificación ya quedó comprobada en Natalia y el despacho en vivo ya pasó en B9.3 en Consultorio Ramírez).
3. **Paso 0.8 (depende de Natalia):** cargar sus respuestas comerciales cuando conteste (link/plataforma de consulta online, honorarios, seña, `public_contact_enabled`, `allow_same_day_booking`, correo/rol de Aye, y eventual ajuste de texto en `Dónde es` y en `web-natalia`).
4. **Paso 3 (después de entregar):** `AF1-008`, `AF1-020`, ajustes en `web-natalia` (`AF1-009`, `AF1-017`, `AF1-P04`) y pendientes externos `AF1-P01` / `AF1-P02`.
