import { useEffect, useMemo, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import Icon from '@/Components/public/Icon';

const acciones = [
    { label: 'Nueva cita', icon: 'plus', route: 'admin.citas.create' },
    { label: 'Nueva paciente', icon: 'users', route: 'admin.pacientes.create' },
    { label: 'Registrar sesión', icon: 'notebook', route: 'admin.sesiones.create' },
    { label: 'Nueva cotización', icon: 'receipt', route: 'admin.cotizaciones.create' },
    { label: 'Citas por confirmar', icon: 'calendar', route: 'admin.citas.index', params: { vista: 'pendientes' } },
    { label: 'Calendario', icon: 'grid', route: 'admin.citas.calendario' },
    { label: 'Horarios y viajes', icon: 'clock', route: 'admin.agenda.index' },
    { label: 'Tratamientos y precios', icon: 'syringe', route: 'admin.tratamientos.index' },
];

const sinTildes = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Búsqueda rápida (Ctrl/⌘ + K): pacientes, tratamientos y acciones del panel. */
export default function CommandPalette({ open, onClose }) {
    const [q, setQ] = useState('');
    const [res, setRes] = useState({ pacientes: [], tratamientos: [] });
    const [cargando, setCargando] = useState(false);
    const [activo, setActivo] = useState(0);
    const input = useRef(null);
    const lista = useRef(null);

    useEffect(() => {
        if (!open) return;
        setQ('');
        setActivo(0);
        setRes({ pacientes: [], tratamientos: [] });
        requestAnimationFrame(() => input.current?.focus());
    }, [open]);

    useEffect(() => {
        if (q.trim().length < 2) return setRes({ pacientes: [], tratamientos: [] });
        const ctrl = new AbortController();
        setCargando(true);
        const t = setTimeout(() => {
            fetch(route('admin.buscar', { q }), { headers: { Accept: 'application/json' }, signal: ctrl.signal })
                .then((r) => (r.ok ? r.json() : { pacientes: [], tratamientos: [] }))
                .then(setRes)
                .catch(() => {})
                .finally(() => setCargando(false));
        }, 180);
        return () => {
            clearTimeout(t);
            ctrl.abort();
        };
    }, [q]);

    const items = useMemo(() => {
        const n = sinTildes(q.trim());
        const acc = acciones
            .filter((a) => route().has(a.route) && (!n || sinTildes(a.label).includes(n)))
            .map((a) => ({ group: 'Acciones', key: a.label, label: a.label, icon: a.icon, href: route(a.route, a.params) }));
        return [
            ...res.pacientes.map((p) => ({
                group: 'Pacientes', key: `p${p.id}`, label: p.nombre_completo, hint: p.telefono, icon: 'users',
                href: route('admin.pacientes.show', p.id),
            })),
            ...res.tratamientos.map((t) => ({
                group: 'Tratamientos', key: `t${t.id}`, label: t.nombre, hint: t.categoria, icon: 'syringe',
                href: route('admin.tratamientos.edit', t.id),
            })),
            ...acc,
        ];
    }, [q, res]);

    useEffect(() => setActivo(0), [items.length]);
    useEffect(() => {
        lista.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    }, [activo]);

    if (!open) return null;

    const ir = (it) => {
        onClose();
        router.visit(it.href);
    };
    const onKey = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActivo((a) => Math.min(a + 1, items.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActivo((a) => Math.max(a - 1, 0));
        } else if (e.key === 'Enter' && items[activo]) {
            e.preventDefault();
            ir(items[activo]);
        } else if (e.key === 'Escape') {
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-[12vh] sm:px-6">
            <div className="absolute inset-0 bg-espresso/40 dark:bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div role="dialog" aria-modal="true" aria-label="Búsqueda rápida" className="porcelain relative w-full max-w-xl overflow-hidden rounded-[1.5rem]">
                <div className="flex items-center gap-3 border-b border-cocoa/10 px-5">
                    <Icon name="search" className="h-5 w-5 shrink-0 text-ink-muted" />
                    <input
                        ref={input}
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        onKeyDown={onKey}
                        role="combobox"
                        aria-expanded="true"
                        aria-controls="cmdk-lista"
                        aria-activedescendant={items[activo] ? `cmdk-${items[activo].key}` : undefined}
                        placeholder="Busca una paciente, un tratamiento o una acción"
                        className="h-14 flex-1 border-0 bg-transparent px-0 text-[0.95rem] text-espresso placeholder:text-ink-muted/80 focus:ring-0"
                    />
                    {cargando && <span className="h-4 w-4 animate-spin rounded-full border-2 border-cocoa/20 border-t-cocoa" aria-hidden="true" />}
                    <kbd className="hidden rounded-md bg-mist px-1.5 py-0.5 text-[0.7rem] text-ink-muted shadow-well sm:block">Esc</kbd>
                </div>

                <ul id="cmdk-lista" ref={lista} role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
                    {items.map((it, i) => (
                        <li key={it.key} role="presentation">
                            {(i === 0 || items[i - 1].group !== it.group) && (
                                <p className="px-3 pb-1 pt-3 text-xs font-medium text-ink-muted">{it.group}</p>
                            )}
                            <button
                                id={`cmdk-${it.key}`}
                                type="button"
                                role="option"
                                aria-selected={i === activo}
                                onMouseMove={() => setActivo(i)}
                                onClick={() => ir(it)}
                                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${
                                    i === activo ? 'bg-champagne/45 text-espresso' : 'text-ink-soft'
                                }`}
                            >
                                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${i === activo ? 'medallion' : 'bg-mist/70'}`}>
                                    <Icon name={it.icon} className="h-4 w-4" />
                                </span>
                                <span className="flex-1 truncate">{it.label}</span>
                                {it.hint && <span className="truncate text-xs text-ink-muted">{it.hint}</span>}
                            </button>
                        </li>
                    ))}
                    {!items.length && (
                        <li className="px-3 py-8 text-center text-sm text-ink-muted">
                            {cargando ? 'Buscando…' : `Sin resultados para «${q}». Prueba con el apellido o el teléfono.`}
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
}
