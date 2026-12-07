import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Ornamentos de línea de la marca (SVG propios, sin dependencias):
 * sello circular, marco de arco y rúbrica de firma.
 */

/** Sello dorado: texto que gira alrededor de un monograma fijo. */
export function Sello({ texto, monograma = 'IP', className = '' }) {
    const id = useId().replace(/:/g, '');
    return (
        <div className={`grid place-items-center ${className}`} aria-hidden="true">
            <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full">
                <defs>
                    <radialGradient id={`${id}-disco`} cx="38%" cy="30%" r="80%">
                        <stop offset="0%" stopColor="#4a3631" />
                        <stop offset="100%" stopColor="#21181599" />
                    </radialGradient>
                </defs>
                <circle cx="60" cy="60" r="58" fill={`url(#${id}-disco)`} />
                <circle cx="60" cy="60" r="56.5" fill="none" stroke="#c8a46a" strokeOpacity=".55" strokeWidth=".8" />
                <circle cx="60" cy="60" r="31" fill="none" stroke="#c8a46a" strokeOpacity=".45" strokeWidth=".8" strokeDasharray="1.5 3" />
            </svg>
            <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full motion-safe:animate-[spin_48s_linear_infinite]">
                <defs>
                    <path id={`${id}-giro`} d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0" />
                </defs>
                <text fill="#e9d3a8" fontSize="9.2" fontFamily="Instrument Sans, sans-serif" fontWeight="500" letterSpacing="1.6">
                    <textPath href={`#${id}-giro`} textLength="268" lengthAdjust="spacing">
                        {texto.toUpperCase()}
                    </textPath>
                </text>
            </svg>
            <span className="relative font-display text-[1.65rem] italic leading-none text-[#e9d3a8]">{monograma}</span>
        </div>
    );
}

/** Doble filete en arco que enmarca un retrato (va detrás de la foto). */
export function MarcoArco({ className = '' }) {
    const id = useId().replace(/:/g, '');
    return (
        <svg viewBox="0 0 400 500" preserveAspectRatio="none" className={className} aria-hidden="true">
            <defs>
                <linearGradient id={`${id}-oro`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#e9d3a8" />
                    <stop offset="55%" stopColor="#c8a46a" />
                    <stop offset="100%" stopColor="#8a6d45" stopOpacity=".6" />
                </linearGradient>
            </defs>
            <path d="M6 498V200C6 93 93 6 200 6s194 87 194 194v298" fill="none" stroke={`url(#${id}-oro)`} strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
            <path d="M22 498V206c0-98 80-178 178-178s178 80 178 178v292" fill="none" stroke={`url(#${id}-oro)`} strokeOpacity=".45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {/* destello en la clave del arco */}
            <path d="M200 0v12M194 6h12" stroke="#e9d3a8" strokeWidth="1.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

/** Rúbrica bajo la firma: se dibuja una vez al entrar en pantalla. */
export function Rubrica({ className = '' }) {
    const reduce = useReducedMotion();
    return (
        <svg viewBox="0 0 240 40" fill="none" className={className} aria-hidden="true">
            <motion.path
                d="M3 28c22-14 44-20 62-10 14 8 6 18-4 12-9-6 4-20 26-18 30 3 48 16 78 10 22-4 38-12 70-10"
                stroke="#c8a46a"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{ pathLength: reduce ? 1 : 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
            />
        </svg>
    );
}
