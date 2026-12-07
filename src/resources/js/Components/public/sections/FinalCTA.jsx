import { motion } from 'framer-motion';
import Reveal from '@/Components/public/Reveal';
import Button from '@/Components/public/Button';
import Icon from '@/Components/public/Icon';

/**
 * CTA final — banda editorial con foto ambiente, acento dorado y profundidad.
 * Cierra el recorrido antes del footer con composición premium.
 */
export default function FinalCTA() {
    return (
        <section className="px-5 py-20 sm:px-8 sm:py-28">
            <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.25rem] shadow-soft ring-1 ring-white/60">
                {/* Fondo: foto ambiente + degradados champagne para legibilidad */}
                <img
                    src="/media/naturalidad.jpg"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-ivory/70 via-ivory/40 to-champagne/40" />
                {/* velo central más denso: el texto siempre sobre fondo claro */}
                <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_50%,rgba(250,247,242,0.92),rgba(250,247,242,0.55)_70%,transparent_100%)]" />
                <div className="halo-skin pointer-events-none absolute inset-0 opacity-50" />

                <div className="relative px-6 py-20 text-center sm:px-16 sm:py-24">
                    <motion.span
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="porcelain inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-cocoa"
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                        Tu evaluación, sin compromiso
                    </motion.span>

                    <h2 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-medium leading-[1.04] text-espresso sm:text-[3.6rem]">
                        Tu mejor versión empieza
                        <br className="hidden sm:block" /> con una evaluación
                    </h2>

                    <span
                        className="mx-auto mt-6 block h-px w-16 bg-gold/70"
                        aria-hidden="true"
                    />

                    <p className="mx-auto mt-6 max-w-prose text-lg leading-relaxed text-cocoa">
                        Conversamos sobre tus objetivos y te proponemos un plan
                        honesto, seguro y pensado para ti. Con respaldo médico y
                        resultados naturales.
                    </p>

                    <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <Button
                            href={route('agendar')}
                            size="lg"
                            icon="calendar"
                        >
                            Agendar evaluación
                        </Button>
                        <Button href="#tratamientos" variant="secondary" size="lg">
                            Ver tratamientos
                        </Button>
                    </div>

                    <p className="mt-7 flex items-center justify-center gap-2 text-sm text-ink-soft">
                        <Icon name="shieldcheck" className="h-4 w-4 text-cocoa" />
                        Evaluación médica previa · Atención en Bolivia y Chile
                    </p>
                </div>
            </Reveal>
        </section>
    );
}
