import AdminLayout from '@/Layouts/TailAdminLayout';
import { PageHeader } from '@/Components/admin/ui';
import PacienteForm from './Form';

export default function Edit({ paciente }) {
    return (
        <AdminLayout title={`Editar · ${paciente.nombre_completo}`}>
            <PageHeader icon="pencil" title="Editar ficha" subtitle={paciente.nombre_completo} back={{ href: route('admin.pacientes.show', paciente.id), label: 'Volver a la ficha' }} />
            <PacienteForm paciente={paciente} submitLabel="Guardar cambios" />
        </AdminLayout>
    );
}
