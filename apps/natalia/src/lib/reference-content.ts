// Editorial descriptions of the two active consultations. Availability, modalities and live fees come from Cita Suite.
export const referenceServices = [
  {
    "id": 1,
    "slug": "primera-consulta",
    "title": "Primera consulta",
    "modality": "Presencial o Virtual",
    "duration": "60 min",
    "badge": "Evaluación inicial",
    "active": true,
    "shortDesc": "Evaluación inicial, revisión de antecedentes y plan de inicio",
    "description": "Evaluación inicial, revisión de antecedentes y definición de los próximos pasos, incluidos análisis o estudios cuando corresponda.",
    "features": [
      "Interrogatorio exhaustivo de antecedentes, síntomas y contexto cotidiano",
      "Revisión clínica integral sistema por sistema",
      "Definición de análisis bioquímicos o estudios complementarios cuando corresponda",
      "Acuerdo de objetivos y plan inicial personalizado"
    ],
    "tags": [
      "Primera vez",
      "Historia clínica",
      "Plan inicial"
    ],
    "ctaText": "Reservar primera consulta"
  },
  {
    "id": 2,
    "slug": "consulta-seguimiento",
    "title": "Consulta de seguimiento",
    "modality": "Presencial o Virtual",
    "duration": "60 min",
    "badge": "Evolución y estudios",
    "active": true,
    "shortDesc": "Revisión de estudios solicitados y evaluación de evolución",
    "description": "Revisión de los estudios solicitados, evaluación de la evolución y ajustes del plan.",
    "features": [
      "Interpretación clínica integral de análisis y estudios solicitados",
      "Ajuste del plan terapéutico, suplementación y principios activos",
      "Revisión de hábitos de descanso, alimentación y movimiento",
      "Integración con otras especialidades cuando corresponda"
    ],
    "tags": [
      "Seguimiento",
      "Estudios",
      "Ajuste del plan"
    ],
    "ctaText": "Reservar consulta de seguimiento"
  }
] as const;
export const referenceArticles = {
  "1": {
    "title": "Dormir bien no empieza cuando apoyás la cabeza en la almohada",
    "category": "Sueño & Cronobiología",
    "serviceTarget": 1,
    "content": "\n      <p class=\"lead\">Muchas veces pensamos que dormir es un interruptor que apagamos de noche. Pero en realidad, el descanso de calidad se construye con las señales que le damos al cuerpo a lo largo de todo el día.</p>\n      \n      <h4>1. La luz de la mañana es el sincronizador principal</h4>\n      <p>El núcleo supraquiasmático —nuestro reloj biológico central— necesita recibir luz natural en las primeras horas tras despertar. Esa señal frena la producción de melatonina y programa el pico de cortisol para el arranque, asegurando que 14 a 16 horas después el cuerpo vuelva a liberar melatonina de forma natural.</p>\n\n      <h4>2. Pantallas, cafeína y la ilusión del agotamiento</h4>\n      <p>Cuando trabajamos hasta tarde bajo luces frías o con el celular en la cama, le estamos enviando al cerebro la señal biológica de que sigue siendo mediodía. Por eso, antes de pensar en suplementos o inductores del sueño, siempre conviene revisar los hábitos de base: horarios regulares, desconexión gradual y una cena que no sobrecargue la digestión.</p>\n\n      <h4>3. El sueño no se negocia</h4>\n      <p>Dormir bien no es un lujo ni un premio al final de una semana agotadora: es la base sobre la que funcionan el sistema inmune, la claridad mental y el equilibrio metabólico.</p>\n    "
  },
  "2": {
    "title": "Cuando el estrés deja de ser un momento y pasa a ser la rutina",
    "category": "Medicina del Estrés & PNIE",
    "serviceTarget": 1,
    "content": "\n      <p class=\"lead\">\"Vivo apagando incendios.\" Es una de las frases que más escucho en la consulta. Al principio parece que el cuerpo se la banca, hasta que un día empieza a pasar factura.</p>\n      \n      <h4>El modo supervivencia</h4>\n      <p>El estrés agudo es un mecanismo evolutivo brillante: prepara al cuerpo para huir o pelear. Pero cuando las demandas se vuelven crónicas, el sistema nervioso queda trabado en modo supervivencia.</p>\n      \n      <h4>¿Qué se resiente primero?</h4>\n      <p>El cuerpo es sabio: para sostener la alerta, ahorra energía en funciones que considera no indispensables para el minuto siguiente. Por eso los primeros síntomas suelen ser digestivos (hinchazón, cambios en el ritmo evacuatorio), hormonales (ciclos irregulares, caída de libido) o del sistema inmune (infecciones recurrentes o alergias).</p>\n\n      <h4>Escuchar antes de que grite</h4>\n      <p>Aprender a registrar estas señales a tiempo no es para alarmarse, sino para frenar la inercia y diseñar intervenciones que tengan sentido para cada persona.</p>\n    "
  },
  "3": {
    "title": "Somos un universo de conexiones",
    "category": "Medicina Integrativa",
    "serviceTarget": 1,
    "content": "\n      <p class=\"lead\">El cuerpo no funciona por partes ni en compartimentos estancos. Sin embargo, muchas personas pasan años saltando de especialista en especialista tratando cada síntoma por separado.</p>\n      \n      <h4>El síntoma es sólo el mensajero</h4>\n      <p>Una migraña recurrente puede tener su origen en un desequilibrio de la microbiota intestinal. Un insomnio persistente puede estar alimentado por una desregulación del eje adrenal o por déficits subclínicos de magnesio y vitamina D.</p>\n      \n      <h4>Una mirada que une las piezas</h4>\n      <p>La medicina integrativa no busca reemplazar la evidencia médica ni hacer promesas mágicas. Busca detenerse, escuchar la historia completa, analizar el laboratorio con criterio funcional y construir un plan que la persona realmente pueda sostener en su vida cotidiana.</p>\n    "
  }
} as const;
