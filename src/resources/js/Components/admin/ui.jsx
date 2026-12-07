import { Link } from '@inertiajs/react';
import Icon from '@/Components/public/Icon';
import Medallion from '@/Components/public/Medallion';

export { default as Field } from '@/Components/auth/AuthField';

/** Encabezado de cada pantalla: título, contexto y acciones (se apilan en móvil). */
export function PageHeader({ title, subtitle, icon, actions, back }) {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
                {icon && <Medallion icon={icon} size="md" className="hidden sm:grid" />}
                <div className="min-w-0">
                    {back && (
                        <Link href={back.href} className="mb-1 inline-flex items-center gap-1 text-sm text-ink-muted hover:text-espresso">
                            <Icon name="arrow-right" className="h-3.5 w-3.5 rotate-180" />
                            {back.label}
                        </Link>
                    )}
                    <h1 className="font-display text-[2rem] font-medium leading-tight text-espresso sm:text-[2.4rem]">{title}</h1>
                    {subtitle && <p className="mt-1 text-sm text-ink-muted sm:text-[0.95rem]">{subtitle}</p>}
                </div>
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}

/** Superficie de porcelana con encabezado opcional. */
export function Panel({ title, description, actions, children, className = '', bodyClass = 'p-5 sm:p-6' }) {
    return (
        <section className={`porcelain rounded-[1.5rem] ${className}`}>
            {(title || actions) && (
                <header className="flex flex-wrap items-start justify-between gap-3 border-b border-cocoa/10 px-5 py-4 sm:px-6">
                    <div>
                        {title && <h2 className="font-display text-xl font-medium text-espresso">{title}</h2>}
                        {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
                    </div>
                    {actions}
                </header>
            )}
            <div className={bodyClass}>{children}</div>
        </section>
    );
}

/** Botón o enlace con el sistema de botones convexos. */
export function Button({ href, variant = 'primary', icon, children, className = '', ...props }) {
    const cls = `btn-${variant} inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-all disabled:opacity-60 ${className}`;
    const inner = (
        <>
            {icon && <Icon name={icon} className="h-4 w-4" />}
            {children}
        </>
    );
    return href ? (
        <Link href={href} className={cls} {...props}>{inner}</Link>
    ) : (
        <button type="button" className={cls} {...props}>{inner}</button>
    );
}

const tones = {
    gold: 'bg-gold/20 text-espresso',
    sage: 'bg-sage/40 text-espresso',
    mist: 'bg-mist text-ink-soft',
    blush: 'bg-blush text-cocoa',
    muted: 'bg-mist text-ink-muted line-through',
};

export function Badge({ tone = 'mist', children, className = '' }) {
    return (
        <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]} ${className}`}>
            {children}
        </span>
    );
}

/** «¿Qué hago ahora?»: el próximo paso concreto según el estado de la pantalla. */
export function NextStep({ title = '¿Qué hago ahora?', children, href, cta, icon = 'spark', className = '' }) {
    return (
        <div role="note" className={`flex flex-col gap-3 rounded-[1.25rem] bg-gradient-to-br from-champagne/50 to-blush/40 p-4 shadow-well sm:flex-row sm:items-center sm:p-5 ${className}`}>
            <Medallion icon={icon} size="sm" />
            <div className="flex-1 text-sm text-ink-soft">
                <p className="font-medium text-espresso">{title}</p>
                <div className="mt-0.5">{children}</div>
            </div>
            {href && cta && (
                // Las anclas (#…) se desplazan en la misma página; el resto es una visita de Inertia.
                (href.startsWith('#') ? (
                    <a href={href} className="btn-secondary inline-flex shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm font-medium">
                        {cta}
                    </a>
                ) : (
                    <Link href={href} className="btn-secondary inline-flex shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm font-medium">
                        {cta}
                    </Link>
                ))
            )}
        </div>
    );
}

export function EmptyState({ icon = 'spark', title, children, action }) {
    return (
        <div className="flex flex-col items-center px-6 py-12 text-center">
            <Medallion icon={icon} size="lg" />
            <p className="mt-4 font-display text-xl text-espresso">{title}</p>
            {children && <p className="mt-1 max-w-sm text-sm text-ink-muted">{children}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

/**
 * Tabla desde 1280 px; tarjetas apiladas en celular y tablet.
 * columns: { key, label, render?(row), primary?, actions?, className? }
 */
export function DataTable({ columns, rows, rowKey = 'id', rowClass, empty }) {
    if (!rows.length) return empty;
    const cell = (c, r) => (c.render ? c.render(r) : r[c.key] ?? '—');
    const primary = columns.filter((c) => c.primary);
    const actions = columns.filter((c) => c.actions);
    const rest = columns.filter((c) => !c.primary && !c.actions);

    return (
        <>
            <div className="hidden overflow-x-auto xl:block">
                <table className="min-w-full text-sm">
                    <thead>
                        <tr className="border-b border-cocoa/10 text-left text-ink-muted">
                            {columns.map((c) => (
                                <th key={c.key} className={`px-5 py-3 font-medium ${c.actions ? 'text-right' : ''}`}>
                                    {c.actions ? <span className="sr-only">{c.label}</span> : c.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-cocoa/10">
                        {rows.map((r) => (
                            <tr key={r[rowKey]} className={`transition-colors hover:bg-champagne/15 ${rowClass?.(r) ?? ''}`}>
                                {columns.map((c) => (
                                    <td key={c.key} className={`px-5 py-3.5 align-middle ${c.actions ? 'text-right' : 'text-ink-soft'} ${c.className ?? ''}`}>
                                        {cell(c, r)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <ul className="divide-y divide-cocoa/10 xl:hidden">
                {rows.map((r) => (
                    <li key={r[rowKey]} className={`px-5 py-4 ${rowClass?.(r) ?? ''}`}>
                        {primary.map((c) => (
                            <div key={c.key} className="text-espresso">{cell(c, r)}</div>
                        ))}
                        <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3 lg:grid-cols-4">
                            {rest.map((c) => (
                                <div key={c.key} className="min-w-0">
                                    <dt className="text-xs text-ink-muted">{c.label}</dt>
                                    <dd className="mt-0.5 break-words text-ink-soft">{cell(c, r)}</dd>
                                </div>
                            ))}
                        </dl>
                        {actions.map((c) => (
                            <div key={c.key} className="mt-3 flex flex-wrap justify-end gap-2">{cell(c, r)}</div>
                        ))}
                    </li>
                ))}
            </ul>
        </>
    );
}

/** Control segmentado: riel hundido con la opción activa en relieve. */
export function Segmented({ label, ariaLabel, value, onChange, options }) {
    return (
        <div>
            {label && <p className="mb-1.5 text-sm font-medium text-espresso">{label}</p>}
            <div role="radiogroup" aria-label={label || ariaLabel} className="inline-flex flex-wrap gap-1 rounded-full bg-mist/70 p-1 shadow-well">
                {options.map((o) => (
                    <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={value === o.value}
                        onClick={() => onChange(o.value)}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                            value === o.value ? 'btn-primary' : 'text-ink-soft hover:text-espresso'
                        }`}
                    >
                        {o.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

/** Acción discreta de fila (editar, eliminar). */
export function RowAction({ href, onClick, icon, label, danger = false }) {
    // En tabla (xl+) solo el icono, con tooltip; en las tarjetas del celular, icono y texto.
    const cls = `inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm transition-colors xl:w-9 xl:justify-center xl:px-0 ${
        danger ? 'text-[#b4493d] hover:bg-[#b4493d]/10' : 'text-cocoa hover:bg-champagne/40 hover:text-espresso'
    }`;
    const inner = (
        <>
            <Icon name={icon} className="h-4 w-4" />
            <span className="xl:sr-only">{label}</span>
        </>
    );
    return href ? (
        <Link href={href} className={cls} title={label}>{inner}</Link>
    ) : (
        <button type="button" onClick={onClick} className={cls} title={label}>{inner}</button>
    );
}

export const sedes = { cochabamba: 'Cochabamba', iquique: 'Iquique' };

export const bs = (n) => `Bs ${Number(n ?? 0).toLocaleString('es-BO', { maximumFractionDigits: 2 })}`;

/** citas.fecha_hora llega sin zona (hora local de la sede): se formatea tal cual. */
export const fechaHora = (s, opts = {}) =>
    s ? new Date(s).toLocaleString('es', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', ...opts }) : '—';

export const fecha = (s) =>
    s ? new Date(`${String(s).slice(0, 10)}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
