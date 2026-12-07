import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Button, DataTable, EmptyState, PageHeader, RowAction, fecha } from '@/Components/admin/ui';

const sinTildes = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function Miniaturas({ s }) {
    const fotos = [['Antes', s.foto_antes], ['Después', s.foto_despues]].filter(([, f]) => f);
    if (!fotos.length) return <span className="text-ink-muted">Sin fotos</span>;
    return (
        <div className="flex gap-2">
            {fotos.map(([l, f]) => (
                <a key={l} href={`/storage/${f}`} target="_blank" rel="noopener noreferrer" title={`${l} (abre en grande)`} className="block">
                    <img src={`/storage/${f}`} alt={l} loading="lazy" className="h-12 w-12 rounded-xl object-cover shadow-card" />
                </a>
            ))}
        </div>
    );
}

export default function Index({ sesiones }) {
    const [q, setQ] = useState('');
    const filas = q ? sesiones.filter((s) => sinTildes(`${s.paciente?.nombre_completo} ${s.tratamiento?.nombre}`).includes(sinTildes(q))) : sesiones;

    const eliminar = (s) => {
        if (confirm(`¿Eliminar la sesión de ${s.paciente?.nombre_completo} del ${fecha(s.fecha)}? Se borran también sus fotos.`)) {
            router.delete(route('admin.sesiones.destroy', s.id), { preserveScroll: true });
        }
    };

    const columns = [
        {
            key: 'paciente',
            label: 'Paciente',
            primary: true,
            render: (s) => (
                <span>
                    <Link href={route('admin.pacientes.show', s.paciente_id)} className="block font-medium text-espresso hover:underline">{s.paciente?.nombre_completo}</Link>
                    <span className="text-xs text-ink-muted">{s.tratamiento?.nombre}</span>
                </span>
            ),
        },
        { key: 'fecha', label: 'Fecha', className: 'whitespace-nowrap', render: (s) => fecha(s.fecha) },
        { key: 'profesional', label: 'Profesional', render: (s) => s.profesional || '—' },
        { key: 'detalle', label: 'Qué se hizo', render: (s) => <span className="line-clamp-2 max-w-xs">{s.observaciones || '—'}</span> },
        { key: 'fotos', label: 'Fotos', render: (s) => <Miniaturas s={s} /> },
        { key: 'acciones', label: 'Acciones', actions: true, render: (s) => <RowAction onClick={() => eliminar(s)} icon="trash" label="Eliminar" danger /> },
    ];

    return (
        <AdminLayout title="Sesiones">
            <PageHeader
                icon="notebook"
                title="Sesiones"
                subtitle="Cada procedimiento realizado, con fotos de antes y después. También se ven en la ficha de cada paciente."
                actions={<Button href={route('admin.sesiones.create')} icon="plus">Registrar sesión</Button>}
            />
            <div className="porcelain overflow-hidden rounded-[1.5rem]">
                {sesiones.length > 0 && (
                    <div className="border-b border-cocoa/10 p-4 sm:p-5">
                        <label className="relative block sm:max-w-sm">
                            <span className="sr-only">Buscar sesión</span>
                            <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                            <input
                                type="search"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Paciente o tratamiento"
                                className="w-full rounded-full border-0 bg-mist/60 py-2.5 pl-10 pr-4 text-sm text-espresso shadow-well placeholder:text-ink-muted focus:bg-porcelain focus:ring-2 focus:ring-gold/80"
                            />
                        </label>
                    </div>
                )}
                <DataTable
                    columns={columns}
                    rows={filas}
                    empty={
                        <EmptyState icon="notebook" title={q ? 'Sin coincidencias' : 'Aún no hay sesiones'} action={!q && <Button href={route('admin.sesiones.create')} icon="plus">Registrar la primera</Button>}>
                            {q ? `Nada coincide con «${q}».` : 'Registra cada procedimiento al terminarlo: queda en la ficha con sus fotos.'}
                        </EmptyState>
                    }
                />
            </div>
        </AdminLayout>
    );
}
