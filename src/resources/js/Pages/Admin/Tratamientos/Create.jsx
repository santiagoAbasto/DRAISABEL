import AdminLayout from '@/Layouts/TailAdminLayout';
import { PageHeader } from '@/Components/admin/ui';
import TratamientoForm from './Form';

export default function Create({ categorias }) {
    return (
        <AdminLayout title="Nuevo tratamiento">
            <PageHeader icon="syringe" title="Nuevo tratamiento" back={{ href: route('admin.tratamientos.index'), label: 'Tratamientos' }} />
            <TratamientoForm categorias={categorias} submitLabel="Crear tratamiento" />
        </AdminLayout>
    );
}
