import { router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Badge, Button, DataTable, EmptyState, NextStep, PageHeader, RowAction, Segmented, fechaHora, sedes } from '@/Components/admin/ui';

const origenes = { web: 'Web', admin: 'Panel', whatsapp: 'WhatsApp' };
const estadoTone = {
    pendiente: 'bg-gold/20 text-espresso',
    confirmada: 'bg-sage/40 text-espresso',
    cancelada: 'bg-mist text-ink-muted line-through',
};
const vistas = [
    { value: 'proximas', label: 'Próximas' },
    { value: 'pendientes', label: 'Por confirmar' },
    { value: 'pasadas', label: 'Pasadas' },
    { value: 'todas', label: 'Todas' },
];
const vacio = {
    proximas: ['No hay citas próximas', 'Las solicitudes de la web y las citas que agendes aparecerán aquí.'],
    pendientes: ['Nada por confirmar', 'Cuando una paciente pida hora desde la web, llegará aquí para que la confirmes.'],
    pasadas: ['Sin citas pasadas', 'El historial de citas aparecerá aquí.'],
    todas: ['Aún no hay citas', 'Agenda la primera o espera las solicitudes de la web.'],
};

export default function Index({ citas, vista }) {
    const { pendientes } = usePage().props;

    const setEstado = (id, estado) => router.patch(route('admin.citas.update', id), { estado }, { preserveScroll: true });
    const eliminar = (c) => {
        if (confirm(`¿Eliminar la cita de ${c.paciente?.nombre_completo ?? 'esta paciente'}? Si solo no vendrá, mejor márcala como cancelada.`)) {
            router.delete(route('admin.citas.destroy', c.id), { preserveScroll: true });
        }
    };

    const columns = [
        {
            key: 'fecha',
            label: 'Fecha y hora',
            primary: true,
            className: 'whitespace-nowrap',
            render: (c) => <span className="font-medium tabular-nums text-espresso">{fechaHora(c.fecha_hora)}</span>,
        },
        {
            key: 'paciente',
            label: 'Paciente',
            render: (c) => (
                <>
                    <span className="block text-espresso">{c.paciente?.nombre_completo ?? '—'}</span>
                    {c.paciente?.telefono && (
                        <a
                            href={`https://wa.me/${c.paciente.telefono.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-cocoa hover:text-espresso"
                        >
                            <Icon name="whatsapp" className="h-3 w-3" />
                            {c.paciente.telefono}
                        </a>
                    )}
                </>
            ),
        },
        { key: 'servicio', label: 'Servicio', render: (c) => (c.tipo === 'evaluacion' ? 'Evaluación' : c.tratamiento?.nombre ?? '—') },
        { key: 'sede', label: 'Sede', render: (c) => sedes[c.sede] ?? c.sede },
        { key: 'origen', label: 'Origen', render: (c) => <Badge>{origenes[c.origen] ?? c.origen}</Badge> },
        {
            key: 'estado',
            label: 'Estado',
            render: (c) => (
                <select
                    aria-label={`Estado de la cita de ${c.paciente?.nombre_completo ?? 'la paciente'}`}
                    value={c.estado}
                    onChange={(e) => setEstado(c.id, e.target.value)}
                    className={`rounded-full border-0 py-1.5 pl-3 pr-8 text-xs font-medium focus:ring-2 focus:ring-gold ${estadoTone[c.estado]}`}
                >
                    <option value="pendiente">Por confirmar</option>
                    <option value="confirmada">Confirmada</option>
                    <option value="cancelada">Cancelada</option>
                </select>
            ),
        },
        {
            key: 'acciones',
            label: 'Acciones',
            actions: true,
            render: (c) => (
                <>
                    {c.estado === 'pendiente' && <RowAction icon="check" label="Confirmar" onClick={() => setEstado(c.id, 'confirmada')} />}
                    <RowAction icon="trash" label="Eliminar" danger onClick={() => eliminar(c)} />
                </>
            ),
        },
    ];

    return (
        <AdminLayout title="Citas">
            <PageHeader
                icon="calendar"
                title="Citas"
                subtitle={
                    pendientes > 0
                        ? `${pendientes} ${pendientes === 1 ? 'solicitud espera' : 'solicitudes esperan'} tu confirmación`
                        : 'Todas las solicitudes están respondidas'
                }
                actions={
                    <>
                        <Button href={route('admin.citas.calendario')} variant="secondary" icon="grid">Calendario</Button>
                        <Button href={route('admin.citas.create')} icon="plus">Nueva cita</Button>
                    </>
                }
            />

            {pendientes > 0 && vista !== 'pendientes' && (
                <NextStep className="mb-6" href={route('admin.citas.index', { vista: 'pendientes' })} cta="Ver por confirmar">
                    Tienes {pendientes} {pendientes === 1 ? 'pedido de hora' : 'pedidos de hora'} desde la web. Confírmalos o cancélalos y avisa a la paciente por WhatsApp.
                </NextStep>
            )}

            <div className="mb-4 overflow-x-auto pb-1">
                <Segmented
                    ariaLabel="Qué citas ver"
                    value={vista}
                    onChange={(v) => router.get(route('admin.citas.index'), { vista: v }, { preserveState: true, replace: true })}
                    options={vistas}
                />
            </div>

            <div className="porcelain overflow-hidden rounded-[1.5rem]">
                <DataTable
                    columns={columns}
                    rows={citas}
                    rowClass={(c) => (c.estado === 'pendiente' ? 'bg-gold/[0.06]' : '')}
                    empty={
                        <EmptyState icon="calendar" title={vacio[vista][0]} action={vista !== 'pendientes' && <Button href={route('admin.citas.create')} icon="plus">Agendar cita</Button>}>
                            {vacio[vista][1]}
                        </EmptyState>
                    }
                />
            </div>
        </AdminLayout>
    );
}
