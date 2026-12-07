import { useEffect, useLayoutEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Icon from '@/Components/public/Icon';
import Logo from '@/Components/public/Logo';
import CommandPalette from '@/Components/admin/CommandPalette';

const nav = [
    // Primero la web (CMS); después, el panel de la Dra.
    { label: 'Sitio web', items: [{ label: 'Contenido del sitio', icon: 'layers', route: 'admin.sitio.index' }] },
    { label: 'Panel de la Dra.', items: [{ label: 'Inicio', icon: 'home', route: 'admin.dashboard', exact: true }] },
    {
        label: 'Agenda',
        items: [
            { label: 'Citas', icon: 'calendar', route: 'admin.citas.index', badge: 'pendientes' },
            { label: 'Calendario', icon: 'grid', route: 'admin.citas.calendario' },
            { label: 'Horarios y viajes', icon: 'clock', route: 'admin.agenda.index' },
        ],
    },
    {
        label: 'Pacientes',
        items: [
            { label: 'Pacientes', icon: 'users', route: 'admin.pacientes.index' },
            { label: 'Sesiones', icon: 'notebook', route: 'admin.sesiones.index' },
            { label: 'Cotizaciones', icon: 'receipt', route: 'admin.cotizaciones.index' },
        ],
    },
    { label: 'Catálogo', items: [{ label: 'Tratamientos', icon: 'syringe', route: 'admin.tratamientos.index' }] },
];

// Tema del panel: lo elegido por la Dra. o, si nunca eligió, el del sistema.
// app.blade.php aplica lo mismo antes de pintar, para que no haya destello claro.
const TEMA = 'panel-tema';
const temaOscuro = () => {
    try {
        const t = localStorage.getItem(TEMA);
        return t ? t === 'oscuro' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
        return false;
    }
};

const initials = (name = '') =>
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function Sidebar({ path, pendientes, user, onClose }) {
    const isActive = (it) => {
        if (!route().has(it.route)) return false;
        const href = route(it.route, undefined, false);
        return it.exact ? path === href : path === href || path.startsWith(`${href}/`);
    };

    return (
        <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-6 pb-5 pt-6">
                <Link href={route('admin.dashboard')} aria-label="Inicio del panel">
                    <Logo variant="horizontal" tone="light" className="h-9 w-auto" />
                </Link>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar menú"
                        className="grid h-10 w-10 place-items-center rounded-full text-ivory/80 hover:bg-white/10 hover:text-ivory"
                    >
                        <Icon name="close" className="h-5 w-5" />
                    </button>
                )}
            </div>

            <nav aria-label="Panel" className="flex-1 space-y-5 overflow-y-auto px-4 pb-6">
                {nav.map((group, gi) => (
                    <div key={gi}>
                        {group.label && <p className="mb-2 px-3 text-xs font-medium text-gold/80">{group.label}</p>}
                        <ul className="space-y-0.5">
                            {group.items.filter((it) => route().has(it.route)).map((it) => {
                                const active = isActive(it);
                                const count = it.badge === 'pendientes' ? pendientes : 0;
                                return (
                                    <li key={it.route}>
                                        <Link
                                            href={route(it.route)}
                                            aria-current={active ? 'page' : undefined}
                                            className={`group flex items-center gap-3 rounded-2xl px-3 py-1.5 text-[0.95rem] transition-all ${
                                                active
                                                    ? 'bg-gradient-to-b from-white/[0.14] to-white/[0.06] text-ivory shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                                                    : 'text-ivory/70 hover:bg-white/[0.06] hover:text-ivory'
                                            }`}
                                        >
                                            <span
                                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                                                    active ? 'medallion-dark' : 'text-ivory/60 group-hover:text-gold'
                                                }`}
                                            >
                                                <Icon name={it.icon} className="h-[1.15rem] w-[1.15rem]" />
                                            </span>
                                            <span className="flex-1">{it.label}</span>
                                            {count > 0 && (
                                                <span
                                                    className="btn-gold min-w-[1.6rem] rounded-full px-2 py-0.5 text-center text-xs font-semibold tabular-nums"
                                                    aria-label={`${count} por confirmar`}
                                                >
                                                    {count}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="space-y-3 border-t border-white/10 p-4">
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-2xl px-3 py-2 text-sm text-ivory/70 hover:bg-white/[0.06] hover:text-ivory"
                >
                    <Icon name="external" className="h-4 w-4" />
                    Ver el sitio web
                </a>
                <div className="flex items-center gap-3 rounded-2xl bg-white/[0.05] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                    <span className="medallion-dark grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold">
                        {initials(user?.name)}
                    </span>
                    <Link href={route('profile.edit')} onClick={onClose} title="Mi cuenta" className="min-w-0 flex-1 rounded-lg hover:opacity-80">
                        <p className="truncate text-sm font-medium text-ivory">{user?.name}</p>
                        <p className="truncate text-xs text-ivory/55">Mi cuenta · cambiar contraseña</p>
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post(route('logout'))}
                        aria-label="Cerrar sesión"
                        title="Cerrar sesión"
                        className="grid h-9 w-9 place-items-center rounded-full text-ivory/70 hover:bg-white/10 hover:text-ivory"
                    >
                        <Icon name="logout" className="h-[1.1rem] w-[1.1rem]" />
                    </button>
                </div>
            </div>
        </div>
    );
}

/** Aviso flotante para los mensajes de éxito del servidor. */
function Toast({ flash }) {
    const [shown, setShown] = useState(null);
    // Depende del objeto flash (nuevo en cada respuesta) para repetir avisos iguales.
    useEffect(() => {
        const msg = flash?.error ? { text: flash.error, error: true } : flash?.success ? { text: flash.success } : null;
        if (!msg) return;
        setShown(msg);
        const t = setTimeout(() => setShown(null), msg.error ? 8000 : 4500);
        return () => clearTimeout(t);
    }, [flash]);

    if (!shown) return null;
    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 sm:bottom-auto sm:left-auto sm:right-6 sm:top-6 sm:justify-end">
            <div
                role={shown.error ? 'alert' : 'status'}
                className="porcelain animate-swap-in pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl py-3 pl-3 pr-2"
            >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-espresso ${shown.error ? 'bg-blush text-danger' : 'bg-sage/50'}`}>
                    <Icon name={shown.error ? 'info' : 'check'} className="h-4 w-4" />
                </span>
                <p className="text-sm text-espresso">{shown.text}</p>
                <button
                    type="button"
                    onClick={() => setShown(null)}
                    aria-label="Cerrar aviso"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-muted hover:text-espresso"
                >
                    <Icon name="close" className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}

export default function AdminLayout({ title, children }) {
    const { auth, flash, pendientes } = usePage().props;
    const url = usePage().url;
    const path = url.split('?')[0];
    const [open, setOpen] = useState(false);

    useEffect(() => setOpen(false), [url]);

    const [buscar, setBuscar] = useState(false);
    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setBuscar((b) => !b);
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);
    const atajo = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open]);

    const [oscuro, setOscuro] = useState(temaOscuro);
    // Antes de pintar; al salir del panel (cerrar sesión) el sitio público vuelve a claro.
    useLayoutEffect(() => {
        const html = document.documentElement;
        const meta = document.querySelector('meta[name="theme-color"]');
        html.classList.toggle('dark', oscuro);
        meta?.setAttribute('content', oscuro ? '#17110F' : '#FAF7F2');
        return () => {
            html.classList.remove('dark');
            meta?.setAttribute('content', '#FAF7F2');
        };
    }, [oscuro]);
    const cambiarTema = () => {
        setOscuro(!oscuro);
        try {
            localStorage.setItem(TEMA, oscuro ? 'claro' : 'oscuro');
        } catch {}
    };

    const sidebarProps = { path, pendientes, user: auth?.user };

    return (
        <div className="min-h-screen bg-ivory text-espresso">
            <Head title={title ? `${title} · Panel` : 'Panel'} />

            {/* Escritorio: barra fija */}
            <aside className="porcelain-dark fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">
                <Sidebar {...sidebarProps} />
            </aside>

            {/* Móvil y tablet: cajón */}
            <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
                <div
                    onClick={() => setOpen(false)}
                    className={`absolute inset-0 bg-espresso/40 dark:bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
                />
                <aside
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menú del panel"
                    className={`porcelain-dark absolute inset-y-0 left-0 w-[19rem] max-w-[86vw] transition-transform duration-300 ease-out-quart ${
                        open ? 'translate-x-0' : '-translate-x-full'
                    }`}
                >
                    {open && <Sidebar {...sidebarProps} onClose={() => setOpen(false)} />}
                </aside>
            </div>

            <div className="lg:pl-72">
                <header className="sticky top-0 z-30 border-b border-cocoa/10 bg-ivory/85 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-3 px-4 sm:px-6 lg:px-10">
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-label="Abrir menú"
                            aria-expanded={open}
                            className="btn-secondary relative grid h-10 w-10 place-items-center rounded-full lg:hidden"
                        >
                            <Icon name="menu" className="h-5 w-5" />
                            {pendientes > 0 && <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-ivory" />}
                        </button>
                        <Link href={route('admin.dashboard')} className="hidden shrink-0 sm:block lg:hidden" aria-label="Inicio del panel">
                            <Logo variant="mark" tone={oscuro ? 'light' : 'dark'} className="h-8 w-auto" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setBuscar(true)}
                            className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-mist/60 px-3.5 text-left text-sm text-ink-muted shadow-well transition-colors hover:bg-mist sm:max-w-sm"
                        >
                            <Icon name="search" className="h-4 w-4 shrink-0" />
                            <span className="flex-1 truncate">Buscar paciente o acción</span>
                            <kbd className="hidden rounded-md bg-porcelain/80 px-1.5 py-0.5 text-[0.7rem] shadow-sm sm:block">{atajo}</kbd>
                        </button>
                        <div className="ml-auto flex shrink-0 items-center gap-2">
                            {pendientes > 0 && (
                                <Link
                                    href={route('admin.citas.index', { vista: 'pendientes' })}
                                    className="hidden items-center gap-2 rounded-full bg-gold/15 px-3 py-2 text-sm text-espresso hover:bg-gold/25 xl:inline-flex"
                                >
                                    <span className="h-2 w-2 rounded-full bg-gold" />
                                    {pendientes} por confirmar
                                </Link>
                            )}
                            <button
                                type="button"
                                onClick={cambiarTema}
                                aria-label={oscuro ? 'Usar tema claro' : 'Usar tema oscuro'}
                                title={oscuro ? 'Usar tema claro' : 'Usar tema oscuro'}
                                className="btn-secondary grid h-10 w-10 place-items-center rounded-full"
                            >
                                <Icon name={oscuro ? 'sun' : 'moon'} className="h-[1.1rem] w-[1.1rem]" />
                            </button>
                            <Link
                                href={route('admin.citas.create')}
                                className="btn-primary inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium sm:px-4"
                            >
                                <Icon name="plus" className="h-4 w-4" />
                                <span className="hidden sm:inline">Nueva cita</span>
                                <span className="sr-only sm:hidden">Nueva cita</span>
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">{children}</main>
            </div>

            <Toast flash={flash} />
            <CommandPalette open={buscar} onClose={() => setBuscar(false)} />
        </div>
    );
}
