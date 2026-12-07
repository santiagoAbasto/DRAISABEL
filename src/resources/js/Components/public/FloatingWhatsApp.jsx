import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useWhatsapp } from '@/data/site';

const WA = '#25D366';
const WA_DARK = '#11a14a';
const ONLINE = '#22c55e';

// Glifo oficial de WhatsApp (relleno).
const GLYPH =
    'M16 .5C7.4.5.5 7.4.5 16c0 2.8.7 5.4 2 7.7L.6 31.5l8-2.1c2.2 1.2 4.8 1.9 7.4 1.9 8.6 0 15.5-6.9 15.5-15.5S24.6.5 16 .5zm0 28.3c-2.4 0-4.7-.6-6.7-1.8l-.5-.3-4.7 1.3 1.3-4.6-.3-.5C4 20.8 3.3 18.4 3.3 16 3.3 9 9 3.3 16 3.3S28.7 9 28.7 16 23 28.8 16 28.8zm7.4-9.6c-.4-.2-2.4-1.2-2.7-1.3-.4-.1-.7-.2-.9.2-.3.4-1.1 1.3-1.3 1.5-.2.2-.5.3-.9.1-.4-.2-1.7-.6-3.2-2-1.2-1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8.2-.2.4-.5.6-.7.2-.2.2-.4.4-.6.1-.2 0-.5 0-.7-.1-.2-.9-2.2-1.3-3-.3-.8-.7-.7-.9-.7h-.8c-.3 0-.7.1-1 .5-.4.4-1.4 1.3-1.4 3.3s1.4 3.9 1.6 4.1c.2.3 2.8 4.3 6.8 6 .9.4 1.7.7 2.3.9.9.3 1.8.2 2.5.1.8-.1 2.4-1 2.7-1.9.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.8-.5z';

/**
 * Botón flotante de WhatsApp — nivel senior.
 *
 * - Bucles infinitos (flotación, anillos de pulso, "en línea") en CSS:
 *   inmunes al re-render de React, nunca parpadean.
 * - Al pasar el cursor por el botón aparece el RECUADRO DE CHAT (spring), no
 *   una simple etiqueta. También se muestra una vez automáticamente.
 * - framer-motion solo para interacción (entrada, hover/tap, recuadro).
 * - Accesible (aria-label, foco visible, ≥44pt) y respeta reduced-motion.
 */
export default function FloatingWhatsApp() {
    const whatsappLink = useWhatsapp();
    const reduce = useReducedMotion();
    const [hovering, setHovering] = useState(false);
    const [autoOpen, setAutoOpen] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    // Aparición automática una vez (para móvil / llamar la atención).
    useEffect(() => {
        // En la agenda no se abre sola: taparía el formulario.
        if (reduce || window.location.pathname.startsWith('/agendar')) return undefined;
        const open = setTimeout(() => setAutoOpen(true), 4500);
        const hide = setTimeout(() => setAutoOpen(false), 12000);
        return () => {
            clearTimeout(open);
            clearTimeout(hide);
        };
    }, [reduce]);

    const open = hovering || (autoOpen && !dismissed);

    return (
        <div
            className="fixed bottom-24 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
        >
            {/* Recuadro de chat (al hover y una vez automático) */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        key="chat"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.96, transition: { duration: 0.15 } }}
                        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                        className="relative w-[16.5rem] origin-bottom-right rounded-2xl rounded-br-md bg-porcelain p-4 shadow-soft ring-1 ring-cocoa/10"
                    >
                        <button
                            type="button"
                            onClick={() => {
                                setDismissed(true);
                                setHovering(false);
                            }}
                            aria-label="Cerrar mensaje"
                            className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-espresso text-ivory shadow-card transition-transform hover:scale-110"
                        >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                                <path d="M6 6l12 12M18 6 6 18" />
                            </svg>
                        </button>

                        <div className="flex items-center gap-2.5">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white" style={{ background: WA }}>
                                <svg viewBox="0 0 32 32" className="h-[1.1rem] w-[1.1rem]" fill="currentColor" aria-hidden="true">
                                    <path d={GLYPH} />
                                </svg>
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold leading-tight text-espresso">
                                    Dra. Isabel Piérola
                                </p>
                                <p className="flex items-center gap-1.5 text-[0.72rem] font-medium" style={{ color: ONLINE }}>
                                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: ONLINE }} />
                                    En línea ahora
                                </p>
                            </div>
                        </div>

                        <p className="mt-3 rounded-xl rounded-tl-sm bg-mist/70 px-3 py-2 text-sm leading-snug text-ink">
                            Hola, ¿te ayudamos a agendar tu evaluación? Respondemos en minutos.
                        </p>

                        <a
                            href={whatsappLink()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                            style={{ background: WA }}
                        >
                            <svg viewBox="0 0 32 32" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                                <path d={GLYPH} />
                            </svg>
                            Iniciar conversación
                        </a>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Flotación continua (CSS, no se reinicia con los re-render) */}
            <div className="wa-float">
                {/* Interacción (framer): entrada + hover/tap */}
                <motion.a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Escribir por WhatsApp"
                    className="group relative flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                    initial={reduce ? false : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.5 }}
                    whileHover={reduce ? undefined : { scale: 1.07 }}
                    whileTap={reduce ? undefined : { scale: 0.93 }}
                >
                    {/* Núcleo de tamaño fijo */}
                    <span className="relative grid h-14 w-14 place-items-center">
                        {/* Halo verde al hover */}
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-60"
                            style={{ background: WA }}
                        />

                        {/* Anillos de pulso (CSS) */}
                        {!reduce && (
                            <>
                                <span aria-hidden="true" className="wa-ripple absolute h-14 w-14 rounded-full" style={{ border: `2px solid ${WA}` }} />
                                <span aria-hidden="true" className="wa-ripple-2 absolute h-14 w-14 rounded-full" style={{ border: `2px solid ${WA}` }} />
                            </>
                        )}

                        {/* Disco verde */}
                        <span
                            className="relative grid h-14 w-14 place-items-center rounded-full text-white"
                            style={{
                                background: `radial-gradient(120% 120% at 30% 22%, ${WA} 0%, ${WA_DARK} 100%)`,
                                boxShadow:
                                    '0 12px 26px rgba(37,211,102,0.45), inset 0 1px 0 rgba(255,255,255,0.28)',
                            }}
                        >
                            <svg
                                viewBox="0 0 32 32"
                                className="h-7 w-7 transition-transform duration-300 ease-out group-hover:-rotate-12"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path d={GLYPH} />
                            </svg>

                            {/* Indicador "en línea" (CSS) */}
                            <span className="absolute right-0.5 top-0.5 grid h-4 w-4 place-items-center">
                                {!reduce && (
                                    <span
                                        aria-hidden="true"
                                        className="wa-dot-pulse absolute inset-0 rounded-full"
                                        style={{ background: ONLINE }}
                                    />
                                )}
                                <span
                                    className="relative h-3 w-3 rounded-full ring-2 ring-white"
                                    style={{ background: ONLINE }}
                                />
                            </span>
                        </span>
                    </span>
                </motion.a>
            </div>
        </div>
    );
}
