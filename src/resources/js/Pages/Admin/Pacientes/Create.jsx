import AdminLayout from '@/Layouts/TailAdminLayout';
import { PageHeader } from '@/Components/admin/ui';
import PacienteForm from './Form';

export default function Create() {
    return (
        <AdminLayout title="Nueva paciente">
            <PageHeader icon="users" title="Nueva paciente" subtitle="Con nombre y teléfono basta para agendarla; el resto puedes completarlo en la consulta." back={{ href: route('admin.pacientes.index'), label: 'Pacientes' }} />
            <PacienteForm submitLabel="Registrar paciente" />
        </AdminLayout>
    );
}
