import { useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Badge, Button, DataTable, EmptyState, PageHeader, RowAction, fecha } from '@/Components/admin/ui';

const sinTildes = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const iniciales = (n = '') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export default function Index({ pacientes }) {
    const [q, setQ] = useState('');
    const filtradas = useMemo(() => {
        const n = sinTildes(q.trim());
        const d = q.replace(/\D/g, '');
        if (!n) return pacientes;
        return pacientes.filter(
            (p) => sinTildes(p.nombre_completo).includes(n) || sinTildes(p.rut ?? '').includes(n) || (d.length >= 3 && (p.telefono ?? '').replace(/\D/g, '').includes(d)),
        );
    }, [q, pacientes]);

    const eliminar = (p) => {
        if (confirm(`¿Eliminar a ${p.nombre_completo}? Se borran también sus citas, sesiones y cotizaciones. Esta acción no se puede deshacer.`)) {
            router.delete(route('admin.pacientes.destroy', p.id), { preserveScroll: true });
        }
    };

    const columns = [
        {
            key: 'nombre',
            label: 'Paciente',
            primary: true,
            render: (p) => (
                <Link href={route('admin.pacientes.show', p.id)} className="group flex items-center gap-3">
                    <span className="medallion grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold">{iniciales(p.nombre_completo)}</span>
                    <span className="min-w-0">
                        <span className="block truncate font-medium text-espresso group-hover:underline">{p.nombre_completo}</span>
                        {p.edad && <span className="text-xs text-ink-muted">{p.edad} años</span>}
                    </span>
                </Link>
            ),
        },
        {
            key: 'contacto',
            label: 'Contacto',
            render: (p) =>
                p.telefono ? (
                    <a href={`https://wa.me/${p.telefono.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-cocoa hover:text-espresso">
                        <Icon name="whatsapp" className="h-3.5 w-3.5" />
                        {p.telefono}
                    </a>
                ) : (
                    p.correo ?? '—'
                ),
        },
        { key: 'alergias', label: 'Alergias', render: (p) => (p.alergias ? <Badge tone="blush">Tiene alergias</Badge> : <span className="text-ink-muted">Ninguna anotada</span>) },
        { key: 'citas', label: 'Citas', render: (p) => <span className="tabular-nums">{p.citas_count}</span> },
        { key: 'ultima', label: 'Última cita', render: (p) => fecha(p.ultima_cita?.fecha_hora) },
        {
            key: 'acciones',
            label: 'Acciones',
            actions: true,
            render: (p) => (
                <>
                    <RowAction href={route('admin.pacientes.show', p.id)} icon="profile" label="Ficha" />
                    <RowAction href={route('admin.pacientes.edit', p.id)} icon="pencil" label="Editar" />
                    <RowAction onClick={() => eliminar(p)} icon="trash" label="Eliminar" danger />
                </>
            ),
        },
    ];

    return (
        <AdminLayout title="Pacientes">
            <PageHeader
                icon="users"
                title="Pacientes"
                subtitle={`${pacientes.length} ${pacientes.length === 1 ? 'paciente registrada' : 'pacientes registradas'}. Las que reservan desde la web se agregan solas.`}
                actions={<Button href={route('admin.pacientes.create')} icon="plus">Nueva paciente</Button>}
            />

            <div className="porcelain overflow-hidden rounded-[1.5rem]">
                <div className="border-b border-cocoa/10 p-4 sm:p-5">
                    <label className="relative block sm:max-w-sm">
                        <span className="sr-only">Buscar paciente</span>
                        <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Nombre, CI o teléfono"
                            className="w-full rounded-full border-0 bg-mist/60 py-2.5 pl-10 pr-4 text-sm text-espresso shadow-well placeholder:text-ink-muted focus:bg-porcelain focus:ring-2 focus:ring-gold/80"
                        />
                    </label>
                </div>
                <DataTable
                    columns={columns}
                    rows={filtradas}
                    empty={
                        q ? (
                            <EmptyState icon="search" title="Sin coincidencias">Nadie coincide con «{q}». Prueba con el apellido o los últimos dígitos del teléfono.</EmptyState>
                        ) : (
                            <EmptyState icon="users" title="Aún no hay pacientes" action={<Button href={route('admin.pacientes.create')} icon="plus">Registrar la primera</Button>}>
                                Cuando alguien reserve desde la web, aparecerá aquí con su teléfono.
                            </EmptyState>
                        )
                    }
                />
            </div>
        </AdminLayout>
    );
}
