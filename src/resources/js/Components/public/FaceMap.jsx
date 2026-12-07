/**
 * Mapa facial en línea fina, al estilo de los diagramas de inyección.
 * Se dibuja una sola vez al montar (.draw-line / .draw-pop en app.css,
 * desactivado con prefers-reduced-motion). Cada zona enlaza a su tratamiento
 * (#t-<slug> y el evento «treatment:pick», que escucha TreatmentExplorer).
 *
 * Coordenadas: rostro centrado en x=280; la mitad derecha se espeja.
 */

export const zones = [
    { id: 'frente', label: 'Frente', treatment: 'Botox', slug: 'botox', x: 280, y: 140, side: 'left' },
    { id: 'parpados', label: 'Párpados', treatment: 'Blefaroplastia sin cirugía', slug: 'blefaroplastia-no-quirurgica', x: 333, y: 216, side: 'right' },
    { id: 'ojeras', label: 'Ojeras', treatment: 'Relleno de ojeras', slug: 'rellenos-acido-hialuronico', x: 227, y: 262, side: 'left' },
    { id: 'pomulos', label: 'Pómulos', treatment: 'Relleno de pómulos', slug: 'rellenos-acido-hialuronico', x: 372, y: 292, side: 'right' },
    { id: 'labios', label: 'Labios', treatment: 'Ácido hialurónico', slug: 'rellenos-acido-hialuronico', x: 280, y: 370, side: 'right' },
    { id: 'mandibula', label: 'Mandíbula', treatment: 'Marcado mandibular', slug: 'rellenos-acido-hialuronico', x: 196, y: 410, side: 'left' },
    { id: 'cuello', label: 'Cuello', treatment: 'Técnica Nefertiti', slug: 'botox', x: 300, y: 525, side: 'right' },
];

// Mitad derecha del rostro (se espeja para la izquierda).
const half = [
    'M280 70C352 70 400 120 404 200C408 262 398 312 384 352C370 398 336 444 300 466C292 471 286 473 280 473', // contorno
    'M336 447C338 484 342 522 352 562', // cuello
    'M302 202C322 190 352 188 376 198', // ceja
    'M306 236C320 247 346 247 360 236', // ojo cerrado
    'M314 243.5l-4 7M333 247.5v8M352 243.5l4 7', // pestañas
];

const center = [
    'M292 222C290 258 294 284 306 300C311 307 305 316 293 315', // tabique y ala derecha
    'M254 300C249 307 255 316 267 315', // ala izquierda
    'M267 315C273 318.5 287 318.5 293 315', // base nasal
    'M246 364C258 357 270 352 280 359C290 352 302 357 314 364', // arco de cupido
    'M246 364C262 370 298 370 314 364', // comisura
    'M250 366C262 386 298 386 310 366', // labio inferior
];

const guides = [
    'M120 70H440', // nacimiento del pelo
    'M120 202H440', // tercio superior
    'M120 315H440', // tercio medio
    'M120 473H440', // tercio inferior
    'M280 46V560', // línea media
];

const LABEL_X = { left: 96, right: 464 };

export default function FaceMap({
    dark = false,
    interactive = true,
    animate = true,
    className = '',
}) {
    const line = dark ? 'text-champagne' : 'text-cocoa';
    const draw = animate ? 'draw-line' : '';
    const pop = animate ? 'draw-pop' : '';
    const d = (s) => ({ '--draw-delay': `${s}s` });

    return (
        <svg
            viewBox="-90 30 740 550"
            className={`${line} ${className}`}
            role={interactive ? 'group' : 'img'}
            aria-label="Mapa facial de zonas de tratamiento"
            fill="none"
        >
            {/* guías de proporción */}
            <g stroke="currentColor" strokeOpacity={dark ? 0.22 : 0.18} strokeDasharray="2 6" strokeWidth="1">
                {guides.map((p) => (
                    <path key={p} d={p} />
                ))}
            </g>

            {/* rostro */}
            <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                {half.map((p, i) => (
                    <path key={p} d={p} pathLength="1" className={draw} style={d(i * 0.25)} />
                ))}
                <g transform="translate(560 0) scale(-1 1)">
                    {half.map((p, i) => (
                        <path key={p} d={p} pathLength="1" className={draw} style={d(i * 0.25)} />
                    ))}
                </g>
                {center.map((p, i) => (
                    <path key={p} d={p} pathLength="1" className={draw} style={d(0.9 + i * 0.15)} />
                ))}
            </g>

            {/* zonas */}
            {zones.map((z, i) => {
                const lx = LABEL_X[z.side];
                const anchor = z.side === 'left' ? 'end' : 'start';
                const edge = z.side === 'left' ? lx + 12 : lx - 12;
                const delay = 2 + i * 0.12;
                const body = (
                    <>
                        <g className={`hidden sm:inline ${pop}`} style={d(delay + 0.2)}>
                            <path
                                d={`M${z.x} ${z.y}H${edge}`}
                                stroke="#C8A46A"
                                strokeOpacity=".55"
                                strokeWidth="1"
                            />
                            <text
                                x={lx}
                                y={z.y - 3}
                                textAnchor={anchor}
                                className={`font-sans text-[15px] font-semibold ${dark ? 'fill-ivory' : 'fill-espresso'}`}
                            >
                                {z.label}
                            </text>
                            <text
                                x={lx}
                                y={z.y + 15}
                                textAnchor={anchor}
                                className={`font-sans text-[12.5px] ${dark ? 'fill-ivory/60' : 'fill-ink-muted'}`}
                            >
                                {z.treatment}
                            </text>
                        </g>
                        <g className={`fm-point ${pop}`} style={d(delay)}>
                            <circle cx={z.x} cy={z.y} r="18" fill="transparent" />
                            <circle className="fm-halo" cx={z.x} cy={z.y} r="11" fill="#C8A46A" fillOpacity=".18" />
                            <circle cx={z.x} cy={z.y} r="5" fill="#C8A46A" stroke={dark ? '#2C211E' : '#FFFDFC'} strokeWidth="2" />
                        </g>
                    </>
                );

                return interactive ? (
                    <a
                        key={z.id}
                        href={`#t-${z.slug}`}
                        aria-label={`${z.label}: ${z.treatment}`}
                        className="fm-zone"
                        onClick={(e) => {
                            e.preventDefault();
                            window.history.replaceState(null, '', `#t-${z.slug}`);
                            window.dispatchEvent(new CustomEvent('treatment:pick', { detail: z.slug }));
                        }}
                    >
                        <title>{`${z.label}: ${z.treatment}`}</title>
                        {body}
                    </a>
                ) : (
                    <g key={z.id}>{body}</g>
                );
            })}
        </svg>
    );
}
