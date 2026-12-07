/**
 * Catálogo público de tratamientos — datos reales entregados por la Dra. (12/2026).
 *
 * Los precios salen de la BD (la Dra. los edita en el panel): llegan como prop
 * `precios` desde Tratamiento::paraWeb(), con la forma de `precios.json`. Ese JSON es
 * solo la lista inicial que carga el seeder y el respaldo si la BD está vacía.
 *
 * @typedef {Object} Treatment
 * @property {string} slug  enlaza con `tratamientos.seccion_web` (y `tratamiento` en precios.json)
 * @property {string} title
 * @property {string} category
 * @property {string} description
 * @property {string[]} benefits
 * @property {string[]} recommendedFor
 * @property {('nude'|'sage'|'gold'|'champagne'|'blush')} accent
 * @property {string} icon  clave de icono (ver Components/public/Icon.jsx)
 * @property {{nombre: string, precio: number, sesiones: number|null}[]} prices
 * @property {number} from  precio más bajo, en bolivianos
 */
import { useMemo } from 'react';
import { usePage } from '@inertiajs/react';
import precios from './precios.json';

export const treatmentCategories = [
    { id: 'all', label: 'Todos' },
    { id: 'inyectables', label: 'Botox y rellenos' },
    { id: 'bioestimuladores', label: 'Bioestimuladores' },
    { id: 'sin-rellenos', label: 'Rejuvenecimiento sin rellenos' },
    { id: 'piel', label: 'Skin boosters y mesoterapia' },
    { id: 'regenerativa', label: 'Medicina regenerativa' },
];

/** Imagen editorial por categoría (mostrada en el panel de detalle). */
export const categoryImages = {
    inyectables: '/media/armonizacion-profile.jpg',
    bioestimuladores: '/media/edu-bioestimuladores.jpg',
    'sin-rellenos': '/media/skin-texture.jpg',
    piel: '/media/piel-dewy.jpg',
    regenerativa: '/media/regenerativa-serum.jpg',
};

const catalog = [
    {
        slug: 'botox',
        title: 'Botox',
        category: 'inyectables',
        icon: 'syringe',
        accent: 'champagne',
        description:
            'Toxina botulínica para suavizar las líneas de expresión con dosis personalizadas, conservando tu expresión natural. Su efecto dura de 3 a 6 meses y se recomienda repetirlo cada 6 meses.',
        benefits: [
            'Líneas de expresión más suaves',
            'Expresión natural, nunca congelada',
            'Alivio de la tensión mandibular (bruxismo)',
        ],
        recommendedFor: [
            'Líneas en frente, entrecejo o patas de gallo',
            'Bandas del cuello (técnica Nefertiti)',
            'Bruxismo o tensión maseterina',
        ],
    },
    {
        slug: 'rellenos-acido-hialuronico',
        title: 'Rellenos con ácido hialurónico',
        category: 'inyectables',
        icon: 'gel',
        accent: 'nude',
        description:
            'Repone volúmenes y define el contorno del rostro con marcas premium como Juvéderm, Perfectha y Croma Saypha. Duran alrededor de 18 a 24 meses, con mantención cada 10 a 14 meses según evaluación.',
        benefits: [
            'Volumen y definición con naturalidad',
            'Marcas premium de ácido hialurónico',
            'Relleno de ojeras con doble efecto: relleno y bioestimulación',
        ],
        recommendedFor: [
            'Labios, pómulos, mentón o nariz',
            'Ojeras marcadas',
            'Contorno mandibular femenino',
        ],
    },
    {
        slug: 'masculinizacion-facial',
        title: 'Masculinización facial',
        category: 'inyectables',
        icon: 'profile',
        accent: 'gold',
        description:
            'Tratamiento full face que trabaja pómulos, mentón y marcaje mandibular para lograr un rostro más estructurado y definido, respetando tus rasgos.',
        benefits: [
            'Rostro más estructurado',
            'Mandíbula y mentón definidos',
            'Resultado armónico y natural',
        ],
        recommendedFor: [
            'Hombres que buscan más definición facial',
            'Falta de proyección en mentón o mandíbula',
        ],
    },
    {
        slug: 'bioestimuladores',
        title: 'Bioestimuladores de colágeno',
        category: 'bioestimuladores',
        icon: 'collagen',
        accent: 'sage',
        description:
            'Radiesse, Sculptra, HarmonyCa, Ultracol y Juvelook estimulan tu propio colágeno para mejorar firmeza y calidad de la piel de forma progresiva. Duran de 18 a 24 meses según la marca, con una sesión de mantención cada 12 a 18 meses.',
        benefits: [
            'Mayor firmeza y densidad de la piel',
            'Mejora progresiva y natural',
            'Estímulo de tu propio colágeno',
        ],
        recommendedFor: ['Flacidez leve a moderada', 'Piel que perdió firmeza'],
    },
    {
        slug: 'adipoestructuracion-facial',
        title: 'Adipoestructuración facial',
        category: 'sin-rellenos',
        icon: 'leafduo',
        accent: 'nude',
        description:
            'Técnica de rejuvenecimiento sin rellenos que trabaja mejillas, ojos (Adipo Eyes), labios y nariz (Adipo Lips y rino) para un rostro más descansado y armónico.',
        benefits: [
            'Rejuvenecimiento sin rellenos',
            'Aspecto más descansado',
            'Resultado armónico y natural',
        ],
        recommendedFor: [
            'Quien prefiere no usar rellenos',
            'Rostro cansado o con pérdida de volumen',
        ],
    },
    {
        slug: 'blefaroplastia-no-quirurgica',
        title: 'Blefaroplastia no quirúrgica',
        category: 'sin-rellenos',
        icon: 'eyelid',
        accent: 'champagne',
        description:
            'Tratamiento con Plasmed para mejorar el exceso de piel de los párpados sin cirugía, logrando una mirada más fresca y abierta.',
        benefits: ['Mirada más abierta', 'Sin cirugía', 'Tratamiento rápido'],
        recommendedFor: ['Exceso de piel en los párpados', 'Mirada cansada'],
    },
    {
        slug: 'skin-boosters',
        title: 'Skin boosters',
        category: 'piel',
        icon: 'glow',
        accent: 'blush',
        description:
            'Skinvive, mesoterapia revitalizante y Croma Saypha Revitalis hidratan la piel desde el interior para mejorar luminosidad, textura y elasticidad.',
        benefits: [
            'Piel luminosa e hidratada',
            'Mejor textura y elasticidad',
            'Resultado natural',
        ],
        recommendedFor: ['Piel deshidratada o apagada', 'Quien busca luminosidad'],
    },
    {
        slug: 'mesoterapia-francesa',
        title: 'Mesoterapia francesa NCTF',
        category: 'piel',
        icon: 'flask',
        accent: 'gold',
        description:
            'Protocolo de 3 sesiones con NCTF, un cóctel revitalizante que mejora la hidratación, la luminosidad y la calidad general de la piel.',
        benefits: ['Piel revitalizada', 'Más hidratación y luminosidad', 'Protocolo de 3 sesiones'],
        recommendedFor: ['Piel apagada o fatigada', 'Mantención de la calidad de piel'],
    },
    {
        slug: 'exosomas',
        title: 'Exosomas',
        category: 'regenerativa',
        icon: 'cell',
        accent: 'sage',
        description:
            'Medicina regenerativa que favorece la comunicación celular para mejorar la calidad y la luminosidad de la piel. Protocolo de 3 sesiones.',
        benefits: ['Calidad y luminosidad de la piel', 'Apoyo a la regeneración', 'Resultado progresivo'],
        recommendedFor: ['Piel apagada o envejecida', 'Complemento de otros tratamientos'],
    },
    {
        slug: 'adn-de-salmon',
        title: 'ADN de salmón',
        category: 'regenerativa',
        icon: 'dna',
        accent: 'blush',
        description:
            'Polinucleótidos que favorecen la hidratación profunda, la elasticidad y la reparación de la piel. Protocolo de 3 sesiones.',
        benefits: ['Hidratación y elasticidad', 'Reparación de la piel', 'Buena tolerancia'],
        recommendedFor: ['Piel fina o deshidratada', 'Zonas delicadas'],
    },
    {
        slug: 'sunekos',
        title: 'Sunekos ojeras',
        category: 'regenerativa',
        icon: 'undereye',
        accent: 'champagne',
        description:
            'Tratamiento regenerativo para la zona de las ojeras que mejora la calidad de la piel y suaviza las líneas finas. Protocolo de 3 sesiones.',
        benefits: ['Mirada más descansada', 'Piel del contorno de ojos más firme', 'Sin rellenos'],
        recommendedFor: ['Ojeras y líneas finas', 'Piel fina bajo los ojos'],
    },
];

const build = (lines) =>
    catalog
        .map((t) => {
            const prices = lines.filter((p) => p.tratamiento === t.slug);
            return { ...t, prices, from: Math.min(...prices.map((p) => p.precio)) };
        })
        .filter((t) => t.prices.length);

/** Catálogo con los precios del panel (prop `precios`); sin BD cargada, los de precios.json. */
export function useTreatments() {
    const { precios: db } = usePage().props;
    return useMemo(() => build(db?.length ? db : precios), [db]);
}

/** Fichas del catálogo web, para elegir en el panel dónde se muestra cada tratamiento. */
export const webSections = catalog.map(({ slug, title }) => ({ slug, title }));

/** 1400 → "1.400 Bs", como los escribe la Dra. */
export const formatBs = (n) => `${String(Number(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} Bs`;

export function getTreatmentsByCategory(list, categoryId) {
    if (!categoryId || categoryId === 'all') return list;
    return list.filter((t) => t.category === categoryId);
}
