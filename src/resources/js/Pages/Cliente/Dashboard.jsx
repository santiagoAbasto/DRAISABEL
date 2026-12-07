import { Head, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import Button from '@/Components/public/Button';
import Icon from '@/Components/public/Icon';
import Medallion from '@/Components/public/Medallion';
import { Badge, bs, fecha, fechaHora, sedes } from '@/Components/admin/ui';
import { useWhatsapp } from '@/data/site';

const estado = { pendiente: ['gold', 'Por confirmar'], confirmada: ['sage', 'Confirmada'], cancelada: ['muted', 'Cancelada'] };
const servicio = (c) => (c.tipo === 'evaluacion' ? 'Evaluación' : c.tratamiento?.nombre ?? 'Tratamiento');

function Bloque({ title, children, action }) {
    return (
        <section className="porcelain overflow-hidden rounded-[1.5rem]">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-cocoa/10 px-5 py-4 sm:px-6">
                <h2 className="font-display text-xl font-medium text-espresso">{title}</h2>
                {action}
            </header>
            {children}
        </section>
    );
}

const Vacio = ({ children }) => <p className="px-5 py-8 text-sm text-ink-muted sm:px-6">{children}</p>;

function Citas({ citas }) {
    return (
        <ul className="divide-y divide-cocoa/10">
            {citas.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 sm:px-6">
                    <span className="text-sm font-medium tabular-nums text-espresso first-letter:uppercase sm:w-44">{fechaHora(c.fecha_hora)}</span>
                    <span className="min-w-0 flex-1 text-sm text-ink-soft">{servicio(c)} · {sedes[c.sede]}</span>
                    <Badge tone={estado[c.estado][0]}>{estado[c.estado][1]}</Badge>
                </li>
            ))}
        </ul>
    );
}

/** Área de la paciente: sus citas, sesiones y cotizaciones con datos reales. */
export default function Dashboard({ proximas, pasadas, sesiones, cotizaciones }) {
    const { auth } = usePage().props;
    const whatsappLink = useWhatsapp();
    const nombre = auth.user.name.split(' ')[0];
    const [siguiente, ...resto] = proximas.filter((c) => c.estado !== 'cancelada');
    const canceladas = proximas.filter((c) => c.estado === 'cancelada');

    return (
        <PublicLayout auth={auth}>
            <Head title="Mi espacio" />
            <section className="paper-grain pb-20 pt-28 sm:pb-28 sm:pt-36">
                <div className="mx-auto max-w-5xl px-5 sm:px-8">
                    <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="font-display text-[2.4rem] font-medium leading-tight text-espresso sm:text-[3rem]">Hola, {nombre}</h1>
                            <p className="mt-1 text-ink-muted">Tus citas, sesiones y cotizaciones con la Dra. Isabel Piérola.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button href={route('agendar')} icon="calendar" size="sm">Agendar una hora</Button>
                            <Button href={route('profile.edit')} variant="secondary" size="sm">Mi cuenta</Button>
                            <Button variant="secondary" size="sm" onClick={() => router.post(route('logout'))}>Cerrar sesión</Button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {siguiente ? (
                            <div className="porcelain-dark flex flex-col gap-5 rounded-[1.75rem] p-6 text-ivory sm:flex-row sm:items-center sm:p-8">
                                <Medallion icon="calendar" size="lg" dark />
                                <div className="flex-1">
                                    <p className="text-sm text-ivory/70">Tu próxima cita</p>
                                    <p className="font-display text-[2rem] leading-tight first-letter:uppercase">
                                        {fechaHora(siguiente.fecha_hora, { weekday: 'long', month: 'long' })}
                                    </p>
                                    <p className="mt-1 text-ivory/80">{servicio(siguiente)} · {sedes[siguiente.sede]} · {siguiente.duracion_min} min</p>
                                    {siguiente.estado === 'pendiente' && (
                                        <p className="mt-3 text-sm text-ivory/70">Por confirmar: la Dra. te escribirá por WhatsApp para confirmar la hora.</p>
                                    )}
                                </div>
                                <Button href={whatsappLink(`Hola Dra., le escribo por mi cita del ${fechaHora(siguiente.fecha_hora)}.`)} external variant="gold" size="sm" icon="whatsapp">
                                    Escribir a la Dra.
                                </Button>
                            </div>
                        ) : (
                            <div role="note" className="flex flex-col gap-4 rounded-[1.5rem] bg-gradient-to-br from-champagne/50 to-blush/40 p-5 shadow-well sm:flex-row sm:items-center sm:p-6">
                                <Medallion icon="spark" size="md" />
                                <div className="flex-1 text-sm text-ink-soft">
                                    <p className="font-medium text-espresso">No tienes citas agendadas</p>
                                    <p className="mt-0.5">Si es tu primera vez, empieza por una evaluación: la Dra. revisa tu caso y te propone un plan.</p>
                                </div>
                                <Button href={route('agendar')} variant="secondary" size="sm">Agendar evaluación</Button>
                            </div>
                        )}

                        <div className="grid items-start gap-6 lg:grid-cols-2">
                            <Bloque title="Próximas citas">
                                {resto.length || canceladas.length ? <Citas citas={[...resto, ...canceladas]} /> : <Vacio>{siguiente ? 'No tienes otras citas agendadas.' : 'Aún no tienes citas.'}</Vacio>}
                            </Bloque>
                            <Bloque title="Historial">
                                {pasadas.length ? <Citas citas={pasadas} /> : <Vacio>Aquí verás tus citas pasadas.</Vacio>}
                            </Bloque>
                        </div>

                        <Bloque title="Mis sesiones">
                            {sesiones.length ? (
                                <ul className="divide-y divide-cocoa/10">
                                    {sesiones.map((s) => (
                                        <li key={s.id} className="px-5 py-4 sm:px-6">
                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                <p className="font-medium text-espresso">{s.tratamiento?.nombre}</p>
                                                <p className="text-sm text-ink-muted">{fecha(s.fecha)}</p>
                                            </div>
                                            {(s.foto_antes || s.foto_despues) && (
                                                <div className="mt-3 flex gap-3">
                                                    {[['Antes', s.foto_antes], ['Después', s.foto_despues]].filter(([, f]) => f).map(([l, f]) => (
                                                        <a key={l} href={`/storage/${f}`} target="_blank" rel="noopener noreferrer" className="block">
                                                            <img src={`/storage/${f}`} alt={`${l} · ${s.tratamiento?.nombre ?? ''}`} className="h-24 w-24 rounded-2xl object-cover shadow-card" />
                                                            <span className="mt-1 block text-center text-xs text-ink-muted">{l}</span>
                                                        </a>
                                                    ))}
                                                </div>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <Vacio>Cuando la Dra. registre una sesión de tu tratamiento, aparecerá aquí con sus fotos.</Vacio>
                            )}
                        </Bloque>

                        <Bloque title="Mis cotizaciones">
                            {cotizaciones.length ? (
                                <ul className="divide-y divide-cocoa/10">
                                    {cotizaciones.map((c) => (
                                        <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 sm:px-6">
                                            <span className="w-28 text-sm text-ink-muted">{fecha(c.created_at)}</span>
                                            <span className="min-w-0 flex-1 text-sm text-ink-soft">{c.tratamientos.map((t) => t.nombre).join(', ')}</span>
                                            <span className="font-medium tabular-nums text-espresso">{bs(c.total)}</span>
                                            <a href={route('cliente.cotizaciones.pdf', c.id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-cocoa hover:bg-champagne/40 hover:text-espresso">
                                                <Icon name="receipt" className="h-4 w-4" />
                                                PDF
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <Vacio>Las cotizaciones que te prepare la Dra. quedarán guardadas aquí.</Vacio>
                            )}
                        </Bloque>

                        <p className="text-center text-sm text-ink-muted">
                            ¿Algo no cuadra? Escríbele a la Dra. al{' '}
                            <a href={whatsappLink('Hola Dra., tengo una consulta.')} target="_blank" rel="noopener noreferrer" className="font-medium text-cocoa hover:text-espresso">
                                WhatsApp
                            </a>
                            .
                        </p>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
