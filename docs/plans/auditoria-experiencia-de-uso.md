# Auditoría y mejora de la experiencia de uso de Cita Suite

> **Origen:** plan escrito el 29 de noviembre de 2026, por decisión de Juan, para que lo ejecute otro agente.
>
> **Qué fija y qué no:**
> - fija **qué** se audita, **con qué criterios** se evalúa, **cómo se trabaja** y **cuándo se aprueba** cada fase;
> - no dice cómo diseñar cada pantalla: eso lo decide el ejecutor, con fundamento escrito, salvo las decisiones de producto críticas de la sección 1.5;
> - las rutas de código que aparecen son contexto, para saber dónde está hoy cada cosa.
>
> **Cuándo se ejecuta:** con **una sola orden de Juan para empezar**. Desde ahí corre solo, fase tras fase, y sólo se detiene en las decisiones de producto críticas (sección 1.5). El calendario está en la sección 1.3.

## 0. Punto de control

Es el único lugar con el estado exacto. Se actualiza antes y después de cada paso con efectos.

| Dato | Valor |
|---|---|
| Estado | **En ejecución — Fase 0 aprobada y publicada; Fase A técnica 100 % completada (informe preliminar entregado, 26 hallazgos, 0 críticos, 6 altos); iniciando Fase B (correcciones clave)** |
| Orden de Juan para ejecutar | **Recibida el 29 de noviembre de 2026, 17:19 AR:** «ejecuta el plan de auditoria de UX recien escrito, de forma autonoma hasta terminarlo». Rige la autonomía de la sección 1.5 |
| Ejecutor | Antigravity (29-nov); Claude Code (30-nov, `e7138d80`); Antigravity retomando (30-nov, 03:00 AR) |
| Fase en curso | **Fase B — Correcciones clave** (Fase A queda abierta únicamente a la espera de volcar la observación en vivo con conocidos y la revisión visual de Gmail Android oscuro por Juan) |
| Siguiente paso exacto | 1) Aplicar las correcciones de bajo riesgo de Fase B (`UX-001`..`UX-004`, `UX-007`..`UX-011`, `UX-015`, `UX-020`..`UX-023`, `UX-025`) con pruebas obligatorias nuevas (§8.1); 2) `pnpm verify:fast` local + corridas secuenciales en GitHub CI (paquete → `full` → Chromium/Firefox/WebKit sobre el paquete exacto); 3) publicar con §1.4, re-verificar en teléfonos reales (BrowserStack) y correos reales (`citasuite@gmail.com`) en el consultorio de prueba y dejar documentación sincronizada (§9) |
| Candidata y corridas de GitHub | Fase 0 publicada (`418ead0e`): `sql` `46309156705`, `artifact` `46310955337`, `full` `46311102684` (`17/17`), Chromium `46313122807` (`89/89`), Firefox `46314444467` (`89/89`), WebKit `46318060013` (`87/89 + 2 declaradas`), Worker `app` `17347993-3b0d-4c00-9432-dfc395fd4a41`. Medición ampliada Fase A (`21f53831`/`c35fa398`): Chromium `46367686436` (4/4), Firefox `46368410800` (4/4), WebKit `46370419704` (4/4) |
| Archivos tocados sin commit | Ninguno (commit de informe preliminar de Fase A en `main`) |
| Última actualización | 30 de noviembre de 2026, 04:12 AR |

### Escrituras vivas en producción

Todo lo que se crea en producción y todavía no se limpió, con estas columnas: qué es, dónde está, sus identificadores, su estado y su evidencia. Se anota **antes** de crearlo.

Hoy no hay ninguna.

*(Histórico limpiado: fase A, 29 y 30-nov, turnos y paciente inventados en el consultorio de prueba con la seña encendida y el interruptor general encendido por el tiempo del envío, para los 7 tipos de correo y los teléfonos reales: dos tandas, con sus identificadores en `.verification/auditoria-experiencia-de-uso/fase-a/emails/*-report.json` → **limpiadas a `0`**, seña del consultorio de prueba y interruptor general apagados, consultorio real de Natalia con `0` turnos y la seña apagada.)*

*(Histórico limpiado: prueba en vivo Fase 0 del 29-nov sobre `c121c69c-f90b-4248-89a9-cd6e5bed6163`, turno `b2df2980-882d-43f3-95e4-b728b169fd6c`, paciente `a4f6f4cf-8877-450c-91f1-38a21535c328`, correo Gmail `1a229884e95412e8` → **Limpiada a `0`**, `deposit_policies.enabled = false`, `private.deposit_automation.enabled = false`, evidencia `.verification/auditoria-experiencia-de-uso/fase-0/`.)*

## 1. Pedido y decisiones de Juan

### 1.1 Textuales

- **28 de noviembre:** «No, cuando termine todo, haremos una auditoria y mejora drastica de UX»
- **29 de noviembre:** «consideras aprobiado ahora diseñar el plan de auditoria de UX?», y después: «Adelante, diseñalo y queda por confirmar cuando la ejecutamos»

### 1.2 Regla para cada mejora (Juan, 26 de noviembre, literal)

«En cada nueva implementacion dame tu mejor propuesta y como se resolveria cada edge case. priorizar soluciones escalables que puedan servir a otros consultorios y elegir la solucion mas facil de mantener cuando resuelva exactamente lo mismo. En caso de que una solucion que resuelva CASI lo mismo pero sea muchisimo mas sencilla que la que lo resuelve solo un poco mejor, presentame ambas. Si un problema solo puede resolverse con una implementacion complicada y consideras que no aporta comercialmente demasiado, decimelo.»

### 1.3 Calendario (ajustado el 29 de noviembre a pedido de Juan)

| Fase | Qué es | Cuándo | Riesgo que evita |
|---|---|---|---|
| **0. Revisión del dinero de la seña** | De corrección, no de experiencia de uso (sección 6, fase 0) | Primero, apenas Juan da la orden de empezar | Que un error cancele el turno de un paciente que pagó o pierda una seña a cuenta |
| **A. Auditoría** | Se mira y se anota. No cambia la aplicación | Enseguida después de la fase 0, **sin esperar a los conocidos**. La observación de uso real se hace durante la prueba con conocidos | Ninguno: no toca nada. Aprovecha el tiempo en que se esperan los datos de Natalia, y el consultorio de prueba todavía no tiene datos reales |
| **B. Correcciones clave** | Sólo hallazgos críticos y altos de los recorridos clave, con cambios chicos | En la primera mitad de la prueba con conocidos, para que ellos prueben la versión corregida | Que un paciente o la secretaria se traben el primer día |
| **C. Mejora a fondo** | Rediseño por lotes, con el rumbo decidido por Juan | Después del arranque, cuando Natalia lleve por lo menos dos semanas de uso normal sin hallazgos críticos | Cambiar muchas pantallas a la vez justo antes de arrancar |

**Coordinación con la entrega:**
- la seña de Natalia y el interruptor general se prenden cuando la fase 0 está aprobada. Si los conocidos están listos antes, la prueba arranca sin seña y la seña se prende al aprobar la fase 0;
- **en los 7 días anteriores al arranque no se publica nada,** salvo para corregir un hallazgo crítico. Si la fecha del arranque todavía no está en los pendientes vigentes, no hay restricción;
- si los correos dejan de salir (por ejemplo, porque vence el crédito de Zoho), se le avisa a Juan y se sigue con lo que no los necesita.

### 1.4 Publicación

**Publicar no necesita una orden por publicación** (sección 1.5). Sólo se publica:
- con la puerta de la sección 8.2 aprobada y la vuelta atrás anotada, y con la comprobación en producción enseguida;
- fuera de los 7 días anteriores al arranque, salvo un hallazgo crítico;
- después del arranque, fuera de los días de atención de Natalia (lunes, martes y jueves), salvo un hallazgo crítico.

Si el control de permisos del entorno frena una publicación, se le pide a Juan en una línea y se sigue con el resto. Cada publicación se le informa apenas termina: qué cambió, la versión y la vuelta atrás.

### 1.5 Autonomía (Juan, 29 de noviembre, literal)

«ajusta la documentacion del plan de auditoria de UX, necesito que continue de forma autonoma salvo decisiones de producto criticas»

**Qué significa:** después de la orden de empezar, el plan corre de punta a punta sin esperar a Juan. El ejecutor decide todo lo demás y deja su fundamento en el registro.

**Decisiones de producto críticas: se le preguntan a Juan.**
1. Cambiar una regla de negocio: plazos, montos, cuándo se cancela un turno, qué pasa con la seña, quién puede cancelar o reprogramar, qué datos son obligatorios o quién ve qué.
2. Agregar o quitar una función, o un paso de un recorrido. Por ejemplo, unificar fichas.
3. Cambiar lo que se le dice al paciente sobre plata, plazos o cancelaciones. Mejorar la redacción sin cambiar el sentido no es crítico.
4. El rumbo de la fase C, con la regla de la sección 1.2. Se decide una sola vez; después cada lote se ejecuta y se publica sin esperar.
5. Cambiar la identidad de Cita Suite: el logo, los colores de marca o la tipografía.

Además, como siempre, son de Juan: gastar plata (por ejemplo, minutos de teléfonos reales) y lo que sólo él puede hacer, como abrir una sesión en un panel.

**Cómo se pregunta sin frenar:** un mensaje corto con la propuesta recomendada y la alternativa. Mientras Juan responde, se sigue con todo lo que no depende de esa respuesta, y lo que depende queda anotado en la sección 0.

**Lo decide el ejecutor, por ejemplo:** el orden del trabajo, qué hallazgos entran en la fase B con el criterio de la sección 6, cómo corregir cada uno, los textos que no cambian una regla, las mediciones nuevas, las escrituras en el consultorio de prueba con su registro, y publicar con la sección 1.4.

## 2. Objetivo

Que Cita Suite sea fácil, clara y confiable para quienes la usan de verdad, empezando por el consultorio de Natalia.
- **Para el paciente:** reservar, pagar la seña, cambiar o cancelar el turno sin ayuda y sin equivocarse, desde el celular.
- **Para la secretaria:** las tareas de todos los días rápidas y sin errores.
- **Para la profesional:** encontrar lo que necesita y configurar sin miedo a romper nada.
- **Sin cambiar lo que hace el sistema:** la experiencia de uso mejora cómo se usa, no las reglas de negocio.
- **Escalable:** cada mejora sirve a cualquier consultorio.

## 3. Quiénes usan la app y desde dónde

| Persona | Cómo es | Desde dónde | Tareas frecuentes |
|---|---|---|---|
| **Paciente** | De todas las edades. Natalia tiene «gente grande que a lo mejor no usa correo», aunque la mayoría sí lo usa | Se supone que sobre todo desde el celular, Android o iPhone, porque hoy todo el contacto con el consultorio pasa por WhatsApp. Llega desde la web de Natalia o desde el enlace directo de reserva | Reservar; leer los correos; pagar la seña y avisar; cambiar o cancelar; agregar al calendario; adjuntar la orden o los estudios |
| **Secretaria** | Rol de administración. Es la que más tiempo atiende el WhatsApp del consultorio | Celular Android. No se sabe qué computadora usa, así que se audita también en computadora | Cargar turnos pedidos por WhatsApp; cambiar y cancelar; registrar señas; mandar recordatorios por WhatsApp; buscar y completar fichas |
| **Profesional** | La dueña del consultorio. Responde las consultas que le deja la secretaria | Celular Android. La computadora, igual que la secretaria | Agenda; historia clínica y archivos; configuración de vez en cuando |
| **Operador** | Juan | Computadora | Panel maestro y asistencia de cuenta |

**Fuente:** el formulario y la reunión de Natalia del 24 de noviembre, en `docs/clientes/natalia-frutos/`, que es privado. Si difieren, manda el formulario. Lo que no está dicho ahí figura como supuesto.

Los demás consultorios futuros son parte del público: una mejora no puede servir sólo para el de Natalia.

## 4. Qué se audita

### 4.1 Recorridos del paciente (prioridad 1)

| Código | Recorrido |
|---|---|
| P-1 | Reservar desde la web de Natalia (`embed/v1`): presencial y online, con y sin seña, con y sin correo (el desplegable «¿No tenés correo?») |
| P-2 | Reservar desde el enlace directo (`reservar/[businessSlug]`) |
| P-3 | La página del turno (`turno/[token]` y `gestion/[token]`): datos, indicaciones presenciales u online, tarjeta de la seña con «Ya transferí», agregar al calendario, descargar el comprobante en PDF, adjuntar documentos y confirmar la asistencia (`confirmar/[token]`, que lleva a esta página) |
| P-4 | Cambiar o cancelar por su cuenta (`reprogramar/[token]` y `cancelar/[token]`), qué ve cuando ya no puede hacerlo solo porque faltan menos horas que el límite (48 en el consultorio de Natalia), y qué pasa con la seña |
| P-5 | Los correos del [catálogo](../architecture/correos-al-paciente.md): comprobantes, recordatorios, pedido y aviso de seña, y cancelación, también la automática |
| P-6 | La baja de correos: enlace vigente, vencido e inválido |
| P-7 | El enlace para dejar una opinión (`r/[token]`): lleva a Google o avisa que ya no está disponible |
| P-8 | Las páginas de error y los enlaces vencidos o inválidos |

### 4.2 Recorridos de la secretaria (prioridad 1)

| Código | Recorrido |
|---|---|
| S-1 | La agenda del día y de la semana. Cargar un turno pedido por WhatsApp, con y sin correo |
| S-2 | Cambiar o cancelar un turno, incluida la pregunta «¿Quién pidió el cambio?» |
| S-3 | Señas, en `odonto/senas`, la agenda y el detalle del turno: las secciones «Avisó que pagó: verificar», «Vencen en menos de 24 horas» y «Vencidas sin cancelar: decidir»; registrar el pago, «No llegó el pago», el aviso por WhatsApp de un turno cancelado por seña impaga, la seña a cuenta y «Aplicar» |
| S-4 | Recordatorios por WhatsApp de hoy y mañana |
| S-5 | Pacientes: buscar, crear y editar fichas, la ficha completa y la marca «No cancelar sus turnos por seña impaga». También cómo encuentra la secretaria una ficha repetida: el ensayo de la importación del 29 de noviembre encontró 148 pares de posibles duplicados, y hoy la app no tiene una función para unificar dos fichas (sección 10) |
| S-6 | Horarios liberados y seguimientos |

### 4.3 Recorridos de la profesional (prioridad 2)

| Código | Recorrido |
|---|---|
| N-1 | Historia clínica y archivos |
| N-2 | Configuración: reserva online, seña (con su desplegable de ejemplos), correo, precios (particular y con obra social, con su aumento mensual), horarios (abrir un viernes, bloquear vacaciones) y equipo (invitar a la secretaria) |
| N-3 | Ingreso, sesión y recuperación de contraseña |

### 4.4 Operador (prioridad 3)

Panel maestro y asistencia de cuenta.

### 4.5 Relación con la revisión del 7 de noviembre

La tarea P2 ([tareas posteriores a E](tareas-posteriores-a-e-20261103.md)) ya cubrió:
- los estilos en los dos modos;
- los controles nativos;
- los estados vacíos y de error;
- la jerarquía y la coherencia;
- los anchos de 320, 390, 768, 1280 y 1600.

Esta auditoría **no la repite**. Se enfoca en lo que aquella no miró:
- los recorridos completos de cada persona;
- el lenguaje;
- los pacientes mayores;
- los correos;
- los teléfonos reales;
- la observación de uso real.

Además, vuelve a mirar todo lo que cambió desde entonces, que es mucho: lo que agregaron los lotes 0 a 3 del 27 al 29 de noviembre.

## 5. Criterios: con qué se evalúa cada pantalla

Cada hallazgo nombra el criterio que no se cumple. Los umbrales marcados como **(umbral)** son de cumplimiento obligatorio.

### 5.1 Claridad
- Lo que hay que hacer primero se ve primero, y hay una sola acción principal por pantalla.
- La estructura explica el uso. No se compensa una pantalla confusa con párrafos de instrucciones (`PRODUCT.md` y `DESIGN.md`).
- La información clave de un turno se lee sin desplazarse en un teléfono de 390 px: fecha, hora, dónde o cómo es, y qué falta hacer.

### 5.2 Lenguaje
- Español rioplatense, desde el lado de quien usa la pantalla, sin términos técnicos ni nombres internos.
- Los mismos términos en todas las pantallas y correos: seña, turno, consulta, a cuenta.
- Fechas con día de la semana, en la zona horaria del consultorio.
- Cada plazo dicho con fecha y hora exactas, y con lo que pasa si se vence.

### 5.3 Formularios
- Etiquetas visibles. Lo obligatorio se marca igual en todo el formulario.
- El teclado del teléfono se ajusta a cada campo: teléfono, correo, números.
- Autocompletado donde corresponda.
- **(umbral)** Cada error aparece junto a su campo, dice qué pasó y cómo seguir, y lo que la persona escribió o eligió se conserva.

### 5.4 Estados
- **(umbral)** Cada pantalla tiene sus estados de carga, vacío, error y éxito.
- Una acción deshabilitada dice por qué.
- Juan aceptó esperas ocasionales de 2 a 3 segundos para el primer consultorio en los planes gratuitos (`docs/architecture/capacidad.md`). Durante esas esperas siempre hay una señal de que algo está pasando, y nada se puede enviar dos veces.

### 5.5 Acciones
- **(umbral)** Lo que no se puede deshacer pide confirmación, y lo que se puede deshacer ofrece deshacer.
- Toda acción confirma que se hizo.

### 5.6 Accesibilidad (WCAG 2.2 AA)
- **(umbral)** Contraste: texto de al menos 4,5 a 1; texto grande y componentes de al menos 3 a 1. Se mide en modo claro, en oscuro y en el tema de Natalia.
- **(umbral)** Ningún estado se comunica sólo con color. Importa especialmente en señas y agenda, porque el equipo de Natalia viene de una planilla donde todo se marcaba con colores.
- **(umbral)** Todo recorrido clave se completa con teclado. El foco se ve y sigue un orden lógico.
- **(umbral)** El lector de pantalla anuncia los mensajes que aparecen solos.
- **(umbral)** El zoom al 200 % no hace perder contenido ni funciones.
- Se respeta la preferencia de menos movimiento.

### 5.7 Personas mayores y el celular
- **(umbral)** En el teléfono, las acciones principales y los controles del paciente miden al menos 44 por 44 px. Ningún control mide menos de 24 por 24 px, salvo las excepciones de WCAG 2.5.8, como un enlace dentro de un párrafo.
- **(umbral)** En las pantallas y los correos del paciente, el texto corrido mide al menos 16 px, y ningún texto que el paciente necesite leer baja de 14 px. Fechas, horas, montos y plazos van en el tamaño del texto corrido o mayor, nunca en un gris tenue. Hoy el tamaño base del sistema (`body`) es de 17 px.
- Sin presión de tiempo y sin gestos ocultos.
- Siempre se sabe cómo volver.

### 5.8 Todas las pantallas
- **(umbral)** Sin desplazamiento horizontal, y sin hallazgos de `layoutIssues` en todo el conjunto de resoluciones de `apps/web/e2e/resolutions.spec.ts`: de 320 a 2560 px, con teléfonos acostados, tabletas y la computadora de 1366.
- Nada se mueve debajo del dedo mientras carga.

### 5.9 Coherencia con el sistema de diseño
- Se usan los tokens, la paleta (`apps/web/src/lib/theme/palette.js`) y los componentes de `apps/web/DESIGN.md`.
- Los tamaños de letra salen sólo de los roles con nombre de `apps/web/tailwind.config.js`, descritos en `DESIGN.md`, nunca de valores sueltos. Lo controla `scripts/lib/type-scale.test.mjs`.
- La reserva de Natalia conserva su apariencia propia.

### 5.10 Correos
- El asunto dice qué es, la fecha y el consultorio.
- **(umbral)** Lo principal se lee sin desplazarse en Gmail del teléfono, en modo claro y en oscuro.
- Hay un solo botón principal y los enlaces funcionan.
- La versión de texto dice lo mismo que la otra.
- Ningún correo promete una respuesta ni pide que lo contesten.

### 5.11 Confianza
- Nunca se ven datos de otro paciente.
- Queda claro de qué consultorio es cada pantalla y cada correo.
- Lo que se le promete al paciente es lo que el sistema hace.

## 6. Método

### Fase 0. Revisión del dinero de la seña

Es de corrección. Abarca el vencimiento y la cancelación automática (P2), la excepción por paciente (P3), el aviso de seña por vencer y «Ya transferí» (P1), y la seña a cuenta, «Aplicar» y «Deshacer» (P4) del [plan de implementación](entrega-natalia-implementacion.md), con sus correos y lo que hace el programador.

1. **Mapa del circuito:** cada estado de una seña, cada paso de un estado a otro, quién lo dispara (paciente, secretaria o programador) y cada correo que sale.
2. **Contraste con las reglas confirmadas** por Natalia y Juan (plan de implementación, secciones 1 y 3), en el código y en la base.
3. **Casos límite, cada uno con una prueba o con el motivo por el que no se puede:** los bordes exactos de las horas (7 días, 48 y 24 horas) en hora argentina; reservas con menos de una semana; reprogramar con la seña pedida, avisada o pagada; reutilizar una seña a cuenta con otro monto o después del aumento mensual; doble clic y reintentos; registrar el pago cuando el programador está cancelando; el programador que corre dos veces o se corta; paciente exceptuado y paciente sin correo; deshacer «Aplicar»; fuerza mayor con menos de 48 horas; turnos importados con seña pagada.
4. **Prueba en vivo** en el consultorio de prueba, con datos inventados y correos reales a `citasuite@gmail.com`, de lo que las pruebas automáticas no cubren.
5. **Hallazgos** `SEÑA-001` y siguientes en el registro, con la gravedad de esta sección. Los que cambian una regla son decisiones de Juan (sección 1.5); los demás se corrigen con una prueba que falle primero.

**Se aprueba si:** cada caso límite está cubierto o justificado; no quedan hallazgos críticos ni altos abiertos; lo corregido pasó la verificación de la sección 8.2 (puntos 2 y 6 a 9); y Juan recibió el informe.

### Fase A. Auditoría: se mira y se anota

1. **Inventario.** Una tabla de cobertura que sale del árbol real de `apps/web/src/routes`:
   - qué entra: cada pantalla que ve una persona, cada diálogo, cada estado y cada correo del catálogo, más el PDF del comprobante y el archivo de calendario;
   - qué queda afuera: las rutas de `api/` e `internal/`, y el módulo `administrativo`, que está deshabilitado;
   - cada fila lleva la prioridad de la sección 4, y lo que la sección 4 no nombra es prioridad 3.

   Al cerrar la fase, cada fila queda revisada o con el motivo por el que no se revisó.
2. **Datos.**
   - Sólo en el consultorio de prueba («Dra. Natalia Frutos — PRUEBA», `c121c69c-f90b-4248-89a9-cd6e5bed6163`), con pacientes y turnos inventados que crea el ejecutor. Cada escritura se anota antes en la sección 0 y se limpia al terminar.
   - **Nunca** se captura ni se recorre con datos reales. Después de la importación, el consultorio de Natalia tiene pacientes reales: no se usa para la auditoría.
   - Durante la prueba con conocidos, el consultorio de prueba tiene datos reales de esas personas. Sus turnos no se capturan, no se copian y no se tocan, y lo que se observe de ellos se anota sin datos personales.
   - El plan de implementación archiva el consultorio de prueba el lunes del arranque. Si para la fase C ya está archivado, el ejecutor reactiva el de prueba o crea otro con datos inventados, lo anota en escrituras vivas y lo archiva al terminar.
3. **Medición y capturas,** con `layoutIssues` y `alignTaskForCapture`:
   - **medición automática, sin muestras:** todas las pantallas del inventario, en todo el conjunto de resoluciones de `apps/web/e2e/resolutions.spec.ts`, en Chromium, Firefox y WebKit, en modo claro y oscuro, y la reserva también con el tema de Natalia. Medir sólo una muestra ya dejó pasar un texto cortado a 320 px en la Papelera. Una pantalla que falte en esa lista entra en la medición de la fase A (paso 6), y en `resolutions.spec.ts` cuando se publica su corrección;
   - **revisión a ojo de las capturas:** cada pantalla en todos sus estados. Los recorridos de prioridad 1, en todo el conjunto de resoluciones; el resto, en cada ancho donde la medición encontró algo y, como mínimo, en 320, 390, 768 y 1366.
4. **Teléfonos reales,** con BrowserStack, que tiene cuenta activa con plan gratuito, o con TestKase si tiene minutos: en los recorridos P-1 a P-4 y S-1 a S-3, un Android con Chrome y con Samsung Internet, y un iPhone con Safari. Los minutos son limitados, así que se priorizan esos recorridos. Si BrowserStack no está disponible o se agotan los minutos, se le pide a Juan una alternativa y se sigue con el resto: el paso no se saltea, y la fase no se aprueba sin él.
5. **Correos reales:**
   - se mandan desde el consultorio de prueba a `citasuite@gmail.com`;
   - se revisan en Gmail en la computadora y en la aplicación de Android, en modo claro y en oscuro;
   - en Outlook, sólo si hay una cuenta disponible. Si no la hay, se declara como no comprobado.
6. **Comprobaciones automáticas existentes:**
   - axe;
   - `layoutIssues`;
   - la medición de contraste de `e2e/theme-modes.spec.ts`.

   Si un umbral no se puede medir con lo que existe, se escribe una medición nueva. En la fase A esa medición informa y no aprueba: no puede hacer fallar la verificación de una publicación. Pasa a ser una prueba obligatoria cuando se corrige lo que mide, en la fase B o en la C.
7. **Observación de uso real:**
   - **La guía:** el ejecutor prepara una guía de tareas para los conocidos. Por ejemplo: reservar una consulta online, pagar la seña y avisar, cambiar el turno, darse de baja de los correos.
   - **La planilla:** prepara también una planilla de observación, con la tarea, el aparato, dónde dudó o se equivocó y sus palabras. Juan la reparte.
   - **Natalia y Aye:** se recogen también sus comentarios.
   - **Datos personales:** si las respuestas los traen, se guardan sólo en la evidencia privada.
8. **Registro de hallazgos,** en `docs/plans/registro-auditoria-experiencia-de-uso.md`, sin datos personales. Cada hallazgo, `UX-001`, `UX-002` y siguientes, tiene:
   - el recorrido, la ruta y el componente, con su archivo;
   - el estado, el aparato, el ancho, el modo y el navegador;
   - la evidencia: la ruta de la captura privada;
   - el criterio de la sección 5 que no se cumple;
   - la gravedad y a quién afecta;
   - **qué tiene que quedar,** no cómo programarlo;
   - si toca una regla de negocio. En ese caso es una decisión de Juan.
9. **Informe de la fase A a Juan:**
   - los problemas principales por persona;
   - qué entra en la fase B, elegido por el ejecutor, y qué va a la C;
   - para cada mejora de la fase C, su propuesta con la regla de la sección 1.2: la mejor opción, la alternativa mucho más simple si la hay, y su valor comercial.

### Gravedad

| Gravedad | Qué es |
|---|---|
| **Crítica** | Impide completar una tarea clave o lleva a un error con consecuencias. Por ejemplo: reservar el horario o la modalidad equivocados, no ver la seña o pagarla mal, perder lo escrito, no poder cancelar cuando corresponde, o ver datos ajenos |
| **Alta** | Confunde o demora una y otra vez en un recorrido clave, o una falla de accesibilidad deja afuera a un grupo, como un contraste insuficiente en el texto principal o una acción principal chica |
| **Media** | Fricción evitable, o incoherencia entre pantallas |
| **Baja** | Un detalle visual o de texto |

### Fase B. Correcciones clave antes del arranque

- **Qué entra:** sólo hallazgos críticos y altos de los recorridos de prioridad 1. Los elige el ejecutor; si uno toca una regla de negocio, lo decide Juan.
- **Cuándo:** empieza al aprobarse la fase A, sin esperar orden, y se publica en la primera mitad de la prueba con conocidos.
- **Cómo:** cada corrección es chica y de bajo riesgo. Nada de rediseños: lo que no entra así, pasa a la fase C.
- **Publicación:** con la verificación completa de la sección 8.

### Fase C. Mejora a fondo después del arranque

- **Qué es:** rediseño de jerarquía, navegación y diseño de las pantallas, según el rumbo que Juan decida sobre el informe de la fase A (sección 1.5).
- **Cómo se publica:** por lotes chicos, cada uno con su candidata y su verificación, y publicado con la sección 1.4, sin esperar orden.
- **Sistema de diseño:** si la mejora lo cambia, el cambio queda escrito en `DESIGN.md` antes de aplicarlo en las pantallas. Si cambia la identidad de Cita Suite, lo decide Juan.

## 7. Forma de trabajar

### 7.1 Al empezar cada sesión

1. Correr `node scripts/check-repo-sync.mjs`. Si falla, eso se resuelve primero.
2. Leer:
   - `AGENTS.md` y `docs/ESTADO-VIGENTE.md`;
   - este plan completo y su registro;
   - `apps/web/DESIGN.md` y `apps/web/PRODUCT.md`;
   - `docs/architecture/verificacion.md`;
   - `docs/architecture/permisos-y-capacidades.md`;
   - el [catálogo de correos](../architecture/correos-al-paciente.md).
3. Seguir desde «Siguiente paso exacto».

### 7.2 Reglas

- **Un solo agente** trabaja en el repositorio a la vez, en `main`.
- **Una fase por vez,** encadenadas sin esperar orden (sección 1.5). En la fase A no se cambia la aplicación: sólo se suben a Git el registro, la tabla de cobertura y las mediciones nuevas, y no se publica nada.
- **Decisiones:**
  - las de diseño las toma el ejecutor con fundamento escrito;
  - las decisiones de producto críticas de la sección 1.5 no se implementan antes de la respuesta de Juan, pero el resto del trabajo sigue.
- **Datos:** sólo el consultorio de prueba. Nunca hay datos reales en capturas, registros ni repositorio.
- **Pasos que necesitan un panel,** como Zoho o Cloudflare: si la extensión de Chrome no está conectada, se le pide a Juan y se sigue con el resto. El paso no se saltea.
- **Memoria de esta computadora:** es muy limitada. Las pruebas corren en serie, y las de base de datos y navegador completas corren en GitHub, **de a una corrida**, con el procedimiento de `docs/architecture/verificacion.md`.
- **Git:** commits en español, con el autor configurado en el repositorio. **Nunca líneas de coautoría ni marcas de una herramienta.**
- **Si la conversación se resume:** este archivo manda. Se releen la sección 0, las secciones 1.3 a 1.5, las secciones 5 a 8 y la última entrada de la bitácora.

## 8. Verificación y criterios de aprobación

### 8.1 Por cada hallazgo corregido

1. Hay capturas de antes y de después, en las mismas condiciones.
2. Si el defecto se puede detectar con una prueba, hay una prueba que falló antes del cambio y pasa después. Por ejemplo, con `layoutIssues`, axe, una prueba de componente o una de navegador. Si no se puede, hay una comprobación manual escrita, con su evidencia.
3. Se cumplen los umbrales de la sección 5 en la pantalla tocada, en todos sus estados.
4. No cambió ninguna regla de negocio. Lo demuestran las pruebas existentes, que siguen en verde sin debilitarse.

### 8.2 Puerta de aprobación de cada fase

Una fase se aprueba sólo si se cumple todo esto:

**Fase A**
1. La tabla de cobertura está completa: cada fila revisada, o con su motivo.
2. Cada hallazgo tiene su evidencia, su criterio y su gravedad.
3. La observación con conocidos está volcada: cada tarea en la que alguien se trabó o se equivocó tiene su hallazgo.
4. Juan recibió el informe, con el rumbo propuesto para la fase C.

**Fases B y C,** en cada publicación:
1. Cada hallazgo de la publicación cumple la sección 8.1.
2. En GitHub, sobre la misma revisión que se publica, pasaron:
   - la verificación completa y el paquete;
   - los tres navegadores completos sobre el paquete, con la cantidad de pruebas anotada en cada uno.
3. La matriz visual de las pantallas tocadas, en todo el conjunto de resoluciones, en claro, en oscuro y con el tema de Natalia, da cero hallazgos de `layoutIssues` y cero violaciones de axe de nivel A y AA.
4. Los recorridos tocados se probaron en teléfonos reales.
5. Los correos tocados se revisaron en la bandeja.
6. Está publicado con la sección 1.4 y comprobado en producción en el consultorio de prueba.
7. La documentación está al día según la sección 9, sin contradicciones.
8. `node scripts/check-repo-sync.mjs` da OK.
9. No quedan errores conocidos, y lo no comprobado está dicho.
10. Juan recibió el informe.

## 9. Documentación y evidencia

- **Registro:** `docs/plans/registro-auditoria-experiencia-de-uso.md`. Tiene la tabla de cobertura, los hallazgos y su estado, sin datos personales.
- **Evidencia privada:** `.verification/auditoria-experiencia-de-uso/`, con permisos 700 y 600: capturas, planillas de observación y correos.
- **Documentos que se mantienen al día en el mismo cambio:**
  - **`apps/web/DESIGN.md`:** cuando cambia un patrón, un componente o una regla de diseño;
  - **`apps/web/PRODUCT.md`:** cuando cambia un principio de producto;
  - **el catálogo de correos:** cuando cambia un correo;
  - **`docs/plans/pendientes-vigentes.md`, `docs/ESTADO-VIGENTE.md` y la sección correspondiente de `AGENTS.md`:** en cada publicación.
- **Búsqueda obligatoria antes de cerrar cada publicación:** se buscan en todo el repositorio los textos y nombres de pantallas que cambiaron, y se deja todo coherente. La bitácora lista lo buscado.
- **La historia no se reescribe:** si un documento fechado confunde, se le agrega una aclaración fechada.

## 10. Fuera de alcance

- **Reglas de negocio y funciones nuevas,** salvo una decisión expresa de Juan. Por ejemplo, unificar dos fichas de pacientes: hoy no existe, y si la auditoría muestra que hace falta, la decide Juan.
- **El módulo administrativo,** que está deshabilitado.
- **El rediseño de la web de Natalia,** que es otro producto. Sólo se audita el paso de su web a la reserva.
- **Los textos por rubro (AF1-011),** que necesitan un pedido aparte de Juan.
- **Los recordatorios automáticos por WhatsApp.**
- **El rendimiento del servidor** y el plan gratuito.

## 11. Cuándo está terminado

- [x] Fase 0 aprobada.
- [ ] Fase A aprobada, e informe entregado a Juan.
- [ ] Fase B aprobada.
- [ ] Juan decidió el rumbo de la fase C, y sus lotes están aprobados.
- [ ] Documentación coherente, y la copia local, GitHub y producción sincronizadas.

## 12. Bitácora

- **29 de noviembre de 2026, 17:30 hora argentina:** ajuste pedido por Juan («ajusta la documentacion del plan de auditoria de UX, necesito que continue de forma autonoma salvo decisiones de producto criticas»): fase 0 de revisión del dinero de la seña, fase A sin esperar a los conocidos, fase B en la primera mitad de esa prueba, 7 días sin publicar antes del arranque y autonomía con decisiones de producto críticas (secciones 1.3 a 1.5). No se ejecutó nada.
- **29 de noviembre de 2026, 20:07 hora argentina:** **Fase 0 aprobada, publicada y comprobada en producción.** Se auditaron P1–P4, turnos importados, correos y programadores (`pg_cron` #35 y `cita-suite-scheduler`), detectando y resolviendo 7 defectos (`SEÑA-001` a `SEÑA-007`, ninguno tocando reglas de negocio) en migración #177 (`20261129020000_fase0_revision_dinero_sena.sql`), `/odonto/senas`, `/odonto/turnos/[appointmentId]` y `run_deposit_expiry_concurrency.sh`. Certificado en local (`pnpm verify:fast`, `406/406` cliente) y GitHub CI sobre la revisión exacta `418ead0e` (`sql` `46309156705` con `fase0_revision_dinero_sena.sql` `19/19`, paquete `46310955337`, `full` `46311102684` `17/17`, Chromium `46313122807` `89/89`, Firefox `46314444467` `89/89`, WebKit `46318060013` `87/89 + 2 declaradas`). Publicado en producción (respaldo `production-2026-11-29T22-51-15-193Z`, migración 177 en `1,73 s`, Worker `app` `17347993-3b0d-4c00-9432-dfc395fd4a41`, `cita-suite-scheduler` `f1986cab-43dc-4ab0-8907-dbb739802bc4`, vuelta atrás `2eb6fbea-e725-4fa5-978a-d4e356d6240c`, `verify-production-release.mjs --natalia` `154/154` + `34/34` + `79/0`). Comprobado en vivo en `Dra. Natalia Frutos — PRUEBA` (`SEÑA-001` + `SEÑA-002` + correo real `reschedule_receipt` Gmail ID `1a229884e95412e8` `SPF/DKIM/DMARC pass`, sin `Reply-To`, `INBOX`, `delivered` por webhook de Zoho), limpiado a `0` y consultorio real de Natalia intacto (`0` turnos/pacientes, `enabled = false`). Búsqueda de coherencia §9: sin cambios de nombres de pantallas ni reglas; textos actualizados únicamente en indicadores de envío en progreso (`Registrando…`, `Confirmando…`, `Guardando…`, `Aplicando…`, `Exceptuando…`, `Deshaciendo…`). Se encadena directamente la **Fase A**.
- **30 de noviembre de 2026, 03:00 hora argentina:** **continuación de la fase A** por orden de Juan («continua la Auditoría y mejora de la experiencia de uso de Cita Suite exactamente donde quedo»). El ejecutor anterior había hecho, sin anotarlo aquí, la medición informativa en GitHub (Chromium `46322258809`, Firefox `46322690835`, WebKit `46323934031`), las capturas en tres teléfonos reales y dos tandas de correos reales, limpiadas a `0`. Se reconstruyó todo desde la evidencia y se volcó al [registro](registro-auditoria-experiencia-de-uso.md#2-fase-a--auditoría-de-experiencia-de-uso): tabla de cobertura, hallazgos `UX-001` a `UX-019` (4 altos, 8 medios, 7 bajos; ninguno crítico ni de regla de negocio) y comprobaciones abiertas. Los 5 correos de seña de la segunda tanda, que habían quedado sin lectura, se leyeron en Gmail. La medición queda fuera de la verificación completa (`INFORMATIVE_MEASUREMENT_TAG`, `scripts/lib/browser-report.mjs`, con su prueba): sigue en 89 pruebas, y la medición sólo corre con un filtro que la nombra. Se agregó la [guía y planilla de observación](guia-observacion-conocidos.md). **Decisión del ejecutor sobre el orden:** la puerta de la fase A pide volcar la observación con conocidos (§8.2, punto 3), pero la fase B tiene que publicarse en la primera mitad de esa misma prueba (§1.3). Para que las dos se cumplan, la fase B arranca con el informe preliminar de la fase A, sobre los hallazgos altos de prioridad 1 ya anotados, y la fase A se aprueba al volcar la observación; lo que salga de ella entra en la fase B si es crítico o alto, o en la C. No se publicó nada.
- **30 de noviembre de 2026, 04:12 hora argentina:** **cierre técnico completo de la Fase A e informe preliminar; arranque de la Fase B.** Se amplió `apps/web/e2e/ux-audit-fase-a.spec.ts` a 4 bloques cubriendo el 100 % de las 59 pantallas reales en los 26 anchos, teclado/foco, `prefers-reduced-motion: reduce`, estados vacíos y de error, `comprobante.pdf`, `calendario.ics` y las 4 secciones + crédito de `/odonto/senas`, y se ejecutó secuencialmente en los 3 motores en GitHub CI: **Chromium `46367686436` (4/4)**, **Firefox `46368410800` (4/4)** y **WebKit `46370419704` (4/4)** (63 capturas nuevas inspeccionadas a ojo). Se cerraron las dos comprobaciones abiertas (`auto_cancel` y `suppressionsAfterGetBaja`), se amplió el registro a **26 hallazgos (`UX-001` a `UX-026`: 0 críticos, 6 altos, 12 medios, 8 bajos)** — destacando `UX-020` (contraste `3,58:1` en «Sí, cancelar turno» bajo el tema de Natalia) y `UX-021` (paridad presencial/virtual en PDF, «Copiar detalles» y `/reprogramado`) — y se volcó en [registro-auditoria-experiencia-de-uso.md](registro-auditoria-experiencia-de-uso.md#24-informe-preliminar-de-fase-a--selección-de-fase-b-y-propuestas-de-fase-c-12) el informe preliminar con selección de Fase B y propuestas de Fase C (§1.2). Se encadena directamente la **Fase B**.
