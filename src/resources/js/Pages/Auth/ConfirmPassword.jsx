import { Head, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import AuthField from '@/Components/auth/AuthField';
import Button from '@/Components/public/Button';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.confirm'), { onFinish: () => reset('password') });
    };

    return (
        <AuthLayout title="Confirma que eres tú" subtitle="Es una zona protegida: escribe tu contraseña para seguir.">
            <Head title="Confirmar contraseña" />
            <form onSubmit={submit} className="space-y-5">
                <AuthField
                    id="password"
                    label="Contraseña"
                    type="password"
                    name="password"
                    value={data.password}
                    error={errors.password}
                    autoComplete="current-password"
                    autoFocus
                    onChange={(e) => setData('password', e.target.value)}
                />
                <Button type="submit" size="lg" className="w-full" disabled={processing} iconRight={processing ? undefined : 'arrow-right'}>
                    {processing ? 'Confirmando…' : 'Confirmar'}
                </Button>
            </form>
        </AuthLayout>
    );
}
