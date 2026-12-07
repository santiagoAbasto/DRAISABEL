import { useState } from 'react';
import Reveal from '@/Components/public/Reveal';
import Button from '@/Components/public/Button';
import Medallion from '@/Components/public/Medallion';
import FaceMap from '@/Components/public/FaceMap';
import { useSitio } from '@/data/site';
import { useParallax } from '@/hooks/useGsap';

// Columnas de la placa de cifras según cuántas haya (2 a 4, desde el CMS).
const columnas = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

/**
 * Hero: claim + CTAs a la izquierda, mapa facial anotado sobre un plato de
 * porcelana a la derecha (único momento animado al cargar), y la placa de
 * cifras reales flotando sobre el borde inferior.
 */
export default function Hero({ data }) {
    const sitio = useSitio();
    const haloRef = useParallax({ distance: 48 });
    const [videoReady, setVideoReady] = useState(false);

    return (
        <section id="inicio" className="relative pt-28 sm:pt-32 lg:pt-36">
            {/* Fondo cinemático: el poster es el primer fotograma del video. */}
            <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                <img
                    src={data.background}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover opacity-80"
                />
                {data.video && (
                <video
                    key={data.video}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    onCanPlay={() => setVideoReady(true)}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                        videoReady ? 'opacity-80' : 'opacity-0'
                    }`}
                >
                    <source src={data.video} type={data.video.endsWith('.webm') ? 'video/webm' : 'video/mp4'} />
                </video>
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-ivory via-ivory/80 to-ivory/30" />
                <div className="absolute inset-0 bg-gradient-to-b from-ivory/10 via-transparent to-ivory" />
            </div>
            <div
                ref={haloRef}
                className="halo-skin pointer-events-none absolute -top-24 left-1/2 -ml-[21rem] h-[42rem] w-[42rem] opacity-80"
            />
            <div className="paper-grain pointer-events-none absolute inset-0" />

            <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-6">
                {/* Texto */}
                <div className="max-w-xl">
                    <Reveal>
                        <span className="porcelain inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-cocoa">
                            <span className="h-2 w-2 rounded-full bg-gold shadow-[0_0_0_3px_rgba(200,164,106,0.2)]" />
                            {sitio.role}
                        </span>
                    </Reveal>

                    <Reveal delay={80}>
                        <h1 className="mt-7 font-display font-medium leading-[0.96] tracking-[-0.02em] text-espresso text-[clamp(2.9rem,6.6vw,5.4rem)]">
                            {data.title}
                        </h1>
                    </Reveal>

                    <Reveal delay={160}>
                        <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink-soft">
                            {data.lead}
                        </p>
                    </Reveal>

                    <Reveal delay={240}>
                        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Button href={route('agendar')} size="lg" icon="calendar">
                                {data.ctaPrimary}
                            </Button>
                            <Button href="#tratamientos" variant="secondary" size="lg">
                                {data.ctaSecondary}
                            </Button>
                        </div>
                    </Reveal>

                    <Reveal delay={320}>
                        <div className="mt-10 flex items-center gap-4">
                            <img
                                src={data.doctorPhoto}
                                alt=""
                                className="h-14 w-14 rounded-full object-cover object-[center_22%] shadow-card ring-[3px] ring-porcelain"
                            />
                            <p className="text-sm leading-snug text-ink-soft">
                                <span className="block font-semibold text-espresso">
                                    {data.doctorLine1}
                                </span>
                                {data.doctorLine2}
                            </p>
                        </div>
                    </Reveal>
                </div>

                {/* Mapa facial sobre plato de porcelana */}
                <div className="relative mx-auto w-full max-w-[40rem]">
                    <div
                        className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-[52%] rounded-full"
                        style={{
                            background:
                                'radial-gradient(circle at 38% 28%, #ffffff 0%, #fbf6f0 45%, #efe4d9 100%)',
                            boxShadow:
                                'inset 0 2px 0 rgba(255,255,255,1), inset 0 -18px 40px rgba(110,81,71,0.10), 0 2px 6px rgba(44,33,30,0.08), 0 40px 80px -30px rgba(44,33,30,0.35)',
                        }}
                        aria-hidden="true"
                    />
                    <FaceMap className="relative w-full" />
                    <p className="relative -mt-2 text-center text-sm text-ink-muted">
                        {data.faceHint}
                    </p>
                </div>
            </div>

            {/* Placa de cifras reales */}
            <div className="relative z-10 mx-auto mt-14 max-w-7xl px-5 sm:px-8">
                <Reveal>
                    <dl className={`porcelain grid grid-cols-2 gap-x-6 gap-y-7 rounded-[2rem] px-6 py-7 sm:px-10 ${columnas[data.stats.length] ?? 'lg:grid-cols-4'}`}>
                        {data.stats.map((stat, i) => (
                            <div key={i} className="flex items-center gap-4">
                                <Medallion icon={stat.icon} className={stat.icon === 'star' ? 'text-gold' : ''} />
                                <div>
                                    <dt className="sr-only">{stat.label}</dt>
                                    <dd className="font-display text-[2.1rem] font-semibold leading-none text-espresso">
                                        {stat.value}
                                    </dd>
                                    <dd className="mt-1 text-sm leading-snug text-ink-muted">{stat.label}</dd>
                                </div>
                            </div>
                        ))}
                    </dl>
                </Reveal>
            </div>
        </section>
    );
}
