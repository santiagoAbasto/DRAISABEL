/**
 * Contenido editorial del home: proceso, confianza, testimonios, FAQ y artículos.
 * Datos mock listos para mapear a API.
 */

/** Por qué elegir a la Dra. (sección de confianza). */
export const trustPoints = [
    {
        icon: 'shieldcheck',
        title: 'Respaldo médico real',
        text: 'Cada plan parte de una evaluación médica. No vendemos procedimientos sueltos, diseñamos un tratamiento para ti.',
    },
    {
        icon: 'leafduo',
        title: 'Resultados naturales',
        text: 'Un criterio conservador: realzar tu armonía sin cambiar quién eres. Que se note que estás bien, no qué te hiciste.',
    },
    {
        icon: 'sparkduo',
        title: 'Ciencia + arte',
        text: 'Técnica médica actualizada y una mirada estética cuidada. La combinación que produce resultados sutiles y seguros.',
    },
    {
        icon: 'heartpulse',
        title: 'Acompañamiento integral',
        text: 'Te acompañamos antes, durante y después. Indicaciones claras, seguimiento y una vía directa para tus dudas.',
    },
];

/** Journey del paciente — Hyperframe 3. */
export const journeySteps = [
    {
        step: '01',
        icon: 'consult',
        title: 'Evaluación médica',
        text: 'Conversamos sobre tus objetivos y revisamos tu salud y tu piel. Sin presión, con información clara.',
    },
    {
        step: '02',
        icon: 'facescan',
        title: 'Diagnóstico personalizado',
        text: 'Analizamos tu rostro y definimos qué se puede mejorar de forma realista y segura.',
    },
    {
        step: '03',
        icon: 'plan',
        title: 'Plan de tratamiento',
        text: 'Diseñamos un plan a tu medida, con tiempos, cuidados y expectativas honestas.',
    },
    {
        step: '04',
        icon: 'syringe',
        title: 'Procedimiento seguro',
        text: 'Realizamos el tratamiento con técnica médica, materiales de calidad y máxima atención al detalle.',
    },
    {
        step: '05',
        icon: 'followup',
        title: 'Seguimiento y resultados',
        text: 'Te acompañamos en el post-tratamiento y valoramos la evolución para cuidar tu resultado.',
    },
];

/** PLACEHOLDER: testimonios de ejemplo; reemplazar por reseñas reales autorizadas antes de publicar. */
export const testimonials = [
    {
        quote: 'Me sentí acompañada desde la evaluación. Me explicaron todo con calma y sin presionarme.',
        author: 'Paciente · Cochabamba',
        context: 'Calidad de piel',
    },
    {
        quote: 'El resultado se ve natural y armónico. Justo lo que buscaba: verme descansada, no diferente.',
        author: 'Paciente · Iquique',
        context: 'Armonización facial',
    },
    {
        quote: 'Me explicaron todo con claridad, incluidos los cuidados después. Mucha confianza.',
        author: 'Paciente · Cochabamba',
        context: 'Bioestimuladores',
    },
    {
        quote: 'La atención fue muy profesional y cercana. Volvería sin dudarlo.',
        author: 'Paciente · Iquique',
        context: 'Skin boosters',
    },
];

/** FAQ del home — respuestas reales de la Dra. */
export const faqs = [
    {
        q: '¿Qué cuidados debo tener después de mi tratamiento?',
        a: 'Usar protector solar de amplio espectro a diario, evitar el ejercicio extenuante y la exposición al calor (como saunas) durante al menos 24 a 48 horas, y no tocar ni masajear la zona tratada para evitar irritaciones o complicaciones.',
    },
    {
        q: '¿Duelen los tratamientos?',
        a: 'En la mayoría se utiliza anestesia local inyectable, por lo que son muy bien tolerados por nuestros pacientes.',
    },
    {
        q: '¿Cuánto duran los resultados?',
        a: 'Depende del tratamiento. El botox dura de 3 a 6 meses. Los rellenos de ácido hialurónico, alrededor de 18 a 24 meses; trabajamos con marcas premium como Juvéderm, Perfectha y Croma Saypha. Los bioestimuladores duran de 18 a 24 meses según la marca utilizada.',
    },
    {
        q: '¿Cada cuánto tiempo debo repetir el procedimiento?',
        a: 'Depende del tratamiento: el botox se recomienda cada 6 meses; los rellenos de ácido hialurónico, con mantención cada 10 a 14 meses (sujeto a evaluación); y los bioestimuladores, con una sesión de mantención cada 12 a 18 meses.',
    },
    {
        q: '¿Dónde atienden y en qué horario?',
        a: 'En Cochabamba (Av. Papa Paulo 1151, Torre Isos, oficina 5F), de lunes a viernes de 15:00 a 20:00 y sábados de 10:00 a 16:00, y en Iquique, Chile (Simón Bolívar 354, oficina 712). Siempre previo agendamiento por WhatsApp: +591 779 11919 o +56 9 4586 9627.',
    },
];

/** Artículos educativos (previews). */
export const articles = [
    {
        slug: 'que-son-los-bioestimuladores-de-colageno',
        title: '¿Qué son los bioestimuladores de colágeno?',
        excerpt:
            'Cómo funcionan, para quién están indicados y por qué sus resultados son graduales y naturales.',
        category: 'Bioestimulación',
        readingTime: '5 min',
        publishedAt: '2026-04-18',
        featured: true,
        image: '/media/edu-bioestimuladores.jpg',
    },
    {
        slug: 'diferencia-entre-rellenar-y-rejuvenecer',
        title: 'Diferencia entre rellenar y rejuvenecer',
        excerpt:
            'No siempre se trata de añadir volumen. A veces, rejuvenecer la piel es el camino más natural.',
        category: 'Naturalidad',
        readingTime: '4 min',
        publishedAt: '2026-03-30',
        featured: false,
        image: '/media/skin-texture.jpg',
    },
    {
        slug: 'como-cuidar-tu-piel-despues-de-un-tratamiento',
        title: 'Cómo cuidar tu piel después de un tratamiento',
        excerpt:
            'El post-tratamiento importa tanto como el procedimiento. Indicaciones para cuidar tu resultado.',
        category: 'Cuidados post-tratamiento',
        readingTime: '6 min',
        publishedAt: '2026-03-12',
        featured: false,
        image: '/media/cuidados.jpg',
    },
    {
        slug: 'naturalidad-en-medicina-estetica',
        title: 'Naturalidad en medicina estética: qué significa realmente',
        excerpt:
            'Un resultado natural no es hacerse menos, es hacerse bien. Hablemos de criterio y mesura.',
        category: 'Naturalidad',
        readingTime: '5 min',
        publishedAt: '2026-02-20',
        featured: false,
        image: '/media/naturalidad.jpg',
    },
];
