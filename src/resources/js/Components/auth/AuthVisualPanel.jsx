import Logo from '@/Components/public/Logo';
import Icon from '@/Components/public/Icon';
import FaceMap from '@/Components/public/FaceMap';

const points = [
    'Evaluación médica previa',
    'Resultados naturales y seguros',
    'Acompañamiento antes, durante y después',
];

/**
 * Lado visual de las pantallas de autenticación.
 * Superficie oscura con brillo superior, el mapa facial en línea dorada y el claim de marca.
 */
export default function AuthVisualPanel() {
    return (
        <div className="porcelain-dark relative hidden h-screen sticky top-0 flex-col overflow-hidden p-10 xl:p-12 text-ivory lg:flex">
            {/* glows de fondo */}
            <div className="halo-skin pointer-events-none absolute -left-24 top-0 h-[34rem] w-[34rem] opacity-25" />
            <div className="halo-skin pointer-events-none absolute -bottom-32 -right-20 h-[28rem] w-[28rem] opacity-20" />

            <div className="relative">
                <Logo variant="full" tone="light" className="w-52" />
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center py-4">
                <FaceMap dark interactive={false} className="h-full max-h-[19rem] w-full" />
            </div>

            <div className="relative">
                <p className="font-display text-[2.7rem] font-medium leading-[1.08]">
                    Belleza natural
                    <br />
                    con respaldo médico
                </p>
                <p className="mt-5 max-w-sm leading-relaxed text-ivory/65">
                    Tu espacio personal para acompañarte antes, durante y después
                    de cada tratamiento.
                </p>

                <ul className="mt-8 space-y-3">
                    {points.map((p) => (
                        <li key={p} className="flex items-center gap-3 text-ivory/85">
                            <span className="medallion-dark grid h-8 w-8 shrink-0 place-items-center rounded-full">
                                <Icon name="check" className="h-4 w-4" />
                            </span>
                            {p}
                        </li>
                    ))}
                </ul>
            </div>

            <p className="relative mt-8 max-w-sm text-xs leading-relaxed text-ivory/40">
                Los resultados pueden variar según cada paciente. Todo tratamiento
                requiere evaluación médica previa.
            </p>
        </div>
    );
}
