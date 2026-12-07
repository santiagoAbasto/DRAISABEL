import { Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Button, DataTable, EmptyState, PageHeader, RowAction, bs, fecha } from '@/Components/admin/ui';

export default function Index({ cotizaciones }) {
    const eliminar = (c) => {
        if (confirm(`¿Eliminar la cotización N.º ${c.id} de ${c.paciente?.nombre_completo}?`)) {
            router.delete(route('admin.cotizaciones.destroy', c.id), { preserveScroll: true });
        }
    };
    const whatsapp = (c) => {
        const tel = c.paciente?.telefono?.replace(/\D/g, '');
        if (!tel) return null;
        const texto = `Hola, ${c.paciente.nombre_completo.split(' ')[0]}. Te comparto tu cotización: ${c.tratamientos.map((t) => t.nombre).join(', ')}. Total: ${bs(c.total)}.`;
        return `https://wa.me/${tel}?text=${encodeURIComponent(texto)}`;
    };

    const columns = [
        {
            key: 'paciente',
            label: 'Paciente',
            primary: true,
            render: (c) => (
                <Link href={route('admin.pacientes.show', c.paciente_id)} className="font-medium text-espresso hover:underline">
                    {c.paciente?.nombre_completo ?? '—'}
                </Link>
            ),
        },
        { key: 'numero', label: 'N.º', render: (c) => <span className="tabular-nums">{String(c.id).padStart(4, '0')}</span> },
        { key: 'fecha', label: 'Fecha', render: (c) => fecha(c.created_at) },
        { key: 'detalle', label: 'Tratamientos', render: (c) => <span className="line-clamp-2">{c.tratamientos.map((t) => `${t.nombre}${t.pivot?.cantidad > 1 ? ` ×${t.pivot.cantidad}` : ''}`).join(', ')}</span> },
        { key: 'total', label: 'Total', render: (c) => <span className="font-medium tabular-nums text-espresso">{bs(c.total)}</span> },
        {
            key: 'acciones',
            label: 'Acciones',
            actions: true,
            render: (c) => (
                <>
                    <a href={route('admin.cotizaciones.pdf', c.id)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-cocoa hover:bg-champagne/40 hover:text-espresso">
                        <Icon name="receipt" className="h-4 w-4" />
                        PDF
                    </a>
                    {whatsapp(c) && (
                        <a href={whatsapp(c)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-cocoa hover:bg-champagne/40 hover:text-espresso">
                            <Icon name="whatsapp" className="h-4 w-4" />
                            Enviar
                        </a>
                    )}
                    <RowAction onClick={() => eliminar(c)} icon="trash" label="Eliminar" danger />
                </>
            ),
        },
    ];

    const total = cotizaciones.reduce((s, c) => s + Number(c.total), 0);

    return (
        <AdminLayout title="Cotizaciones">
            <PageHeader
                icon="receipt"
                title="Cotizaciones"
                subtitle={cotizaciones.length ? `${cotizaciones.length} cotizaciones por ${bs(total)} en total.` : 'Planes de tratamiento con precio, listos para enviar.'}
                actions={<Button href={route('admin.cotizaciones.create')} icon="plus">Nueva cotización</Button>}
            />
            <div className="porcelain overflow-hidden rounded-[1.5rem]">
                <DataTable
                    columns={columns}
                    rows={cotizaciones}
                    empty={
                        <EmptyState icon="receipt" title="Aún no hay cotizaciones" action={<Button href={route('admin.cotizaciones.create')} icon="plus">Crear la primera</Button>}>
                            Arma un plan con varios tratamientos y compártelo en PDF o por WhatsApp.
                        </EmptyState>
                    }
                />
            </div>
        </AdminLayout>
    );
}
