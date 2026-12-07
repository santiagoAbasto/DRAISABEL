import { Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import Medallion from '@/Components/public/Medallion';
import Boceto from '@/Components/admin/cms/Boceto';
import { Badge, NextStep, PageHeader, Panel, fecha } from '@/Components/admin/ui';

/** Sitio web (CMS): todas las secciones del home en el orden en que se ven. */
export default function Index({ secciones }) {
    const general = secciones.find((s) => s.global);
    const paginas = secciones.filter((s) => !s.global);
    const editadas = secciones.filter((s) => s.editada).length;

    // Próximo paso según lo que ya se tocó.
    const paso = !general.editada
        ? { texto: 'Empieza por los datos del consultorio: revisa tu WhatsApp, las sedes, las redes y cómo se ve el sitio al compartirlo.', href: route('admin.sitio.edit', 'general'), cta: 'Revisar datos' }
        : !paginas[0].editada
          ? { texto: 'Sigue con la portada: el título y la foto de fondo son lo primero que ven tus pacientes.', href: route('admin.sitio.edit', paginas[0].clave), cta: 'Editar portada' }
          : { texto: 'Recorre las demás secciones en orden. Cada campo dice dónde se ve, y las fotos se ajustan solas al tamaño ideal.', href: null };

    return (
        <AdminLayout title="Sitio web">
            <PageHeader
                title="Sitio web"
                subtitle="Edita textos, fotos y fondos de tu página. Lo que guardas se publica al instante."
                icon="layers"
                actions={
                    <a href="/" target="_blank" rel="noopener" className="btn-secondary inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                        <Icon name="external" className="h-4 w-4" />
                        Ver mi sitio
                    </a>
                }
            />

            <NextStep href={paso.href} cta={paso.cta} className="mb-6">
                {paso.texto}
            </NextStep>

            {/* Datos que usa todo el sitio */}
            <Link
                href={route('admin.sitio.edit', general.clave)}
                className="porcelain group mb-6 flex items-center gap-4 rounded-[1.5rem] p-4 transition-shadow hover:shadow-lift sm:p-5"
            >
                <Medallion icon={general.icono} size="md" />
                <div className="min-w-0 flex-1">
                    <p className="font-display text-xl font-medium text-espresso">{general.nombre}</p>
                    <p className="mt-0.5 text-sm text-ink-muted">{general.descripcion}</p>
                </div>
                <Estado s={general} />
                <span className="btn-secondary hidden h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium sm:inline-flex">
                    <Icon name="pencil" className="h-4 w-4" />
                    Editar
                </span>
            </Link>

            <Panel title="Secciones de la página" description={`En el orden en que aparecen, de arriba abajo · ${editadas} de ${secciones.length} con cambios`} bodyClass="p-3 sm:p-4">
                <ol className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
                    {paginas.map((s, i) => (
                        <li key={s.clave}>
                            <Link
                                href={route('admin.sitio.edit', s.clave)}
                                className={`group flex h-full items-center gap-4 rounded-2xl p-3 ring-1 ring-cocoa/10 transition-all hover:bg-champagne/15 hover:ring-gold/50 ${s.visible ? '' : 'opacity-70'}`}
                            >
                                <span className="relative w-28 shrink-0 overflow-hidden rounded-xl shadow-card ring-1 ring-cocoa/10 sm:w-32">
                                    <Boceto seccion={s.clave} className="block w-full" />
                                    <span className="absolute left-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-espresso text-[0.65rem] font-semibold tabular-nums text-ivory">
                                        {i + 1}
                                    </span>
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block font-display text-lg font-medium leading-tight text-espresso group-hover:text-cocoa">{s.nombre}</span>
                                    <span className="mt-0.5 line-clamp-2 block text-xs text-ink-muted">{s.descripcion}</span>
                                    <span className="mt-2 flex flex-wrap gap-1.5">
                                        <Estado s={s} />
                                        {!s.visible && <Badge tone="muted">Oculta</Badge>}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ol>
            </Panel>
        </AdminLayout>
    );
}

function Estado({ s }) {
    return s.editada ? <Badge tone="sage">Editada el {fecha(s.editada)}</Badge> : <Badge>Original</Badge>;
}
