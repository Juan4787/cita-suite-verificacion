# Propuestas para la entrega a Natalia: lo que falta construir (26 de noviembre de 2026)

**Estado:** propuesta para que decida Juan. **No hay nada aprobado para implementar.**

**Origen:**
- Las respuestas de Natalia del 24 de noviembre, con el texto literal, la transcripción y el análisis en `docs/clientes/natalia-frutos/`. Es privado y no está en Git.
- Las decisiones de Juan del 26 de noviembre.

Este documento no repite datos personales ni montos del consultorio.

**Regla de Juan para cada implementación nueva (26 de noviembre):**
- dar la mejor propuesta y cómo se resuelve cada caso límite;
- priorizar lo escalable, que sirva a otros consultorios;
- entre dos soluciones que resuelven lo mismo, elegir la más fácil de mantener;
- si una resuelve casi lo mismo y es muchísimo más sencilla, presentar las dos;
- si algo sólo se resuelve con una implementación complicada que aporta poco comercialmente, decirlo.

**Tamaños:**
- **chica:** un cambio acotado en uno o dos lugares, con su prueba;
- **mediana:** base, servidor y pantalla, con pruebas en cada capa;
- **grande:** integración nueva o cambio de modelo, con muchos casos límite.

Todo lo nuevo es configurable por consultorio. Si no se configura, el comportamiento queda como hoy.

## Resumen

| # | Qué | Propuesta recomendada | Tamaño | Valor comercial |
|---|---|---|---|---|
| P1 | Aviso de seña por vencer | Correo al paciente que lleva a la tarjeta de seña que ya existe. Además, el botón «Ya transferí» queda registrado y frena la cancelación automática | Mediana (chica sin el registro) | Alto |
| P2 | Plazo para reservas hechas con menos de una semana | 48 horas desde la reserva, con un corte para las reservas muy cercanas | Chica a mediana | Alto |
| P3 | Pacientes a los que no se les cancela el turno por seña | Marca en la ficha del paciente | Chica a mediana | Medio a alto |
| P4 | Seña a cuenta o perdida según las 48 horas | Una regla de horas para reprogramar y cancelar, con «Aplicar seña a cuenta» | Mediana | Medio |
| P5 | Autogestión del paciente hasta 48 horas antes | Límite configurable en la base, la página y los correos | Mediana | Alto |
| P6 | Reservar sin límite de días | Tope de 365 días | Chica | Medio |
| P7 | Enlace de Google Meet | Enlace fijo en las indicaciones online, que se suman al correo | Chica | Medio |
| P8 | Precio con obra social y particular | Segundo importe con el mismo ajuste mensual y redondeo | Mediana | Alto |
| P9 | Correo de contacto en su web | Campo en Cita Suite | Chica | Bajo a medio |
| P10 | Pacientes sin correo | Correo de un familiar, y la lista de recordatorios por WhatsApp corregida | Chica | Alto |
| D1 a D3 | Defectos encontrados | Ver la sección «Defectos» | Chica | — |

## P1. Aviso de seña por vencer

**Pedido de Juan:** un correo al paciente antes de que venza la seña. Tiene que llevarlo a una página de Cita Suite con los datos para pagar y el mensaje de WhatsApp armado para avisarle al consultorio que pagó.

**Qué hay hoy:**
- **La página destino ya existe.** Es la página del turno (`/gestion/[token]` y `/turno/[token]`, componente `PublicAppointmentPage.svelte`). Tiene la tarjeta «Seña del turno» con:
  - monto, vencimiento y aviso de cancelación automática;
  - datos para transferir, con «Copiar datos»;
  - dos botones de WhatsApp con el mensaje armado: «Ya transferí: enviar el comprobante» y «Voy a pagar la seña más adelante» (`practice-whatsapp.ts`).
- **El comprobante de la reserva** ya informa la seña y los datos para transferir.
- **No hay aviso antes del vencimiento.** El correo `deposit_request` sólo sale si el turno no tuvo comprobante.
- **El botón «Ya transferí» no queda registrado:** es un enlace a WhatsApp, nada más.

**Propuesta recomendada:**
1. **El correo.** Un tipo nuevo, `deposit_reminder`, que el planificador de correos crea un tiempo fijo antes del vencimiento (`due_at`).
   - Ese tiempo es un campo de la política de señas: 24 horas por omisión; 0 apaga el aviso.
   - Usa lo que ya existe: entregas con deduplicación, remitente listo, bajas y vencimiento de la entrega.
   - Dice «Tu seña vence el …», el monto y los datos para transferir.
   - Tiene un botón «Pagar la seña y avisar» que abre la página del turno en la tarjeta de la seña.
2. **El aviso de pago registrado.** El botón «Ya transferí» pasa por una ruta del servidor que guarda la hora del aviso y después abre WhatsApp.
   - Con un aviso registrado, la cancelación automática no corre: el turno pasa a una lista nueva de la secretaria, «Avisó que pagó: verificar».
   - **Por qué:** el correo va a concentrar los pagos cerca del vencimiento. Es justo cuando la secretaria puede no llegar a registrar un pago antes de que el turno se cancele solo, y cancelar a alguien que pagó es el peor error posible de este circuito.

**Casos límite:**

| Caso | Cómo se resuelve |
|---|---|
| La seña se paga o se exime, o el turno se cancela, antes del envío | Al reclamar la entrega se vuelve a mirar el estado; si ya no está pendiente, se descarta sin enviar |
| El turno se reprograma | El aviso está atado a la revisión del turno: el viejo se descarta y la seña nueva, si la hay, genera el suyo |
| La reserva se hace cuando ya pasó la hora del aviso | No se manda: el comprobante recién enviado ya tiene los datos. Es la misma regla que los recordatorios, que se descartan si caen poco después del comprobante |
| El vencimiento ya pasó | No se crea |
| No se puede mandar el correo (paciente sin correo, consultorio sin remitente listo o paciente dado de baja) | No se manda. Queda el botón de WhatsApp de la secretaria en la lista de señas, que ya existe |
| Paciente exceptuado de la cancelación (P3) | Se manda igual, sin la frase de cancelación |
| El aviso cae de noche | Puede pasar con el plazo de 48 horas de P2. Si cae entre las 22 y las 8, hora del consultorio, sale a las 8, si todavía falta para el vencimiento. Si no, sale en el momento |
| El paciente toca «Ya transferí» sin haber pagado | El turno no se cancela solo y queda para que la secretaria lo verifique y decida. El aviso no marca la seña como pagada |
| El paciente toca «Ya transferí» varias veces | Se guarda el primer aviso |

**Alternativa más simple:** sólo el correo, sin registrar el aviso. Es chica, pero depende de que la secretaria registre cada pago antes del vencimiento. Recomiendo la versión completa por el caso de la última fila de arriba: cancelar a quien pagó.

## P2. Plazo para las reservas hechas con menos de una semana

**Decisión de Juan:** respetar lo que dijo Natalia. El turno vence si el paciente no transfiere dentro de las 48 horas.

**Qué hay hoy** (`private.deposit_schedule`):
- la seña vence `deadline_hours` antes del turno;
- si al reservar ese momento ya pasó, o quedan menos de `min_payment_hours`, el turnero pide transferir enseguida y el turno no se cancela solo.

**Propuesta:** un campo nuevo en la política, «Si reservan después del plazo, tienen estas horas para pagar» (`late_payment_hours`, 48 para Natalia).
- El vencimiento es el más tardío entre dos momentos: una semana antes del turno, y 48 horas después de reservar.
- Vacío mantiene lo de hoy.

| Cuándo reserva el paciente | Vencimiento | ¿Se cancela solo? |
|---|---|---|
| Con 10 días | 7 días antes del turno, la regla normal | Sí |
| Con 8 días (la regla normal dejaría 24 horas) | 48 horas después de reservar | Sí |
| Con 4 días | 48 horas después de reservar, 2 días antes del turno | Sí |
| Con menos de 72 horas, incluido el mismo día | Las 48 horas terminarían a menos de 24 horas del turno, o después de que empiece | **No:** se le pide la seña y, si no la paga, decide la secretaria |

**El corte de la última fila es una propuesta mía.** Cancelar un turno a pocas horas de la consulta libera un horario que nadie va a tomar y perjudica a quien ya está por ir. **Decisión de Juan:** confirmar el corte de 24 horas o elegir otro.

**Casos límite:**
- **Turnos que carga la secretaria:** misma regla, si la política se aplica a esos turnos.
- **Reprogramación con seña nueva:** se toma la hora de la reprogramación como hora de reserva.
- **Lo que ve el paciente antes de reservar:** el turnero ya muestra el vencimiento calculado, y lo va a seguir haciendo con la regla nueva.

## P3. Pacientes a los que no se les cancela el turno por seña impaga

**Pedido:** un botón para que a ciertos pacientes, por ejemplo los de muchos años, no se les cancele el turno si no pagan a tiempo.

**Qué hay hoy:** la secretaria puede marcar la seña como pagada, eximida o pendiente. Eximirla hace que deje de pedirse, y Natalia quiere seguir pidiéndola.

**Propuesta:** una marca en la ficha del paciente, «No cancelar sus turnos por seña impaga».
- A esos pacientes se les sigue pidiendo la seña: el correo, el aviso y la lista de señas siguen igual.
- La cancelación automática no corre: si la seña vence, el turno aparece en «Vencidas sin cancelar: decidir», que ya existe.

**Casos límite:**
- **Al activar la marca:** sus señas pendientes dejan de cancelarse solas.
- **Al desactivarla:** las señas pendientes recuperan la cancelación sólo si todavía queda el tiempo mínimo para pagar, como hace hoy el botón «pendiente».
- **Reserva online de un paciente con la marca:** antes de reservar, el turnero no sabe quién es y puede mostrar la regla general. Al reservar se lo reconoce, y la página del turno muestra la regla real, más benigna. La base ya acepta que el resultado sea más benigno que lo informado.
- **Paciente nuevo:** no tiene la marca.
- **Pacientes unificados:** quedan con la marca si cualquiera de los dos la tenía.
- **Quién puede ponerla:** dueño y administración. **Decisión de Juan:** si también recepción. Queda en el historial quién la puso y cuándo.
- **Cancelar a mano:** la secretaria igual puede cancelar el turno.

**Alternativa descartada:** marcar cada turno desde la lista de señas. Tiene la misma complejidad y da más trabajo todos los días.

## P4. La seña queda a cuenta o se pierde según las 48 horas

**Pedido de Natalia:**
- con menos de 48 horas, cancelar o cambiar el turno hace perder la seña;
- con más, la seña queda a cuenta de otra consulta.

**Qué hay hoy:**
- al reprogramar, la seña anterior queda a cuenta o se pierde según una sola elección del consultorio (`previous_deposit_disposition`), sin mirar las horas;
- al cancelar no hay crédito.

**Propuesta:** un campo en la política: «La seña queda a cuenta si el turno se cambia o se cancela con al menos estas horas; si no, se pierde» (48 para Natalia).
- **Al reprogramar:** si el campo está cargado, el destino de la seña depende de las horas que faltan, en lugar de la elección fija.
- **Al cancelar con 48 horas o más y la seña pagada:** la seña queda a cuenta del paciente y se ve en su ficha. Cuando el paciente reserva otro turno, la lista de señas muestra «tiene una seña a cuenta» con un botón «Aplicar», que marca pagada la seña nueva.
- **Al cancelar con menos de 48 horas:** la seña se pierde, y el comprobante de cancelación lo dice.

**Casos límite:**
- **Lo que cancela el propio paciente:** con P5, sólo puede cancelar solo con 48 horas o más, así que siempre le queda a cuenta. Lo de menos de 48 horas pasa por la secretaria.
- **La secretaria cancela con menos de 48 horas por fuerza mayor:** al cancelar puede elegir dejar la seña a cuenta igual.
- **Cambió el monto de la seña:** «Aplicar» cubre hasta lo que valía la seña a cuenta, y la diferencia queda pendiente.
- **Ausencia sin cancelar:** la seña se pierde.
- **Devolución de la seña:** Natalia a veces la devuelve, y eso sigue siendo a mano.

**Alternativa más completa, que no recomiendo ahora:** un saldo por paciente que se aplica solo en la próxima seña, con pagos parciales y vencimiento del saldo.
- Es grande y tiene muchos casos límite: pagos parciales, cambios de monto, pacientes unificados.
- Sería para un caso que Natalia describió como poco frecuente: la mayoría de los que cancelan reprograman, y al reprogramar el crédito ya existe.

## P5. El paciente cancela o cambia solo hasta 48 horas antes

**Qué hay hoy:** el paciente puede cancelar o reprogramar solo hasta que empieza el turno.

**Propuesta:** un campo, «Hasta cuántas horas antes el paciente puede cancelar o reprogramar solo». Vacío mantiene lo de hoy. Se aplica en tres lugares:
- **en la base:** la función que aplica los cambios del paciente (`apply_patient_appointment_management`) lo rechaza con un error propio;
- **en la página del turno:** en lugar de los botones dice «Para cambios con menos de 48 horas, escribile al consultorio», con su WhatsApp;
- **en los correos:** los que salen dentro de ese plazo, como el recordatorio de 24 horas, no muestran «Cancelar» ni «Reprogramar».

**Casos límite:**
- **Un correo enviado antes del plazo y abierto después:** la página ya no ofrece los botones y explica por qué.
- **Confirmar asistencia:** sigue permitido.
- **Reserva hecha con menos de 48 horas:** el paciente no puede cancelarla solo. La página se lo dice al confirmar la reserva.
- **Texto de condiciones de cancelación:** lo redacta Natalia y tiene que coincidir con esta regla.
- **La secretaria:** no tiene límite.

## P6. Reservar sin límite de días

**Qué hay hoy:** la configuración acepta de 1 a 90 días (`booking-settings.ts`).

**Propuesta:** subir el tope a 365 días, con la opción «Hasta un año» en la pantalla.
- «Sin límite» literal no conviene: el cálculo de horarios y la cotización por mes necesitan un final.
- Un año cubre los controles a seis meses y la planilla de Natalia, que llega a julio de 2027.

**Casos límite:**
- **Precios a muchos meses:** la cotización aplica el ajuste mensual cargado. Si después cambian el porcentaje, los turnos ya reservados conservan el arancel registrado al reservar, que ya existe.
- **Rendimiento:** el turnero ya muestra los días por tramos, así que no calcula el año entero de una vez.

## P7. Enlace de Google Meet al reservar

**Qué hay hoy:**
- no hay integración con Meet;
- las indicaciones de la consulta online se ven en la página del turno;
- el correo de un turno virtual sólo dice «Modalidad: virtual», y además muestra por error las indicaciones para llegar (defecto D1).

**Propuesta recomendada:**
- Natalia crea una vez un enlace fijo de Meet, y se carga en las indicaciones de la consulta online.
- Esas indicaciones se agregan a los correos de los turnos virtuales: comprobante y recordatorios. Se hace junto con D1, en el mismo lugar del código.

**Casos límite:**
- **Privacidad:** con una sala fija, cualquiera que tenga el enlace puede pedir entrar. Ella admite a cada uno, y no debe admitir a nadie mientras está en otra consulta.
- **Cambio del enlace:** los correos viejos tienen el enlace anterior. Por eso el correo dice que el enlace actualizado está siempre en la página del turno.
- **Turnos presenciales:** no lo muestran.

**Alternativa más completa:** un enlace distinto por turno, creado en el Google Calendar de Natalia con el permiso que Google ya verificó.
- Ella tiene que conectar su cuenta de Google.
- El correo tiene que esperar a que exista el enlace, y los cambios y cancelaciones lo tienen que actualizar.
- Es grande y su valor es medio. La dejaría para cuando más consultorios atiendan online.

## P8. Precio con obra social y particular

**Qué hay hoy:**
- cada prestación tiene un solo importe (`service_price_policies.base_amount`), con ajuste mensual y redondeo;
- separado sólo se puede como texto fijo de la prestación (`price_label`), que no se ajusta solo.

**Propuesta recomendada:** un segundo importe en la misma política de precios, «con obra social», que es lo que se suma a la orden.
- Usa el mismo mes base, el mismo porcentaje mensual y el mismo redondeo.
- El turnero, la confirmación, la página del turno y los correos muestran, para la fecha del turno, «Con obra social: orden + $X · Particular: $Y».

**Casos límite:**
- **Prestación sin importe con obra social:** se muestra uno solo.
- **Historial de precios y arancel registrado al reservar:** guardan los dos importes.
- **Seña por porcentaje:** se calcula sobre el particular.
- **Exportación:** con las dos columnas.
- **Reprogramación:** compara los dos importes.

**Alternativa más simple:** el texto fijo con los dos importes, que ellas actualizan a mano cada mes. No lleva código, pero pierde el ajuste automático y el precio para fechas futuras.

**Valor comercial:** alto. En Argentina casi todos los consultorios cobran distinto con obra social y particular.

## P9. Correo de contacto en su web

**Qué hay hoy:** el contacto público devuelve teléfono, dirección y WhatsApp, pero no correo (`parsePublicContact` en `apps/web/src/lib/sites/catalogue.ts`).

**Propuesta:** un campo «Correo de contacto» en la configuración.
- Respeta el mismo interruptor de contacto público que el teléfono y la dirección.
- Su web lo muestra en «Contacto».
- Así lo edita ella desde Cita Suite, como el resto.

**Alternativa más simple:** escribirlo fijo en su web. No lo podría cambiar ella.

**Aviso para Natalia:** en la reunión dijo que casi no revisa esa casilla.

## P10. Pacientes sin correo

**Decisión de Juan:** el correo sigue obligatorio. Si fuera opcional, muchos no lo completarían y se perderían los avisos.

**Propuesta recomendada:**
1. **Debajo del campo de correo:** «¿No usás correo? Poné el de un familiar o de quien te ayude con los turnos: ahí te van a llegar la confirmación y los recordatorios.»
   - Mantiene el correo obligatorio y no ofrece una salida para no completarlo.
   - Ya existe la sugerencia de corrección cuando el correo tiene un error de tipeo.
2. **Para quien no tiene a nadie:** lo atiende la secretaria por teléfono o WhatsApp y carga el turno sin correo, como ya se puede hacer.
3. **El recordatorio de esos pacientes:** la lista «Recordatorios» de la secretaria ya existe. Tiene turnos de hoy y de mañana, WhatsApp armado y «marcar como enviado».
   - Hoy no cuenta el recordatorio por correo como cubierto, así que muestra a todos los pacientes (defecto D3).
   - Corrigiéndolo, la lista y el aviso de la agenda muestran sólo a quienes no reciben correo, y la secretaria les manda el WhatsApp con un clic.

**Casos límite:**
- **El familiar recibe los botones de cancelar y reprogramar:** es aceptable, porque ayuda al paciente.
- **Un mismo correo para varios pacientes:** se permite, porque cada turno tiene su propio enlace.
- **Un correo que rebota:** el paciente vuelve a la lista de la secretaria.

**Alternativa más completa:** recordatorios automáticos por WhatsApp.
- Hay un módulo dormido para la interfaz de Meta (`messaging.ts`).
- Necesita verificar un negocio en Meta, plantillas aprobadas, un número propio y un costo por mensaje.
- Comercialmente es atractivo, porque WhatsApp es el canal de Argentina, pero es grande y tiene costo: no para esta entrega.

## Defectos

**D1. Los correos de un turno virtual muestran las indicaciones para llegar** (`apps/web/src/lib/server/integrations/public/appointment-email-content.ts`, línea 168).
- La línea agrega `business.address_instructions` sin mirar si el turno es virtual.
- Corrección: esas indicaciones sólo en los turnos presenciales; en los virtuales, las indicaciones online (P7).
- Hallado el 26 de noviembre.

**D2. La página de baja vencida pide responder un correo que nadie lee** (`apps/web/src/routes/correo/baja/[token]/+page.svelte`, línea 15).
- Dice «Para dejar de recibir correos, respondé uno de los mensajes del consultorio».
- Pero los correos no tienen dirección de respuesta y su pie dice que no se contestan (plan 12.35).
- Corrección: indicar que se lo pida al consultorio por WhatsApp o teléfono.
- Lo registró la evidencia del paso 2 (`invalidUnsubCheck`) sin marcarlo.

**D3. La lista «Recordatorios» no cuenta el correo como recordatorio** (`apps/web/src/lib/server/scheduling/public/reminders.ts`, criterios de cobertura).
- Cuenta el calendario, la notificación confirmada y el envío automático de WhatsApp, pero no el recordatorio por correo, que se agregó después.
- Por eso marca como «sin recordatorio» a pacientes que sí lo reciben, y el aviso de la agenda exagera.
- Corrección: contar como cubierto el recordatorio por correo programado o entregado. Si rebota o vence sin salir, el turno vuelve a la lista.

## Importación de la planilla (al final)

**Decisión de Juan:** se carga el viernes a la noche, cuando ya nadie puede pedir turnos, para arrancar el lunes con todo al día.

**Hay que prepararla antes, para que el viernes sólo se ejecute:**
- **Leer la planilla.** Los estados están marcados con colores, y el formato CSV los pierde: hay que leerla con formato, como archivo Excel o por la interfaz de Google Sheets.
- **Ensayar con una copia.** El ensayo entrega un informe de lo que no encaja, antes de escribir nada.
- **Aplicar.** Se aplica en una sola operación, marcada para poder deshacerla, y después la revisan ellas.

**Casos límite:**
- **Seña de los turnos importados:** esos turnos se dieron con las reglas viejas, así que no pueden quedar con la seña nueva ni con cancelación automática. Se importan sin exigir seña, o con la seña registrada como pagada si la planilla lo indica.
- **Pacientes sin correo,** que probablemente sean casi todos: no reciben comprobantes ni recordatorios hasta que tengan correo. Los cubre la lista de recordatorios por WhatsApp, una vez corregido D3.
- **Nombres escritos de distintas formas:** se unifican, con revisión.
- **Turnos fuera de la grilla, viernes sueltos y turnos online fuera de las ventanas públicas:** la agenda de la secretaria los admite, y el informe los lista.
- **Turnos superpuestos:** la base los rechaza, porque un horario admite un solo turno, y el informe los lista.
- **Teléfonos:** están en los contactos de WhatsApp, no siempre en la planilla.
- **Primera consulta o seguimiento:** sale de la columna «primera vez».

## Orden sugerido

1. **Decisiones de Juan:** las de la lista de abajo.
2. **Primer lote**, chico y de mucho valor: D1, D2, D3, P6, P7, P9 y P10.
3. **Segundo lote, las señas:** P2, P1, P3, P4 y P5. Conviene hacerlas juntas: comparten la política de señas, el planificador de correos y la página del turno.
4. **Tercer lote:** P8.
5. **Cargar la configuración de Natalia** (paso 0.8), con su autorización.
6. **Auditoría final.**
7. **Prueba con conocidos.** Natalia pidió dos o tres semanas para ordenar y probar.
8. **Importación de la planilla** el viernes a la noche, y arranque el lunes.

## Decisiones que necesito de Juan

1. **P1:** ¿el aviso de pago queda registrado, como recomiendo, o sólo se manda el correo? ¿El aviso sale 24 horas antes del vencimiento?
2. **P2:** ¿un corte de 24 horas antes del turno para no cancelar solas las reservas muy cercanas, u otro?
3. **P3:** ¿recepción también puede poner la marca?
4. **P4:** ¿la versión con «Aplicar seña a cuenta», o nada por ahora?
5. **P6:** ¿tope de 365 días?
6. **P7:** ¿enlace fijo ahora?
7. **P8:** ¿segundo importe, o texto fijo para empezar?
8. **P9:** ¿campo en Cita Suite, o texto fijo en su web?
9. **P10:** ¿el texto del familiar más la corrección de D3?
