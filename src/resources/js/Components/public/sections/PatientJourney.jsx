import { useRef } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import SectionHeader from '@/Components/public/SectionHeader';
import Reveal from '@/Components/public/Reveal';
import Medallion from '@/Components/public/Medallion';
import { journeySteps } from '@/data/content';

/**
 * Proceso del paciente: es una secuencia real (5 pasos), por eso lleva número.
 * La línea es un canal hundido que se llena en dorado al bajar con el scroll.
 * Móvil: línea a la izquierda. Desktop: línea central con lados alternados.
 */
export default function PatientJourney() {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });

    return (
        <section id="proceso" className="relative scroll-mt-24 py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <SectionHeader
                    align="center"
                    kicker="El proceso"
                    title="Acompañamiento de principio a fin"
                    lead="Un camino claro y sin sorpresas. Así trabajamos cada plan, paso a paso."
                />

                <div ref={ref} className="relative mx-auto mt-16 max-w-4xl">
                    {/* Canal hundido + relleno dorado según el scroll */}
                    <div
                        className="absolute bottom-8 left-8 top-8 w-1.5 -translate-x-1/2 rounded-full bg-mist shadow-well sm:left-1/2"
                        aria-hidden="true"
                    >
                        <motion.div
                            className="h-full w-full origin-top rounded-full bg-gradient-to-b from-gold via-gold to-cocoa/70 shadow-[0_0_12px_rgba(200,164,106,0.55)]"
                            style={{ scaleY: reduce ? 1 : scrollYProgress }}
                        />
                    </div>

                    <ol className="space-y-10 sm:space-y-14">
                        {journeySteps.map((step, i) => {
                            const leftSide = i % 2 === 0;
                            return (
                                <Reveal as="li" key={step.step} delay={i * 60} className="relative">
                                    {/* Nodo: medallón con el número en una insignia dorada */}
                                    <span className="absolute left-8 top-3 z-[1] -translate-x-1/2 rounded-full ring-[6px] ring-ivory sm:left-1/2">
                                        <Medallion icon={step.icon} size="lg" />
                                        <span className="btn-gold absolute -right-1.5 -top-1.5 grid h-7 w-7 place-items-center rounded-full text-xs font-semibold tabular-nums">
                                            {Number(step.step)}
                                        </span>
                                    </span>

                                    <div
                                        className={`pl-20 sm:pl-0 ${
                                            leftSide ? 'sm:pr-[calc(50%+3.25rem)]' : 'sm:pl-[calc(50%+3.25rem)]'
                                        }`}
                                    >
                                        <div className={`porcelain rounded-[1.5rem] p-6 sm:p-7 ${leftSide ? 'sm:text-right' : ''}`}>
                                            <p className="text-sm font-medium text-cocoa">Paso {Number(step.step)}</p>
                                            <h3 className="mt-1 font-display text-2xl font-medium text-espresso">
                                                {step.title}
                                            </h3>
                                            <p className="mt-2 leading-relaxed text-ink-soft">{step.text}</p>
                                        </div>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </ol>
                </div>
            </div>
        </section>
    );
}
