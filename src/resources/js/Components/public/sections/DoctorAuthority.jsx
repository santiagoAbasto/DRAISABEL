import Reveal from '@/Components/public/Reveal';
import Button from '@/Components/public/Button';
import Medallion from '@/Components/public/Medallion';
import { useScrollExpand } from '@/hooks/useGsap';

const credentials = [
    {
        icon: 'cap',
        title: 'Postgrado en Medicina Estética',
        text: 'Graduada del postgrado de Medicina Estética de la Universidad Autónoma de Chile.',
    },
    {
        icon: 'award',
        title: 'Formación con referentes mundiales',
        text: 'Capacitaciones con reconocidos inyectores como el Dr. Daniel Díaz Torrado, el Dr. Silik y la Dra. Gladys Velazco.',
    },
    {
        icon: 'route',
        title: 'Atención en Bolivia y Chile',
        text: 'Consultas en Cochabamba e Iquique, siempre previo agendamiento.',
    },
    {
        icon: 'leafduo',
        title: 'Naturalidad sin excesos',
        text: 'Cada tratamiento se adapta a las necesidades específicas de tu rostro.',
    },
];

/**
 * Sobre la Dra. y sus credenciales: banda oscura con retrato y medallones.
 */
export default function DoctorAuthority() {
    const photoRef = useScrollExpand({ from: 1.2 });

    return (
        <section
            id="sobre-la-dra"
            className="porcelain-dark relative scroll-mt-24 overflow-hidden py-20 text-ivory sm:py-28"
        >
            <div className="halo-skin pointer-events-none absolute -left-40 top-0 h-[36rem] w-[36rem] opacity-20" />

            <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
                {/* Retrato */}
                <Reveal className="relative mx-auto w-full max-w-sm">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-gradient-to-br from-nude via-champagne to-cocoa shadow-[0_2px_0_rgba(255,255,255,0.08)_inset,0_40px_80px_-30px_rgba(0,0,0,0.7)] ring-1 ring-ivory/15">
                        <img
                            ref={photoRef}
                            src="/brand/doctora.jpg"
                            alt="Dra. Isabel Piérola en consulta"
                            className="absolute inset-0 h-full w-full object-cover object-[center_22%] will-change-transform"
                            loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-transparent" />
                    </div>
                    {/* Chip de filosofía */}
                    <div className="porcelain absolute -bottom-5 -right-3 max-w-[13rem] rounded-2xl p-4 text-espresso sm:-right-8">
                        <p className="font-display text-lg leading-snug">
                            “Potencio tu belleza con naturalidad y elegancia.”
                        </p>
                    </div>
                </Reveal>

                {/* Texto */}
                <div>
                    <Reveal>
                        <span className="inline-flex items-center gap-2.5 text-sm font-medium text-gold">
                            <span className="h-px w-7 bg-gold" />
                            Sobre la Dra. Isabel Piérola
                        </span>
                        <h2 className="mt-6 font-display text-4xl font-medium leading-tight sm:text-5xl">
                            Medicina estética con criterio, calidez y naturalidad
                        </h2>
                        <p className="mt-6 max-w-prose leading-relaxed text-ivory/70">
                            Con 6 años de experiencia en medicina estética
                            inyectable, la Dra. Isabel Piérola realiza
                            tratamientos personalizados según las necesidades de
                            cada rostro, resaltando la belleza natural de sus
                            pacientes sin caer en excesos.
                        </p>
                    </Reveal>

                    <div className="mt-9 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                        {credentials.map((c, i) => (
                            <Reveal
                                key={c.title}
                                delay={i * 80}
                                className="flex gap-4"
                            >
                                <Medallion icon={c.icon} dark />
                                <div>
                                    <h3 className="font-medium text-ivory">
                                        {c.title}
                                    </h3>
                                    <p className="mt-1 text-sm leading-relaxed text-ivory/60">
                                        {c.text}
                                    </p>
                                </div>
                            </Reveal>
                        ))}
                    </div>

                    <Reveal delay={120} className="mt-10">
                        <Button
                            href={route('agendar')}
                            variant="light"
                            iconRight="arrow-right"
                        >
                            Agendar una evaluación
                        </Button>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}
