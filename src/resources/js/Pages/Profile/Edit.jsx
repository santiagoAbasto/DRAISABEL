import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import PublicLayout from '@/Layouts/PublicLayout';
import Modal from '@/Components/Modal';
import Icon from '@/Components/public/Icon';
import { Button, Field, PageHeader, Panel } from '@/Components/admin/ui';

/** Mi cuenta: nombre, correo y contraseña. La Dra. la ve dentro del panel; la paciente, en el sitio. */
export default function Edit() {
    const { auth } = usePage().props;
    const admin = auth.user.role === 'admin';

    const secciones = (
        <div className="space-y-6">
            <Datos user={auth.user} />
            <Clave admin={admin} />
            {/* La cuenta de la Dra. no se borra desde aquí: se quedaría sin panel. */}
            {!admin && <Borrar />}
        </div>
    );

    if (admin) {
        return (
            <AdminLayout title="Mi cuenta">
                <PageHeader icon="users" title="Mi cuenta" subtitle="Tu nombre, el correo con que entras y tu contraseña." />
                <div className="max-w-3xl">{secciones}</div>
            </AdminLayout>
        );
    }

    return (
        <PublicLayout auth={auth}>
            <Head title="Mi cuenta" />
            <section className="paper-grain pb-20 pt-28 sm:pb-28 sm:pt-36">
                <div className="mx-auto max-w-3xl px-5 sm:px-8">
                    <Link href={route('cliente.dashboard')} className="mb-4 inline-flex items-center gap-1.5 text-sm text-cocoa hover:text-espresso">
                        <Icon name="chevron-down" className="h-4 w-4 rotate-90" />
                        Mi espacio
                    </Link>
                    <h1 className="mb-8 font-display text-[2.4rem] font-medium leading-tight text-espresso sm:text-[3rem]">Mi cuenta</h1>
                    {secciones}
                </div>
            </section>
        </PublicLayout>
    );
}

function Guardado({ visible, children = 'Guardado' }) {
    return (
        <span aria-live="polite" className={`inline-flex items-center gap-1.5 text-sm text-ink-muted transition-opacity ${visible ? 'opacity-100' : 'opacity-0'}`}>
            <Icon name="check" className="h-4 w-4" />
            {children}
        </span>
    );
}

function Datos({ user }) {
    const form = useForm({ name: user.name, email: user.email });
    const enviar = (e) => {
        e.preventDefault();
        form.patch(route('profile.update'), { preserveScroll: true });
    };

    return (
        <Panel title="Tus datos" description="Con este correo entras a tu cuenta.">
            <form onSubmit={enviar} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="name" label="Nombre" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} error={form.errors.name} autoComplete="name" required />
                    <Field id="email" label="Correo" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} error={form.errors.email} autoComplete="username" required />
                </div>
                <div className="flex items-center justify-end gap-4">
                    <Guardado visible={form.recentlySuccessful} />
                    <Button type="submit" icon="check" disabled={form.processing || !form.isDirty}>Guardar datos</Button>
                </div>
            </form>
        </Panel>
    );
}

function Clave({ admin }) {
    const form = useForm({ current_password: '', password: '', password_confirmation: '' });
    const enviar = (e) => {
        e.preventDefault();
        form.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => form.reset(),
            onError: (err) => form.reset(...(err.current_password ? ['current_password'] : ['password', 'password_confirmation'])),
        });
    };

    return (
        <Panel
            title="Contraseña"
            description={admin ? 'Usa una contraseña larga que no uses en otros sitios: protege los datos de tus pacientes.' : 'Usa una contraseña larga que no uses en otros sitios.'}
        >
            <form onSubmit={enviar} className="space-y-5">
                <Field id="current_password" label="Contraseña actual" type="password" value={form.data.current_password} onChange={(e) => form.setData('current_password', e.target.value)} error={form.errors.current_password} autoComplete="current-password" required />
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="password" label="Nueva contraseña" type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} error={form.errors.password} hint="Mínimo 8 caracteres." autoComplete="new-password" required />
                    <Field id="password_confirmation" label="Repite la nueva" type="password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} error={form.errors.password_confirmation} autoComplete="new-password" required />
                </div>
                <div className="flex items-center justify-end gap-4">
                    <Guardado visible={form.recentlySuccessful}>Contraseña cambiada</Guardado>
                    <Button type="submit" icon="check" disabled={form.processing}>Cambiar contraseña</Button>
                </div>
            </form>
        </Panel>
    );
}

function Borrar() {
    const [abierto, setAbierto] = useState(false);
    const form = useForm({ password: '' });
    const cerrar = () => {
        setAbierto(false);
        form.reset();
        form.clearErrors();
    };
    const borrar = (e) => {
        e.preventDefault();
        form.delete(route('profile.destroy'), { preserveScroll: true, onFinish: () => form.reset() });
    };

    return (
        <Panel title="Borrar mi cuenta" description="Se borran tu acceso y tus datos de esta cuenta. No se puede deshacer.">
            <div className="flex justify-end">
                <button type="button" onClick={() => setAbierto(true)} className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-danger ring-1 ring-danger/30 hover:bg-danger/10">
                    <Icon name="trash" className="h-4 w-4" />
                    Borrar mi cuenta
                </button>
            </div>

            <Modal show={abierto} onClose={cerrar} maxWidth="md">
                <form onSubmit={borrar} className="space-y-5 p-6 sm:p-7">
                    <div>
                        <h2 className="font-display text-2xl font-medium text-espresso">¿Borrar tu cuenta?</h2>
                        <p className="mt-1 text-sm text-ink-muted">Escribe tu contraseña para confirmar. Tus citas ya agendadas siguen en la agenda de la Dra.</p>
                    </div>
                    <Field id="borrar_password" label="Contraseña" type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} error={form.errors.password} autoComplete="current-password" required />
                    <div className="flex flex-wrap justify-end gap-3">
                        <Button type="button" variant="secondary" onClick={cerrar}>No, volver</Button>
                        <button type="submit" disabled={form.processing} className="inline-flex items-center gap-2 rounded-full bg-danger px-4 py-2.5 text-sm font-medium text-white hover:bg-danger/90 disabled:opacity-60">
                            Sí, borrar mi cuenta
                        </button>
                    </div>
                </form>
            </Modal>
        </Panel>
    );
}
