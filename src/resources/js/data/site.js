/**
 * Datos de marca y contacto — Dra. Isabel Piérola.
 *
 * Fuente única de verdad para el frontend público. Datos reales entregados por
 * la Dra. (12/2026). Teléfonos en formato internacional sin signos.
 */

export const site = {
    name: 'Dra. Isabel Piérola',
    role: 'Medicina Estética y Antienvejecimiento',
    concept: 'Potencio tu belleza con naturalidad y elegancia',
    subconcept:
        'Tratamientos personalizados según las necesidades específicas de cada rostro, resaltando tu belleza natural sin caer en excesos.',

    whatsapp: {
        number: '59177911919',
        defaultMessage:
            'Hola, me gustaría agendar una evaluación con la Dra. Isabel Piérola.',
    },

    social: {
        instagram: 'https://www.instagram.com/draisabelpierola',
        facebook: 'https://www.facebook.com/share/18D4bBqz9g/',
        tiktok: 'https://www.tiktok.com/@dra.isabelpierola',
    },

    locations: [
        {
            id: 'bolivia',
            sede: 'cochabamba', // clave de config/agenda.php
            country: 'Bolivia',
            city: 'Cochabamba',
            address: 'Av. Papa Paulo 1151, Torre Isos, oficina 5F',
            hours: 'Lun a Vie · 15:00 – 20:00 · Sáb 10:00 – 16:00 · previo agendamiento',
            whatsapp: '59177911919',
            phoneLabel: '+591 779 11919',
            mapUrl: 'https://www.google.com/maps/search/?api=1&query=Torre+Isos+Av.+Papa+Paulo+1151+Cochabamba',
            active: true,
        },
        {
            id: 'chile',
            sede: 'iquique',
            country: 'Chile',
            city: 'Iquique',
            address: 'Simón Bolívar 354, oficina 712',
            hours: 'Siempre previo agendamiento por WhatsApp',
            whatsapp: '56945869627',
            phoneLabel: '+56 9 4586 9627',
            mapUrl: 'https://www.google.com/maps/place/Dra+Isabel+Pi%C3%A9rola/@-20.2120609,-70.151625,17z/data=!4m6!3m5!1s0x91521100507ce321:0xcfc03acd8d42192!8m2!3d-20.2120609!4d-70.151625!16s%2Fg%2F11ln2k660l',
            active: true,
        },
    ],

    /** Indicadores de confianza (no son promesas de resultado). */
    stats: [
        { value: '6', label: 'años en medicina estética inyectable', icon: 'award' },
        { value: '5,0', label: 'valoración en Google (9 reseñas)', icon: 'star' },
        { value: '2', label: 'sedes: Cochabamba e Iquique', icon: 'route' },
        { value: '100%', label: 'planes personalizados', icon: 'shieldcheck' },
    ],
};

/** Construye un enlace wa.me con mensaje opcional. */
export function whatsappLink(message, number = site.whatsapp.number) {
    const text = encodeURIComponent(message || site.whatsapp.defaultMessage);
    return `https://wa.me/${number}?text=${text}`;
}

/** Navegación pública. Anclas dentro del home + rutas de autenticación. */
export const navLinks = [
    { label: 'Tratamientos', href: '#tratamientos' },
    { label: 'La Dra.', href: '#sobre-la-dra' },
    { label: 'Proceso', href: '#proceso' },
    { label: 'Contenido', href: '#contenido' },
    { label: 'Contacto', href: '#contacto' },
];

/** Disclaimers médicos reutilizables. */
export const disclaimers = {
    results:
        'Los resultados pueden variar según cada paciente. Todo tratamiento requiere evaluación médica previa.',
    educational:
        'La información publicada tiene fines educativos y no reemplaza una consulta médica personalizada.',
    images:
        'Las imágenes de referencia se utilizan de forma ética y con autorización.',
};
