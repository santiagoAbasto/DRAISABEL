import { useEffect, useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Badge, Button, PageHeader, Segmented, fechaHora, sedes as nombres } from '@/Components/admin/ui';

// Tokens del tema (app.css): siguen al modo claro u oscuro, igual que la leyenda.
const color = { pendiente: 'rgb(var(--c-gold))', confirmada: 'rgb(var(--c-cocoa))', cancelada: 'rgb(var(--c-ink-muted))' };
const estadoTone = { pendiente: 'gold', confirmada: 'sage', cancelada: 'muted' };
const masUnDia = (f) => {
    const d = new Date(`${f}T12:00:00`);
    d.setDate(d.getDate() + 1);
    return d.toLocaleDateString('en-CA');
};

function useAngosto() {
    const q = '(max-width: 767px)';
    const [m, setM] = useState(() => window.matchMedia(q).matches);
    useEffect(() => {
        const mq = window.matchMedia(q);
        const on = () => setM(mq.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, []);
    return m;
}

export default function Calendario({ citas, temporadas, bloqueos }) {
    const [sede, setSede] = useState('todas');
    const [sel, setSel] = useState(null);
    const angosto = useAngosto();

    const eventos = useMemo(() => {
        const ver = (s) => sede === 'todas' || s === sede || s == null;
        return [
            ...temporadas.filter((t) => ver(t.sede)).map((t) => ({
                id: `t${t.id}`,
                start: t.desde,
                end: masUnDia(t.hasta),
                allDay: true,
                display: 'background',
                color: 'rgb(var(--c-sage))',
                title: `Viaje a ${nombres[t.sede] ?? t.sede}`,
            })),
            ...bloqueos.filter((b) => ver(b.sede)).map((b) => ({
                id: `b${b.id}`,
                start: b.inicio,
                end: b.fin,
                display: 'background',
                color: '#E7B9AE',
                title: b.motivo || 'Bloqueado',
            })),
            ...citas.filter((c) => ver(c.sede)).map((c) => ({
                id: String(c.id),
                title: `${c.paciente?.nombre_completo ?? 'Paciente'} · ${c.tipo === 'evaluacion' ? 'Evaluación' : c.tratamiento?.nombre ?? ''}`,
                start: c.fecha_hora,
                end: new Date(new Date(c.fecha_hora).getTime() + (c.duracion_min ?? 60) * 6e4),
                color: color[c.estado],
                textColor: c.estado === 'pendiente' ? '#2c211e' : 'rgb(var(--c-ivory))',
                classNames: c.estado === 'cancelada' ? ['line-through', 'opacity-70'] : [],
                extendedProps: { cita: c },
            })),
        ];
    }, [citas, temporadas, bloqueos, sede]);

    const setEstado = (estado) =>
        router.patch(route('admin.citas.update', sel.id), { estado }, {
            preserveScroll: true,
            onSuccess: () => setSel((s) => ({ ...s, estado })),
        });

    const tel = sel?.paciente?.telefono?.replace(/\D/g, '');

    return (
        <AdminLayout title="Calendario">
            <PageHeader
                icon="grid"
                title="Calendario"
                subtitle="Toca una cita para confirmarla o cancelarla. Los viajes se ven en verde y los bloqueos en rosa."
                actions={<Button href={route('admin.citas.index')} variant="secondary" icon="calendar">Ver lista</Button>}
            />

            <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Segmented
                    ariaLabel="Sede"
                    value={sede}
                    onChange={setSede}
                    options={[{ value: 'todas', label: 'Todas' }, ...Object.entries(nombres).map(([value, label]) => ({ value, label }))]}
                />
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-gold" />Por confirmar</li>
                    <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-cocoa" />Confirmada</li>
                    <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sage" />Viaje</li>
                    <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#E7B9AE]" />Bloqueo</li>
                </ul>
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
                <div className="porcelain fc-porcelain rounded-[1.5rem] p-3 sm:p-5">
                    <FullCalendar
                        key={angosto ? 'm' : 'd'}
                        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                        initialView={angosto ? 'timeGridDay' : 'timeGridWeek'}
                        locale="es"
                        firstDay={1}
                        events={eventos}
                        height="auto"
                        slotMinTime="08:00:00"
                        slotMaxTime="21:00:00"
                        allDaySlot
                        allDayText="Día"
                        nowIndicator
                        buttonText={{ today: 'Hoy', month: 'Mes', week: 'Semana', day: 'Día' }}
                        headerToolbar={
                            angosto
                                ? { left: 'prev,next', center: 'title', right: 'today' }
                                : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }
                        }
                        footerToolbar={angosto ? { center: 'timeGridDay,timeGridWeek,dayGridMonth' } : false}
                        eventClick={(info) => info.event.extendedProps.cita && setSel(info.event.extendedProps.cita)}
                    />
                </div>

                <aside className={`porcelain rounded-[1.5rem] p-5 ${sel ? '' : 'hidden xl:block'}`} aria-live="polite">
                    {sel ? (
                        <div className="space-y-4">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="font-display text-xl text-espresso">{sel.paciente?.nombre_completo ?? 'Paciente'}</p>
                                    <p className="text-sm text-ink-muted">{fechaHora(sel.fecha_hora, { weekday: 'long' })}</p>
                                </div>
                                <button type="button" onClick={() => setSel(null)} aria-label="Cerrar detalle" className="grid h-9 w-9 place-items-center rounded-full text-ink-muted hover:bg-mist">
                                    <Icon name="close" className="h-4 w-4" />
                                </button>
                            </div>
                            <dl className="grid grid-cols-2 gap-3 text-sm">
                                <div><dt className="text-xs text-ink-muted">Servicio</dt><dd className="text-espresso">{sel.tipo === 'evaluacion' ? 'Evaluación' : sel.tratamiento?.nombre}</dd></div>
                                <div><dt className="text-xs text-ink-muted">Sede</dt><dd className="text-espresso">{nombres[sel.sede] ?? sel.sede}</dd></div>
                                <div><dt className="text-xs text-ink-muted">Duración</dt><dd className="text-espresso">{sel.duracion_min ?? 60} min</dd></div>
                                <div><dt className="text-xs text-ink-muted">Estado</dt><dd><Badge tone={estadoTone[sel.estado]}>{sel.estado}</Badge></dd></div>
                            </dl>
                            {sel.observaciones && <p className="rounded-xl bg-mist/60 p-3 text-sm text-ink-soft shadow-well">{sel.observaciones}</p>}
                            <div className="flex flex-wrap gap-2">
                                {sel.estado !== 'confirmada' && <Button icon="check" onClick={() => setEstado('confirmada')}>Confirmar</Button>}
                                {sel.estado !== 'cancelada' && <Button variant="secondary" icon="ban" onClick={() => setEstado('cancelada')}>Cancelar</Button>}
                                {tel && (
                                    <a href={`https://wa.me/${tel}`} target="_blank" rel="noopener noreferrer" className="btn-secondary inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                                        <Icon name="whatsapp" className="h-4 w-4" />
                                        Escribir
                                    </a>
                                )}
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-ink-muted">Elige una cita en el calendario para ver el detalle, confirmarla o escribirle a la paciente.</p>
                    )}
                </aside>
            </div>
        </AdminLayout>
    );
}
