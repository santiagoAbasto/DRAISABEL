import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import AuthField from '@/Components/auth/AuthField';
import Medallion from '@/Components/public/Medallion';
import { Segmented } from '@/Components/admin/ui';

export default function Create({ pacientes, tratamientos }) {
    const { data, setData, post, processing, errors } = useForm({
        tipo: 'evaluacion',
        tratamiento_id: '',
        sede: 'cochabamba',
        paciente_id: new URLSearchParams(window.location.search).get('paciente') ?? '',
        profesional: 'Dra. Isabel Piérola',
        sala: '',
        fecha_hora: '',
        estado: 'confirmada',
        observaciones: '',
    });

    const field = (key) => ({ value: data[key], onChange: (e) => setData(key, e.target.value), error: errors[key] });
    const categorias = [...new Set(tratamientos.map((t) => t.categoria))];

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.citas.store'));
    };

    return (
        <AdminLayout title="Agendar cita">
            <form onSubmit={submit} className="porcelain mx-auto max-w-3xl space-y-7 rounded-[1.75rem] p-6 sm:p-9">
                <div className="flex items-center gap-4">
                    <Medallion icon="calendar" size="lg" />
                    <div>
                        <h1 className="font-display text-3xl font-medium text-espresso">Agendar cita</h1>
                        <p className="text-sm text-ink-muted">Evaluación o tratamiento, en Cochabamba o Iquique.</p>
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                    <Segmented
                        label="Servicio"
                        value={data.tipo}
                        onChange={(v) => setData('tipo', v)}
                        options={[
                            { value: 'evaluacion', label: 'Evaluación / consulta' },
                            { value: 'tratamiento', label: 'Tratamiento' },
                        ]}
                    />
                    <Segmented
                        label="Sede"
                        value={data.sede}
                        onChange={(v) => setData('sede', v)}
                        options={[
                            { value: 'cochabamba', label: 'Cochabamba' },
                            { value: 'iquique', label: 'Iquique' },
                        ]}
                    />
                </div>

                {data.tipo === 'tratamiento' && (
                    <AuthField id="tratamiento_id" label="Tratamiento" as="select" {...field('tratamiento_id')}>
                        <option value="">Elige un tratamiento</option>
                        {categorias.map((c) => (
                            <optgroup key={c} label={c}>
                                {tratamientos
                                    .filter((t) => t.categoria === c)
                                    .map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.nombre} · {Number(t.precio).toLocaleString('es-BO')} Bs
                                        </option>
                                    ))}
                            </optgroup>
                        ))}
                    </AuthField>
                )}

                <div>
                    <AuthField id="paciente_id" label="Paciente" as="select" {...field('paciente_id')}>
                        <option value="">Elige un paciente</option>
                        {pacientes.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.nombre_completo}
                                {p.telefono ? ` · ${p.telefono}` : ''}
                            </option>
                        ))}
                    </AuthField>
                    <Link href={route('admin.pacientes.create')} className="mt-1.5 inline-block text-sm font-medium text-cocoa hover:text-espresso">
                        + Registrar paciente nuevo
                    </Link>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <AuthField id="fecha_hora" label="Fecha y hora" type="datetime-local" {...field('fecha_hora')} />
                    <AuthField id="sala" label="Sala o box (opcional)" {...field('sala')} />
                    <AuthField id="profesional" label="Profesional" {...field('profesional')} />
                    <Segmented
                        label="Estado"
                        value={data.estado}
                        onChange={(v) => setData('estado', v)}
                        options={[
                            { value: 'confirmada', label: 'Confirmada' },
                            { value: 'pendiente', label: 'Pendiente' },
                        ]}
                    />
                </div>

                <div>
                    <label htmlFor="observaciones" className="mb-1.5 block text-sm font-medium text-espresso">
                        Observaciones (opcional)
                    </label>
                    <textarea
                        id="observaciones"
                        rows={3}
                        value={data.observaciones}
                        onChange={(e) => setData('observaciones', e.target.value)}
                        className="w-full rounded-xl border-0 bg-ivory/70 px-4 py-3 text-espresso shadow-well focus:bg-porcelain focus:outline-none focus:ring-2 focus:ring-gold/80"
                    />
                </div>

                <div className="flex justify-end gap-3 border-t border-cocoa/10 pt-6">
                    <Link href={route('admin.citas.index')} className="btn-secondary rounded-full px-5 py-2.5 text-sm font-medium">
                        Cancelar
                    </Link>
                    <button type="submit" disabled={processing} className="btn-primary rounded-full px-6 py-2.5 text-sm font-medium disabled:opacity-60">
                        {processing ? 'Guardando…' : 'Guardar cita'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
