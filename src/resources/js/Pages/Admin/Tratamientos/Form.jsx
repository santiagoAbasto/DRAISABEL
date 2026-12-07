import { useForm } from '@inertiajs/react';
import { Button, Field, Panel } from '@/Components/admin/ui';
import { webSections } from '@/data/treatments';

/** Formulario de tratamiento, compartido por «nuevo» y «editar». */
export default function TratamientoForm({ tratamiento, categorias, submitLabel }) {
    const { data, setData, post, put, processing, errors } = useForm({
        nombre: tratamiento?.nombre ?? '',
        categoria: tratamiento?.categoria ?? '',
        seccion_web: tratamiento?.seccion_web ?? '',
        precio: tratamiento?.precio ?? '',
        cantidad_sesiones: tratamiento?.cantidad_sesiones ?? '',
        duracion_min: tratamiento?.duracion_min ?? 60,
        observaciones: tratamiento?.observaciones ?? '',
    });
    const f = (key) => ({ value: data[key] ?? '', onChange: (e) => setData(key, e.target.value), error: errors[key] });
    const submit = (e) => {
        e.preventDefault();
        tratamiento ? put(route('admin.tratamientos.update', tratamiento.id)) : post(route('admin.tratamientos.store'));
    };

    return (
        <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6">
            <Panel bodyClass="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
                <Field id="nombre" label="Nombre" required className="sm:col-span-2" {...f('nombre')} />
                <Field id="categoria" as="select" label="Categoría" required className="sm:col-span-2" {...f('categoria')}>
                    <option value="">Elige una categoría</option>
                    {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
                </Field>
                <Field
                    id="seccion_web"
                    as="select"
                    label="Dónde se muestra en la web"
                    hint="El precio que pongas aquí es el que ven las pacientes en el sitio y al agendar."
                    className="sm:col-span-2"
                    {...f('seccion_web')}
                >
                    <option value="">No se muestra en la web</option>
                    {webSections.map((s) => <option key={s.slug} value={s.slug}>En la ficha «{s.title}»</option>)}
                </Field>
                <Field id="precio" label="Precio (Bs)" type="number" min="0" step="0.01" inputMode="decimal" required {...f('precio')} />
                <Field id="cantidad_sesiones" label="Sesiones del tratamiento" type="number" min="1" inputMode="numeric" hint="Déjalo vacío si es una sola." {...f('cantidad_sesiones')} />
                <Field
                    id="duracion_min"
                    label="Duración de la cita (minutos)"
                    type="number"
                    min="10"
                    max="480"
                    step="5"
                    required
                    hint="La agenda web reserva este tiempo y no ofrece horas que no alcancen."
                    className="sm:col-span-2"
                    {...f('duracion_min')}
                />
                <Field id="observaciones" as="textarea" label="Observaciones internas" className="sm:col-span-2" {...f('observaciones')} />
            </Panel>
            <div className="flex justify-end gap-3">
                <Button href={route('admin.tratamientos.index')} variant="secondary">Cancelar</Button>
                <Button type="submit" icon="check" disabled={processing}>{processing ? 'Guardando…' : submitLabel}</Button>
            </div>
        </form>
    );
}
