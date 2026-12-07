import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Button, Field, PageHeader, Panel } from '@/Components/admin/ui';

/** Reduce la foto del celular (varios MB) a ~1600 px en JPEG antes de subirla: PHP acepta hasta 2 MB. */
async function achicar(file, lado = 1600) {
    const img = await createImageBitmap(file);
    const k = Math.min(1, lado / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
    return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' });
}

function Foto({ id, label, file, onChange, error }) {
    const [url, setUrl] = useState(null);
    const [procesando, setProcesando] = useState(false);
    useEffect(() => {
        if (!file) return setUrl(null);
        const u = URL.createObjectURL(file);
        setUrl(u);
        return () => URL.revokeObjectURL(u);
    }, [file]);

    const elegir = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setProcesando(true);
        try {
            onChange(await achicar(f));
        } catch {
            onChange(f);
        } finally {
            setProcesando(false);
        }
    };

    return (
        <div>
            <p className="mb-1.5 text-sm font-medium text-espresso">{label}</p>
            <label
                htmlFor={id}
                className="group relative flex aspect-[4/5] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl bg-mist/60 text-center shadow-well transition-colors hover:bg-mist focus-within:ring-2 focus-within:ring-gold"
            >
                {url ? (
                    <img src={url} alt={`Vista previa: ${label.toLowerCase()}`} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                    <>
                        <span className="medallion grid h-12 w-12 place-items-center rounded-full"><Icon name="plus" className="h-5 w-5" /></span>
                        <span className="mt-3 px-4 text-sm text-ink-soft">{procesando ? 'Preparando foto…' : 'Toca para tomar o elegir una foto'}</span>
                    </>
                )}
                <input id={id} type="file" accept="image/*" onChange={elegir} className="sr-only" />
            </label>
            {file && (
                <button type="button" onClick={() => onChange(null)} className="mt-1.5 text-sm text-[#b4493d] hover:underline">Quitar foto</button>
            )}
            {error && <p className="mt-1.5 text-sm text-[#b4493d]">{error}</p>}
        </div>
    );
}

export default function Create({ pacientes, tratamientos }) {
    const { data, setData, post, processing, errors, progress } = useForm({
        paciente_id: new URLSearchParams(window.location.search).get('paciente') ?? '',
        tratamiento_id: '',
        fecha: new Date().toLocaleDateString('en-CA'),
        profesional: 'Dra. Isabel Piérola',
        observaciones: '',
        resultado: '',
        foto_antes: null,
        foto_despues: null,
    });
    const f = (key) => ({ value: data[key] ?? '', onChange: (e) => setData(key, e.target.value), error: errors[key] });
    const categorias = [...new Set(tratamientos.map((t) => t.categoria))];

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.sesiones.store'), { forceFormData: true });
    };

    return (
        <AdminLayout title="Registrar sesión">
            <PageHeader icon="notebook" title="Registrar sesión" subtitle="Queda en la ficha de la paciente, con sus fotos de antes y después." back={{ href: route('admin.sesiones.index'), label: 'Sesiones' }} />

            <form onSubmit={submit} className="grid items-start gap-6 xl:grid-cols-[1fr_26rem]">
                <Panel bodyClass="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                    <Field id="paciente_id" as="select" label="Paciente" required className="sm:col-span-2" {...f('paciente_id')}>
                        <option value="">Elige una paciente</option>
                        {pacientes.map((p) => <option key={p.id} value={p.id}>{p.nombre_completo}{p.telefono ? ` · ${p.telefono}` : ''}</option>)}
                    </Field>
                    <Field id="tratamiento_id" as="select" label="Tratamiento realizado" required className="sm:col-span-2" {...f('tratamiento_id')}>
                        <option value="">Elige el tratamiento</option>
                        {categorias.map((c) => (
                            <optgroup key={c} label={c}>
                                {tratamientos.filter((t) => t.categoria === c).map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                            </optgroup>
                        ))}
                    </Field>
                    <Field id="fecha" label="Fecha" type="date" required {...f('fecha')} />
                    <Field id="profesional" label="Profesional" {...f('profesional')} />
                    <Field id="observaciones" as="textarea" rows={4} label="Qué se hizo" placeholder="Zonas, producto, unidades o ml, lote…" className="sm:col-span-2" {...f('observaciones')} />
                    <Field id="resultado" as="textarea" label="Resultado e indicaciones" placeholder="Cómo quedó, cuidados y cuándo volver." className="sm:col-span-2" {...f('resultado')} />
                </Panel>

                <div className="space-y-6">
                    <Panel title="Fotos" description="Mismo ángulo y luz en ambas para comparar." bodyClass="grid grid-cols-2 gap-4 p-5 sm:p-6">
                        <Foto id="foto_antes" label="Antes" file={data.foto_antes} onChange={(v) => setData('foto_antes', v)} error={errors.foto_antes} />
                        <Foto id="foto_despues" label="Después" file={data.foto_despues} onChange={(v) => setData('foto_despues', v)} error={errors.foto_despues} />
                    </Panel>
                    {progress && (
                        <div className="h-2 overflow-hidden rounded-full bg-mist shadow-well" role="progressbar" aria-valuenow={progress.percentage} aria-valuemin={0} aria-valuemax={100} aria-label="Subiendo fotos">
                            <div className="h-full bg-gold transition-all" style={{ width: `${progress.percentage}%` }} />
                        </div>
                    )}
                    <div className="flex justify-end gap-3">
                        <Button href={route('admin.sesiones.index')} variant="secondary">Cancelar</Button>
                        <Button type="submit" icon="check" disabled={processing}>{processing ? 'Guardando…' : 'Guardar sesión'}</Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
