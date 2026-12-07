import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Button, Field, NextStep, PageHeader, Panel, sedes as nombres } from '@/Components/admin/ui';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const CORTO = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
const hhmm = (t) => String(t).slice(0, 5);
const dia = (f, o) => new Date(`${String(f).slice(0, 10)}T12:00:00`).toLocaleDateString('es', o);
const hoy = new Date().toLocaleDateString('en-CA');

const quitar = (url, pregunta) => {
    if (confirm(pregunta)) router.delete(url, { preserveScroll: true });
};

/** Selector de días de la semana (varios a la vez: «lunes a viernes» en un solo paso). */
function DayPicker({ value, onChange, error }) {
    const toggle = (d) => onChange(value.includes(d) ? value.filter((x) => x !== d) : [...value, d].sort());
    const atajos = [
        { label: 'Lu a Vi', dias: [1, 2, 3, 4, 5] },
        { label: 'Lu a Sá', dias: [1, 2, 3, 4, 5, 6] },
    ];
    return (
        <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-espresso">Días</legend>
            <div className="flex flex-wrap items-center gap-1.5">
                {CORTO.map((c, i) => (
                    <button
                        key={c}
                        type="button"
                        aria-pressed={value.includes(i + 1)}
                        aria-label={DIAS[i]}
                        onClick={() => toggle(i + 1)}
                        className={`h-10 w-10 rounded-full text-sm font-medium transition-all ${
                            value.includes(i + 1) ? 'btn-primary' : 'bg-mist/70 text-ink-soft shadow-well hover:text-espresso'
                        }`}
                    >
                        {c}
                    </button>
                ))}
                {atajos.map((a) => (
                    <button
                        key={a.label}
                        type="button"
                        onClick={() => onChange(a.dias)}
                        className="rounded-full px-3 py-2 text-xs text-cocoa underline-offset-4 hover:underline"
                    >
                        {a.label}
                    </button>
                ))}
            </div>
            {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
        </fieldset>
    );
}

function HorarioSede({ sede, horarios }) {
    const form = useForm({ sede, dias: [], desde: '', hasta: '' });
    const submit = (e) => {
        e.preventDefault();
        form.post(route('admin.agenda.horarios.store'), {
            preserveScroll: true,
            onSuccess: () => form.reset('dias', 'desde', 'hasta'),
        });
    };

    return (
        <Panel
            title={`Horario semanal · ${nombres[sede] ?? sede}`}
            description="Las horas en que la Dra. atiende cada día en esta sede."
            className="scroll-mt-24"
            bodyClass="p-0"
        >
            <div id={`horario-${sede}`} className="scroll-mt-24" />
            <ul className="divide-y divide-cocoa/10">
                {DIAS.map((nombre, i) => {
                    const rangos = horarios.filter((h) => h.dia === i + 1);
                    return (
                        <li key={nombre} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-6">
                            <span className="w-24 text-sm font-medium text-espresso">{nombre}</span>
                            <div className="flex flex-1 flex-wrap gap-2">
                                {rangos.length ? (
                                    rangos.map((h) => (
                                        <span key={h.id} className="inline-flex items-center gap-1 rounded-full bg-champagne/45 py-1 pl-3 pr-1 text-sm tabular-nums text-espresso">
                                            {hhmm(h.desde)} – {hhmm(h.hasta)}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    quitar(route('admin.agenda.horarios.destroy', h.id), `¿Quitar el horario del ${nombre.toLowerCase()} ${hhmm(h.desde)}–${hhmm(h.hasta)}?`)
                                                }
                                                aria-label={`Quitar ${nombre} ${hhmm(h.desde)} a ${hhmm(h.hasta)}`}
                                                className="grid h-6 w-6 place-items-center rounded-full text-cocoa hover:bg-porcelain/70 hover:text-danger"
                                            >
                                                <Icon name="close" className="h-3.5 w-3.5" />
                                            </button>
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-sm text-ink-muted">Sin atención</span>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>

            <form onSubmit={submit} className="space-y-4 border-t border-cocoa/10 bg-ivory/50 px-5 py-5 sm:px-6">
                <p className="text-sm font-medium text-espresso">Agregar horario</p>
                <DayPicker value={form.data.dias} onChange={(v) => form.setData('dias', v)} error={form.errors.dias} />
                <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                    <Field id={`${sede}-desde`} label="Desde" type="time" step="900" required value={form.data.desde} onChange={(e) => form.setData('desde', e.target.value)} error={form.errors.desde} />
                    <Field id={`${sede}-hasta`} label="Hasta" type="time" step="900" required value={form.data.hasta} onChange={(e) => form.setData('hasta', e.target.value)} error={form.errors.hasta} />
                </div>
                <Button type="submit" icon="plus" disabled={form.processing}>Agregar</Button>
            </form>
        </Panel>
    );
}

function Viajes({ temporadas, viajeSedes }) {
    const form = useForm({ sede: viajeSedes[0], desde: '', hasta: '', nota: '' });
    const submit = (e) => {
        e.preventDefault();
        form.post(route('admin.agenda.temporadas.store'), { preserveScroll: true, onSuccess: () => form.reset('desde', 'hasta', 'nota') });
    };
    const destino = viajeSedes.map((s) => nombres[s] ?? s).join(' o ');

    return (
        <Panel title={`Viajes a ${destino}`} description="Fechas en que la Dra. atiende fuera de Cochabamba." bodyClass="p-0">
            <div id="viajes" className="scroll-mt-24" />
            <div className="px-5 pt-5 sm:px-6">
                <div className="flex gap-3 rounded-2xl bg-mist/60 p-4 text-sm text-ink-soft shadow-well">
                    <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
                    <p>
                        <span className="font-medium text-espresso">Cómo funciona:</span> si cargas un viaje a {destino} del 12 al 16 de enero,
                        esos días la web ofrece horas solo en {destino} (con su horario semanal) y Cochabamba queda cerrado. Al terminar el viaje,
                        Cochabamba vuelve a abrir sola.
                    </p>
                </div>
            </div>

            {temporadas.length > 0 ? (
                <ul className="mt-4 divide-y divide-cocoa/10 border-y border-cocoa/10">
                    {temporadas.map((t) => {
                        const dias = Math.round((new Date(t.hasta) - new Date(t.desde)) / 864e5) + 1;
                        const enCurso = t.desde <= hoy;
                        return (
                            <li key={t.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage/40 text-espresso">
                                    <Icon name="map-pin" className="h-5 w-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-espresso">
                                        {dia(t.desde, { day: 'numeric', month: 'short' })} – {dia(t.hasta, { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </p>
                                    <p className="truncate text-xs text-ink-muted">
                                        {nombres[t.sede]} · {dias} {dias === 1 ? 'día' : 'días'}
                                        {enCurso && ' · en curso'}
                                        {t.nota && ` · ${t.nota}`}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => quitar(route('admin.agenda.temporadas.destroy', t.id), '¿Quitar este viaje? Cochabamba volverá a ofrecer esos días.')}
                                    aria-label="Quitar viaje"
                                    className="grid h-9 w-9 place-items-center rounded-full text-ink-muted hover:bg-danger/10 hover:text-danger"
                                >
                                    <Icon name="trash" className="h-4 w-4" />
                                </button>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="px-5 py-5 text-sm text-ink-muted sm:px-6">No hay viajes próximos cargados.</p>
            )}

            <form onSubmit={submit} className="space-y-4 bg-ivory/50 px-5 py-5 sm:px-6">
                <p className="text-sm font-medium text-espresso">Cargar viaje</p>
                {viajeSedes.length > 1 && (
                    <Field id="viaje-sede" as="select" label="Ciudad" value={form.data.sede} onChange={(e) => form.setData('sede', e.target.value)} error={form.errors.sede}>
                        {viajeSedes.map((s) => <option key={s} value={s}>{nombres[s] ?? s}</option>)}
                    </Field>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field id="viaje-desde" label="Desde" type="date" min={hoy} required value={form.data.desde}
                        onChange={(e) => form.setData((d) => ({ ...d, desde: e.target.value, hasta: d.hasta && d.hasta >= e.target.value ? d.hasta : e.target.value }))}
                        error={form.errors.desde} />
                    <Field id="viaje-hasta" label="Hasta (incluido)" type="date" min={form.data.desde || hoy} required value={form.data.hasta} onChange={(e) => form.setData('hasta', e.target.value)} error={form.errors.hasta} />
                </div>
                <Field id="viaje-nota" label="Nota (opcional)" placeholder="Ej.: atiende en el consultorio de calle Baquedano" value={form.data.nota} onChange={(e) => form.setData('nota', e.target.value)} error={form.errors.nota} />
                <Button type="submit" icon="plus" disabled={form.processing}>Guardar viaje</Button>
            </form>
        </Panel>
    );
}

function Bloqueos({ bloqueos, sedeKeys }) {
    const [horas, setHoras] = useState(false);
    const form = useForm({ sede: '', desde: '', hasta: '', horaIni: '', horaFin: '', motivo: '' });
    const submit = (e) => {
        e.preventDefault();
        form.transform((d) => {
            const hasta = d.hasta || d.desde;
            // Día completo: de las 00:00 del primer día a las 00:00 del día siguiente al último.
            const finDia = new Date(`${hasta}T12:00:00`);
            finDia.setDate(finDia.getDate() + 1);
            return {
                sede: d.sede || null,
                motivo: d.motivo,
                inicio: horas ? `${d.desde}T${d.horaIni}` : `${d.desde}T00:00`,
                fin: horas ? `${hasta}T${d.horaFin}` : `${finDia.toLocaleDateString('en-CA')}T00:00`,
            };
        });
        form.post(route('admin.agenda.bloqueos.store'), { preserveScroll: true, onSuccess: () => form.reset() });
    };

    const rango = (b) => {
        const [di, hi] = b.inicio.split('T');
        const [df, hf] = b.fin.split('T');
        const diaCompleto = hi === '00:00' && hf === '00:00';
        if (diaCompleto) {
            const ultimo = new Date(`${df}T12:00:00`);
            ultimo.setDate(ultimo.getDate() - 1);
            const u = ultimo.toLocaleDateString('en-CA');
            return u === di ? `${dia(di, { weekday: 'short', day: 'numeric', month: 'short' })} · todo el día` : `${dia(di, { day: 'numeric', month: 'short' })} – ${dia(u, { day: 'numeric', month: 'short' })} · días completos`;
        }
        return di === df
            ? `${dia(di, { weekday: 'short', day: 'numeric', month: 'short' })} · ${hi} – ${hf}`
            : `${dia(di, { day: 'numeric', month: 'short' })} ${hi} – ${dia(df, { day: 'numeric', month: 'short' })} ${hf}`;
    };

    return (
        <Panel title="Bloqueos" description="Feriados, congresos o imprevistos: nadie puede reservar en esos tramos." bodyClass="p-0">
            <div id="bloqueos" className="scroll-mt-24" />
            {bloqueos.length > 0 ? (
                <ul className="divide-y divide-cocoa/10 border-b border-cocoa/10">
                    {bloqueos.map((b) => (
                        <li key={b.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blush text-cocoa">
                                <Icon name="ban" className="h-5 w-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-espresso">{rango(b)}</p>
                                <p className="truncate text-xs text-ink-muted">
                                    {b.sede ? nombres[b.sede] : 'Todas las sedes'}
                                    {b.motivo && ` · ${b.motivo}`}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => quitar(route('admin.agenda.bloqueos.destroy', b.id), '¿Quitar este bloqueo? Esas horas vuelven a ofrecerse en la web.')}
                                aria-label="Quitar bloqueo"
                                className="grid h-9 w-9 place-items-center rounded-full text-ink-muted hover:bg-danger/10 hover:text-danger"
                            >
                                <Icon name="trash" className="h-4 w-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="px-5 pt-5 text-sm text-ink-muted sm:px-6">No hay bloqueos próximos.</p>
            )}

            <form onSubmit={submit} className="space-y-4 bg-ivory/50 px-5 py-5 sm:px-6">
                <p className="text-sm font-medium text-espresso">Bloquear</p>
                <Field id="bloqueo-sede" as="select" label="Dónde" value={form.data.sede} onChange={(e) => form.setData('sede', e.target.value)} error={form.errors.sede}>
                    <option value="">Todas las sedes</option>
                    {sedeKeys.map((s) => <option key={s} value={s}>{nombres[s] ?? s}</option>)}
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field id="bloqueo-desde" label="Desde" type="date" min={hoy} required value={form.data.desde}
                        onChange={(e) => form.setData((d) => ({ ...d, desde: e.target.value, hasta: d.hasta && d.hasta >= e.target.value ? d.hasta : e.target.value }))}
                        error={form.errors.inicio} />
                    <Field id="bloqueo-hasta" label="Hasta (incluido)" type="date" min={form.data.desde || hoy} value={form.data.hasta} onChange={(e) => form.setData('hasta', e.target.value)} error={form.errors.fin} />
                </div>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft">
                    <input type="checkbox" checked={horas} onChange={(e) => setHoras(e.target.checked)} className="h-4 w-4 rounded border-cocoa/30 text-espresso focus:ring-gold" />
                    Solo unas horas (no el día completo)
                </label>
                {horas && (
                    <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                        <Field id="bloqueo-hini" label="Desde las" type="time" step="900" required value={form.data.horaIni} onChange={(e) => form.setData('horaIni', e.target.value)} />
                        <Field id="bloqueo-hfin" label="Hasta las" type="time" step="900" required value={form.data.horaFin} onChange={(e) => form.setData('horaFin', e.target.value)} />
                    </div>
                )}
                <Field id="bloqueo-motivo" label="Motivo (opcional, solo lo ves tú)" placeholder="Ej.: congreso en Santa Cruz" value={form.data.motivo} onChange={(e) => form.setData('motivo', e.target.value)} error={form.errors.motivo} />
                <Button type="submit" icon="ban" disabled={form.processing}>Guardar bloqueo</Button>
            </form>
        </Panel>
    );
}

/** Próximos 14 días: dónde atiende la Dra. cada día y cuántas horas libres quedan. */
function Resumen({ resumen, sedeKeys }) {
    const fechas = Object.keys(resumen[sedeKeys[0]] ?? {});
    const tono = { cochabamba: 'bg-champagne/60 text-espresso', iquique: 'bg-sage/50 text-espresso' };
    return (
        <Panel title="Próximos 14 días" description="Horas libres para una evaluación de 30 minutos, tal como las ve la paciente en la web." bodyClass="p-0">
            <div className="overflow-x-auto px-5 py-4 sm:px-6">
                <table className="w-full min-w-[46rem] border-separate border-spacing-1 text-center text-sm">
                    <thead>
                        <tr>
                            <th className="sticky left-0 z-10 w-28 bg-[#fdfaf6] dark:bg-[#211916] text-left font-normal text-ink-muted"><span className="sr-only">Sede</span></th>
                            {fechas.map((f) => {
                                const finde = [0, 6].includes(new Date(`${f}T12:00:00`).getDay());
                                return (
                                    <th key={f} className={`font-normal ${finde ? 'text-cocoa' : 'text-ink-muted'}`}>
                                        <span className="block text-xs capitalize">{dia(f, { weekday: 'short' }).replace('.', '')}</span>
                                        <span className={`block tabular-nums ${f === hoy ? 'font-semibold text-espresso' : ''}`}>{Number(f.slice(8))}</span>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {sedeKeys.map((s) => (
                            <tr key={s}>
                                <th scope="row" className="sticky left-0 z-10 bg-[#fdfaf6] dark:bg-[#211916] pr-2 text-left font-medium text-espresso">{nombres[s] ?? s}</th>
                                {fechas.map((f) => {
                                    const n = resumen[s]?.[f] ?? 0;
                                    return (
                                        <td key={f} className={`h-10 rounded-xl tabular-nums ${n ? tono[s] ?? 'bg-champagne/60' : 'bg-mist/50 text-ink-muted/60'}`} title={n ? `${n} horas libres` : 'Cerrado o sin horas'}>
                                            {n || '·'}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Panel>
    );
}

export default function Index({ sedes, horarios, temporadas, bloqueos, resumen }) {
    const sedeKeys = Object.keys(sedes);
    const base = sedeKeys.find((s) => sedes[s].base);
    const viajeSedes = sedeKeys.filter((s) => !sedes[s].base);
    const de = (s) => horarios.filter((h) => h.sede === s);
    const libres = sedeKeys.reduce((n, s) => n + Object.values(resumen[s] ?? {}).reduce((a, b) => a + b, 0), 0);

    const sinHorario = viajeSedes.find((s) => !de(s).length);
    const sinViaje = viajeSedes.find((s) => !temporadas.some((t) => t.sede === s));
    const paso = !de(base).length
        ? { href: `#horario-${base}`, cta: 'Agregar horario', text: `${nombres[base]} no tiene horario: la web no ofrece ninguna hora. Agrega los días y horas de atención.` }
        : sinHorario
          ? { href: `#horario-${sinHorario}`, cta: 'Definir horario', text: `${nombres[sinHorario]} todavía no tiene horario. Aunque cargues un viaje, la web no ofrecerá horas allí hasta que definas en qué horas atiendes.` }
          : sinViaje
            ? { href: '#viajes', cta: 'Cargar viaje', text: `No hay viajes a ${nombres[sinViaje]} cargados, así que en la web aparece sin horas. Cuando sepas las fechas del próximo viaje, cárgalas.` }
            : { href: '#bloqueos', cta: 'Bloquear un día', text: `Todo listo: la web ofrece ${libres} horas libres en los próximos 14 días. Si surge un feriado o imprevisto, bloquéalo para que nadie reserve.` };

    return (
        <AdminLayout title="Horarios y viajes">
            <PageHeader
                icon="clock"
                title="Horarios y viajes"
                subtitle="Define cuándo atiendes en cada sede. La web solo ofrece esas horas y descuenta las citas ya tomadas."
            />

            <div className="space-y-6">
                <NextStep href={paso.href} cta={paso.cta}>{paso.text}</NextStep>

                <Resumen resumen={resumen} sedeKeys={sedeKeys} />

                <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_1fr]">
                    <div className="space-y-6">
                        {sedeKeys.map((s) => <HorarioSede key={s} sede={s} horarios={de(s)} />)}
                    </div>
                    <div className="space-y-6">
                        {viajeSedes.length > 0 && <Viajes temporadas={temporadas} viajeSedes={viajeSedes} />}
                        <Bloqueos bloqueos={bloqueos} sedeKeys={sedeKeys} />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
