import AdminLayout from '@/Layouts/TailAdminLayout';
import { PageHeader } from '@/Components/admin/ui';
import TratamientoForm from './Form';

export default function Edit({ tratamiento, categorias }) {
    return (
        <AdminLayout title={`Editar · ${tratamiento.nombre}`}>
            <PageHeader icon="pencil" title="Editar tratamiento" subtitle={tratamiento.nombre} back={{ href: route('admin.tratamientos.index'), label: 'Tratamientos' }} />
            <TratamientoForm tratamiento={tratamiento} categorias={categorias} submitLabel="Guardar cambios" />
        </AdminLayout>
    );
}
