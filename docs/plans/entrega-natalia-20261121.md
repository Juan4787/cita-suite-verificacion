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
| 0.4 | Agregar `natalia-frutos.cita-suite.com.ar` en Zoho | Hecho, 21-nov: asociado a `agent_1`; se rechazó la carga automática de registros. Registros en `paso-0-4-registros-zoho.txt`: TXT `2113408._domainkey.natalia-frutos` y CNAME `bounce-zem.natalia-frutos` → `cluster89.zeptomail.com` |
| 0.5 | Cargar en Cloudflare los dos registros del remitente, el SPF y el DMARC | Hecho, 21-nov 18:40 |
| 0.6 | Verificar en Zoho y en el DNS público | Hecho, 21-nov 18:43 |
| 0.7 | Registrar el remitente en producción y comprobar que el consultorio queda listo para enviar | Hecho, 21-nov 18:47 |
| 0.8 | Cargar el resto de los datos cuando lleguen las respuestas del formulario | Esperando a Natalia |
| — | Crédito de Zoho: vence el 3 de diciembre; la compra y la verificación de identidad son de Juan | Pendiente de Juan. Pidió que se lo recuerde: hay dos eventos en el calendario de `citasuite@gmail.com`, el 25 de noviembre y el 1 de diciembre a las 10:00 |

## 4. Registro

Evidencia privada en `.verification/entrega-natalia-20261121/`.

- **0.1, turno de prueba del 4 de noviembre.** El consultorio estaba igual que al cierre de la auditoría (misma huella de configuración). Se borraron el turno `14935e7b…` y su paciente `a55c0ade…`, con todo lo que colgaba de ellos: 11 filas en 9 tablas. Ensayo y aplicación con los mismos efectos; cada tabla quedó con lo que tenía menos lo borrado; la configuración quedó intacta; ningún otro consultorio cambió. Recibos `paso-0-1-*`.
- **0.2, cuentas de prueba.** Las 5 cuentas `citasuite+af1-…` quedaron bloqueadas en Supabase Auth por 100 años, con la clave de administración. Se comprobó cada correo antes de bloquear y se releyó cada cuenta después. Recibo `paso-0-2-cuentas-bloqueadas.json`.
- **0.3, nombre y especialidad.** «Dra Natalia Frutos» pasó a «Dra. Natalia Frutos», y «Medica» a «Médica». La dirección de reserva sigue en `natalia-frutos`, sin direcciones viejas nuevas. Queda una fila de auditoría del operador. La foto posterior muestra que sólo cambiaron esos dos datos y esa fila. La reserva pública ya muestra el nombre nuevo. Recibos `paso-0-3-*`.

- **0.4, Zoho.** Desde el panel, en el Chrome con la extensión de Claude conectada: Configuración → Correos electrónicos → Agregar dominio `natalia-frutos.cita-suite.com.ar`, asociado a `agent_1`. Se rechazó «Agregar registros automáticamente». La conexión por terminal sigue sin poder agregar ni verificar dominios (plan integral de avisos, 4.3), pero sí los lee: `python3 scripts/zoho-cpaas.py sender-show natalia-frutos.cita-suite.com.ar`.
- **0.5, Cloudflare.** Antes se comprobó en el DNS público que el dominio principal sólo tenía el TXT de verificación de Google, sin SPF, DMARC ni correo entrante. Se cargaron, en la zona `cita-suite.com.ar` de la cuenta de Juan:
  - TXT `2113408._domainkey.natalia-frutos`: la firma de Zoho, comparada carácter por carácter antes de guardar (401 caracteres);
  - CNAME `bounce-zem.natalia-frutos` → `cluster89.zeptomail.com`, sin proxy;
  - TXT `@`: `v=spf1 -all`;
  - TXT `_dmarc`: `v=DMARC1; p=reject; sp=none`.
- **0.6, verificación.** En el DNS público (1.1.1.1 y 8.8.8.8), la firma coincide con la de Zoho y están el CNAME y el SPF. El DMARC apareció enseguida en 1.1.1.1; 8.8.8.8 todavía tenía guardada la respuesta anterior. Zoho respondió «Su dominio se ha verificado», y la terminal confirma `verified` para recibir y para enviar. Recibos `paso-0-4-registros-zoho.txt` y `paso-0-6-verificado-zoho.txt`.
- **0.7, producción.** Con `operator_set_business_email_sender`, como Ramírez: dominio `natalia-frutos.cita-suite.com.ar`, estado `verified`, clave de Zoho `1c7a82a013574` (confirmada contra Zoho) y sin dirección de respuesta. Antes se exigió que no hubiera entregas pendientes que fueran a salir: había 0. Ensayo y aplicación iguales. Relectura: `email_sender_ready = true` y `sender_verified = true`. Recibos `paso-0-7-*`.

## 5. Punto exacto

Hechos los pasos 0.1 a 0.7: **el consultorio de Natalia ya envía comprobantes y recordatorios** desde `turnos@natalia-frutos.cita-suite.com.ar`. Cualquier turno nuevo en su consultorio genera correos reales al paciente.

Siguiente:
- **0.8:** cargar el resto de sus datos cuando lleguen las respuestas del formulario.
- **Más adelante, con su propia autorización:** la tanda de correcciones, paso 1 ([plan para otro agente](entrega-natalia-paso-1.md)), y la prueba final con correos reales en su consultorio (paso 2). Ahí se comprueban el comprobante, la reprogramación, la cancelación y los recordatorios de 72 y 24 horas. Para el de 72 horas, el turno tiene que empezar entre 72 horas 35 minutos y 72 horas 55 minutos después de la reserva, para no caer en la regla que lo descarta dentro de los 30 minutos posteriores al comprobante.
- **De Juan:** el crédito de Zoho antes del 3 de diciembre.
