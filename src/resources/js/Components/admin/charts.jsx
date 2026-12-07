/**
 * Gráficos del panel, sin librerías: una sola serie en cocoa, ejes recesivos,
 * tooltip al pasar o enfocar cada barra y una tabla oculta para lectores de pantalla.
 */

const corta = (f) => new Date(`${f}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '');

/** Columnas por semana (la última es la actual). */
export function WeeklyBars({ data, unidad = ['cita', 'citas'] }) {
    const max = Math.max(...data.map((d) => d.value), 0);
    const tope = Math.max(max, 4);
    const n = (v) => `${v} ${v === 1 ? unidad[0] : unidad[1]}`;

    return (
        <figure>
            <div className="relative h-44 pl-7">
                {/* Rejilla: tope y mitad, muy tenue */}
                {[1, 0.5].map((f) => (
                    <div key={f} className="absolute inset-x-0 border-t border-dashed border-cocoa/10" style={{ bottom: `calc(${f * 100}% - 1px)` }}>
                        <span className="absolute -top-2.5 left-0 text-[0.7rem] tabular-nums text-ink-muted">{Math.round(tope * f)}</span>
                    </div>
                ))}
                <div className="absolute inset-x-0 bottom-0 border-t border-cocoa/20" />

                <div className="relative flex h-full items-end gap-1.5 pl-1 sm:gap-2">
                    {data.map((d, i) => {
                        const actual = i === data.length - 1;
                        return (
                            <div key={d.key} tabIndex={0} aria-label={`${d.label}: ${n(d.value)}`} className="group relative flex h-full flex-1 items-end outline-none">
                                <div
                                    className={`w-full rounded-t-[4px] transition-colors ${actual ? 'bg-gold' : 'bg-cocoa/80 group-hover:bg-cocoa group-focus-visible:bg-cocoa'}`}
                                    style={{ height: d.value ? `${(d.value / tope) * 100}%` : '2px', opacity: d.value ? 1 : 0.35 }}
                                />
                                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-espresso px-3 py-1.5 text-xs text-ivory opacity-0 shadow-lift transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                                    <span className="block text-ivory/70">{d.label}</span>
                                    <span className="font-medium tabular-nums">{n(d.value)}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className="mt-2 flex gap-1.5 pl-8 text-[0.7rem] text-ink-muted sm:gap-2">
                {data.map((d, i) => (
                    <span key={d.key} className={`flex-1 text-center ${i % 2 && i !== data.length - 1 ? 'invisible sm:visible' : ''}`}>
                        {i === data.length - 1 ? 'Esta' : d.short}
                    </span>
                ))}
            </div>
            <table className="sr-only">
                <caption>Citas por semana</caption>
                <tbody>
                    {data.map((d) => (
                        <tr key={d.key}><th scope="row">{d.label}</th><td>{d.value}</td></tr>
                    ))}
                </tbody>
            </table>
        </figure>
    );
}

export const semanasAData = (semanas) =>
    semanas.map((s) => ({ key: s.semana, value: s.citas, short: corta(s.semana), label: `Semana del ${corta(s.semana)}` }));

/** Ranking horizontal: etiqueta, barra sobre riel hundido y valor. */
export function RankBars({ data }) {
    const max = Math.max(...data.map((d) => d.value), 1);
    return (
        <ol className="space-y-3.5">
            {data.map((d) => (
                <li key={d.label}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                        <span className="truncate text-espresso">{d.label}</span>
                        <span className="shrink-0 tabular-nums text-ink-muted">{d.value}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-mist/80 shadow-well">
                        <div className="h-full rounded-full bg-gradient-to-r from-cocoa/80 to-cocoa" style={{ width: `${(d.value / max) * 100}%` }} />
                    </div>
                </li>
            ))}
        </ol>
    );
}
