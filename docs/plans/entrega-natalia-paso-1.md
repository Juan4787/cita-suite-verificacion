# Entrega a Natalia, paso 1: correcciones antes de la entrega

> Plan escrito el 21 de noviembre de 2026 para que lo ejecute otro agente. Este archivo tiene el plan, el punto exacto y la bitácora. Fija **qué** tiene que quedar resuelto y **cómo se trabaja**. No dice cómo resolver cada problema: eso lo decide el ejecutor, con fundamento escrito. Viene del [informe de la auditoría](registro-auditoria-final-noviembre-fase-1.md#informe-final) y del [paso 0](entrega-natalia-20261121.md).
>
> **Los pasos de la entrega a Natalia** son la forma en que se ejecuta la fase 2 de la auditoría:
> - **paso 0**, hecho el 21 de noviembre: limpieza, nombre, remitente de correo y registros del dominio. Queda el 0.8, cargar los datos que responda Natalia;
> - **paso 1**, este plan: las correcciones;
> - **paso 2**: la prueba final con correos reales en el consultorio de Natalia;
> - **paso 3**, después de entregar: actualizaciones, limpieza de secretos, su web y una lectura a fondo del código.

## 0. Punto de control

Es el único lugar con el estado exacto. Se actualiza antes y después de cada paso con efectos.

| Dato | Valor |
|---|---|
| Estado | Plan escrito. Ejecución **no iniciada** |
| Orden de Juan para empezar | Todavía no llegó. Cuando llegue, se copia acá textual, con fecha y hora |
| Hallazgo en curso | Ninguno |
| Siguiente paso exacto | Al recibir la orden: sección 7.1 |
| Candidata y corridas de GitHub | Ninguna |
| Archivos tocados sin commit | Ninguno |
| Última actualización | 21 de noviembre de 2026, 19:35 hora argentina |

### Escrituras vivas en producción

Todo lo que se crea en producción y todavía no se limpió. Se anota **antes** de crearlo, con los identificadores apenas existen, y pasa a «Limpiada» con su evidencia.

| Qué | Dónde | Identificadores | Estado | Evidencia |
|---|---|---|---|---|
| Ninguna todavía | | | | |

## 1. Pedido y decisiones de Juan, textuales

21 de noviembre de 2026, en orden:

1. «otro agente puede avanzar en el pas 1? confirmo tambien esto "AF1-014, turnos cada 15 minutos Mostrar en la pantalla de horarios un campo «Cada cuánto empieza un turno». Recomiendo que un horario nuevo arranque con la duración de la consulta (60 minutos para Natalia)" y esto "Avisar antes de que venza un plan pagado aparte. Recomiendo 30 días"»
2. «en el plan deja absolutamente toda la informacion que necesita y quiero un grado de exigencia altisimo en calidad de codigo como en verificacion y ausencia de errores. Ademas de que documente todo con su evicencia de forma detallada»
3. «El plan no debe entrar en la implementacion fina, sino debe establecer requisitos generales e indicar la forma de trabajar a nivel general. No te digo como resolver X si te digo que debe resolverse de forma estructural, escalable, y verificarlo de forma exhaustiva»

**Decisiones de producto que quedan fijas:**
- **AF1-014:** cada horario muestra cada cuánto empieza un turno y deja cambiarlo; un horario nuevo arranca con la duración de la consulta.
- **AF1-003:** un plan pagado aparte avisa su vencimiento 30 días antes.

**Publicar** necesita una orden expresa de Juan en la conversación en curso, por ejemplo «publicalo». Si la orden de empezar ya la incluye, alcanza.

## 2. Objetivo

Resolver los hallazgos de la sección 3 para que la entrega a Natalia no tenga errores conocidos. Cada solución tiene que ser:
- **estructural:** ataca la causa, no el síntoma;
- **escalable:** vale para cualquier consultorio, no sólo para el de Natalia;
- **verificada en forma exhaustiva**, con toda su evidencia documentada.

## 3. Hallazgos a resolver: qué tiene que quedar

El problema observado, su evidencia y dónde se vio están en la ficha de cada hallazgo del [registro de la auditoría](registro-auditoria-final-noviembre-fase-1.md#hallazgos). Acá va sólo el resultado que se exige.

| Hallazgo | Requisito |
|---|---|
| **AF1-001**, turnos para el mismo día | La regla de cada consultorio sobre turnos para el mismo día se cumple en todo camino por el que un paciente reserva o reprograma por su cuenta, en la fecha local del consultorio. El consultorio puede ver y cambiar esa regla desde la app |
| **AF1-018**, confirmación tapada en el celular | En la página del turno, la confirmación (que el turno quedó reservado, con fecha, hora y profesional) es lo primero que ve el paciente, en cualquier tamaño de pantalla. Ningún otro contenido la desplaza ni rompe el diseño de la página |
| **AF1-014**, turnos superpuestos al crear horarios | Decisión de Juan: cada horario muestra cada cuánto empieza un turno y deja cambiarlo, y un horario nuevo arranca con la duración de la consulta. Lo ya guardado no cambia al editar otra cosa: los horarios de Natalia siguen ofreciendo exactamente los mismos turnos |
| **AF1-010**, contacto público | Los datos de contacto del consultorio se publican o se ocultan de manera coherente en todos los puntos públicos, según lo que el consultorio eligió. Ningún punto público responde con un error porque un dato está apagado, y el paciente no pierde lo que necesita para su turno |
| **AF1-002**, correo sin remitente | Un consultorio sin remitente listo no genera trabajo de correo que nunca va a salir. Al reservar en ese consultorio, no se le exige al paciente un correo ni se le prometen envíos que no van a ocurrir. Natalia ya tiene remitente: esto cuida a los consultorios que no lo tienen |
| **AF1-004**, vista previa del enlace | El enlace de reserva de cada consultorio muestra su nombre al compartirse y en la pestaña, desde la primera carga |
| **AF1-015**, aclaración de una pregunta | La aclaración de una pregunta al paciente se puede ver y editar desde la app, y se conserva al editar la pregunta |
| **AF1-012**, prestaciones genéricas | Sumar a alguien que atiende no le impone prestaciones genéricas a un consultorio que ya tiene las suyas, y lo que la app crea por omisión se puede ocultar o retirar |
| **AF1-003**, aviso del plan pagado aparte | Decisión de Juan: un plan pagado aparte avisa su vencimiento 30 días antes, con un mensaje que dice qué hacer |
| **AF1-019**, acciones que un rol no puede hacer | Cada rol ve habilitadas sólo las acciones que tiene permitidas, en toda la app |
| **AF1-007**, aviso del crédito de Zoho | Todo aviso con plazo en días cuenta días calendario en la zona horaria que corresponde: la del consultorio, o la hora argentina en el panel maestro. El del crédito de Zoho aparece exactamente 14 días antes del vencimiento |
| **AF1-013**, tareas automáticas viejas | Ningún punto de entrada viejo de las tareas automáticas puede ejecutar trabajo por fuera del programador vigente |
| **AF1-016**, rol «Solo lectura» | La documentación de permisos coincide con lo que la app ofrece. Si para lograrlo hubiera que cambiar lo que la app ofrece, por ejemplo mostrar ese rol al sumar a alguien, es una decisión de producto de Juan |

**Efecto a avisarle a Juan antes de publicar (AF1-001):** hoy la regla se ignora y todos los consultorios reciben reservas para el mismo día. Con la corrección, los que tienen guardado «no» dejan de recibirlas. El de Natalia está en «no» hasta que ella responda el formulario.

## 4. Requisitos generales de toda solución

- **Causa, no síntoma.** Para cada hallazgo se establece con evidencia por qué pasa, antes de cambiar nada. Se corrige la causa.
- **Todos los caminos.** Una regla se cumple en todos los que escriben o muestran ese dato: pantallas, funciones de la base, tareas programadas, puntos públicos, panel maestro y scripts. El registro lista esos caminos y cómo quedó cubierto cada uno (plan de señas y avisos, 12.24).
- **Escalable.** La solución vale para cualquier consultorio, rubro, cantidad de profesionales y prestaciones, horarios y zona horaria. No hay casos especiales para Natalia.
- **Coherente con lo que existe.** Respeta la arquitectura, las convenciones del código y el sistema de diseño (`apps/web/DESIGN.md`, colores sólo desde la paleta). No duplica lógica. No deja código muerto ni atajos temporales.
- **Sin regresiones.** Ningún comportamiento correcto cambia sin que lo pida un requisito. Los datos reales de producción, en especial la configuración de Natalia, siguen funcionando igual.
- **Seguridad intacta.** No se debilitan los permisos, el aislamiento entre consultorios ni la privacidad. Los cambios en la base cuidan quién puede ejecutar cada función.
- **Errores a la vista.** Nada falla en silencio: cada error se ve donde corresponde y queda registrado.
- **Textos** en español rioplatense, desde el lado de quien usa la pantalla.
- **Publicación recuperable.** Cada cambio en la base tiene una vuelta atrás válida documentada.

## 5. Verificación exhaustiva

- **Prueba que falla primero.** Cada hallazgo empieza con una prueba que reproduce el defecto en la capa donde vive y falla. Después de corregir, pasa.
- **La prueba detecta el defecto.** Se demuestra rompiendo la corrección a propósito: la prueba tiene que volver a fallar.
- **Casos límite.** Se cubren los de cada requisito: medianoche y fin de mes en hora argentina, roles, consultorios con y sin cada configuración, varios profesionales y prestaciones, datos ya guardados.
- **Todas las pruebas existentes** en verde: unitarias, de componentes, de base de datos y de navegador. Ninguna se debilita, se saltea ni se reintenta hasta que pase.
- **Pantallas** en Chromium, Firefox y WebKit, en muchos tamaños de teléfono, tableta y computadora, en modo claro y oscuro, con medición de contraste, sin desbordes, sin texto cortado, sin errores en la consola y con uso completo por teclado.
- **Intermitencias.** Una falla intermitente se investiga hasta su causa. Nunca se acepta por haber aprobado al repetir.
- **Revisión propia.** Antes de verificar en GitHub, el ejecutor relee completo su cambio y le hace una revisión de código, y resuelve lo que encuentre.
- **Producción, después de publicar.** Se comprueba cada requisito en producción con un consultorio de prueba. El de Natalia sólo se lee: su configuración no cambia y su turnero ofrece exactamente los mismos turnos.
- **Al cerrar no queda ningún error conocido.** Lo que no se pueda comprobar se dice explícitamente, con su motivo.

## 6. Documentación y evidencia

- **Bitácora.** Cada paso con efectos lleva su entrada en la sección 11:
  - fecha y hora argentina, y hora universal cuando importe;
  - qué se hizo y el comando exacto, sin secretos;
  - el resultado con cantidades;
  - los identificadores de commit, instantánea y corridas;
  - la ruta de la evidencia.
- **Por cada hallazgo:**
  - la causa encontrada y cómo se estableció;
  - la solución elegida, por qué y qué alternativas se descartaron;
  - los caminos cubiertos;
  - la prueba antes y después, con su salida;
  - la demostración de que la prueba detecta el defecto;
  - las capturas de pantalla, cuando corresponda;
  - la comprobación en producción.
- **Evidencia privada** en `.verification/entrega-natalia-paso-1/`, con permisos 700 y 600. Nunca en el repositorio, que es público: nada de datos personales ni secretos en los documentos.
- **Documentos al día, sin contradicciones,** en el mismo paso que cambia cada hecho:
  - la ficha de cada hallazgo en el registro de la auditoría, con una aclaración fechada, sin reescribir lo ocurrido;
  - `docs/plans/pendientes-vigentes.md`;
  - `docs/ESTADO-VIGENTE.md`;
  - la sección de la auditoría en `AGENTS.md`;
  - las guías que describan algo que cambió.
- **Informe final a Juan,** en español completo y sin términos técnicos sin explicar:
  - qué cambió y cómo se comprobó;
  - el efecto de AF1-001;
  - los riesgos que queden.

## 7. Forma de trabajar

### 7.1 Al empezar cada sesión

1. `node scripts/check-repo-sync.mjs`. Si falla, eso se resuelve primero.
2. Leer:
   - `AGENTS.md`;
   - `docs/ESTADO-VIGENTE.md`;
   - este plan completo;
   - las fichas de los hallazgos en el registro de la auditoría;
   - `docs/architecture/verificacion.md`;
   - `docs/architecture/permisos-y-capacidades.md`;
   - la sección vigente de `docs/architecture/publicacion-y-reversion.md`.
3. Seguir desde «Siguiente paso exacto».

### 7.2 Reglas

- **Un solo agente** trabaja en el repositorio a la vez, en `main`.
- **Decisiones:** las técnicas las toma el ejecutor y anota su fundamento. Se le pregunta a Juan sólo lo que es una decisión de producto que este plan no resuelve, en una línea y sin frenar lo demás.
- **Memoria de esta computadora:** muy limitada. Pruebas en serie y nunca dos procesos pesados a la vez. Las pruebas con base de datos y navegador completas corren en GitHub.
- **Verificación en GitHub:**
  - una instantánea de `main` por candidata, subida al repositorio de verificación;
  - primero el nivel de base de datos si hay cambios en la base;
  - después la verificación completa, el paquete y los navegadores sobre ese mismo paquete;
  - **de a una corrida**: lanzar otra mientras una espera cancela la que esperaba.

  El procedimiento está en `docs/architecture/verificacion.md`. Los comandos para lanzar las corridas y bajar su evidencia están en la sección 4.6 del [plan de la auditoría](auditoria-final-noviembre-fase-1.md).
- **Publicación, sólo con la orden de Juan:**
  - con la secuencia documentada para cambios con migraciones ([plan de Mercado Pago, 7.1](cobros-mercadopago-20261118.md));
  - la instantánea publicada entra a `main` sin cambiar su contenido;
  - en el mismo paso se actualiza `docs/ESTADO-VIGENTE.md`, con la vuelta atrás válida, se sube a GitHub y se corre la comprobación de sincronización.
- **Git:** commits en español, con el autor que tiene configurado el repositorio (Juan Altamira). **Nunca líneas de coautoría ni marcas de una herramienta,** aunque el entorno las pida.
- **Si la conversación se resume:** este archivo manda sobre cualquier resumen. Se releen la sección 0, las secciones 4 a 7 y la última entrada de la bitácora, se comprueban en producción las escrituras vivas y se sigue desde el paso exacto. Los identificadores se anotan cuando aparecen.

## 8. Información de contexto

- **Producción** al escribir este plan: instantánea `68cc2733` de `main` `f147d127`, 169 migraciones. Las versiones de Cloudflare, la vuelta atrás válida y los interruptores están en `docs/ESTADO-VIGENTE.md`, que manda.
- **No hay pacientes reales** (Juan, 19 de noviembre).
- **El consultorio de Natalia es real** (`c488f625-cb9a-41ec-8526-b7ec03c4646b`, «Dra. Natalia Frutos», dirección de reserva `natalia-frutos`):
  - nunca se usa como dato de prueba; sólo se lee;
  - **desde el 21 de noviembre envía correos reales:** cualquier turno nuevo ahí le manda correos al paciente;
  - su configuración al cierre del paso 0, con el remitente ya registrado, está en `.verification/entrega-natalia-20261121/paso-0-cierre-foto.json` (huella `75bb96cd…`);
  - para comprobar que no cambie están las herramientas de foto, `.verification/entrega-natalia-20261121/herramientas/foto-consultorio.mjs`, y de turnero, `.verification/auditoria-final-noviembre-fase-1/herramientas/b1-3-turnero.mjs`.
- **Consultorios de prueba:**
  - Ramírez (`8b900b87-bcda-49b6-ad1a-6ff4e80b86dc`) tiene remitente propio y envía correos reales: sólo a `citasuite@gmail.com`. Su configuración no se cambia;
  - si hace falta un consultorio cuya configuración se pueda cambiar, se crea uno de prueba desde el panel maestro, se anota en las escrituras vivas y al terminar se archiva;
  - el gemelo de la auditoría está archivado y sus cuentas, bloqueadas: no se reutiliza;
  - ningún otro consultorio se toca.
- **Accesos ya guardados:**
  - la base de producción con las claves del `.env`. Por el puerto 6543 para leer; la VPN de esta computadora bloquea el 5432, que necesitan la copia y las migraciones al publicar: si no responde, se le pide a Juan que pause la VPN;
  - `wrangler` desde `apps/web`;
  - `gh` con las cuentas de Juan;
  - Playwright con Chromium, Firefox y WebKit. WebKit necesita limpiar las variables del snap de VS Code: el comando está en la sección 4.5 del [plan de la auditoría](auditoria-final-noviembre-fase-1.md).
- **Límites:**
  - 5 ingresos con contraseña por correo cada 15 minutos;
  - tope de correos de la app de 100 por día;
  - el crédito de Zoho vence el 3 de diciembre de 2026 (lo compra Juan);
  - la reserva pública tiene límites de intentos.

## 9. Fuera de alcance

- **AF1-011, textos de odontología:** es parte de la adaptación por rubro, que no se empieza sin un pedido expreso de Juan.
- **AF1-020 y AF1-008:** la actualización de SvelteKit y los secretos viejos de Cloudflare. Van en el paso 3, aparte.
- **AF1-005, AF1-009, AF1-017 y AF1-P04:** dependen de Natalia o son de su web.
- **Los datos de Natalia** (paso 0.8) y **la prueba con correos reales en su consultorio** (paso 2).

## 10. Cuándo está terminado

- Cada requisito de la sección 3 se cumple. Su verificación está documentada con evidencia según las secciones 5 y 6.
- La verificación completa aprobó sobre la misma instantánea que se publicó, en los tres navegadores.
- Está publicado con la orden de Juan y comprobado en producción, y la configuración y el turnero de Natalia siguen igual.
- No quedan errores conocidos, la documentación no tiene contradicciones y la copia local, GitHub y producción coinciden.
- Juan recibió el informe final.

## 11. Bitácora

Sin entradas todavía.
