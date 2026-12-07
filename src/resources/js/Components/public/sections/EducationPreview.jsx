import SectionHeader from '@/Components/public/SectionHeader';
import Reveal from '@/Components/public/Reveal';
import Button from '@/Components/public/Button';
import Icon from '@/Components/public/Icon';
import { fondo, useWhatsapp } from '@/data/site';

const formatDate = (iso) =>
    iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

/** Envuelve la tarjeta en un enlace solo si el artículo tiene dónde leerse. */
const Enlace = ({ url, className, children }) =>
    url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
            {children}
        </a>
    ) : (
        <div className={className}>{children}</div>
    );

/**
 * Contenido educativo — tipo magazine. Artículo destacado + lista.
 * Cada artículo puede enlazar a su publicación (Instagram, TikTok o nota).
 */
export default function EducationPreview({ data }) {
    const whatsappLink = useWhatsapp();
    const { articles } = data;
    const featured = articles.find((a) => a.featured) ?? articles[0];
    const rest = articles.filter((a) => a !== featured).slice(0, 3);

    return (
        <section id="contenido" className={`relative scroll-mt-24 py-20 sm:py-28 ${fondo[data.background]}`}>
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <SectionHeader kicker={data.kicker} title={data.title} lead={data.lead} />
                    <Reveal delay={120}>
                        <Button
                            href={whatsappLink('Hola, me gustaría recibir contenido educativo sobre tratamientos.')}
                            external
                            variant="secondary"
                            iconRight="arrow-right"
                            className="shrink-0"
                        >
                            {data.cta}
                        </Button>
                    </Reveal>
                </div>

                <div className={`mt-12 grid gap-6 ${rest.length ? 'lg:grid-cols-2' : 'max-w-3xl'}`}>
                    {/* Artículo destacado */}
                    <Reveal className="group">
                        <Enlace url={featured.url} className="porcelain flex h-full flex-col overflow-hidden rounded-[1.75rem]">
                            <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-blush via-champagne to-nude">
                                {featured.image && (
                                    <img
                                        src={featured.image}
                                        alt=""
                                        loading="lazy"
                                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out-quart group-hover:scale-105"
                                    />
                                )}
                                {featured.category && (
                                    <span className="glass absolute left-5 top-5 rounded-full px-3 py-1 text-sm font-medium text-cocoa shadow-card">
                                        {featured.category}
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-1 flex-col p-7">
                                <p className="flex items-center gap-3 text-xs text-ink-muted">
                                    {featured.publishedAt && <span>{formatDate(featured.publishedAt)}</span>}
                                    {featured.readingTime && (
                                        <span className="flex items-center gap-1">
                                            <Icon name="clock" className="h-3.5 w-3.5" />
                                            {featured.readingTime}
                                        </span>
                                    )}
                                </p>
                                <h3 className="mt-3 font-display text-3xl font-medium leading-tight text-espresso transition-colors group-hover:text-cocoa">
                                    {featured.title}
                                </h3>
                                <p className="mt-3 leading-relaxed text-ink-soft">{featured.excerpt}</p>
                                {featured.url && (
                                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-cocoa">
                                        Leer artículo
                                        <Icon name="arrow-right" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                                    </span>
                                )}
                            </div>
                        </Enlace>
                    </Reveal>

                    {/* Lista de artículos */}
                    {rest.length > 0 && (
                        <div className="porcelain flex flex-col divide-y divide-cocoa/10 rounded-[1.75rem] px-6">
                            {rest.map((a, i) => (
                                <Reveal as="article" key={i} delay={i * 90}>
                                    <Enlace url={a.url} className="group flex items-start gap-5 py-6">
                                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-champagne shadow-card ring-2 ring-porcelain">
                                            {a.image && (
                                                <img
                                                    src={a.image}
                                                    alt=""
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-500 ease-out-quart group-hover:scale-110"
                                                />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-ink-muted">
                                                {[a.category, a.readingTime].filter(Boolean).join(' · ')}
                                            </p>
                                            <h4 className="mt-1 font-display text-xl font-medium leading-snug text-espresso transition-colors group-hover:text-cocoa">
                                                {a.title}
                                            </h4>
                                            <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{a.excerpt}</p>
                                        </div>
                                    </Enlace>
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
