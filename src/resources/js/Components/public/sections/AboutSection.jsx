import Reveal from '@/Components/public/Reveal';
import Button from '@/Components/public/Button';
import Medallion from '@/Components/public/Medallion';
import { MarcoArco, Rubrica, Sello } from '@/Components/public/Ornamentos';
import { useSitio } from '@/data/site';
import { useScrollExpand } from '@/hooks/useGsap';

const columnas = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4', 5: 'sm:grid-cols-2 lg:grid-cols-3', 6: 'sm:grid-cols-2 lg:grid-cols-3' };

/**
 * Sobre la Dra.: banda oscura con el retrato en un arco de filete dorado, una
 * foto de trabajo superpuesta y el sello que gira; a la derecha su historia,
 * su frase con rúbrica y, abajo, las credenciales a todo el ancho.
 */
export default function AboutSection({ data }) {
    const { name } = useSitio();
    const photoRef = useScrollExpand({ from: 1.15 });

    return (
        <section id="sobre-la-dra" className="porcelain-dark relative scroll-mt-24 overflow-hidden py-20 text-ivory sm:py-28">
            <div className="halo-skin pointer-events-none absolute -left-40 top-0 h-[36rem] w-[36rem] opacity-20" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
                <div className="grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
                    {/* Retrato en arco + foto de trabajo + sello */}
                    <Reveal className="relative mx-auto w-full max-w-[25rem] pb-10 pr-10 sm:pr-14">
                        <div className="relative">
                            <MarcoArco className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] sm:-inset-4 sm:h-[calc(100%+2rem)] sm:w-[calc(100%+2rem)]" />
                            <div className="relative aspect-[4/5] overflow-hidden rounded-b-[1.75rem] rounded-t-full bg-gradient-to-br from-nude via-champagne to-cocoa shadow-[0_40px_80px_-30px_rgba(0,0,0,0.75)]">
                                {data.photo && (
                                    <img
                                        ref={photoRef}
                                        src={data.photo}
                                        alt={`${name}, retrato`}
                                        loading="lazy"
                                        className="absolute inset-0 h-full w-full object-cover object-[center_18%] will-change-transform"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-espresso/40 via-transparent to-transparent" />
                            </div>
                        </div>

                        {data.photo2 && (
                            <div className="absolute -bottom-2 right-0 w-[44%] rounded-[1.35rem] bg-ivory/10 p-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] ring-1 ring-ivory/15 backdrop-blur-sm">
                                <img
                                    src={data.photo2}
                                    alt={`${name} en consulta`}
                                    loading="lazy"
                                    className="aspect-[4/5] w-full rounded-[1rem] object-cover object-[center_20%]"
                                />
                            </div>
                        )}

                        {data.seal && <Sello texto={data.seal} className="absolute -left-3 bottom-4 h-24 w-24 sm:-left-8 sm:h-28 sm:w-28" />}
                    </Reveal>

                    {/* Historia + frase */}
                    <div>
                        <Reveal>
                            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-gold">
                                <span className="h-px w-7 bg-gold" />
                                {data.kicker}
                            </span>
                            <h2 className="mt-6 text-balance font-display text-4xl font-medium leading-tight sm:text-5xl">{data.title}</h2>
                            <p className="mt-6 max-w-prose leading-relaxed text-ivory/75">{data.bio}</p>
                            {data.bio2 && <p className="mt-4 max-w-prose leading-relaxed text-ivory/65">{data.bio2}</p>}
                        </Reveal>

                        {data.quote && (
                            <Reveal delay={100}>
                                <figure className="mt-10 border-l border-gold/40 pl-6">
                                    <blockquote className="font-display text-[1.75rem] italic leading-snug text-ivory/95 sm:text-[2rem]">
                                        “{data.quote.replace(/^[“"]|[”"]$/g, '')}”
                                    </blockquote>
                                    <figcaption className="mt-4">
                                        <span className="font-display text-xl italic text-gold">{name}</span>
                                        <Rubrica className="-mt-1 h-7 w-52" />
                                    </figcaption>
                                </figure>
                            </Reveal>
                        )}

                        <Reveal delay={160} className="mt-10">
                            <Button href={route('agendar')} variant="light" iconRight="arrow-right">
                                {data.cta}
                            </Button>
                        </Reveal>
                    </div>
                </div>

                {/* Credenciales a todo el ancho, separadas por filetes */}
                {data.credentials.length > 0 && (
                    <ul className={`mt-20 grid gap-px overflow-hidden rounded-[1.75rem] bg-ivory/10 ring-1 ring-ivory/10 ${columnas[data.credentials.length]}`}>
                        {data.credentials.map((c, i) => (
                            <Reveal as="li" key={i} delay={i * 80} className="flex flex-col gap-4 bg-[#30241f] p-6 sm:p-7">
                                <Medallion icon={c.icon} dark />
                                <div>
                                    <h3 className="font-display text-xl font-medium text-ivory">{c.title}</h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-ivory/60">{c.text}</p>
                                </div>
                            </Reveal>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
