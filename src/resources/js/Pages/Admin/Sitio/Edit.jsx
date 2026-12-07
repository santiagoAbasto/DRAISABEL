import { useEffect } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import Boceto from '@/Components/admin/cms/Boceto';
import { Campo } from '@/Components/admin/cms/Campos';
import { Badge, NextStep, PageHeader, Panel, fecha } from '@/Components/admin/ui';

/** Editor de una sección del sitio. Se vuelve a montar al guardar para partir de lo publicado. */
export default function Edit(props) {
    return (
        <AdminLayout title={`Sitio web · ${props.seccion.nombre}`}>
            <Editor key={props.editada ?? 'original'} {...props} />
        </AdminLayout>
    );
}

function Editor({ clave, seccion, campos, datos, editada, mapa, subida }) {
    const form = useForm({ datos });
    const valores = form.data.datos;
    const sucio = form.isDirty;
    const hayErrores = Object.keys(form.errors).length > 0;
    const ver = `/#${seccion.ancla}`;

    // No perder cambios: avisa antes de salir del editor o cerrar la pestaña.
    useEffect(() => {
        if (!sucio) return;
        const salir = router.on('before', (e) => {
            if (e.detail.visit.method === 'get' && !window.confirm('Tienes cambios sin publicar. ¿Salir sin guardarlos?')) e.preventDefault();
        });
        const cerrar = (e) => {
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', cerrar);
        return () => {
            salir();
            window.removeEventListener('beforeunload', cerrar);
        };
    }, [sucio]);

    const cambiar = (k, v) => form.setData('datos', { ...valores, [k]: v });
    const publicar = (e) => {
        e.preventDefault();
        form.put(route('admin.sitio.update', clave), { preserveScroll: true, onSuccess: () => form.setDefaults() });
    };
    const restaurar = () => {
        if (window.confirm('¿Volver al contenido original de esta sección? Se reemplazan los textos y fotos que cambiaste.')) {
            router.delete(route('admin.sitio.destroy', clave), { preserveScroll: true });
        }
    };

    const oculta = valores.visible === false;
    const lugar = mapa.findIndex((m) => m.clave === clave);

    return (
        <>
            <PageHeader
                title={seccion.nombre}
                subtitle={seccion.descripcion}
                icon={seccion.icono}
                back={{ href: route('admin.sitio.index'), label: 'Sitio web' }}
                actions={
                    <>
                        <a href={ver} target="_blank" rel="noopener" className="btn-secondary inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                            <Icon name="external" className="h-4 w-4" />
                            Ver en el sitio
                        </a>
                        {editada && (
                            <button type="button" onClick={restaurar} className="btn-secondary inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                                Volver al original
                            </button>
                        )}
                    </>
                }
            />

            <NextStep className="mb-6" icon={sucio ? 'pencil' : oculta ? 'eye' : 'spark'}>
                {sucio
                    ? 'Tienes cambios sin publicar. Cuando estés conforme, toca «Publicar cambios» abajo: se ven en tu sitio al instante.'
                    : oculta
                      ? 'Esta sección está oculta: no aparece en tu sitio. Para mostrarla, activa el interruptor del campo 1 y publica.'
                      : 'Cambia lo que necesites. Los números siguen el orden de la sección de arriba abajo, cada campo dice dónde se ve y las fotos se ajustan solas al tamaño ideal.'}
            </NextStep>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_19rem]">
                <form onSubmit={publicar} className="min-w-0">
                    <Panel
                        title="Contenido"
                        description={editada ? `Última publicación: ${fecha(editada)}` : 'Contenido original: aún no lo has cambiado'}
                        bodyClass="space-y-8 p-5 sm:p-6"
                    >
                        {campos.map((c, i) => (
                            <Campo
                                key={c.clave}
                                campo={c}
                                numero={i + 1}
                                valor={valores[c.clave]}
                                onChange={(v) => cambiar(c.clave, v)}
                                errores={form.errors}
                                ruta={`datos.${c.clave}`}
                                maxKb={subida.video_kb}
                            />
                        ))}
                    </Panel>

                    {/* Barra de publicar: siempre a mano al final de la pantalla */}
                    <div className="sticky bottom-3 z-20 mt-5">
                        <div className="porcelain flex flex-wrap items-center gap-3 rounded-[1.5rem] px-4 py-3 shadow-lift sm:rounded-full sm:pl-6">
                            <p className="flex min-w-0 flex-1 items-center gap-2 text-sm" aria-live="polite">
                                {hayErrores ? (
                                    <span className="text-danger">Revisa los campos marcados en rojo.</span>
                                ) : sucio ? (
                                    <>
                                        <span className="h-2 w-2 shrink-0 rounded-full bg-gold" />
                                        <span className="text-espresso">Cambios sin publicar</span>
                                    </>
                                ) : (
                                    <span className="text-ink-muted">Todo publicado</span>
                                )}
                            </p>
                            {sucio && (
                                <button type="button" onClick={() => form.reset()} disabled={form.processing} className="btn-secondary inline-flex h-10 items-center rounded-full px-4 text-sm font-medium">
                                    Descartar
                                </button>
                            )}
                            <button type="submit" disabled={!sucio || form.processing} className="btn-primary inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium disabled:opacity-50">
                                <Icon name="check" className="h-4 w-4" />
                                {form.processing ? 'Publicando…' : 'Publicar cambios'}
                            </button>
                        </div>
                    </div>
                </form>

                {/* Guía visual */}
                <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                    <Panel title="Así se ve" bodyClass="p-4">
                        <Boceto seccion={clave} fondo={valores.background} className="block w-full rounded-xl shadow-card ring-1 ring-cocoa/10" />
                        <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                            Las barras son textos y los bloques de color, fotos. El fondo cambia según el color que elijas.
                        </p>
                        {oculta && <Badge tone="muted" className="mt-3">Oculta en el sitio</Badge>}
                    </Panel>

                    <Panel title={seccion.global ? 'Dónde se usa' : 'Lugar en la página'} bodyClass="p-2">
                        {seccion.global ? (
                            <p className="p-2 text-sm text-ink-soft">En todas las páginas: menú, botones de WhatsApp, mapa, pie de página, agenda y vista previa al compartir.</p>
                        ) : (
                            <ol className="text-sm">
                                {mapa.map((m, i) => (
                                    <li key={m.clave}>
                                        <Link
                                            href={route('admin.sitio.edit', m.clave)}
                                            aria-current={m.clave === clave ? 'page' : undefined}
                                            className={`flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors ${
                                                m.clave === clave ? 'bg-champagne/50 font-medium text-espresso' : 'text-ink-soft hover:bg-champagne/20 hover:text-espresso'
                                            }`}
                                        >
                                            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.65rem] font-semibold tabular-nums ${m.clave === clave ? 'bg-espresso text-ivory' : 'bg-mist text-ink-muted'}`}>
                                                {i + 1}
                                            </span>
                                            {m.nombre}
                                        </Link>
                                    </li>
                                ))}
                            </ol>
                        )}
                        {!seccion.global && lugar >= 0 && (
                            <p className="px-2.5 pb-2 pt-1 text-xs text-ink-muted">Esta es la sección {lugar + 1} de {mapa.length}.</p>
                        )}
                    </Panel>
                </aside>
            </div>
        </>
    );
}
