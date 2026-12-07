import { useForm } from '@inertiajs/react';
import { Button, Field, Panel, Segmented } from '@/Components/admin/ui';

/** Formulario de paciente, compartido por «nueva» y «editar». */
export default function PacienteForm({ paciente, submitLabel }) {
    const { data, setData, post, put, processing, errors } = useForm({
        nombre_completo: paciente?.nombre_completo ?? '',
        rut: paciente?.rut ?? '',
        telefono: paciente?.telefono ?? '',
        correo: paciente?.correo ?? '',
        edad: paciente?.edad ?? '',
        sexo: paciente?.sexo ?? 'femenino',
        alergias: paciente?.alergias ?? '',
        historial_clinico: paciente?.historial_clinico ?? '',
        notas: paciente?.notas ?? '',
    });
    const f = (key) => ({ value: data[key] ?? '', onChange: (e) => setData(key, e.target.value), error: errors[key] });

    const submit = (e) => {
        e.preventDefault();
        paciente ? put(route('admin.pacientes.update', paciente.id)) : post(route('admin.pacientes.store'));
    };

    return (
        <form onSubmit={submit} className="grid items-start gap-6 xl:grid-cols-2">
            <Panel title="Datos personales" bodyClass="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                <Field id="nombre_completo" label="Nombre completo" required autoComplete="off" className="sm:col-span-2" {...f('nombre_completo')} />
                <Field id="telefono" label="Teléfono / WhatsApp" type="tel" icon="phone" placeholder="+591 7…" {...f('telefono')} />
                <Field id="correo" label="Correo (opcional)" type="email" {...f('correo')} />
                <Field id="rut" label="CI o RUT (opcional)" {...f('rut')} />
                <Field id="edad" label="Edad" type="number" min="0" max="120" inputMode="numeric" {...f('edad')} />
                <div className="sm:col-span-2">
                    <Segmented
                        label="Sexo"
                        value={data.sexo}
                        onChange={(v) => setData('sexo', v)}
                        options={[{ value: 'femenino', label: 'Femenino' }, { value: 'masculino', label: 'Masculino' }]}
                    />
                </div>
            </Panel>

            <Panel title="Salud" description="Lo que la Dra. debe tener a la vista antes de cada procedimiento." bodyClass="space-y-5 p-5 sm:p-6">
                <Field id="alergias" as="textarea" label="Alergias" placeholder="Ej.: lidocaína, látex. Déjalo vacío si no tiene." {...f('alergias')} />
                <Field id="historial_clinico" as="textarea" rows={4} label="Antecedentes clínicos" placeholder="Enfermedades, medicación, cirugías o tratamientos previos." {...f('historial_clinico')} />
                <Field id="notas" as="textarea" label="Notas internas" hint="Solo las ve el equipo del consultorio." {...f('notas')} />
            </Panel>

            <div className="flex justify-end gap-3 xl:col-span-2">
                <Button href={paciente ? route('admin.pacientes.show', paciente.id) : route('admin.pacientes.index')} variant="secondary">Cancelar</Button>
                <Button type="submit" icon="check" disabled={processing}>{processing ? 'Guardando…' : submitLabel}</Button>
            </div>
        </form>
    );
}
