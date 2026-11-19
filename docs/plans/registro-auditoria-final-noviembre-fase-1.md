# Registro de la auditoría final de noviembre, fase 1

Acompaña al [plan de la fase 1](auditoria-final-noviembre-fase-1.md), que manda: su sección 0 tiene el punto exacto y el paso siguiente.

**Cómo se usa este registro:**
- **Bitácora:** sólo crece hacia abajo. Nunca se reescribe lo ocurrido; una corrección se agrega como entrada nueva.
- **Hallazgos, pendientes, cobertura y tablas de comparación:** se actualizan en su lugar.
- **Formatos:** los de la sección 8 del plan.
- **Repositorio público:** nunca se escriben datos personales, secretos ni el detalle explotable de una falla de seguridad (plan, sección 5.6). La evidencia queda en `.verification/auditoria-final-noviembre-fase-1/`, que es privada.

## Hallazgos críticos

Se anotan acá apenas aparecen, con su corrección propuesta, y se sigue trabajando.

Ninguno.

## Resumen para Juan

Se escribe al cerrar la fase (B11.3).

Todavía no hay resumen: la ejecución no empezó.

## Cobertura

Marcas posibles:
- `[ ]` sin hacer;
- `[~]` en curso;
- `[x]` hecho, con evidencia enlazada en la bitácora;
- `[!]` pendiente, con su identificador.

### B0. Preparación
- [x] B0.1 Sesión, orden de Juan copiada y datos comparados con el estado vigente
- [x] B0.2 Carpeta de evidencia
- [x] B0.3 Conexión a la base por el puerto 6543
- [x] B0.4 Inventario del esquema
- [~] B0.5 Herramientas de foto y limpieza, probadas en el gemelo (`foto-consultorio.mjs` probada en el gemelo en B0.8; `limpiar-pruebas.mjs` se prueba en el gemelo al terminar B6.1 antes de B7.2)
- [x] B0.6 Foto previa del consultorio de Natalia
- [x] B0.7 Gemelo creado, con dueña y plan pagado aparte
- [x] B0.8 Gemelo comprobado

### B1. Configuración real de Natalia
- [~] B1.1 Lectura completa de su configuración
- [ ] B1.2 Comparación con lo acordado
- [ ] B1.3 Turnero como paciente
- [ ] B1.4 Restos de pruebas anteriores
- [ ] B1.5 Vencimiento del plan y Mercado Pago oculto
- [ ] B1.6 Qué pasa hoy con el correo de un turno suyo

### B2. Producción en su camino
- [ ] B2.1 Cloudflare: versión, secretos, variables y cron
- [ ] B2.2 Tareas programadas
- [ ] B2.3 Zoho: cuenta, crédito, aviso de vencimiento y aviso de rebotes
- [ ] B2.4 Supabase: confirmación obligatoria del correo
- [ ] B2.5 Copias de seguridad
- [ ] B2.6 Dominio
- [ ] B2.7 Encabezados y redirecciones
- [ ] B2.8 Exposición de la base

### B3. Su web
- [ ] B3.1 Árbol de GitHub exportado
- [ ] B3.2 Archivos publicados contra GitHub
- [ ] B3.3 Indexación
- [ ] B3.4 Enlaces e integración
- [ ] B3.5 Contenido contra el turnero

### B4. GitHub: Firefox y WebKit
- [ ] B4.1 Sin corridas en espera
- [ ] B4.2 Firefox lanzado (corrida: …)
- [ ] B4.3 Firefox analizado
- [ ] B4.4 WebKit lanzado y analizado (corrida: …)

### B5. Lectura completa del código y de la base
- [ ] Reserva pública
- [ ] Página del turno y autogestión
- [ ] Agenda y turnos
- [ ] Pacientes e identidad
- [ ] Historia clínica y archivos
- [ ] Seguimientos y horarios liberados
- [ ] Configuración
- [ ] Equipo e invitaciones
- [ ] Exportación
- [ ] Acceso y plan
- [ ] Correo
- [ ] Ingreso y sesión
- [ ] Tareas internas
- [ ] Textos por rubro

### B6. El gemelo
- [ ] B6.1 Configuración cargada como dueña
- [ ] B6.2 Configuración comparada con la de Natalia
- [ ] B6.3 Equipo e invitaciones, incluido el caso de las prestaciones genéricas
- [ ] B6.4 Identificadores en escrituras vivas

### B7. Recorridos completos
- [ ] B7.1 Matriz de pantallas: Chromium completo
- [ ] B7.1 Matriz de pantallas: Firefox
- [ ] B7.1 Matriz de pantallas: WebKit
- [ ] B7.2.1 Efectos secundarios revisados antes de reservar
- [ ] B7.2.2 Reservas anotadas en escrituras vivas
- [ ] B7.2.3 Recorrido del paciente desde su web
- [ ] B7.2.4 Limpieza: ensayo y aplicación
- [ ] B7.2.5 Foto posterior igual a la previa y turnero idéntico
- [ ] B7.3 La dueña en el gemelo
- [ ] B7.4 Cada rol en el gemelo
- [ ] B7.5 Ingreso y sesión
- [ ] B7.6 iPhone real con BrowserStack

### B8. Reglas que se tienen que cumplir siempre
- [ ] R1 Aislamiento
- [ ] R2 Un horario, un turno
- [ ] R3 Cambios de estado válidos
- [ ] R4 Correos exactos
- [ ] R5 Acceso coherente con el plan
- [ ] R6 Horario de Buenos Aires
- [ ] R7 Datos clínicos
- [ ] R8 Gestión del paciente
- [ ] R9 Exportación

### B9. Correos de punta a punta, en Ramírez
- [ ] B9.1 Regla y remitente de Ramírez
- [ ] B9.2 Comprobante
- [ ] B9.3 Recordatorios de 72 y 24 horas
- [ ] B9.4 Reprogramación, cancelación y baja
- [ ] B9.5 Contenido con los datos de Natalia
- [ ] B9.6 Limpieza
- [ ] B9.7 Pendientes de la casilla y del remitente de Natalia

### B10. Seguridad
- [ ] B10.1 Matriz de permisos
- [ ] B10.2 Formularios desde otro sitio
- [ ] B10.3 Contenido malicioso
- [ ] B10.4 Archivos clínicos
- [ ] B10.5 Abuso de la reserva pública
- [ ] B10.6 Secretos y datos personales en la historia de los repositorios
- [ ] B10.7 Bibliotecas de terceros
- [ ] B10.8 Registros sin datos personales

### B11. Cierre
- [ ] B11.1 Limpieza y gemelo archivado
- [ ] B11.2 Escrituras vivas limpias
- [ ] B11.3 Informe final
- [ ] B11.4 Documentos actualizados y sin contradicciones
- [ ] B11.5 Commit, subida y comprobación de sincronización
- [ ] B11.6 Mensaje final a Juan

## Configuración de Natalia contra lo acordado (B1.2)

| Punto | Acordado | En producción | Coincide |
|---|---|---|---|

## Reglas que se tienen que cumplir siempre (B8)

| Regla | Quién escribe esos datos | Cómo la respeta | Prueba | Resultado |
|---|---|---|---|---|

## Hallazgos

| Identificador | Gravedad | Bloque | Tipo | Resumen | Estado |
|---|---|---|---|---|---|

El detalle de cada hallazgo va debajo de la tabla, con el formato 8.1 del plan.

## Pendientes

| Identificador | Qué no se pudo comprobar | Necesita | Bloque |
|---|---|---|---|

El detalle de cada pendiente va debajo de la tabla, con el formato 8.2 del plan.

## Decisiones del ejecutor

Formato 8.3 del plan. Ninguna todavía.

## Bitácora

### 19 de noviembre de 2026 — plan escrito, sin ejecución

- Hecho: Juan definió el alcance y pidió el plan de la fase 1. Su pedido textual está en la sección 1 del plan. Se escribieron el plan y este registro.
- No se ejecutó nada de la auditoría. Al planificar sólo se leyeron archivos locales y se comprobó qué accesos ya guardados funcionan: GitHub con las dos cuentas, `wrangler` con su sesión, credenciales locales de Zoho, claves del `.env` y navegadores de Playwright.
- Siguiente: esperar la orden expresa de Juan (plan, sección 3). Con ella, bloque B0, paso B0.1.

### 19 de noviembre de 2026 03:04 hora argentina (06:04 UTC) — B0.1 Inicio de la fase 1, orden de Juan y comprobación inicial
- Hecho:
  - Recibida orden expresa de Juan (19-nov 03:01 AR / 06:01 UTC): «Ejecutá la fase 1 de la auditoría final de noviembre; autorizo lecturas y escrituras de prueba en producción».
  - Al correr `node scripts/check-repo-sync.mjs`, falló por 1 archivo modificado sin commit: `docs/plans/propuesta-senas-avisos-natalia.md` (mtime `03:01:21`, líneas 1–1384 truncadas a blanco dejando sólo las últimas 81 líneas sin agregados). Se inspeccionó con `diff -u` contra `HEAD` (0 líneas nuevas) y se restauró con `git restore docs/plans/propuesta-senas-avisos-natalia.md`.
  - Tras restaurar, `node scripts/check-repo-sync.mjs` aprobó (`rama main en ac5358b4 | GitHub ac5358b | producción 68cc273 | cambios sin commitear 0`).
  - Completadas todas las lecturas obligatorias de la sección 11 (11 puntos, incluida la lectura de `docs/clientes/natalia-frutos/informacion-20261029.md` sin copiar datos personales).
  - Comparados los datos fijos de la sección 4.1 del plan con `docs/ESTADO-VIGENTE.md`: coinciden exactamente (instantánea `68cc273385c169e02e22504a7d0d00b2ed532b85`, `main` `f147d127`, Worker `app` `ef410385-86de-46b7-a804-80ba592a2a9c`, programador `cita-suite-scheduler` `0f77c160-ccf0-46e9-bac7-dce4051accf1` con cinco cron, 169 migraciones, interruptores `reschedule_enabled` y `email_producer_enabled` encendidos, `GOOGLE_CALENDAR_MANAGED_ENABLED=true`, tope diario 100 con reserva 10, crédito Zoho 9.997 vencimiento 3-dic-2026, verificación previa corrida `44442511625` / paquete `44442536738` / navegador sobre paquete `44445038985`).
- Comando o herramienta: `node scripts/check-repo-sync.mjs` (dos veces: falla inicial y aprobación tras `git restore`).
- Resultado: OK, sin cambios sin commitear sobre código ni docs previas; lecturas obligatorias completas.
- Evidencia: salida directa de `check-repo-sync.mjs` en sesión y comparación contra `docs/ESTADO-VIGENTE.md`.
- Siguiente: B0.2 crear carpeta de evidencia `.verification/auditoria-final-noviembre-fase-1/` y subcarpetas con permiso 700, luego B0.3 prueba de conexión por puerto 6543.

### 19 de noviembre de 2026 03:05 hora argentina (06:05 UTC) — B0.2 y B0.3 Carpeta de evidencia y conexión a producción por puerto 6543
- Hecho: creada `.verification/auditoria-final-noviembre-fase-1/` con sus 13 subcarpetas (`b0-preparacion` a `b11-cierre` más `herramientas`) con permiso `700`. Escrita `herramientas/lib.mjs` y ejecutada la lectura mínima de prueba en `begin transaction read only ... rollback`.
- Comando o herramienta: `mkdir -p -m 700 ...` y `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-3-ping.mjs`.
- Resultado: conexión exitosa en puerto `6543`, PostgreSQL `17.6`, `tx_read_only: "on"`, hora del servidor `2026-11-19T06:05:10.492836+00:00`.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/ping.json`.
- Siguiente: B0.4 inventario completo del esquema.

### 19 de noviembre de 2026 03:06 hora argentina (06:06 UTC) — B0.4 Inventario completo del esquema
- Hecho: inventariadas en sólo lectura todas las tablas de `public` y `private` con columna `business_id`, la cadena completa de claves foráneas hacia `appointments`, `patients`, `professionals` y `businesses`, todas las tablas de `storage` y los buckets.
- Comando o herramienta: `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-4-esquema.mjs`.
- Resultado: `169` migraciones (última `20261118020000`), `78` tablas con `business_id` en `public`/`private` (`96` tablas de aplicación en total), `79` nodos en cadena FK (`169` aristas), `10` tablas en `storage` y `1` bucket (`patient-clinical-files`, privado, límite 5 MB).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/esquema.json`.
- Siguiente: B0.5 herramientas de foto y limpieza, y B0.6 foto previa de Natalia.

### 19 de noviembre de 2026 03:12 hora argentina (06:12 UTC) — B0.5 (escritura) y B0.6 Foto previa de Natalia
- Hecho: escritas en `herramientas/` las herramientas `foto-consultorio.mjs`, `verificar-reservas.mjs` y `limpiar-pruebas.mjs` usando dinámicamente las `78` tablas de `b0-preparacion/esquema.json`, las `28` secciones de configuración sin columnas de fecha de actualización ni datos personales en el recibo, y el borrado transaccional en orden de dependencias (`ensayo`/`aplicar`). Tomada la foto previa de Natalia en sólo lectura (`B0.6`). Queda pendiente probar `foto-consultorio.mjs` y `limpiar-pruebas.mjs` en el gemelo apenas se cree (`B0.7`–`B0.8`).
- Comando o herramienta: `node .verification/auditoria-final-noviembre-fase-1/herramientas/foto-consultorio.mjs c488f625-cb9a-41ec-8526-b7ec03c4646b b0-preparacion/foto-natalia-antes.json`.
- Resultado: `tableCount=78`, `configSha256=b8ed8cd6780bea7262024a2410ebf1e39fe4ca102c0b9d53fc05fd4501ffe1f5`, `storage.objects=0`. Nota observable para investigar en B1.4: a diferencia de `despues-de-limpiar.json` (1-nov), el consultorio hoy registra `1` paciente, `1` turno, `1` excepción de disponibilidad y `7` filas en `audit_logs`. No se modificó ni se leyó PII.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/foto-natalia-antes.json`.
- Siguiente: B0.7 crear el gemelo «Gemelo AF1 — no usar» con su dueña `citasuite+af1-duena@gmail.com` y acceso pagado aparte (pre-registrado en Escrituras vivas).

### 19 de noviembre de 2026 03:16 hora argentina (06:16 UTC) — B0.7 Creación del consultorio gemelo y su dueña
- Hecho: desde el panel maestro (`/odonto/maestro`) en Playwright local se creó «Gemelo AF1 — no usar» con `citasuite+af1-duena@gmail.com` (acceso inicial 7 días); se creó la cuenta de la dueña vía Admin API de Supabase con correo confirmado y contraseña aleatoria guardada sólo en la evidencia privada (permiso 600); se hizo el primer ingreso de la dueña tomando la invitación sin crear consultorio extra; y desde el panel maestro se sumaron 12 meses de acceso manual (`extend_access`), dejando `access_source='manual'`, `is_permanent=false` y vigencia hasta `2027-11-21T06:14:57Z`, igual que Natalia. Nota técnica: en el primer intento `b0-7-crear-gemelo.mjs` falló al buscar la opción del selector dentro de `.master-business-card` porque `styledSelect` monta la lista en `document.body`; se completó el acceso reutilizando `session-master.json` con `b0-7-completar-acceso.mjs` (sin gastar otro login).
- Comando o herramienta: `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-7-crear-gemelo.mjs` y `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-7-completar-acceso.mjs`.
- Resultado: consultorio `9b15c9b9-0368-4700-bb68-505d20f118ef` (`gemelo-af1-no-usar`), dueña `5c492b1e-3066-455f-9d6b-c125325ef448`, `ownerMemberships=1` (`active`), `invites=accepted`, `accessSource=manual`.
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/gemelo-creado.json`, `cuentas-gemelo.json`, `session-master.json`, `session-duena.json`, `01-gemelo-creado.png`, `02-duena-primer-ingreso.png`, `03-gemelo-acceso-manual.png`.
- Siguiente: B0.8 comprobar el gemelo y probar `foto-consultorio.mjs` en el gemelo.

### 19 de noviembre de 2026 03:17 hora argentina (06:17 UTC) — B0.8 Comprobación del gemelo y prueba inicial de B0.5
- Hecho: comprobado que `/reservar/gemelo-af1-no-usar` responde HTTP 200 con «Gemelo AF1 — no usar» y sin referencias a Natalia; comprobado en BD de sólo lectura que la cuenta de Natalia mantiene 1 sola membresía (`c488f625-cb9a-41ec-8526-b7ec03c4646b`) sin cruces de invitaciones, alias ni correos; y ejecutada `foto-consultorio.mjs` sobre el gemelo (`configSha256=0dd67ba6095674e4b2695616664bd947c84b89b45da742c8ab72e299779e1a6d`). La prueba de `limpiar-pruebas.mjs` en el gemelo queda para el final de B6.1 (cuando tenga servicios y reglas cargados), antes de tocar Natalia en B7.2.
- Comando o herramienta: `node .verification/auditoria-final-noviembre-fase-1/herramientas/b0-8-comprobar-gemelo.mjs` y `node .verification/auditoria-final-noviembre-fase-1/herramientas/foto-consultorio.mjs 9b15c9b9-0368-4700-bb68-505d20f118ef b0-preparacion/foto-gemelo-inicial.json`.
- Resultado: `ok: true` en ambos controles; `78` tablas contadas en el gemelo (`8` con filas > 0).
- Evidencia: `.verification/auditoria-final-noviembre-fase-1/b0-preparacion/gemelo-comprobado.json` y `foto-gemelo-inicial.json`.
- Siguiente: commit de B0 y comenzar B1.1 (lectura completa de la configuración real de Natalia).
