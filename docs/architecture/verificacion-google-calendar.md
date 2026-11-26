# Verificación en Google del permiso de Calendar (proyecto «Cita Suite Calendar»)

**Estado al 26 de noviembre de 2026:** **verificación aprobada.**
- El «Centro de verificación» del proyecto muestra «Se verificó la información de tu marca y se muestra a los usuarios» y «Se verificó el acceso a los datos de tu app».
- En «Acceso a los datos», el permiso `calendar.events.owned` figura aprobado.
- La fuente son capturas de Juan del 26 de noviembre.
- Ya no hacen falta los recordatorios del 28 de noviembre y del 4 de enero.
- Falta comprobar en la primera conexión real que el aviso de app no verificada ya no aparece.

**Estado al 23 de noviembre de 2026, 03:50 hora argentina:** **verificación del acceso a datos enviada por Juan; está en revisión de Google.** Juan respondió el cuestionario (uso personal, interno, sólo pruebas y complemento de WordPress: «No» en las cuatro) y marcó las dos confirmaciones. El «Centro de verificación» muestra «El acceso a los datos de tu app está en proceso de revisión». Según «Ver progreso de la verificación», el primer correo del equipo de Confianza y Seguridad llega en 3 a 5 días y la revisión completa tarda de 4 a 6 semanas; ya figuran aprobados los requisitos de la página principal y los lineamientos de la marca (23 de noviembre), la política de privacidad está en revisión y faltan funciones de la app, acceso a datos adecuado y permisos mínimos. Los correos de Google llegan a la dirección de contacto del proyecto. Recordatorios en el calendario de `citasuite@gmail.com`: 28 de noviembre de 2026 a las 10:00 (¿llegó el primer correo?) y 4 de enero de 2027 a las 10:00 (vence el plazo de 6 semanas). Si Google pide un turno de prueba, hace falta un consultorio sintético en producción, con autorización de Juan. El video viejo (`https://youtu.be/fXpu5HcwGkY`) seguía publicado a las 03:50 y conviene borrarlo. **Antes, a las 03:45:** **video nuevo subido y cargado en la consola.** Juan lo subió como «No listado» al canal Cita Suite en `https://youtu.be/bL-r66i7rWE` (197 segundos, comprobado en la página pública) y el agente lo guardó en «Acceso a los datos», donde quedó después de recargar. «Preparar para la verificación» mostraba la marca, el permiso, la justificación y ese enlace; la «Información adicional» se completó con el texto en inglés que explica el idioma de la app, quién inicia la conexión, el único cliente de OAuth y cómo pedir un turno de prueba. **Antes, a la 01:50:** **video regrabado por el agente, todo en inglés, y reeditado sin cortar clics**, guardado fuera del repositorio en `/home/usuario/CascadeProjects/CITA SUITE/Video verificacion Google/cita-suite-google-calendar-demo.mp4` (3 min 17 s, 1824×1140, carteles en inglés en `carteles.srt`). La grabación sin editar y los datos de la edición están en la subcarpeta `grabacion-original/`; esa grabación muestra sin difuminar la cuenta personal de Juan en la elección de cuenta, así que no se comparte. Reemplaza al del 22 de noviembre, que había cortado el aviso de app no verificada y que Juan había subido a `https://youtu.be/fXpu5HcwGkY`. Juan subió el video nuevo y el agente cargó su enlace (ver el estado de las 03:45). La justificación ya está cargada en la consola (836 de 1000 caracteres). Cómo se grabó y qué muestra: «Grabación por el agente».

**Estado al 5 de noviembre de 2026:** permiso declarado el 3 de noviembre; verificación del acceso a datos todavía no enviada. Lo que falta de parte de Juan es grabar el video con el guion de abajo, subirlo y enviarlo. **Estado anterior, 2 de noviembre:**
- **Proyecto:** `cita-suite-calendar-513502`, publicado («En producción»).
- **Cliente:** en uso por la app desde las 03:03 UTC.
- **Marca:** Google ya la verificó.
- **Falta:** verificar el permiso delicado `https://www.googleapis.com/auth/calendar.events.owned`. Hasta entonces los pacientes ven «Google no verificó esta app» y el límite es de 100 usuarios.

La lista de pendientes vigente está en `docs/plans/pendientes-vigentes.md`, sección 4, punto 1.

## Las dos verificaciones de Google (comprobado en la documentación oficial el 2 de noviembre)

1. **Verificación de marca:** Google revisa el nombre, el logo, el dominio y las páginas. **Ya está aprobada** («Se verificó la información de tu marca y se muestra a los usuarios», captura de Juan del 2-nov). Es el requisito previo de la segunda: «you must have a published branding status before you can request verification for data access».
2. **Verificación del acceso a datos:** se pide sólo para los permisos que Google clasifica como sensibles o restringidos. **Estado comprobado el 3 de noviembre con captura de Juan:** en «Acceso a los datos» la tabla «Tus permisos sensibles» está vacía, «No hay filas para mostrar». Es decir, `calendar.events.owned` **todavía no está declarado** en el proyecto. Las versiones anteriores de esta guía decían lo contrario y eran incorrectas. Google exige declarar todos los permisos en la consola antes de pedir la verificación. Para declararlo: ver la sección «Declarar el permiso» más abajo. Pide:
   - una justificación por permiso, que explique también por qué no alcanza uno más acotado;
   - un video en YouTube «No listado», en inglés, que muestre la pantalla de permiso con el nombre de la app, la barra de direcciones con el ID de cliente y la función que usa el permiso;
   - una política de privacidad en el mismo dominio que la página principal, que diga cómo se usan los datos de Google.

   Google indica que puede tardar **hasta 10 días**.

Hasta aprobarse la segunda, Google muestra la pantalla de «app no verificada» y limita la app a **100 usuarios nuevos en total**.

**Por qué antes no se pidió esto:** con «Dashboard Odontologia» nunca se llegó a la segunda. El intento anterior se frenó en la de marca (`acceso-google-calendar.md`: rechazos por el sitio de Netlify, la privacidad y el inicio detrás de acceso), y después quedó bloqueado por el dominio de Supabase.

Fuentes:
- [verificación de permisos sensibles](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification);
- [pantalla de app no verificada y tope de 100 usuarios](https://support.google.com/cloud/answer/7454865?hl=es).

## Enlaces directos

- **Centro de verificación:** https://console.cloud.google.com/auth/verification?project=cita-suite-calendar-513502
- **Acceso a los datos (permisos):** en el menú izquierdo de Google Auth Platform, opción «Acceso a los datos». No tomar una dirección directa de esta sección: no fue verificada.
- **Subir el video:** https://studio.youtube.com, con la visibilidad «No listado».

## Qué es cada cosa que dice «Google Calendar»

Hay tres formas de guardar un turno en un calendario, y sólo una usa el permiso que se verifica:

| Función | Dónde aparece desde E | Qué hace | Permiso de Google |
|---|---|---|---|
| **«Conectar mi cuenta Google»** (gestionado, con `GOOGLE_CALENDAR_MANAGED_ENABLED`) | En la tarjeta del recordatorio de la página del turno, en todos los dispositivos | La app crea el evento, lo actualiza si cambia el turno y lo borra si se cancela | `calendar.events.owned`, el que se verifica |
| **Enlace «Google Calendar»** (`/turno/<token>/ir/google`) | Computadora y teléfonos que no son Android ni iPhone | Abre Google Calendar con el turno cargado; la persona lo guarda | Ninguno |
| **Archivo `.ics`** («Guardar en mi calendario», «Agregar al calendario») | Android, iPhone y computadora | El sistema ofrece los calendarios reales del dispositivo | Ninguno |

**Historia, ya resuelta:** el botón gestionado existió del 4 al 5 de agosto (`4d0905d` → `adf8ddc`) atado a la pregunta por la marca del teléfono, y se retiró sin motivo documentado. El 3 de noviembre no había ninguna entrada visible. E lo devuelve como opción propia, sin depender de la marca: decisión D6 del [plan integral](../plans/plan-integral-avisos-20261105.md#d6-alternativas-de-calendario-sin-suponer-aplicaciones).

**Por qué hay dos permisos de Calendar en Google:** el proyecto «Dashboard Odontologia» tiene su propio cliente de Calendar, de octubre, con el mismo permiso. La app no lo usa desde el 2 de noviembre a las 03:03 UTC y se conserva como antecedente. El que se verifica es «Cita Suite Calendar».

## Declarar el permiso (pendiente, 3 de noviembre)

1. Google Cloud, proyecto «Cita Suite Calendar», menú izquierdo: **Acceso a los datos**.
2. Tocar **«Agregar o quitar permisos»**.
3. En el panel, buscar **Google Calendar API** y marcar exactamente **`.../auth/calendar.events.owned`**, con la descripción «Consultar, crear, modificar y borrar eventos en los calendarios de Google de los que seas propietario». No marcar `calendar.events` ni `calendar`: son otros permisos, más amplios.
4. Tocar **«Actualizar»** y después **«Guardar»** al pie de la página.
5. Comprobar que la tabla **«Tus permisos sensibles»** ahora lista ese permiso. Si no aparece el buscador, verificar en «APIs y servicios → Biblioteca» que Google Calendar API figure como «Administrar» (ya lo estaba el 2 de noviembre).

Mientras no esté declarado, el Centro de verificación no pide la justificación ni el video para ese permiso. Hacerlo antes de pedir la verificación.

**Declarado el 3 de noviembre:** la tabla «Tus permisos sensibles» ya lista `calendar.events.owned` y aparece «Se requiere aprobación». En el campo «¿Cómo se usarán los permisos?» el límite es **1000 caracteres**. La justificación de abajo, sin el texto largo de la sección anterior, ocupa 751. Está también en `.verification/calendar-proyecto-propio-20261102/justificacion-1000.txt`.

> Cita Suite is an appointment-booking app for healthcare practices. Only when a patient chooses "Add to calendar" for their own appointment, we use calendar.events.owned to create one event in the patient's primary calendar with a reminder, update that same event if the practice reschedules the appointment, and delete it if the appointment is cancelled. We only touch events our app created for that appointment; we never read or change the user's other events. The event text is neutral and does not include the patient's name or the booked service. A narrower scope cannot do this: calendar.app.created only covers calendars created by the app, so the event would not appear in the patient's own calendar, and read-only scopes cannot create events.

## Dónde se pide

Google Cloud → proyecto **Cita Suite Calendar** → Google Auth Platform → **Centro de verificación** → «Preparar para la verificación» o «Enviar para verificación». Google pide revisar la información de marca, que ya está verificada, y después el acceso a los datos.

## Justificación del permiso (pegar en inglés, que es lo que leen los revisores)

> **Scope:** `https://www.googleapis.com/auth/calendar.events.owned`
>
> Cita Suite is an appointment-booking app for healthcare practices. After a patient books an appointment, the appointment page offers "Add to calendar". Only if the patient chooses it, we request this scope to create one event for that appointment in the patient's own primary Google Calendar, with a reminder, and to keep that same event in sync: we update it if the practice reschedules the appointment and we delete it if the appointment is cancelled.
>
> The event text is neutral: it does not include the patient's name or the booked service. We only touch events that our app created for the patient's own appointments. We never list, read or modify any other event of the user, and we do not share calendar data with third parties. The refresh token is stored encrypted and is removed when it is no longer needed (for example, when the appointment is cancelled). The patient can revoke access at any time from their Google Account.
>
> A narrower scope does not cover this feature: `calendar.app.created` only works on secondary calendars created by the app, but patients expect the appointment in their own main calendar, next to their other events. Read-only scopes cannot create the event.

Si piden un texto corto en castellano, el sentido es el mismo: sólo si el paciente elige «Agregar al calendario» se crea un evento de su turno en su calendario principal, que se actualiza si el turno cambia y se borra si se cancela. No se leen ni se tocan sus demás eventos.

## Video de demostración: guion exacto

**Requisitos oficiales**, leídos el 5 de noviembre en la [guía de permisos sensibles](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification): mostrar en inglés el permiso tal como lo ve un usuario; que la pantalla de consentimiento muestre el nombre de la app; que la barra de direcciones de esa pantalla muestre el ID de cliente; mostrar cómo empieza la persona el pedido y el uso de cada permiso; subirlo a YouTube como **No listado**. La guía no fija una duración. La política de privacidad debe estar en el mismo dominio que la página principal y decir cómo se usan los datos de Google; desde E, `/privacidad` incluye además la frase de uso limitado.

**Releídos el 22 de noviembre**, en la misma guía y en la [ayuda del video de demostración](https://support.google.com/cloud/answer/13804565): sin cambios en lo anterior. La ayuda agrega dos cosas: el selector de idioma de la esquina inferior izquierda de la pantalla de permiso debe estar en «English», y una narración o carteles de texto ayudan a la revisión. Tampoco fija duración ni cantidad de videos.

**Antes de grabar.** Comprobado de punta a punta el 6 de noviembre sobre producción: en el teléfono con la cuenta `citasuite` crear, mover y retirar, y en computadora la entrada y el `client_id` hasta la elección de cuenta:
1. Producción con E publicada y `GOOGLE_CALENDAR_MANAGED_ENABLED` encendido.
2. Un turno sintético futuro en un consultorio de demostración, con horarios para reprogramar. El del 6 de noviembre (`production-device-a36a381aeaca`, «Consultorio de demostración») se usó para el video del 22 de noviembre y **se borró ese mismo día** con `node scripts/production-device-push.mjs cleanup a36a381aeaca`; el del 23 (`7d443b89d92c`) también se borró. Para grabar otra vez hay que crear uno nuevo: `seed` de ese programa crea el consultorio y el turno, pero no los horarios semanales ni el nombre, que el del 6 de noviembre tenía cargados aparte (todos los días de 8 a 20, cada 30 minutos).
3. Un perfil de Chrome en la computadora con **inglés como primer idioma** (Configuración → Idiomas), para que Google muestre la pantalla de permiso en inglés.
4. En ese perfil, la cuenta `citasuite@gmail.com` ya iniciada **antes** de grabar: la contraseña no aparece en el video.
5. Sin otras pestañas, marcadores ni notificaciones personales visibles.
6. En `https://myaccount.google.com/connections`, con `citasuite@gmail.com`, quitar el acceso de Cita Suite. Si la cuenta ya lo dio, Google muestra «ya tiene acceso parcial» y ninguna casilla; sin ese acceso, muestra el permiso completo, como a un paciente nuevo.

**Grabación**, con carteles breves en inglés (entre comillas, el texto sugerido):
1. `https://cita-suite.com.ar`: «Cita Suite: appointment booking for healthcare practices».
2. `https://app.cita-suite.com.ar/privacidad`, sección «Google Calendar»: «How Google data is used (Limited Use)».
3. El enlace del turno sintético: «A patient opens their appointment page».
4. En la tarjeta del recordatorio (en computadora, dentro de «Agregar al calendario»), tocar **«Conectar mi cuenta Google»**: «The patient chooses to save this appointment in their Google Calendar».
5. En la pantalla de elección de cuenta de Google, **hacer clic en la barra de direcciones** y mostrar `client_id=702611060405-…`: «OAuth client ID». Comprobado el 6 de noviembre: esa pantalla lo muestra, y la siguiente advertencia ya no.
6. Elegir `citasuite@gmail.com`. Si Google muestra que la app no está verificada, seguir con «Advanced» y «Go to Cita Suite»: es lo esperado hasta que Google apruebe.
7. Google pide dos pasos, comprobados en el teléfono el 6 de noviembre: primero el ingreso a Cita Suite, con «Continue»; después la pantalla de permisos, con el nombre **Cita Suite**, el permiso de Calendar y **una casilla que hay que marcar**. Mostrar el nombre y el permiso: «App name and requested permission». Marcar la casilla y aceptar con «Continue».
8. De vuelta en la página del turno, recargar hasta ver **«Recordatorio guardado en tu calendario»**: «The app created one event for this appointment».
9. En `calendar.google.com`, abrir el evento del día del turno: «Neutral title, with reminders».
10. En la página del turno, **Reprogramar** a otro horario y confirmar; recargar Google Calendar y mostrar el evento en el horario nuevo: «Rescheduling updates the same event».
11. En la página del turno, **Cancelar** y confirmar; recargar Google Calendar y mostrar que el evento ya no está: «Cancelling deletes that event. No other event is read or changed».

**Después de grabar:**
1. Revisar el video completo: no deben verse contraseñas, códigos, correos privados ni otra cuenta.
2. El agente invalida el enlace del turno sintético, que quedó en la barra de direcciones.
3. Subirlo en `https://studio.youtube.com` con visibilidad **No listado**.
4. En el Centro de verificación, pegar el enlace y la justificación de arriba. **No cambiar la marca** (nombre, logo, dominios) mientras Google revisa.

## Grabación por el agente (22 y 23 de noviembre)

Juan lo autorizó el 22 de noviembre («Dale empeza. al video lo subo yo a youtube»). El agente manejó Chrome con la extensión Claude in Chrome, en el perfil de Chrome donde `citasuite@gmail.com` es la cuenta principal.

**Por qué se regrabó el 23 de noviembre:** al ir a cargar el enlace, la consola de Google dice en el campo del video: «La pantalla de app no verificada aparecerá en tu cuenta de prueba. Esto es normal y debe mostrarse en el video». La versión del 22 la había cortado porque salía en español. Juan pidió regrabarlo «correctamente» y recortar los tiempos muertos. Para que todo saliera en inglés se cambió el idioma preferido de la cuenta `citasuite@gmail.com` a «English (United States)» en `myaccount.google.com/language`; quedó así.

**Lo que muestra la versión del 23**, en 2 min 7 s: la página principal; la política de privacidad y su sección de Google Calendar; la página del turno; «Agregar al calendario» → «Conectar mi cuenta Google»; la elección de cuenta con el `client_id` completo en la barra de direcciones; el aviso «Google hasn't verified this app», «Advanced» y «Go to Cita Suite (unsafe)»; el ingreso a Cita Suite; la pantalla de permiso con el nombre y el único permiso; la casilla y «Continue»; la confirmación en la app; el evento en Google Calendar; la reprogramación y el mismo evento movido, con avisos de 1 día y 2 horas antes; la cancelación y el evento borrado, con otro evento de la semana intacto. Todas las pantallas de Google están en inglés. **Edición final (01:50), a pedido de Juan:** la primera edición del 23 (2 min 7 s) cortaba clics y hacía saltar de una pantalla a otra. Juan pidió que se vean los movimientos del puntero y las cargas, y que sólo se corte donde no pasa nada. La edición final:
- mide con ffmpeg la diferencia máxima de píxel entre cuadros seguidos (`tblend=all_mode=difference,signalstats`; el ruido de compresión llega a 8) y corta sólo dentro de tramos sin ningún cambio, dejando 2 s al empezar y 0,8 s al terminar cada tramo, y más en el identificador de cliente y en la pantalla de permiso;
- quedaron 14 cortes que quitan 67 s de espera; en 9 el cuadro anterior y el siguiente son idénticos, y en los otros 5 sólo cambia el brillo del borde naranja de la extensión, que se suaviza con un fundido de 0,4 s;
- marca cada uno de los 12 clics con un anillo amarillo de 0,7 s en la punta del puntero de la extensión, que se ubicó buscando su etiqueta naranja «Clicking» cuadro por cuadro;
- nombra en los carteles el botón que se toca.

El guion de edición es `grabacion-original/editar4.py`.

La descripción que sigue, hasta «Hallazgos», es de la versión del 22.

**Cómo se filmó:**
- Con `ffmpeg -f x11grab -window_id <ventana>`, que toma sólo la ventana de Chrome, con la barra de direcciones, aunque otra ventana la tape. Funcionó con VS Code adelante, así que Juan pudo seguir usando la computadora. La grabación propia de la extensión no sirve: sólo toma el contenido de la página, sin el `client_id`.
- La ventana se trajo al frente y se pasó a 16:9 con la biblioteca Wnck de GNOME (`gi.repository.Wnck`), porque no hay `xdotool` ni `wmctrl`.
- Mientras grababa, el agente anotó la hora de cada paso; con eso se armaron los carteles en inglés. Van en una franja negra debajo de la imagen, para no tapar ningún botón.

**Qué muestra el video**, en este orden: la página principal; la política de privacidad y su sección de Google Calendar; la página del turno; «Agregar al calendario» → «Conectar mi cuenta Google»; la elección de cuenta con el `client_id` completo en la barra de direcciones; el cambio del selector de idioma a «English»; el ingreso a Cita Suite y la pantalla de permiso en inglés, con el nombre y el único permiso; la casilla y «Continue»; la confirmación en la app; el evento en Google Calendar, con avisos de 1 día y 2 horas antes; la reprogramación y el mismo evento movido; la cancelación y el evento borrado, con otro evento de la semana intacto.

**Edición:**
- **Se cortó el aviso de «Google no verificó esta app».** Google lo muestra en el idioma de la cuenta y sin selector, así que salía en español. Un cartel avisa del corte. Ese aviso desaparece cuando Google aprueba la verificación.
- Se recortaron dos esperas sin acción: un minuto con la página quieta y el aviso de modo oscuro de Google Calendar.
- Se difuminó la fila de la cuenta personal de Juan en la elección de cuenta. El correo de desarrollador que Google muestra en la pantalla de permiso queda visible, porque lo ve cualquier usuario.
- Se ven el borde naranja y el cartel de la extensión («Claude is working here») y la barra de Chrome «Claude comenzó a depurar este navegador». No tapan nada de lo que pide Google.

**Hallazgos útiles para otra grabación:**
- Si la cuenta ya había dado el permiso antes, Google no entrega el permiso duradero y la app vuelve a pedirlo con `prompt=consent` (`apps/web/src/routes/oauth/google-calendar/callback/+server.ts`). Para una toma limpia, antes de grabar hay que quitar el acceso de Cita Suite en `myaccount.google.com/connections` («Borrar todo» en la entrada que tiene el permiso de Calendar).
- El idioma elegido en la elección de cuenta se pierde en el aviso de app no verificada. Hay que volver a elegir «English» en la pantalla de ingreso.
- Crear, mover y borrar el evento se sincronizó en el momento, sin esperar al cron de cada cinco minutos.
- **Con la cuenta en inglés no hace falta tocar el selector de idioma:** todas las pantallas de Google salen en inglés, incluido el aviso de app no verificada.
- **El pedido a Google vence a los 10 minutos** (`expires_at` en `google_calendar_oauth_attempts`, migración `20261104050000`). El 23 de noviembre una llamada al navegador quedó trabada 17 minutos entre «Conectar mi cuenta Google» y la elección de cuenta, y la vuelta respondió «Este enlace ya no está disponible.». No es un error de la app: hay que repetir el recorrido sin pausas.
- Si la pestaña que maneja la extensión no es la activa de la ventana, la filmación muestra otra. Se activó con la biblioteca Wnck, usando la hora del servidor gráfico (`GdkX11.x11_get_server_time`) y sin las variables del snap de VS Code, y después con Ctrl+N enviado por XTest (`libXtst`).
- La pantalla gráfica cambió de `:0` a `:1` entre el 22 y el 23 de noviembre: leer `DISPLAY` antes de filmar.
- `production-device-push.mjs seed` crea el consultorio y el turno, pero sin nombre visible, dirección ni horarios: se cargaron aparte (todos los días de 8 a 20, cada 30 minutos) y el turno se movió a una fecha fija.

**Limpieza del 23 de noviembre:** igual que la del 22. El consultorio `production-device-7d443b89d92c` se borró con `node scripts/production-device-push.mjs cleanup 7d443b89d92c` (comprobado en la base: 0 filas), y `citasuite@gmail.com` volvió a quedar con las dos entradas de ingreso con Google y sin permiso de Calendar.

**Limpieza del 22 de noviembre:** al cancelar, la app retiró el permiso de Calendar de la cuenta. El consultorio sintético se borró, con turno, evento y conexión (comprobado en la base: 0 filas). El enlace del turno que se ve en el video ya no lleva a nada. `citasuite@gmail.com` quedó con las dos entradas de ingreso con Google que tenía antes y sin permiso de Calendar.

## Después de enviarla

Google responde por correo a la cuenta del proyecto. Suele pedir aclaraciones: reenviarlas al agente para preparar la respuesta. Mientras revisa, la app sigue funcionando con el aviso.
