/**
 * Set de iconos de línea, sin dependencias externas.
 * Trazo fino y elegante, coherente con la dirección médico-premium.
 *
 * Uso: <Icon name="spark" className="h-5 w-5" />
 */

const paths = {
    home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />,
    users: (
        <>
            <circle cx="9" cy="8.5" r="3.2" />
            <path d="M3 19.5c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2M15.5 5.6a3.2 3.2 0 0 1 0 5.8M18 14.6c1.6.7 2.7 2.4 3 4.9" />
        </>
    ),
    receipt: (
        <>
            <path d="M6 3.5h12v17l-2.4-1.5-2.4 1.5-2.4-1.5-2.4 1.5L6 20.5z" />
            <path d="M9 8.5h6M9 12h6M9 15.5h3.5" />
        </>
    ),
    notebook: (
        <>
            <rect x="5" y="3.5" width="14" height="17" rx="2" />
            <path d="M9 3.5v17M12 8h4M12 11.5h4" />
        </>
    ),
    grid: (
        <>
            <rect x="3.5" y="5" width="17" height="15" rx="2" />
            <path d="M3.5 10h17M9.2 10v10M14.8 10v10M8 3v4M16 3v4" />
        </>
    ),
    logout: <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10" />,
    external: <path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />,
    trash: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5a1 1 0 0 0 1 .9h7a1 1 0 0 0 1-.9l1-12.5M10 11v6M14 11v6" />,
    pencil: <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4" />,
    search: (
        <>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
        </>
    ),
    ban: (
        <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="m6 6 12 12" />
        </>
    ),
    info: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5.5M12 7.6v.01" />
        </>
    ),
    'arrow-right': <path d="M5 12h14M13 6l6 6-6 6" />,
    'arrow-up-right': <path d="M7 17 17 7M8 7h9v9" />,
    check: <path d="M20 6 9 17l-5-5" />,
    'chevron-down': <path d="m6 9 6 6 6-6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </>
    ),
    moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
    star: (
        <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.6 1-5.8L3.5 9.7l5.9-.9z" />
    ),
    clock: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),
    'map-pin': (
        <>
            <path d="M20 10c0 5.5-8 12-8 12s-8-6.5-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="2.6" />
        </>
    ),
    phone: (
        <path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 5 5L19 13l2 5v3a1 1 0 0 1-1 1A16 16 0 0 1 4 6a1 1 0 0 1 1-2Z" />
    ),
    calendar: (
        <>
            <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
            <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" />
        </>
    ),
    whatsapp: (
        <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.6-1.2A9 9 0 1 0 12 3Zm0 2a7 7 0 0 1 6 10.6.9.9 0 0 0-.1.7l.6 2.1-2.2-.6a.9.9 0 0 0-.6.1A7 7 0 1 1 12 5Zm-2.4 3.3c-.2 0-.5 0-.7.4-.3.4-.9 1-.9 2.3s1 2.7 1.1 2.9c.1.2 1.8 3 4.5 4 .6.3 1.1.4 1.5.3.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.6-.4-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.1-.3.2-.5.1-.3-.1-1.1-.4-2-1.2-.8-.7-1.3-1.5-1.4-1.8-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.6-1.5-.8-2-.2-.5-.4-.4-.6-.4Z" />
    ),
    instagram: (
        <>
            <rect x="4" y="4" width="16" height="16" rx="4.5" />
            <circle cx="12" cy="12" r="3.6" />
            <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
        </>
    ),
    // ── Set médico-estético a dos tonos (trazo + relleno suave) ──
    syringe: (
        <g transform="rotate(45 12 12)">
            <rect x="9" y="6" width="6" height="11" rx="1.2" fill="currentColor" fillOpacity=".14" />
            <path d="M9 2.5h6M12 2.5V6M9 9.5h2M9 12h2M9 14.5h2M10.5 17v1.8h3V17M12 18.8V22" />
        </g>
    ),
    gel: (
        <>
            <path d="M12 3c3.5 4.2 6 7.6 6 10.6a6 6 0 0 1-12 0C6 10.6 8.5 7.2 12 3Z" fill="currentColor" fillOpacity=".14" />
            <path d="M9.2 14.2a3 3 0 0 0 2.6 2.6" />
            <circle cx="14.6" cy="11.6" r=".9" />
        </>
    ),
    profile: (
        <>
            <path d="M9 3a6 6 0 0 0-3.9 10.6c.9.8 1.4 1.9 1.4 3.1V21h6v-3.1h1.6a1.8 1.8 0 0 0 1.8-1.8v-2l1.3-.3c.4-.1.6-.5.4-.8L15.8 9.2C15.5 5.5 12.5 3 9 3Z" fill="currentColor" fillOpacity=".14" />
            <path d="M10.5 15.6c1 .8 2.1 1.2 3.4 1.2" />
        </>
    ),
    collagen: (
        <>
            <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity=".14" stroke="none" />
            <path d="M4.5 8c2.5-2.6 4.5 2.6 7.5 0s5 2.6 7.5 0M4 12c2.6-2.6 4.6 2.6 8 0s5.4 2.6 8 0M4.5 16c2.5-2.6 4.5 2.6 7.5 0s5 2.6 7.5 0" />
        </>
    ),
    dna: (
        <>
            <path d="M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9" />
            <path d="M8.6 6h6.8M10.2 9.4h3.6M10.2 14.6h3.6M8.6 18h6.8" strokeOpacity=".7" />
        </>
    ),
    cell: (
        <>
            <circle cx="11" cy="12.5" r="6.8" fill="currentColor" fillOpacity=".14" />
            <circle cx="11" cy="12.5" r="2.4" />
            <circle cx="19.3" cy="5.6" r="1.4" />
            <circle cx="20" cy="16.4" r=".9" />
            <circle cx="4" cy="4.8" r="1" />
        </>
    ),
    flask: (
        <>
            <path d="M7.8 14h8.4l1.1 3a1.5 1.5 0 0 1-1.4 2H8.1a1.5 1.5 0 0 1-1.4-2Z" fill="currentColor" fillOpacity=".14" stroke="none" />
            <path d="M9 3h6M10 3v4.5L6.5 17a2.5 2.5 0 0 0 2.4 3.5h6.2a2.5 2.5 0 0 0 2.4-3.5L14 7.5V3M8 14h8" />
        </>
    ),
    glow: (
        <>
            <path d="M9 6c2.6 3 4.4 5.5 4.4 7.7a4.4 4.4 0 0 1-8.8 0C4.6 11.5 6.4 9 9 6Z" fill="currentColor" fillOpacity=".14" />
            <path d="M17.5 3.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9ZM18 14l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5Z" />
        </>
    ),
    eyelid: (
        <>
            <path d="M2.5 13.5C5 9.5 8.3 7.5 12 7.5s7 2 9.5 6c-2.5 4-5.8 6-9.5 6s-7-2-9.5-6Z" fill="currentColor" fillOpacity=".14" />
            <circle cx="12" cy="13.5" r="2.8" />
            <path d="M6 5.5c1.8-1.3 3.8-2 6-2s4.2.7 6 2" />
        </>
    ),
    undereye: (
        <>
            <path d="M5.5 17c1.9 1 4 1.5 6.5 1.5s4.6-.5 6.5-1.5c-1.6 2.3-3.9 3.5-6.5 3.5S7.1 19.3 5.5 17Z" fill="currentColor" fillOpacity=".14" />
            <path d="M4 9c2.2 2.4 5 3.6 8 3.6s5.8-1.2 8-3.6M7 11.6 6 13.2M12 12.6v1.9M17 11.6l1 1.6" />
        </>
    ),
    consult: (
        <>
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5Z" fill="currentColor" fillOpacity=".14" />
            <path d="M12 6.5v6M9 9.5h6" />
        </>
    ),
    facescan: (
        <>
            <ellipse cx="12" cy="12" rx="4.2" ry="5.4" fill="currentColor" fillOpacity=".14" />
            <path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" />
            <path d="M12 6.6v10.8M7.8 12h8.4" strokeDasharray="1.2 1.6" strokeOpacity=".75" />
        </>
    ),
    plan: (
        <>
            <rect x="5" y="4" width="14" height="17" rx="2.5" fill="currentColor" fillOpacity=".14" />
            <path d="M9 3h6v2.6H9ZM8.5 10h7M8.5 13.5h4.5M8.5 17.2l1.4 1.4 2.8-2.8" />
        </>
    ),
    followup: (
        <>
            <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="currentColor" fillOpacity=".14" />
            <path d="M3.5 9.5h17M8 3v4M16 3v4M12 18c-2.2-1.4-3.5-2.6-3.5-4a1.8 1.8 0 0 1 3.5-.6 1.8 1.8 0 0 1 3.5.6c0 1.4-1.3 2.6-3.5 4Z" />
        </>
    ),
    shieldcheck: (
        <>
            <path d="M12 3l7 2.8v5.6c0 4.4-3 8-7 9.6-4-1.6-7-5.2-7-9.6V5.8Z" fill="currentColor" fillOpacity=".14" />
            <path d="m9 12 2.2 2.2L15.5 10" />
        </>
    ),
    leafduo: (
        <>
            <path d="M5 19c0-8 5.5-13.5 14-14 0 8.5-5.5 14-14 14Z" fill="currentColor" fillOpacity=".14" />
            <path d="M5 19c3.5-3.8 6.8-6.8 10-9" />
        </>
    ),
    sparkduo: (
        <>
            <path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9Z" fill="currentColor" fillOpacity=".14" />
            <path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" />
        </>
    ),
    heartpulse: (
        <>
            <path d="M12 20s-7.5-4.4-7.5-10A4 4 0 0 1 12 7.6 4 4 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z" fill="currentColor" fillOpacity=".14" />
            <path d="M7.5 12.2h2.3l1.2-2.2 1.9 4.2 1.1-2h2.5" />
        </>
    ),
    cap: (
        <>
            <path d="M2.5 9 12 4.5 21.5 9 12 13.5Z" fill="currentColor" fillOpacity=".14" />
            <path d="M6.5 11v4.2c0 1.5 2.5 2.8 5.5 2.8s5.5-1.3 5.5-2.8V11M21.5 9v5" />
        </>
    ),
    award: (
        <>
            <circle cx="12" cy="9" r="6" fill="currentColor" fillOpacity=".14" />
            <path d="M8.6 13.9 7.2 21l4.8-2.4 4.8 2.4-1.4-7.1M12 6.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3Z" />
        </>
    ),
    route: (
        <>
            <path d="M6.5 21S3 17.4 3 14.5a3.5 3.5 0 0 1 7 0c0 2.9-3.5 6.5-3.5 6.5Z" fill="currentColor" fillOpacity=".14" />
            <path d="M17.5 13s-3-3.1-3-5.5a3 3 0 0 1 6 0c0 2.4-3 5.5-3 5.5Z" fill="currentColor" fillOpacity=".14" />
            <circle cx="6.5" cy="14.5" r="1.1" />
            <circle cx="17.5" cy="7.5" r="1" />
            <path d="M10 19.5c3.6-.3 6.2-2.2 7.3-5" strokeDasharray="1.4 1.8" />
        </>
    ),
    facebook: (
        <path d="M14.5 8H16.5V4.5H14A4 4 0 0 0 10 8.5V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V9a1 1 0 0 1 1-1Z" />
    ),
    tiktok: <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2.2 4.4 5 4.6" />,
    shield: (
        <>
            <path d="M12 3 5 6v5c0 4.4 3 8.2 7 9.5 4-1.3 7-5.1 7-9.5V6Z" />
            <path d="m9 12 2 2 4-4" />
        </>
    ),
    heart: (
        <path d="M12 20s-7-4.4-9-9a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c-2 4.6-7 9-7 9Z" />
    ),
    leaf: (
        <>
            <path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14Z" />
            <path d="M5 19c4-6 8-8 11-9" />
        </>
    ),
    spark: (
        <path d="M12 3c.6 4 1.9 5.3 6 6-4.1.7-5.4 2-6 6-.6-4-1.9-5.3-6-6 4.1-.7 5.4-2 6-6Z" />
    ),
    drop: (
        <path d="M12 3.5c3 3.8 5.5 6.7 5.5 9.7a5.5 5.5 0 0 1-11 0c0-3 2.5-5.9 5.5-9.7Z" />
    ),
    layers: (
        <>
            <path d="m12 4 8 4-8 4-8-4 8-4Z" />
            <path d="m4 12 8 4 8-4M4 16l8 4 8-4" />
        </>
    ),
    eye: (
        <>
            <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
            <circle cx="12" cy="12" r="2.6" />
        </>
    ),
    face: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M9 10h.01M15 10h.01M9 15c.9.8 2 1.2 3 1.2s2.1-.4 3-1.2" />
        </>
    ),
};

// Glifos rellenos (no de trazo) — logos de marca nítidos.
const filled = {
    whatsapp:
        'M16 .5C7.4.5.5 7.4.5 16c0 2.8.7 5.4 2 7.7L.6 31.5l8-2.1c2.2 1.2 4.8 1.9 7.4 1.9 8.6 0 15.5-6.9 15.5-15.5S24.6.5 16 .5zm0 28.3c-2.4 0-4.7-.6-6.7-1.8l-.5-.3-4.7 1.3 1.3-4.6-.3-.5C4 20.8 3.3 18.4 3.3 16 3.3 9 9 3.3 16 3.3S28.7 9 28.7 16 23 28.8 16 28.8zm7.4-9.6c-.4-.2-2.4-1.2-2.7-1.3-.4-.1-.7-.2-.9.2-.3.4-1.1 1.3-1.3 1.5-.2.2-.5.3-.9.1-.4-.2-1.7-.6-3.2-2-1.2-1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8.2-.2.4-.5.6-.7.2-.2.2-.4.4-.6.1-.2 0-.5 0-.7-.1-.2-.9-2.2-1.3-3-.3-.8-.7-.7-.9-.7h-.8c-.3 0-.7.1-1 .5-.4.4-1.4 1.3-1.4 3.3s1.4 3.9 1.6 4.1c.2.3 2.8 4.3 6.8 6 .9.4 1.7.7 2.3.9.9.3 1.8.2 2.5.1.8-.1 2.4-1 2.7-1.9.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.8-.5z',
};

export default function Icon({ name, className = 'h-6 w-6', strokeWidth = 1.6, ...props }) {
    // Glifo relleno (p. ej. WhatsApp): nítido y reconocible.
    if (filled[name]) {
        return (
            <svg
                viewBox="0 0 32 32"
                fill="currentColor"
                className={className}
                aria-hidden="true"
                focusable="false"
                {...props}
            >
                <path d={filled[name]} />
            </svg>
        );
    }

    const content = paths[name];
    if (!content) return null;

    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
            focusable="false"
            {...props}
        >
            {content}
        </svg>
    );
}
