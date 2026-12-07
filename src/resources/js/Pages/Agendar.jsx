import { useEffect, useMemo, useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import Button from '@/Components/public/Button';
import Icon from '@/Components/public/Icon';
import Medallion from '@/Components/public/Medallion';
import AuthField from '@/Components/auth/AuthField';
import { useSitio, useWhatsapp } from '@/data/site';
import { useTreatments, formatBs } from '@/data/treatments';


/** 'YYYY-MM-DD' desplazado n días. */
const addDays = (fecha, n) => {
    const d = new Date(`${fecha}T12:00`);
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString('en-CA');
};

const dayMonth = (fecha) => new Date(`${fecha}T12:00`).toLocaleDateString('es', { day: 'numeric', month: 'long' });

const longDate = (fecha) =>
    new Date(`${fecha}T12:00`).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });


const useTick = () => {
    const [n, setN] = useState(0);
    return [n, () => setN((x) => x + 1)];
};

/** Prefill desde la URL: /agendar?tratamiento=<slug>&sede=<cochabamba|iquique>. */
function initialData(priceLines, sedes) {
    const q = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
    const slug = q.get('tratamiento');
    const line = slug && priceLines.find((p) => p.tratamiento === slug);
    const sede = sedes.some((s) => s.sede === q.get('sede')) ? q.get('sede') : sedes[0].sede;
    return {
        tipo: line ? 'tratamiento' : 'evaluacion',
        tratamiento: line ? line.nombre : '',
        sede,
        fecha: '',
        hora: '',
        nombre: '',
        telefono: '',
        correo: '',
        comentario: '',
    };
}

/** Tarjeta seleccionable (radio accesible con foco visible en la tarjeta). */
function Choice({ name, value, checked, onChange, icon, title, children }) {
    return (
        <label
            className={`relative flex cursor-pointer gap-4 rounded-2xl p-5 transition-all duration-300 ease-out-quart has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold ${
                checked ? 'porcelain ring-2 ring-gold/60' : 'bg-ivory/70 shadow-well hover:bg-white'
            }`}
        >
            <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
            <Medallion icon={icon} dark={checked} />
            <span className="min-w-0 pr-6">
                <span className="block font-display text-xl font-medium leading-tight text-espresso">{title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{children}</span>
            </span>
            <span
                className={`absolute right-4 top-4 grid h-6 w-6 place-items-center rounded-full transition-all ${
                    checked ? 'btn-gold' : 'shadow-well'
                }`}
                aria-hidden="true"
            >
                {checked && <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.4} />}
            </span>
        </label>
    );
}

function Step({ n, title, hint, children }) {
    return (
        <fieldset className="border-t border-cocoa/10 pt-8 first:border-t-0 first:pt-0">
            <legend className="flex items-center gap-3">
                <span className="btn-gold grid h-8 w-8 place-items-center rounded-full text-sm font-semibold">{n}</span>
                <span className="font-display text-2xl font-medium text-espresso">{title}</span>
            </legend>
            {hint && <p className="mt-2 text-sm text-ink-muted">{hint}</p>}
            <div className="mt-5">{children}</div>
        </fieldset>
    );
}

function SummaryRow({ icon, label, children }) {
    return (
        <li className="flex gap-4 py-4">
            <Medallion icon={icon} size="sm" dark />
            <div className="min-w-0">
                <p className="text-sm text-ivory/55">{label}</p>
                <div className="mt-0.5 text-ivory">{children}</div>
            </div>
        </li>
    );
}

export default function Agendar({ auth, sedes: agendaSedes, ventana }) {
    const { flash } = usePage().props;
    const reserva = flash?.reserva;
    const treatments = useTreatments();
    const priceLines = useMemo(() => treatments.flatMap((t) => t.prices), [treatments]);
    const sedes = useSitio().locations.filter((l) => l.active);
    const whatsappLink = useWhatsapp();
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm(initialData(priceLines, sedes));

    const sede = sedes.find((s) => s.sede === data.sede);
    const line = priceLines.find((p) => p.nombre === data.tratamiento);
    const [cupos, setCupos] = useState(null);
    const [desde, setDesde] = useState(null);
    const [loading, setLoading] = useState(false);
    const [reload, setReload] = useTick();

    // Cambiar sede o servicio cambia la duración y los cupos: se vuelve a elegir día.
    useEffect(() => {
        setData('fecha', '');
        setData('hora', '');
        setDesde(null);
    }, [data.sede, data.tipo, data.tratamiento]); // eslint-disable-line react-hooks/exhaustive-deps

    // Cupos reales del motor de disponibilidad para la ventana visible.
    useEffect(() => {
        const params = new URLSearchParams({ sede: data.sede });
        if (data.tipo === 'tratamiento' && data.tratamiento) params.set('tratamiento', data.tratamiento);
        if (desde) params.set('desde', desde);
        const ctrl = new AbortController();
        setLoading(true);
        fetch(`/agendar/cupos?${params}`, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
            .then((r) => (r.ok ? r.json() : Promise.reject(r)))
            .then((json) => {
                setCupos(json);
                setLoading(false);
            })
            .catch((e) => e.name !== 'AbortError' && setLoading(false));
        return () => ctrl.abort();
    }, [data.sede, data.tipo, data.tratamiento, desde, reload]);

    const horas = cupos?.dias.find((d) => d.fecha === data.fecha)?.horas ?? [];
    const hayCupos = cupos?.dias.some((d) => d.horas.length > 0);
    const temporadas = cupos?.temporadas ?? [];
    const siguiente = temporadas.find((t) => cupos && t.desde > addDays(cupos.desde, ventana - 1));
    const hint = agendaSedes[data.sede]?.base
        ? `Horario de ${sede.city}: ${sede.hours}. Los días con punto dorado tienen horarios libres.`
        : temporadas.length
          ? `La Dra. estará en ${sede.city} ${temporadas.map((t) => `del ${dayMonth(t.desde)} al ${dayMonth(t.hasta)}`).join(', ')}.`
          : `Por ahora no hay fechas abiertas en ${sede.city}.`;

    useEffect(() => {
        if (reserva) window.scrollTo({ top: 0 });
    }, [reserva]);

    const servicio = useMemo(
        () => (data.tipo === 'evaluacion' ? 'Evaluación médica' : line?.nombre ?? 'Elige un tratamiento'),
        [data.tipo, line],
    );

    const submit = (e) => {
        e.preventDefault();
        post(route('agendar.store'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            // Si el cupo se ocupó mientras tanto, se refrescan los horarios.
            onError: (e) => e.hora && (setData('hora', ''), setReload()),
        });
    };

    const field = (key) => ({
        value: data[key],
        onChange: (e) => {
            setData(key, e.target.value);
            if (errors[key]) clearErrors(key);
        },
        error: errors[key],
    });

    return (
        <PublicLayout auth={auth}>
            <Head title="Agendar cita">
                <meta
                    name="description"
                    content="Agenda tu evaluación o tratamiento con la Dra. Isabel Piérola en Cochabamba o Iquique."
                />
            </Head>

            <section className="paper-grain relative pb-20 pt-28 sm:pb-28 sm:pt-36">
                <div className="mx-auto max-w-6xl px-5 sm:px-8">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2.5 text-sm font-medium text-cocoa">
                            <span className="h-px w-7 bg-gold" aria-hidden="true" />
                            Agenda
                        </span>
                        <h1 className="mt-4 font-display text-[clamp(2.6rem,5vw,4rem)] font-medium leading-[1.02] text-espresso">
                            Agenda tu cita
                        </h1>
                        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
                            Elige qué necesitas, la sede y el horario que te acomoda. La Dra. confirma cada cita
                            personalmente por WhatsApp.
                        </p>
                    </div>

                    {reserva ? (
                        <Confirmation reserva={reserva} />
                    ) : (
                        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
                            <form onSubmit={submit} noValidate className="porcelain space-y-8 rounded-[2rem] p-6 sm:p-10">
                                <Step n={1} title="¿Qué necesitas?">
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <Choice
                                            name="tipo"
                                            value="evaluacion"
                                            checked={data.tipo === 'evaluacion'}
                                            onChange={() => setData('tipo', 'evaluacion')}
                                            icon="consult"
                                            title="Evaluación médica"
                                        >
                                            Primera visita o aún no sabes qué tratamiento elegir. La Dra. revisa tu
                                            rostro y te propone un plan.
                                        </Choice>
                                        <Choice
                                            name="tipo"
                                            value="tratamiento"
                                            checked={data.tipo === 'tratamiento'}
                                            onChange={() => setData('tipo', 'tratamiento')}
                                            icon="syringe"
                                            title="Un tratamiento"
                                        >
                                            Ya sabes lo que quieres. Elige el tratamiento y te confirmamos el
                                            horario.
                                        </Choice>
                                    </div>

                                    {data.tipo === 'tratamiento' && (
                                        <AuthField
                                            id="tratamiento"
                                            label="Tratamiento"
                                            as="select"
                                            className="mt-5"
                                            {...field('tratamiento')}
                                        >
                                            <option value="">Elige un tratamiento</option>
                                            {treatments.map((t) => (
                                                <optgroup key={t.slug} label={t.title}>
                                                    {t.prices.map((p) => (
                                                        <option key={p.nombre} value={p.nombre}>
                                                            {p.nombre} · {formatBs(p.precio)}
                                                            {p.sesiones ? ` · ${p.sesiones} sesiones` : ''}
                                                        </option>
                                                    ))}
                                                </optgroup>
                                            ))}
                                        </AuthField>
                                    )}
                                </Step>

                                <Step n={2} title="¿En qué sede?">
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {sedes.map((s) => (
                                            <Choice
                                                key={s.sede}
                                                name="sede"
                                                value={s.sede}
                                                checked={data.sede === s.sede}
                                                onChange={() => setData('sede', s.sede)}
                                                icon="map-pin"
                                                title={`${s.city}, ${s.country}`}
                                            >
                                                {s.address}
                                            </Choice>
                                        ))}
                                    </div>
                                    {errors.sede && <p className="mt-2 text-sm text-[#b4493d]">{errors.sede}</p>}
                                </Step>

                                <Step n={3} title="¿Qué día y a qué hora?" hint={hint}>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            aria-label="Días anteriores"
                                            disabled={!cupos || cupos.desde <= cupos.minimo}
                                            onClick={() => setDesde(addDays(cupos.desde, -ventana))}
                                            className="medallion grid h-10 w-10 shrink-0 place-items-center rounded-full transition-opacity disabled:opacity-35"
                                        >
                                            <Icon name="arrow-right" className="h-4 w-4 rotate-180" />
                                        </button>
                                        <div
                                            role="radiogroup"
                                            aria-label="Día"
                                            aria-busy={loading}
                                            className={`grid flex-1 grid-cols-7 gap-1.5 transition-opacity sm:gap-2 ${loading ? 'opacity-50' : ''}`}
                                        >
                                            {cupos
                                                ? cupos.dias.map((d) => {
                                                      const off = d.horas.length === 0;
                                                      const on = data.fecha === d.fecha;
                                                      const f = new Date(`${d.fecha}T12:00`);
                                                      return (
                                                          <label
                                                              key={d.fecha}
                                                              title={off ? 'Sin cupos' : `${d.horas.length} horarios libres`}
                                                              className={`relative flex flex-col items-center rounded-xl pb-2.5 pt-1.5 transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold ${
                                                                  off
                                                                      ? 'cursor-not-allowed text-ink-muted/45'
                                                                      : on
                                                                        ? 'btn-primary cursor-pointer'
                                                                        : 'btn-secondary cursor-pointer'
                                                              }`}
                                                          >
                                                              <input
                                                                  type="radio"
                                                                  name="fecha"
                                                                  value={d.fecha}
                                                                  checked={on}
                                                                  disabled={off}
                                                                  onChange={() => {
                                                                      setData('fecha', d.fecha);
                                                                      setData('hora', '');
                                                                      clearErrors('fecha', 'hora');
                                                                  }}
                                                                  className="sr-only"
                                                              />
                                                              <span className="text-[0.7rem]">{f.toLocaleDateString('es', { weekday: 'short' })}</span>
                                                              <span className="font-display text-xl font-medium leading-none tabular-nums">{f.getDate()}</span>
                                                              <span className="text-[0.7rem]">{f.toLocaleDateString('es', { month: 'short' })}</span>
                                                              {!off && !on && (
                                                                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
                                                              )}
                                                          </label>
                                                      );
                                                  })
                                                : Array.from({ length: ventana }).map((_, i) => (
                                                      <span key={i} className="h-[4.1rem] animate-pulse rounded-xl bg-mist/70 shadow-well" />
                                                  ))}
                                        </div>
                                        <button
                                            type="button"
                                            aria-label="Días siguientes"
                                            disabled={!cupos || addDays(cupos.desde, ventana) > cupos.maximo}
                                            onClick={() => setDesde(addDays(cupos.desde, ventana))}
                                            className="medallion grid h-10 w-10 shrink-0 place-items-center rounded-full transition-opacity disabled:opacity-35"
                                        >
                                            <Icon name="arrow-right" className="h-4 w-4" />
                                        </button>
                                    </div>

                                    {cupos && !loading && !hayCupos && (
                                        <div className="mt-5 rounded-2xl bg-ivory/70 px-5 py-4 text-sm text-ink-soft shadow-well">
                                            {siguiente ? (
                                                <>
                                                    No hay cupos en estos días.{' '}
                                                    <button
                                                        type="button"
                                                        onClick={() => setDesde(siguiente.desde)}
                                                        className="font-medium text-cocoa underline decoration-gold underline-offset-4 hover:text-espresso"
                                                    >
                                                        Ver desde el {longDate(siguiente.desde)}
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    No hay cupos en estos días en {sede.city}. Mira los días siguientes o{' '}
                                                    <a
                                                        href={whatsappLink(`Hola, quiero agendar en ${sede.city}. ¿Cuándo hay fechas?`, sede.whatsapp)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="font-medium text-cocoa underline decoration-gold underline-offset-4 hover:text-espresso"
                                                    >
                                                        escríbenos por WhatsApp
                                                    </a>{' '}
                                                    y te avisamos.
                                                </>
                                            )}
                                        </div>
                                    )}

                                    {data.fecha && horas.length > 0 && (
                                        <div className="mt-6">
                                            <p className="mb-2 text-sm font-medium text-espresso">Hora · {longDate(data.fecha)}</p>
                                            <div role="radiogroup" aria-label="Hora" className="flex flex-wrap gap-2">
                                                {horas.map((h) => {
                                                    const on = data.hora === h;
                                                    return (
                                                        <label
                                                            key={h}
                                                            className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-medium tabular-nums transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold ${
                                                                on ? 'btn-primary' : 'btn-secondary'
                                                            }`}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="hora"
                                                                value={h}
                                                                checked={on}
                                                                onChange={() => {
                                                                    setData('hora', h);
                                                                    clearErrors('hora');
                                                                }}
                                                                className="sr-only"
                                                            />
                                                            {h}
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                    {(errors.fecha || errors.hora) && (
                                        <p className="mt-2 text-sm text-[#b4493d]">{errors.hora ?? errors.fecha}</p>
                                    )}
                                </Step>

                                <Step n={4} title="Tus datos" hint="Solo los usamos para coordinar tu cita.">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <AuthField
                                            id="nombre"
                                            label="Nombre y apellido"
                                            autoComplete="name"
                                            className="sm:col-span-2"
                                            {...field('nombre')}
                                        />
                                        <AuthField
                                            id="telefono"
                                            label="WhatsApp"
                                            type="tel"
                                            autoComplete="tel"
                                            placeholder={data.sede === 'iquique' ? '+56 9 1234 5678' : '+591 7123 4567'}
                                            icon="whatsapp"
                                            {...field('telefono')}
                                        />
                                        <AuthField
                                            id="correo"
                                            label="Correo (opcional)"
                                            type="email"
                                            autoComplete="email"
                                            {...field('correo')}
                                        />
                                        <div className="sm:col-span-2">
                                            <label htmlFor="comentario" className="mb-1.5 block text-sm font-medium text-espresso">
                                                ¿Algo que la Dra. deba saber? (opcional)
                                            </label>
                                            <textarea
                                                id="comentario"
                                                rows={3}
                                                maxLength={1000}
                                                placeholder="Qué te gustaría mejorar, tratamientos anteriores, alergias…"
                                                value={data.comentario}
                                                onChange={(e) => setData('comentario', e.target.value)}
                                                className="w-full rounded-xl border-0 bg-ivory/70 px-4 py-3 text-espresso shadow-well placeholder:text-ink-muted/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/80"
                                            />
                                        </div>
                                    </div>
                                </Step>

                                <div className="flex flex-col gap-4 border-t border-cocoa/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="max-w-xs text-sm text-ink-muted">
                                        Tu cita queda pendiente hasta que la Dra. la confirme por WhatsApp.
                                    </p>
                                    <Button type="submit" size="lg" icon="calendar" disabled={processing}>
                                        {processing ? 'Enviando…' : 'Solicitar cita'}
                                    </Button>
                                </div>
                            </form>

                            {/* Resumen en vivo */}
                            <aside className="porcelain-dark rounded-[2rem] p-7 text-ivory lg:sticky lg:top-28">
                                <h2 className="font-display text-2xl font-medium">Tu solicitud</h2>
                                <ul className="mt-2 divide-y divide-ivory/10">
                                    <SummaryRow icon={data.tipo === 'evaluacion' ? 'consult' : 'syringe'} label="Servicio">
                                        {servicio}
                                        {line && <span className="block text-sm text-gold">{formatBs(line.precio)}</span>}
                                    </SummaryRow>
                                    <SummaryRow icon="map-pin" label="Sede">
                                        {sede.city}, {sede.country}
                                        <span className="block text-sm text-ivory/60">{sede.address}</span>
                                    </SummaryRow>
                                    <SummaryRow icon="calendar" label="Fecha y hora">
                                        {data.fecha ? (
                                            <span className="inline-block first-letter:uppercase">{longDate(data.fecha)}</span>
                                        ) : (
                                            <span className="text-ivory/50">Sin elegir</span>
                                        )}
                                        {data.hora && (
                                            <span className="block text-sm text-ivory/60">
                                                {data.hora}
                                            </span>
                                        )}
                                    </SummaryRow>
                                </ul>
                                <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-ivory/60">
                                    <Icon name="shieldcheck" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                                    Todo tratamiento requiere evaluación médica previa.
                                </p>
                            </aside>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}

function Confirmation({ reserva }) {
    const sedes = useSitio().locations;
    const whatsappLink = useWhatsapp();
    const sede = sedes.find((s) => s.sede === reserva.sede);
    const servicio = reserva.tipo === 'evaluacion' ? 'una evaluación médica' : reserva.tratamiento;
    const cuando = `${longDate(reserva.fecha)} a las ${reserva.hora}`;
    const mensaje = `Hola, soy ${reserva.nombre}. Acabo de solicitar ${servicio} en ${sede.city} para el ${cuando} desde la web.`;

    return (
        <div className="porcelain mt-10 max-w-2xl rounded-[2rem] p-8 sm:p-10" role="status">
            <span className="btn-gold grid h-16 w-16 place-items-center rounded-full">
                <Icon name="check" className="h-8 w-8" strokeWidth={2.2} />
            </span>
            <h2 className="mt-6 font-display text-4xl font-medium leading-tight text-espresso">
                Listo, {reserva.nombre}. Recibimos tu solicitud
            </h2>
            <p className="mt-3 leading-relaxed text-ink-soft">
                Pediste {servicio} en {sede.city} para el <span className="text-espresso">{cuando}</span>. La Dra.
                te escribirá por WhatsApp para confirmar. Si quieres agilizarlo, avísale ahora.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href={whatsappLink(mensaje, sede.whatsapp)} external size="lg" icon="whatsapp">
                    Avisar por WhatsApp
                </Button>
                <Button href="/" variant="secondary" size="lg">
                    Volver al inicio
                </Button>
            </div>
        </div>
    );
}
