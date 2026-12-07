import { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Badge, Button, DataTable, EmptyState, PageHeader, RowAction, bs } from '@/Components/admin/ui';

const sinTildes = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Index({ tratamientos }) {
    const [cat, setCat] = useState('');
    const [q, setQ] = useState('');
    const categorias = useMemo(() => [...new Set(tratamientos.map((t) => t.categoria))], [tratamientos]);
    const filas = tratamientos.filter((t) => (!cat || t.categoria === cat) && (!q || sinTildes(t.nombre).includes(sinTildes(q))));

    const eliminar = (t) => {
        const aviso = t.citas_count ? ` Tiene ${t.citas_count} ${t.citas_count === 1 ? 'cita' : 'citas'} asociadas.` : '';
        if (confirm(`¿Eliminar «${t.nombre}»?${aviso} Esta acción no se puede deshacer.`)) {
            router.delete(route('admin.tratamientos.destroy', t.id), { preserveScroll: true });
        }
    };

    const columns = [
        {
            key: 'nombre',
            label: 'Tratamiento',
            primary: true,
            render: (t) => (
                <span>
                    <span className="block font-medium text-espresso">{t.nombre}</span>
                    <span className="text-xs text-ink-muted">{t.categoria}</span>
                </span>
            ),
        },
        { key: 'precio', label: 'Precio', render: (t) => <span className="font-medium tabular-nums text-espresso">{bs(t.precio)}</span> },
        { key: 'duracion', label: 'Duración', render: (t) => <span className="tabular-nums">{t.duracion_min} min</span> },
        { key: 'sesiones', label: 'Sesiones', render: (t) => t.cantidad_sesiones ?? 1 },
        { key: 'citas', label: 'Citas', render: (t) => <span className="tabular-nums">{t.citas_count}</span> },
        { key: 'web', label: 'En la web', render: (t) => (t.seccion_web ? <Badge tone="sage">Visible</Badge> : <Badge>Oculto</Badge>) },
        {
            key: 'acciones',
            label: 'Acciones',
            actions: true,
            render: (t) => (
                <>
                    <RowAction href={route('admin.tratamientos.edit', t.id)} icon="pencil" label="Editar" />
                    <RowAction onClick={() => eliminar(t)} icon="trash" label="Eliminar" danger />
                </>
            ),
        },
    ];

    const chip = (value, label) => (
        <button
            key={value || 'todas'}
            type="button"
            aria-pressed={cat === value}
            onClick={() => setCat(value)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-sm transition-all ${cat === value ? 'btn-primary' : 'bg-mist/60 text-ink-soft shadow-well hover:text-espresso'}`}
        >
            {label}
        </button>
    );

    return (
        <AdminLayout title="Tratamientos">
            <PageHeader
                icon="syringe"
                title="Tratamientos"
                subtitle="Precios y duración de cada servicio. Los precios de la web y de la agenda salen de aquí."
                actions={<Button href={route('admin.tratamientos.create')} icon="plus">Nuevo tratamiento</Button>}
            />

            <div className="porcelain overflow-hidden rounded-[1.5rem]">
                <div className="space-y-3 border-b border-cocoa/10 p-4 sm:p-5">
                    <label className="relative block sm:max-w-sm">
                        <span className="sr-only">Buscar tratamiento</span>
                        <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Buscar por nombre"
                            className="w-full rounded-full border-0 bg-mist/60 py-2.5 pl-10 pr-4 text-sm text-espresso shadow-well placeholder:text-ink-muted focus:bg-porcelain focus:ring-2 focus:ring-gold/80"
                        />
                    </label>
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filtrar por categoría">
                        {chip('', `Todas (${tratamientos.length})`)}
                        {categorias.map((c) => chip(c, c))}
                    </div>
                </div>
                <DataTable
                    columns={columns}
                    rows={filas}
                    empty={<EmptyState icon="syringe" title="Sin tratamientos aquí">Cambia el filtro o crea uno nuevo.</EmptyState>}
                />
            </div>
        </AdminLayout>
    );
}
