/**
 * Boceto de cada sección del home (100 × 50): la guía visual del CMS para ubicar
 * dónde está cada sección y qué tiene. Piezas: [tipo, x, y, ancho, alto, variante].
 *   h título · t texto · b botón · i foto · a foto en arco · c círculo
 *   p tarjeta · q tarjeta oscura · s medallón · l línea dorada · d fondo oscuro
 */
const bocetos = {
    hero: [['h', 6, 9, 38, 5], ['h', 6, 15, 30, 5], ['t', 6, 23, 34, 2], ['t', 6, 27, 28, 2], ['b', 6, 33, 12, 4], ['b', 20, 33, 14, 4, 'claro'], ['c', 60, 4, 32, 32], ['p', 8, 41, 84, 7]],
    treatments: [['t', 6, 5, 14, 2], ['h', 6, 9, 40, 5], ['t', 6, 17, 52, 2], ['b', 6, 22, 12, 3], ['b', 20, 22, 12, 3, 'claro'], ['b', 34, 22, 12, 3, 'claro'], ['p', 6, 29, 38, 17], ['i', 48, 29, 46, 17]],
    about: [['d', 0, 0, 100, 50], ['a', 10, 5, 24, 31], ['i', 28, 24, 11, 14], ['c', 5, 8, 9, 9, 'oro'], ['t', 48, 6, 16, 2, 'oro'], ['h', 48, 10, 40, 5], ['t', 48, 18, 44, 2], ['t', 48, 22, 40, 2], ['l', 48, 27, 1, 6], ['t', 51, 28, 30, 2], ['b', 48, 35, 14, 3.5, 'claro'], ['q', 6, 42, 21, 6], ['q', 28, 42, 21, 6], ['q', 50, 42, 21, 6], ['q', 72, 42, 22, 6]],
    gallery: [['t', 6, 5, 14, 2], ['h', 6, 9, 40, 5], ['t', 6, 17, 50, 2], ['i', 6, 23, 15, 22], ['i', 24, 27, 15, 22], ['i', 42, 23, 15, 22], ['i', 60, 27, 15, 22], ['i', 78, 23, 15, 22]],
    trust: [['t', 6, 8, 20, 2], ['h', 6, 13, 36, 4], ['h', 6, 19, 32, 4], ['t', 6, 27, 34, 2], ['t', 6, 31, 30, 2], ['b', 6, 37, 16, 4, 'claro'], ['p', 50, 6, 44, 40], ['s', 54, 11, 5, 5], ['t', 61, 12, 26, 2], ['s', 54, 21, 5, 5], ['t', 61, 22, 24, 2], ['s', 54, 31, 5, 5], ['t', 61, 32, 26, 2]],
    journey: [['t', 43, 4, 14, 2], ['h', 30, 8, 40, 5], ['t', 35, 15, 30, 2], ['l', 49.5, 20, 1, 28], ['p', 10, 21, 34, 8], ['p', 56, 30, 34, 8], ['p', 10, 39, 34, 8]],
    safety: [['t', 43, 4, 14, 2], ['h', 30, 8, 40, 5], ['t', 32, 15, 36, 2], ['p', 6, 21, 20, 26], ['p', 29, 21, 20, 26], ['p', 52, 21, 20, 26], ['p', 75, 21, 19, 26], ['c', 11, 24, 10, 10, 'oro'], ['c', 34, 24, 10, 10, 'oro'], ['c', 57, 24, 10, 10, 'oro'], ['c', 79.5, 24, 10, 10, 'oro']],
    testimonials: [['t', 6, 5, 14, 2], ['h', 6, 9, 44, 5], ['t', 6, 17, 50, 2], ['q', 6, 22, 50, 25], ['p', 60, 22, 34, 7], ['p', 60, 31, 34, 7], ['p', 60, 40, 34, 7]],
    education: [['t', 6, 5, 14, 2], ['h', 6, 9, 40, 5], ['b', 78, 11, 16, 4, 'claro'], ['p', 6, 20, 42, 27], ['i', 6, 20, 42, 13], ['p', 52, 20, 42, 27], ['s', 55, 24, 6, 6], ['t', 63, 25, 26, 2], ['s', 55, 32, 6, 6], ['t', 63, 33, 26, 2], ['s', 55, 40, 6, 6], ['t', 63, 41, 26, 2]],
    faq: [['t', 6, 8, 16, 2], ['h', 6, 13, 26, 4], ['h', 6, 19, 22, 4], ['t', 6, 26, 26, 2], ['p', 40, 6, 54, 40], ['t', 44, 11, 40, 2], ['t', 44, 19, 40, 2], ['t', 44, 27, 40, 2], ['t', 44, 35, 40, 2]],
    contact: [['t', 6, 5, 16, 2], ['h', 6, 9, 40, 5], ['t', 6, 17, 50, 2], ['p', 6, 22, 52, 25], ['i', 8, 27, 48, 18], ['p', 62, 22, 32, 11], ['p', 62, 35, 32, 7], ['b', 62, 44, 32, 4]],
    cta: [['i', 8, 4, 84, 42], ['p', 18, 8, 64, 34], ['b', 40, 11, 20, 3, 'claro'], ['h', 26, 17, 48, 5], ['h', 32, 23, 36, 5], ['t', 30, 31, 40, 2], ['b', 34, 36, 14, 4], ['b', 50, 36, 16, 4, 'claro']],
    general: [['p', 6, 6, 88, 9], ['s', 9, 8, 5, 5], ['t', 17, 9, 30, 2], ['p', 6, 19, 42, 26], ['p', 52, 19, 42, 26], ['c', 10, 23, 6, 6, 'oro'], ['t', 18, 25, 24, 2], ['t', 10, 33, 34, 2], ['c', 56, 23, 6, 6, 'oro'], ['t', 64, 25, 24, 2], ['t', 56, 33, 34, 2]],
};

function Pieza({ p, oscuro }) {
    const [tipo, x, y, w, h, v] = p;
    const texto = oscuro ? 'rgb(250 247 242)' : 'rgb(44 33 30)';
    switch (tipo) {
        case 'd':
            return <rect x={x} y={y} width={w} height={h} fill="#30241f" />;
        case 'h':
            return <rect x={x} y={y} width={w} height={h} rx={1.2} fill={texto} fillOpacity={0.62} />;
        case 't':
            return <rect x={x} y={y} width={w} height={h} rx={1} fill={v === 'oro' ? '#c8a46a' : texto} fillOpacity={v === 'oro' ? 0.9 : 0.24} />;
        case 'b':
            return v === 'claro'
                ? <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={oscuro ? '#f3ebe4' : '#fffdfc'} stroke="#6e5147" strokeOpacity={0.25} strokeWidth={0.4} />
                : <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#2c211e" />;
        case 'i':
            return <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#boceto-foto)" />;
        case 'a':
            return <path d={`M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z`} fill="url(#boceto-foto)" stroke="#c8a46a" strokeWidth={0.5} />;
        case 'c':
            return <circle cx={x + w / 2} cy={y + h / 2} r={w / 2} fill={v === 'oro' ? '#c8a46a' : '#fffdfc'} fillOpacity={v === 'oro' ? 0.35 : 1} stroke="#c8a46a" strokeWidth={0.5} />;
        case 'p':
            return <rect x={x} y={y} width={w} height={h} rx={2.5} fill="#fffdfc" stroke="#6e5147" strokeOpacity={0.14} strokeWidth={0.4} />;
        case 'q':
            return <rect x={x} y={y} width={w} height={h} rx={2.5} fill={oscuro ? '#3d2f2a' : '#3a2c27'} />;
        case 's':
            return <circle cx={x + w / 2} cy={y + h / 2} r={w / 2} fill="#eadfd4" stroke="#c8a46a" strokeOpacity={0.6} strokeWidth={0.4} />;
        case 'l':
            return <rect x={x} y={y} width={w} height={h} rx={0.5} fill="#c8a46a" />;
        default:
            return null;
    }
}

/** Dibujo de la sección: `fondo` pinta el color elegido en el CMS. */
export default function Boceto({ seccion, fondo = 'claro', className = '' }) {
    const piezas = bocetos[seccion] ?? [];
    const oscuro = piezas[0]?.[0] === 'd';
    const base = { claro: '#faf7f2', suave: '#f1ebe5', calido: '#f3e6d6' }[fondo] ?? '#faf7f2';
    return (
        <svg viewBox="0 0 100 50" className={className} role="img" aria-label="Boceto de la sección">
            <defs>
                <linearGradient id="boceto-foto" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ead7c6" />
                    <stop offset="100%" stopColor="#c9a690" />
                </linearGradient>
            </defs>
            <rect width="100" height="50" fill={base} />
            {piezas.map((p, i) => <Pieza key={i} p={p} oscuro={oscuro} />)}
        </svg>
    );
}
