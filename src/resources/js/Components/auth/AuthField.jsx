import { useState } from 'react';
import Icon from '@/Components/public/Icon';

/**
 * Campo de formulario premium para autenticación.
 * Etiqueta + input (o select) + error asociado. Los password incluyen
 * botón para mostrar/ocultar. Accesible: label vinculado, aria-invalid,
 * error con id referenciado por aria-describedby.
 */
export default function AuthField({
    id,
    label,
    type = 'text',
    error,
    hint,
    icon,
    as = 'input',
    children,
    className = '',
    ...props
}) {
    const [show, setShow] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (show ? 'text' : 'password') : type;
    const errId = error ? `${id}-error` : undefined;

    const base =
        'w-full rounded-xl bg-ivory/70 text-espresso placeholder:text-ink-muted/70 shadow-well transition-all duration-200 ease-out-quart focus:bg-porcelain focus:outline-none focus:ring-2 focus:shadow-[0_0_0_6px_rgba(200,164,106,0.16)] ' +
        (error ? 'ring-1 ring-[#c2685c]/60 focus:ring-[#c2685c]' : 'focus:ring-gold/80');
    const pad = icon ? 'pl-11 pr-4 py-3' : isPassword ? 'pl-4 pr-11 py-3' : 'px-4 py-3';

    return (
        <div className={className}>
            <label
                htmlFor={id}
                className="mb-1.5 block text-sm font-medium text-espresso"
            >
                {label}
            </label>
            <div className="relative">
                {icon && (
                    <Icon
                        name={icon}
                        className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted"
                    />
                )}

                {as === 'select' ? (
                    <select
                        id={id}
                        aria-invalid={!!error}
                        aria-describedby={errId}
                        className={`${base} ${pad} appearance-none pr-10`}
                        {...props}
                    >
                        {children}
                    </select>
                ) : as === 'textarea' ? (
                    <textarea
                        id={id}
                        rows={3}
                        aria-invalid={!!error}
                        aria-describedby={errId}
                        className={`${base} ${pad} resize-y`}
                        {...props}
                    />
                ) : (
                    <input
                        id={id}
                        type={inputType}
                        aria-invalid={!!error}
                        aria-describedby={errId}
                        className={`${base} ${pad}`}
                        {...props}
                    />
                )}

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-muted transition-colors hover:text-espresso"
                    >
                        <Icon name={show ? 'eye' : 'eye'} className="h-5 w-5" />
                    </button>
                )}

                {as === 'select' && (
                    <Icon
                        name="chevron-down"
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    />
                )}
            </div>

            {hint && !error && <p className="mt-1.5 text-xs text-ink-muted">{hint}</p>}

            {error && (
                <p
                    id={errId}
                    className="mt-1.5 flex items-center gap-1.5 text-sm text-danger"
                >
                    <Icon name="close" className="h-3.5 w-3.5 shrink-0" />
                    {error}
                </p>
            )}
        </div>
    );
}
