import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/Components/public/SectionHeader';
import Button from '@/Components/public/Button';
import Icon from '@/Components/public/Icon';
import Medallion from '@/Components/public/Medallion';
import Reveal from '@/Components/public/Reveal';
import {
    useTreatments,
    treatmentCategories,
    getTreatmentsByCategory,
    categoryImages,
    formatBs,
} from '@/data/treatments';

const accentDot = {
    nude: 'bg-nude',
    sage: 'bg-sage',
    gold: 'bg-gold',
    champagne: 'bg-champagne',
    blush: 'bg-blush',
};

/**
 * Explorador de tratamientos: filtros por categoría, lista y panel de detalle con precios.
 * El mapa facial del hero elige el tratamiento (#t-<slug> o evento «treatment:pick»).
 */
export default function TreatmentExplorer() {
    const treatments = useTreatments();
    const [category, setCategory] = useState('all');
    const [slug, setSlug] = useState(treatments[0]?.slug);

    const list = useMemo(() => getTreatmentsByCategory(treatments, category), [treatments, category]);
    const active = useMemo(
        () => treatments.find((t) => t.slug === slug) ?? list[0],
        [treatments, slug, list],
    );

    // El mapa facial del hero elige un tratamiento: por hash al cargar o por evento al tocar.
    useEffect(() => {
        const pick = (target, scroll) => {
            if (!treatments.some((t) => t.slug === target)) return;
            setCategory('all');
            setSlug(target);
            if (!scroll) return;
            const el = document.getElementById('tratamientos');
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({
                top: el.getBoundingClientRect().top + window.scrollY - 80,
                behavior: reduce ? 'auto' : 'smooth',
            });
        };
        const fromHash = () => {
            if (window.location.hash.startsWith('#t-')) pick(window.location.hash.slice(3), true);
        };
        const onPick = (e) => pick(e.detail, true);
        fromHash();
        window.addEventListener('hashchange', fromHash);
        window.addEventListener('treatment:pick', onPick);
        return () => {
            window.removeEventListener('hashchange', fromHash);
            window.removeEventListener('treatment:pick', onPick);
        };
    }, []);

    const onCategory = (id) => {
        setCategory(id);
        const next = getTreatmentsByCategory(treatments, id);
        if (!next.some((t) => t.slug === slug) && next[0]) {
            setSlug(next[0].slug);
        }
    };

    return (
        <section id="tratamientos" className="relative scroll-mt-24 py-20 sm:py-28">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <SectionHeader
                    kicker="Tratamientos"
                    title={
                        <>
                            Un plan para cada rostro,
                            <br className="hidden sm:block" /> diseñado contigo
                        </>
                    }
                    lead="Cada rostro tiene una historia. Por eso cada plan comienza con una evaluación médica personalizada. Explora nuestras áreas de tratamiento."
                />

                {/* Filtros por categoría */}
                <Reveal delay={80}>
                    <div
                        className="mt-10 inline-flex max-w-full flex-wrap gap-1 rounded-[1.6rem] bg-mist/70 p-1.5 shadow-well"
                        role="tablist"
                        aria-label="Categorías de tratamiento"
                    >
                        {treatmentCategories.map((cat) => {
                            const isActive = cat.id === category;
                            return (
                                <button
                                    key={cat.id}
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => onCategory(cat.id)}
                                    className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ease-out-quart ${
                                        isActive
                                            ? 'btn-primary'
                                            : 'text-ink-soft hover:bg-white/70 hover:text-espresso'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            );
                        })}
                    </div>
                </Reveal>

                {/* Explorador: lista + detalle */}
                <div className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                    {/* Lista seleccionable */}
                    <Reveal
                        className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:gap-2 lg:overflow-visible lg:pb-0"
                        aria-label="Tratamientos"
                    >
                        {list.map((t) => {
                            const isActive = t.slug === active?.slug;
                            return (
                                <button
                                    key={t.slug}
                                    onClick={() => setSlug(t.slug)}
                                    aria-pressed={isActive}
                                    className={`group flex min-w-[15rem] shrink-0 items-center gap-3 rounded-2xl px-4 py-4 text-left transition-all duration-300 ease-out-quart lg:min-w-0 ${
                                        isActive ? 'porcelain' : 'border border-transparent hover:bg-white/60'
                                    }`}
                                >
                                    <Medallion icon={t.icon} dark={isActive} />
                                    <span className="min-w-0">
                                        <span className="block truncate font-medium text-espresso">
                                            {t.title}
                                        </span>
                                        <span className="block truncate text-sm text-ink-muted">
                                            Desde {formatBs(t.from)}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </Reveal>

                    {/* Panel de detalle */}
                    {active && (
                        <div
                            key={active.slug}
                            className="porcelain animate-swap-in relative overflow-hidden rounded-[1.75rem] lg:sticky lg:top-24"
                        >
                            {/* Banner editorial por categoría */}
                            <div className="relative aspect-[16/7] overflow-hidden">
                                <img
                                    src={categoryImages[active.category]}
                                    alt=""
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-porcelain via-porcelain/20 to-transparent" />
                                <span className="glass absolute left-6 top-5 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium text-cocoa shadow-card">
                                    <span
                                        className={`h-2 w-2 rounded-full ${accentDot[active.accent]}`}
                                    />
                                    {
                                        treatmentCategories.find(
                                            (c) => c.id === active.category,
                                        )?.label
                                    }
                                </span>
                            </div>

                            <div className="relative p-7 sm:p-9">
                                <div className="flex items-center gap-4">
                                    <Medallion icon={active.icon} size="lg" />
                                    <div>
                                        <h3 className="font-display text-3xl font-medium leading-tight text-espresso sm:text-4xl">
                                            {active.title}
                                        </h3>
                                        <p className="mt-1 text-sm text-ink-muted">
                                            Desde {formatBs(active.from)}
                                        </p>
                                    </div>
                                </div>
                                <p className="mt-4 max-w-prose leading-relaxed text-ink-soft">
                                    {active.description}
                                </p>

                                <div className="mt-7 grid gap-6 sm:grid-cols-2">
                                    <div>
                                        <h4 className="text-sm font-semibold text-espresso">
                                            Beneficios
                                        </h4>
                                        <ul className="mt-3 space-y-2">
                                            {active.benefits.map((b) => (
                                                <li
                                                    key={b}
                                                    className="flex items-start gap-2 text-sm text-ink-soft"
                                                >
                                                    <Icon
                                                        name="check"
                                                        className="mt-0.5 h-4 w-4 shrink-0 text-sage"
                                                    />
                                                    {b}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-espresso">
                                            Indicado para
                                        </h4>
                                        <ul className="mt-3 space-y-2">
                                            {active.recommendedFor.map((r) => (
                                                <li
                                                    key={r}
                                                    className="flex items-start gap-2 text-sm text-ink-soft"
                                                >
                                                    <Icon
                                                        name="arrow-right"
                                                        className="mt-0.5 h-4 w-4 shrink-0 text-cocoa/50"
                                                    />
                                                    {r}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="mt-8 rounded-2xl bg-ivory/70 px-5 py-4 shadow-well">
                                    <h4 className="text-sm font-semibold text-espresso">
                                        Precios
                                    </h4>
                                    <ul className="mt-2 divide-y divide-cocoa/10">
                                        {active.prices.map((p) => (
                                            <li
                                                key={p.nombre}
                                                className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
                                            >
                                                <span className="text-ink-soft">
                                                    {p.nombre}
                                                    {p.sesiones && (
                                                        <span className="text-ink-muted">
                                                            {' '}
                                                            · {p.sesiones}{' '}
                                                            {p.sesiones === 1 ? 'sesión' : 'sesiones'}
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="shrink-0 font-medium tabular-nums text-espresso">
                                                    {formatBs(p.precio)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-xs text-ink-muted">
                                        Precios en bolivianos. Siempre previo agendamiento y evaluación médica.
                                    </p>
                                    <Button
                                        href={route('agendar', { tratamiento: active.slug })}
                                        iconRight="arrow-right"
                                    >
                                        Agendar este tratamiento
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
