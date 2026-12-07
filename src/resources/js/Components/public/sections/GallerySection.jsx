import SectionHeader from '@/Components/public/SectionHeader';
import Reveal from '@/Components/public/Reveal';
import { fondo, useSitio } from '@/data/site';

/**
 * En consulta: tira de fotos verticales de la Dra. trabajando. En escritorio,
 * escalonadas (una sí, una no, más abajo); en el celular se deslizan con el dedo.
 */
export default function GallerySection({ data }) {
    const { name } = useSitio();
    const fotos = data.photos.filter((f) => f.image);
    if (!fotos.length) return null;

    return (
        <section id="en-consulta" className={`scroll-mt-24 overflow-hidden py-20 sm:py-28 ${fondo[data.background]}`}>
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <SectionHeader kicker={data.kicker} title={data.title} lead={data.lead} />
            </div>

            <ul
                className="mx-auto mt-12 flex max-w-7xl snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-10 sm:scroll-px-8 [scrollbar-width:none] sm:px-8 lg:gap-5 [&::-webkit-scrollbar]:hidden"
                aria-label={data.title}
            >
                {fotos.map((f, i) => (
                    <Reveal
                        as="li"
                        key={i}
                        delay={i * 70}
                        className={`w-[68%] shrink-0 snap-start sm:w-[40%] lg:w-0 lg:flex-1 ${i % 2 ? 'lg:mt-14' : ''}`}
                    >
                        <figure>
                            <div className="porcelain rounded-[1.6rem] p-1.5">
                                <img
                                    src={f.image}
                                    alt={f.caption ? `${name}: ${f.caption.toLowerCase()}` : name}
                                    loading="lazy"
                                    className="aspect-[2/3] w-full rounded-[1.25rem] object-cover"
                                />
                            </div>
                            {f.caption && (
                                <figcaption className="mt-3 flex items-baseline gap-2 px-1 font-display text-lg leading-snug text-espresso">
                                    <span className="mt-2 h-px w-4 shrink-0 bg-gold" aria-hidden="true" />
                                    {f.caption}
                                </figcaption>
                            )}
                        </figure>
                    </Reveal>
                ))}
            </ul>
        </section>
    );
}
