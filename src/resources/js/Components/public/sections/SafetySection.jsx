import SectionHeader from '@/Components/public/SectionHeader';
import Reveal from '@/Components/public/Reveal';
import Ilustracion from '@/Components/public/Ilustracion';
import { fondo } from '@/data/site';

const columnas = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4', 5: 'sm:grid-cols-2 lg:grid-cols-5' };

/**
 * Seguridad: los estándares médicos de cada tratamiento, cada uno con su
 * ilustración de línea sobre un plato de porcelana.
 */
export default function SafetySection({ data }) {
    return (
        <section id="seguridad" className={`scroll-mt-24 py-20 sm:py-28 ${fondo[data.background]}`}>
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <SectionHeader align="center" kicker={data.kicker} title={data.title} lead={data.lead} />

                <ul className={`mt-14 grid gap-5 ${columnas[data.items.length] ?? 'sm:grid-cols-2'}`}>
                    {data.items.map((item, i) => (
                        <Reveal as="li" key={i} delay={i * 80} className="porcelain flex flex-col items-center rounded-[1.75rem] px-6 pb-8 pt-7 text-center">
                            <span
                                className="grid h-32 w-32 place-items-center rounded-full"
                                style={{
                                    background: 'radial-gradient(circle at 38% 28%, #ffffff 0%, #fbf6f0 50%, #efe4d9 100%)',
                                    boxShadow: 'inset 0 2px 0 #fff, inset 0 -10px 24px rgba(110,81,71,0.10), 0 18px 30px -18px rgba(44,33,30,0.35)',
                                }}
                            >
                                <Ilustracion nombre={item.art} className="h-20 w-20 text-cocoa" />
                            </span>
                            <h3 className="mt-6 font-display text-2xl font-medium text-espresso">{item.title}</h3>
                            <p className="mt-2 max-w-xs leading-relaxed text-ink-soft">{item.text}</p>
                        </Reveal>
                    ))}
                </ul>
            </div>
        </section>
    );
}
