import { router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import Medallion from '@/Components/public/Medallion';
import { Badge, Button, NextStep, Panel, RowAction, bs, sedes } from '@/Components/admin/ui';
import { RankBars, WeeklyBars, semanasAData } from '@/Components/admin/charts';

const hora = (s) => String(s).slice(11, 16);
const hhmm = (t) => String(t).slice(0, 5);
const dia = (f, o) => new Date(`${String(f).slice(0, 10)}T12:00:00`).toLocaleDateString('es', o);
const servicio = (c) => (c.tipo === 'evaluacion' ? 'Evaluación' : c.tratamiento?.nombre ?? 'Tratamiento');
const estado = { pendiente: ['gold', 'Por confirmar'], confirmada: ['sage', 'Confirmada'], cancelada: ['muted', 'Cancelada'] };

function saludo() {
    const h = new Date().getHours();
    return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
}

function Cifra({ icon, label, value, detail }) {
    return (
        <div className="porcelain flex items-start gap-4 rounded-[1.5rem] p-5">
            <Medallion icon={icon} size="sm" />
            <div className="min-w-0">
                <p className="text-sm text-ink-muted">{label}</p>
                <p className="mt-0.5 font-display text-[2rem] leading-none text-espresso tabular-nums">{value}</p>
                {detail && <p className="mt-1.5 text-xs text-ink-muted">{detail}</p>}
            </div>
        </div>
    );
}

export default function Dashboard({ hoy, proximas, viaje, sinHorario, semanas, servicios, cifras }) {
    const { auth, pendientes } = usePage().props;
    const nombre = auth.user.name.replace(/^Dra?\.?\s*/i, '').split(' ')[0];
    const confirmar = (id) => router.patch(route('admin.citas.update', id), { estado: 'confirmada' }, { preserveScroll: true });

    const ahora = new Date().toTimeString().slice(0, 5);
    const siguiente = hoy.citas.find((c) => c.estado !== 'cancelada' && hora(c.fecha_hora) >= ahora);

    const paso =
        pendientes > 0
            ? { href: route('admin.citas.index', { vista: 'pendientes' }), cta: 'Revisar pedidos', text: `Tienes ${pendientes} ${pendientes === 1 ? 'pedido de hora' : 'pedidos de hora'} desde la web. Confírmalos o cancélalos y avisa a cada paciente por WhatsApp.` }
            : sinHorario.length
              ? { href: route('admin.agenda.index'), cta: 'Definir horario', text: `${sinHorario.map((s) => sedes[s] ?? s).join(' y ')} no tiene horario: la web no ofrece horas allí.` }
              : !viaje
                ? { href: route('admin.agenda.index'), cta: 'Cargar viaje', text: 'No hay viajes a Iquique cargados. Cuando sepas las fechas, cárgalas para que las pacientes de Iquique puedan reservar.' }
                : siguiente
                  ? { href: route('admin.citas.calendario'), cta: 'Ver calendario', text: `Tu próxima cita es a las ${hora(siguiente.fecha_hora)} con ${siguiente.paciente?.nombre_completo ?? 'una paciente'} (${servicio(siguiente).toLowerCase()}).` }
                  : { href: route('admin.citas.create'), cta: 'Agendar cita', text: 'No tienes más citas hoy. Si una paciente te escribió por WhatsApp, agéndala aquí para reservar su hora.' };

    return (
        <AdminLayout title="Inicio">
            <div className="mb-6 sm:mb-8">
                <p className="text-sm text-ink-muted first-letter:uppercase">{dia(hoy.fecha, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                <h1 className="font-display text-[2rem] font-medium leading-tight text-espresso sm:text-[2.6rem]">
                    {saludo()}, Dra. {nombre}
                </h1>
            </div>

            <div className="space-y-6">
                <NextStep href={paso.href} cta={paso.cta}>{paso.text}</NextStep>

                <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
                    <Panel
                        title="Hoy"
                        description={
                            hoy.horario.length
                                ? `En ${sedes[hoy.sede]} · ${hoy.horario.map((h) => `${hhmm(h.desde)}–${hhmm(h.hasta)}`).join(' y ')}`
                                : `Sin atención en ${sedes[hoy.sede]} hoy`
                        }
                        actions={<Button href={route('admin.citas.calendario')} variant="secondary" icon="grid">Calendario</Button>}
                        bodyClass="p-0"
                    >
                        {hoy.citas.length ? (
                            <ol className="divide-y divide-cocoa/10">
                                {hoy.citas.map((c) => {
                                    const [tone, label] = estado[c.estado];
                                    const pasada = hora(c.fecha_hora) < ahora;
                                    const tel = c.paciente?.telefono?.replace(/\D/g, '');
                                    return (
                                        <li key={c.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 sm:px-6 ${pasada ? 'opacity-60' : ''}`}>
                                            <span className="w-14 font-display text-2xl leading-none text-espresso tabular-nums">{hora(c.fecha_hora)}</span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium text-espresso">{c.paciente?.nombre_completo ?? 'Paciente'}</p>
                                                <p className="truncate text-sm text-ink-muted">{servicio(c)} · {c.duracion_min} min{c.sede !== hoy.sede ? ` · ${sedes[c.sede]}` : ''}</p>
                                            </div>
                                            <Badge tone={tone}>{label}</Badge>
                                            <div className="flex w-full justify-end gap-1 sm:w-auto">
                                                {c.estado === 'pendiente' && <RowAction icon="check" label="Confirmar" onClick={() => confirmar(c.id)} />}
                                                {tel && (
                                                    <a href={`https://wa.me/${tel}`} target="_blank" rel="noopener noreferrer" aria-label={`Escribir a ${c.paciente.nombre_completo} por WhatsApp`} className="grid h-9 w-9 place-items-center rounded-full text-cocoa hover:bg-champagne/40">
                                                        <Icon name="whatsapp" className="h-4 w-4" />
                                                    </a>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        ) : (
                            <div className="flex items-center gap-4 px-5 py-8 sm:px-6">
                                <Medallion icon="calendar" size="md" />
                                <div>
                                    <p className="font-display text-xl text-espresso">Hoy no tienes citas</p>
                                    <p className="text-sm text-ink-muted">Las que agendes o confirmes para hoy aparecerán aquí en orden.</p>
                                </div>
                            </div>
                        )}
                    </Panel>

                    <div className="space-y-6">
                        {viaje && (
                            <div className="porcelain-dark rounded-[1.5rem] p-5 text-ivory">
                                <div className="flex items-center gap-3">
                                    <Medallion icon="map-pin" size="sm" dark />
                                    <div>
                                        <p className="text-sm text-ivory/70">{viaje.desde <= hoy.fecha ? 'Viaje en curso' : 'Próximo viaje'}</p>
                                        <p className="font-display text-xl">
                                            {sedes[viaje.sede]} · {dia(viaje.desde, { day: 'numeric', month: 'short' })} – {dia(viaje.hasta, { day: 'numeric', month: 'short' })}
                                        </p>
                                    </div>
                                </div>
                                {viaje.nota && <p className="mt-3 text-sm text-ivory/70">{viaje.nota}</p>}
                            </div>
                        )}

                        <Panel title="Próximos 7 días" bodyClass="p-0" actions={<Button href={route('admin.citas.index')} variant="secondary">Ver todas</Button>}>
                            {proximas.length ? (
                                <ul className="divide-y divide-cocoa/10">
                                    {proximas.map((c) => (
                                        <li key={c.id} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                                            <div className="w-12 shrink-0 text-center">
                                                <p className="text-[0.7rem] capitalize text-ink-muted">{dia(c.fecha_hora, { weekday: 'short' }).replace('.', '')}</p>
                                                <p className="font-display text-xl leading-none text-espresso">{Number(c.fecha_hora.slice(8, 10))}</p>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-espresso">{c.paciente?.nombre_completo ?? 'Paciente'}</p>
                                                <p className="truncate text-xs text-ink-muted">{hora(c.fecha_hora)} · {servicio(c)} · {sedes[c.sede]}</p>
                                            </div>
                                            {c.estado === 'pendiente' && <span className="h-2 w-2 shrink-0 rounded-full bg-gold" title="Por confirmar" />}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="px-5 py-6 text-sm text-ink-muted sm:px-6">Sin citas en los próximos 7 días.</p>
                            )}
                        </Panel>
                    </div>
                </div>

                <section aria-label="Este mes" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Cifra icon="users" label="Pacientes" value={cifras.pacientes} detail={`${cifras.pacientesMes} nuevas este mes`} />
                    <Cifra icon="calendar" label="Citas este mes" value={cifras.citasMes} detail={`${cifras.sesionesMes} sesiones registradas`} />
                    <Cifra icon="external" label="Pedidos desde la web" value={cifras.webMes} detail="Este mes" />
                    <Cifra icon="receipt" label="Cotizado este mes" value={bs(cifras.cotizadoMes)} />
                </section>

                <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
                    <Panel title="Citas por semana" description="Últimas 10 semanas, sin contar las canceladas. La barra dorada es la semana actual.">
                        {semanas.some((s) => s.citas) ? (
                            <WeeklyBars data={semanasAData(semanas)} />
                        ) : (
                            <p className="py-10 text-center text-sm text-ink-muted">Cuando haya citas, verás aquí cómo crece la agenda semana a semana.</p>
                        )}
                    </Panel>
                    <Panel title="Lo más pedido" description="Últimos 90 días.">
                        {servicios.length ? (
                            <RankBars data={servicios.map((s) => ({ label: s.nombre, value: s.citas }))} />
                        ) : (
                            <p className="py-10 text-center text-sm text-ink-muted">Aún no hay citas para comparar servicios.</p>
                        )}
                    </Panel>
                </div>
            </div>
        </AdminLayout>
    );
}
