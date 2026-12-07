import { useMemo, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Button, Field, PageHeader, Panel, bs } from '@/Components/admin/ui';

export default function Create({ pacientes, tratamientos }) {
    const { data, setData, post, processing, errors } = useForm({
        paciente_id: new URLSearchParams(window.location.search).get('paciente') ?? '',
        tratamientos: [],
        enviar: false,
    });
    const [elegido, setElegido] = useState('');

    const porId = useMemo(() => Object.fromEntries(tratamientos.map((t) => [String(t.id), t])), [tratamientos]);
    const categorias = [...new Set(tratamientos.map((t) => t.categoria))];
    const paciente = pacientes.find((p) => String(p.id) === String(data.paciente_id));
    const total = data.tratamientos.reduce((s, l) => s + Number(porId[l.id]?.precio ?? 0) * l.cantidad, 0);

    const agregar = () => {
        if (!elegido) return;
        const ya = data.tratamientos.find((l) => String(l.id) === elegido);
        setData('tratamientos', ya
            ? data.tratamientos.map((l) => (String(l.id) === elegido ? { ...l, cantidad: l.cantidad + 1 } : l))
            : [...data.tratamientos, { id: Number(elegido), cantidad: Number(porId[elegido]?.cantidad_sesiones) || 1 }]);
        setElegido('');
    };
    const cantidad = (id, n) => setData('tratamientos', data.tratamientos.map((l) => (l.id === id ? { ...l, cantidad: Math.max(1, Math.min(50, n)) } : l)));
    const quitar = (id) => setData('tratamientos', data.tratamientos.filter((l) => l.id !== id));

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.cotizaciones.store'));
    };

    return (
        <AdminLayout title="Nueva cotización">
            <PageHeader icon="receipt" title="Nueva cotización" subtitle="Arma el plan con los precios vigentes. La paciente recibe un PDF con tu marca." back={{ href: route('admin.cotizaciones.index'), label: 'Cotizaciones' }} />

            <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
                <div className="space-y-6">
                    <Panel title="Paciente" bodyClass="p-5 sm:p-6">
                        <Field id="paciente_id" as="select" label="Para quién es" required value={data.paciente_id} onChange={(e) => setData('paciente_id', e.target.value)} error={errors.paciente_id}>
                            <option value="">Elige una paciente</option>
                            {pacientes.map((p) => <option key={p.id} value={p.id}>{p.nombre_completo}{p.telefono ? ` · ${p.telefono}` : ''}</option>)}
                        </Field>
                        <Link href={route('admin.pacientes.create')} className="mt-1.5 inline-block text-sm font-medium text-cocoa hover:text-espresso">+ Registrar paciente nueva</Link>
                    </Panel>

                    <Panel title="Tratamientos" bodyClass="p-0">
                        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:p-6">
                            <Field id="agregar" as="select" label="Agregar tratamiento" className="flex-1" value={elegido} onChange={(e) => setElegido(e.target.value)} error={errors.tratamientos}>
                                <option value="">Elige un tratamiento</option>
                                {categorias.map((c) => (
                                    <optgroup key={c} label={c}>
                                        {tratamientos.filter((t) => t.categoria === c).map((t) => <option key={t.id} value={t.id}>{t.nombre} · {bs(t.precio)}</option>)}
                                    </optgroup>
                                ))}
                            </Field>
                            <Button type="button" variant="secondary" icon="plus" onClick={agregar} disabled={!elegido} className="sm:mb-0.5">Agregar</Button>
                        </div>

                        {data.tratamientos.length ? (
                            <ul className="divide-y divide-cocoa/10 border-t border-cocoa/10">
                                {data.tratamientos.map((l, i) => {
                                    const t = porId[l.id];
                                    return (
                                        <li key={l.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6">
                                            <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
                                                <p className="font-medium text-espresso sm:truncate">{t?.nombre}</p>
                                                <p className="text-xs text-ink-muted">{bs(t?.precio)} c/u</p>
                                                {errors[`tratamientos.${i}.id`] && <p className="text-xs text-[#b4493d]">{errors[`tratamientos.${i}.id`]}</p>}
                                            </div>
                                            <div className="flex items-center gap-1 rounded-full bg-mist/70 p-1 shadow-well" role="group" aria-label={`Cantidad de ${t?.nombre}`}>
                                                <button type="button" onClick={() => cantidad(l.id, l.cantidad - 1)} aria-label="Una menos" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white"><Icon name="minus" className="h-4 w-4" /></button>
                                                <span className="w-7 text-center text-sm font-medium tabular-nums" aria-live="polite">{l.cantidad}</span>
                                                <button type="button" onClick={() => cantidad(l.id, l.cantidad + 1)} aria-label="Una más" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white"><Icon name="plus" className="h-4 w-4" /></button>
                                            </div>
                                            <span className="ml-auto w-24 text-right font-medium tabular-nums text-espresso">{bs(Number(t?.precio ?? 0) * l.cantidad)}</span>
                                            <button type="button" onClick={() => quitar(l.id)} aria-label={`Quitar ${t?.nombre}`} className="grid h-9 w-9 place-items-center rounded-full text-ink-muted hover:bg-[#b4493d]/10 hover:text-[#b4493d]">
                                                <Icon name="trash" className="h-4 w-4" />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <p className="border-t border-cocoa/10 px-6 py-8 text-center text-sm text-ink-muted">Agrega los tratamientos del plan. Si tiene varias sesiones, la cantidad se completa sola.</p>
                        )}
                    </Panel>
                </div>

                <aside className="porcelain-dark rounded-[1.5rem] p-6 text-ivory lg:sticky lg:top-24">
                    <p className="text-sm text-ivory/70">Total</p>
                    <p className="font-display text-[2.6rem] leading-none tabular-nums">{bs(total)}</p>
                    <p className="mt-2 text-sm text-ivory/70">
                        {data.tratamientos.length} {data.tratamientos.length === 1 ? 'tratamiento' : 'tratamientos'}
                        {paciente ? ` para ${paciente.nombre_completo}` : ''}
                    </p>

                    <label className={`mt-5 flex items-start gap-2.5 text-sm ${paciente?.correo ? 'cursor-pointer text-ivory/90' : 'text-ivory/50'}`}>
                        <input
                            type="checkbox"
                            disabled={!paciente?.correo}
                            checked={data.enviar && !!paciente?.correo}
                            onChange={(e) => setData('enviar', e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-ivory/30 bg-transparent text-gold focus:ring-gold"
                        />
                        <span>
                            {paciente?.correo ? `Enviar el PDF a ${paciente.correo}` : 'Sin correo registrado: descarga el PDF y compártelo por WhatsApp.'}
                        </span>
                    </label>

                    <button type="submit" disabled={processing} className="btn-gold mt-6 w-full rounded-full px-5 py-3 text-sm font-medium disabled:opacity-60">
                        {processing ? 'Guardando…' : 'Guardar cotización'}
                    </button>
                </aside>
            </form>
        </AdminLayout>
    );
}
