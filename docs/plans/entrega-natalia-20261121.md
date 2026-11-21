# Entrega a Natalia: paso 0 (21 de noviembre de 2026)

Plan, registro y punto exacto del paso 0 de la entrega a Natalia, después de la [fase 1 de la auditoría final de noviembre](auditoria-final-noviembre-fase-1.md) y su [informe](registro-auditoria-final-noviembre-fase-1.md#informe-final).

## 1. Autorización de Juan, textual

21 de noviembre de 2026: «Autorizo el paso 0: registrar el remitente de Natalia, cargar en Cloudflare sus registros de correo y el SPF y DMARC del dominio principal, borrar el turno de prueba del 4 de noviembre, bloquear las 5 cuentas de prueba y cargar los datos de Natalia cuando lleguen.»

Contexto del mismo día: Natalia no va a comprar un dominio propio en el corto plazo. Su remitente queda definitivamente bajo `cita-suite.com.ar`.

## 2. Decisiones

- **Remitente:** `turnos@natalia-frutos.cita-suite.com.ar`, propuesto y aceptado con la autorización. Los pacientes ven como remitente el nombre del consultorio (`appointment-email-content.ts`, `fromName: businessName`).
- **SPF del dominio principal:** TXT `v=spf1 -all` en `cita-suite.com.ar`. Nadie envía correo desde el dominio principal: Supabase usa la cuenta de Gmail y los consultorios usan subdominios.
- **DMARC del dominio principal:** TXT `v=DMARC1; p=reject; sp=none` en `_dmarc.cita-suite.com.ar`. Protege el dominio principal sin afectar todavía a los subdominios que envían. Se endurece para los subdominios cuando se compruebe en la casilla de pruebas que los correos de Ramírez y de Natalia pasan la verificación.
- **Datos que Juan ya respondió en el formulario:** nombre «Dra. Natalia Frutos», con punto, y especialidad con tilde en «Médica». Se cargan antes de activar el remitente, para que los correos salgan con el nombre correcto.
- **Orden:** limpieza primero, para que ningún dato de prueba genere correos; después los datos; por último el remitente.

## 3. Pasos

| Paso | Qué | Estado |
|---|---|---|
| 0.1 | Borrar el turno de prueba del 4 de noviembre y su paciente, con foto previa y comprobación posterior | Hecho, 21-nov 18:19 hora argentina |
| 0.2 | Bloquear las 5 cuentas de prueba de la auditoría | Hecho, 21-nov 18:19 |
| 0.3 | Cargar nombre y especialidad | Hecho, 21-nov 18:21 |
| 0.4 | Agregar `natalia-frutos.cita-suite.com.ar` en Zoho | Pendiente |
| 0.5 | Cargar en Cloudflare los dos registros del remitente, el SPF y el DMARC | Pendiente |
| 0.6 | Verificar en Zoho y en el DNS público | Pendiente |
| 0.7 | Registrar el remitente en producción y comprobar que el consultorio queda listo para enviar | Pendiente |
| 0.8 | Cargar el resto de los datos cuando lleguen las respuestas del formulario | Esperando a Natalia |
| — | Crédito de Zoho: vence el 3 de diciembre; la compra y la verificación de identidad son de Juan | Pendiente de Juan. Pidió que se lo recuerde: hay dos eventos en el calendario de `citasuite@gmail.com`, el 25 de noviembre y el 1 de diciembre a las 10:00 |

## 4. Registro

Evidencia privada en `.verification/entrega-natalia-20261121/`.

- **0.1, turno de prueba del 4 de noviembre.** El consultorio estaba igual que al cierre de la auditoría (misma huella de configuración). Se borraron el turno `14935e7b…` y su paciente `a55c0ade…`, con todo lo que colgaba de ellos: 11 filas en 9 tablas. Ensayo y aplicación con los mismos efectos; cada tabla quedó con lo que tenía menos lo borrado; la configuración quedó intacta; ningún otro consultorio cambió. Recibos `paso-0-1-*`.
- **0.2, cuentas de prueba.** Las 5 cuentas `citasuite+af1-…` quedaron bloqueadas en Supabase Auth por 100 años, con la clave de administración. Se comprobó cada correo antes de bloquear y se releyó cada cuenta después. Recibo `paso-0-2-cuentas-bloqueadas.json`.
- **0.3, nombre y especialidad.** «Dra Natalia Frutos» pasó a «Dra. Natalia Frutos», y «Medica» a «Médica». La dirección de reserva sigue en `natalia-frutos`, sin direcciones viejas nuevas. Queda una fila de auditoría del operador. La foto posterior muestra que sólo cambiaron esos dos datos y esa fila. La reserva pública ya muestra el nombre nuevo. Recibos `paso-0-3-*`.

## 5. Punto exacto

Siguiente: paso 0.4, agregar el dominio en el panel de Zoho desde el Chrome con la extensión de Claude.

**Esperando a Juan (21-nov, 18:25):** la extensión de Claude en Chrome no estaba conectada. Zoho rechaza por su conexión el alta y la verificación de dominios (plan integral de avisos, 4.3: `POST /domains` responde `SERR_123` y `PUT …/verify` responde 401), así que los pasos 0.4 y 0.6 sólo se pueden hacer desde su panel. Hace falta Chrome con la extensión conectada, la sesión de Zoho abierta y la de Cloudflare abierta por Juan. Para retomar: `tabs_context_mcp`, abrir `https://cpaas.zoho.com/zem/945110966` → Configuración → Correo electrónico → Agregar dominio `natalia-frutos.cita-suite.com.ar`, rechazar «Agregar registros automáticamente», y leer los dos registros con `python3 scripts/zoho-cpaas.py sender-show natalia-frutos.cita-suite.com.ar`.
