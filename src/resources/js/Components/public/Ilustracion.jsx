/**
 * Ilustraciones de línea para la sección Seguridad (SVG propios, 120×120).
 * Trazo cacao fino con un acento dorado; se eligen por nombre desde el CMS.
 */
const dibujos = {
    consentimiento: (
        <>
            <rect x="28" y="22" width="52" height="72" rx="7" />
            <path d="M44 22v-3a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v3" />
            <path d="M39 40h30M39 50h30M39 60h18" />
            <path className="acento" d="m41 76 7 7 13-14" />
            <path d="m77 96 22-38 7 4-22 38-9 4z" />
            <path d="m96 63 7 4" />
        </>
    ),
    marcas: (
        <>
            <path d="M49 16h22v9l-3 5v8H52v-8l-3-5z" />
            <rect x="42" y="38" width="36" height="58" rx="9" />
            <path className="acento" d="M42 68c8-4 16 4 24 0s8-4 12-2" />
            <path d="M50 50h12" />
            <circle className="acento" cx="84" cy="88" r="14" />
            <path className="acento" d="m78 88 4.5 4.5L91 84" />
            <path d="m78 101-3 12 9-5 9 5-3-12" />
        </>
    ),
    bioseguridad: (
        <>
            <path d="M60 14 92 26v26c0 22-14 38-32 46-18-8-32-24-32-46V26z" />
            <path d="M60 24 84 33v19c0 16-10 28-24 35-14-7-24-19-24-35V33z" strokeOpacity=".5" />
            <path className="acento" d="M60 40v28M46 54h28" />
            <path d="M18 92l3 3M21 92l-3 3M100 18l3 3M103 18l-3 3M104 86h6M107 83v6" />
        </>
    ),
    seguimiento: (
        <>
            <rect x="20" y="26" width="80" height="70" rx="9" />
            <path d="M20 44h80M40 18v14M80 18v14" />
            <path d="M32 58h8M50 58h8M68 58h8M86 58h4M32 74h8M50 74h8" />
            <path className="acento" d="M62 80h8l4-9 6 18 4-9h8" />
            <circle className="acento" cx="72" cy="58" r="8" />
        </>
    ),
    evaluacion: (
        <>
            <ellipse cx="60" cy="58" rx="27" ry="35" />
            <path d="M47 52c3-3 7-3 10 0M63 52c3-3 7-3 10 0M60 56v12l-4 3M52 80c5 3 11 3 16 0" />
            <path className="acento" d="M60 12v96" strokeDasharray="2 4" />
            <path className="acento" d="M24 46h72M24 70h72" strokeDasharray="2 4" />
            <circle className="acento" cx="60" cy="12" r="2" />
        </>
    ),
};

export const ilustraciones = Object.keys(dibujos);

export default function Ilustracion({ nombre, className = '' }) {
    return (
        <svg
            viewBox="0 0 120 120"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`[&_.acento]:stroke-gold ${className}`}
            aria-hidden="true"
        >
            {dibujos[nombre] ?? dibujos.evaluacion}
        </svg>
    );
}
