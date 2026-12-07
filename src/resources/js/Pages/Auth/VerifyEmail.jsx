import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import Button from '@/Components/public/Button';
import Icon from '@/Components/public/Icon';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <AuthLayout title="Confirma tu correo" subtitle="Te enviamos un enlace al registrarte. Ábrelo para confirmar que el correo es tuyo.">
            <Head title="Confirmar correo" />
            {status === 'verification-link-sent' && (
                <p className="mb-5 flex items-center gap-2 rounded-2xl bg-sage/25 px-4 py-3 text-sm text-espresso">
                    <Icon name="check" className="h-4 w-4 shrink-0" />
                    Te enviamos un enlace nuevo al correo con que te registraste.
                </p>
            )}
            <form onSubmit={submit} className="space-y-5">
                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                    {processing ? 'Enviando…' : 'Enviar el enlace de nuevo'}
                </Button>
                <p className="text-center text-sm text-ink-soft">
                    <Link href={route('logout')} method="post" as="button" className="font-medium text-cocoa transition-colors hover:text-espresso">
                        Cerrar sesión
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
