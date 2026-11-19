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
- [ ] B0.1 Sesión, orden de Juan copiada y datos comparados con el estado vigente
- [ ] B0.2 Carpeta de evidencia
- [ ] B0.3 Conexión a la base por el puerto 6543
- [ ] B0.4 Inventario del esquema
- [ ] B0.5 Herramientas de foto y limpieza, probadas en el gemelo
- [ ] B0.6 Foto previa del consultorio de Natalia
- [ ] B0.7 Gemelo creado, con dueña y plan pagado aparte
- [ ] B0.8 Gemelo comprobado

### B1. Configuración real de Natalia
- [ ] B1.1 Lectura completa de su configuración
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
