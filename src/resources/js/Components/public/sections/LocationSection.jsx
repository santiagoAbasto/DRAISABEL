import { useState } from 'react';
import SectionHeader from '@/Components/public/SectionHeader';
import Reveal from '@/Components/public/Reveal';
import Button from '@/Components/public/Button';
import Icon from '@/Components/public/Icon';
import Medallion from '@/Components/public/Medallion';
import { fondo, useSitio, useWhatsapp } from '@/data/site';

/**
 * Ubicación y horarios: mapa real de la sede elegida, fichas de cada sede y CTA directo.
 */
export default function LocationSection({ data }) {
    const whatsappLink = useWhatsapp();
    const activeLocations = useSitio().locations.filter((l) => l.active);
    const [mapId, setMapId] = useState(activeLocations[0]?.sede);
    const shown = activeLocations.find((l) => l.sede === mapId) ?? activeLocations[0];
    if (!shown) return null; // todas las sedes apagadas en el CMS
    const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
        `${shown.address}, ${shown.city}, ${shown.country}`,
    )}&z=16&output=embed`;

    return (
        <section id="contacto" className={`scroll-mt-24 py-20 sm:py-28 ${fondo[data.background]}`}>
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
                <SectionHeader
                    kicker={data.kicker}
                    title={data.title}
                    lead={data.lead}
                />

                <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    {/* Mapa real de la sede elegida */}
                    <Reveal className="porcelain flex flex-col rounded-[1.75rem] p-2">
                        <div
                            className="m-2 inline-flex self-start rounded-full bg-mist/70 p-1 shadow-well"
                            role="tablist"
                            aria-label="Sede en el mapa"
                        >
                            {activeLocations.map((loc) => {
                                const on = loc.sede === shown.sede;
                                return (
                                    <button
                                        key={loc.sede}
                                        role="tab"
                                        aria-selected={on}
                                        onClick={() => setMapId(loc.sede)}
                                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                                            on ? 'btn-primary' : 'text-ink-soft hover:text-espresso'
                                        }`}
                                    >
                                        {loc.city}
                                    </button>
                                );
                            })}
                        </div>
                        <iframe
                            key={shown.sede}
                            title={`Mapa: ${shown.address}, ${shown.city}`}
                            src={mapSrc}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="min-h-[20rem] w-full flex-1 rounded-[1.35rem] border-0 shadow-well [filter:sepia(0.12)_saturate(0.9)]"
                        />
                    </Reveal>

                    {/* Sedes */}
                    <div className="grid gap-5">
                        {activeLocations.map((loc, i) => (
                            <Reveal
                                key={loc.sede}
                                delay={i * 90}
                                className="porcelain rounded-2xl p-6"
                            >
                                <div className="flex items-center gap-4">
                                    <Medallion icon="map-pin" />
                                    <div>
                                        <h3 className="font-display text-2xl font-medium leading-tight text-espresso">
                                            {loc.city}
                                        </h3>
                                        <p className="text-sm text-ink-muted">{loc.country}</p>
                                    </div>
                                </div>
                                <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                                    <li className="flex items-start gap-2.5">
                                        <Icon
                                            name="map-pin"
                                            className="mt-0.5 h-4 w-4 shrink-0 text-cocoa/60"
                                        />
                                        <a
                                            href={loc.mapUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="underline decoration-cocoa/20 underline-offset-4 transition-colors hover:text-espresso"
                                        >
                                            {loc.address}
                                        </a>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <Icon
                                            name="clock"
                                            className="mt-0.5 h-4 w-4 shrink-0 text-cocoa/60"
                                        />
                                        {loc.hours}
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <Icon
                                            name="whatsapp"
                                            className="mt-0.5 h-4 w-4 shrink-0 text-cocoa/60"
                                        />
                                        <a
                                            href={whatsappLink(undefined, loc.whatsapp)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="transition-colors hover:text-espresso"
                                        >
                                            {loc.phoneLabel}
                                        </a>
                                    </li>
                                </ul>
                            </Reveal>
                        ))}

                        <Reveal delay={180}>
                            <Button
                                href={whatsappLink()}
                                external
                                icon="whatsapp"
                                className="w-full"
                                size="lg"
                            >
                                {data.cta}
                            </Button>
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}
