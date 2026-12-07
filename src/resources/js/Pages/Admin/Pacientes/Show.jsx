import { useState } from 'react';
import { Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/TailAdminLayout';
import Icon from '@/Components/public/Icon';
import { Badge, Button, EmptyState, Panel, Segmented, bs, fecha, fechaHora, sedes } from '@/Components/admin/ui';

const iniciales = (n = '') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const estado = { pendiente: ['gold', 'Por confirmar'], confirmada: ['sage', 'Confirmada'], cancelada: ['muted', 'Cancelada'] };

function Dato({ label, children }) {
    return (
        <div>
            <dt className="text-xs text-ink-muted">{label}</dt>
            <dd className="mt-0.5 break-words text-sm text-espresso">{children || '—'}</dd>
        </div>
    );
}

export default function Show({ paciente: p }) {
    const [tab, setTab] = useState('citas');
    const tel = p.telefono?.replace(/\D/g, '');
    const ahora = new Date().toLocaleString('sv').replace(' ', 'T').slice(0, 16); // hora local, como fecha_hora
    const proxima = [...p.citas].reverse().find((c) => c.estado !== 'cancelada' && c.fecha_hora.slice(0, 16) >= ahora);

    return (
        <AdminLayout title={p.nombre_completo}>
            {/* Cabecera de la ficha */}
            <div className="porcelain-dark relative mb-6 overflow-hidden rounded-[1.75rem] p-5 text-ivory sm:p-7">
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-5">
                    <span className="medallion-dark grid h-16 w-16 shrink-0 place-items-center rounded-full font-display text-2xl">{iniciales(p.nombre_completo)}</span>
                    <div className="min-w-0 flex-1">
                        <Link href={route('admin.pacientes.index')} className="text-sm text-ivory/60 hover:text-ivory">Pacientes</Link>
                        <h1 className="font-display text-[2rem] leading-tight sm:text-[2.4rem]">{p.nombre_completo}</h1>
                        <p className="text-sm text-ivory/70">
                            {[p.edad && `${p.edad} años`, p.sexo && (p.sexo === 'femenino' ? 'Femenino' : 'Masculino'), `Paciente desde ${fecha(p.created_at)}`].filter(Boolean).join(' · ')}
                        </p>
                    </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {tel && (
                            <a href={`https://wa.me/${tel}`} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                                <Icon name="whatsapp" className="h-4 w-4" />
                                WhatsApp
                            </a>
                        )}
                        <Link href={route('admin.citas.create', { paciente: p.id })} className="btn-light-outline inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                            <Icon name="calendar" className="h-4 w-4" />
                            Agendar
                        </Link>
                        <Link href={route('admin.pacientes.edit', p.id)} className="btn-light-outline inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                            <Icon name="pencil" className="h-4 w-4" />
                            Editar
                        </Link>
                    </div>
                </div>
            </div>

            {p.alergias && (
                <div role="alert" className="mb-6 flex gap-3 rounded-[1.25rem] bg-blush p-4 text-sm text-espresso shadow-well">
                    <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-[#b4493d]" />
                    <p>
                        <span className="font-medium">Alergias:</span> {p.alergias}
                    </p>
                </div>
            )}

            <div className="grid items-start gap-6 xl:grid-cols-[22rem_1fr]">
                <div className="space-y-6">
                    <Panel title="Contacto" bodyClass="grid grid-cols-2 gap-4 p-5 sm:p-6 xl:grid-cols-1">
                        <Dato label="Teléfono">{p.telefono}</Dato>
                        <Dato label="Correo">{p.correo}</Dato>
                        <Dato label="CI o RUT">{p.rut}</Dato>
                        <Dato label="Próxima cita">{proxima ? fechaHora(proxima.fecha_hora) : 'Sin cita agendada'}</Dato>
                    </Panel>
                    <Panel title="Salud" bodyClass="space-y-4 p-5 sm:p-6">
                        <Dato label="Antecedentes clínicos"><span className="whitespace-pre-line">{p.historial_clinico}</span></Dato>
                        <Dato label="Notas internas"><span className="whitespace-pre-line">{p.notas}</span></Dato>
                    </Panel>
                </div>

                <div className="porcelain overflow-hidden rounded-[1.5rem]">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cocoa/10 p-4 sm:p-5">
                        <Segmented
                            ariaLabel="Historial"
                            value={tab}
                            onChange={setTab}
                            options={[
                                { value: 'citas', label: `Citas (${p.citas.length})` },
                                { value: 'sesiones', label: `Sesiones (${p.sesiones.length})` },
                                { value: 'cotizaciones', label: `Cotizaciones (${p.cotizaciones.length})` },
                            ]}
                        />
                        {tab === 'sesiones' && <Button href={route('admin.sesiones.create', { paciente: p.id })} icon="plus" variant="secondary">Registrar sesión</Button>}
                        {tab === 'cotizaciones' && <Button href={route('admin.cotizaciones.create', { paciente: p.id })} icon="plus" variant="secondary">Nueva cotización</Button>}
                    </div>

                    {tab === 'citas' &&
                        (p.citas.length ? (
                            <ul className="divide-y divide-cocoa/10">
                                {p.citas.map((c) => (
                                    <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5">
                                        <span className="w-40 text-sm font-medium tabular-nums text-espresso">{fechaHora(c.fecha_hora)}</span>
                                        <span className="flex-1 text-sm text-ink-soft">
                                            {c.tipo === 'evaluacion' ? 'Evaluación' : c.tratamiento?.nombre} · {sedes[c.sede]}
                                        </span>
                                        <Badge tone={estado[c.estado][0]}>{estado[c.estado][1]}</Badge>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <EmptyState icon="calendar" title="Sin citas" action={<Button href={route('admin.citas.create', { paciente: p.id })} icon="plus">Agendar cita</Button>} />
                        ))}

                    {tab === 'sesiones' &&
                        (p.sesiones.length ? (
                            <ul className="divide-y divide-cocoa/10">
                                {p.sesiones.map((s) => (
                                    <li key={s.id} className="px-5 py-4">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                            <p className="font-medium text-espresso">{s.tratamiento?.nombre}</p>
                                            <p className="text-sm text-ink-muted">{fecha(s.fecha)}{s.profesional ? ` · ${s.profesional}` : ''}</p>
                                        </div>
                                        {s.observaciones && <p className="mt-1 text-sm text-ink-soft">{s.observaciones}</p>}
                                        {s.resultado && <p className="mt-1 text-sm text-ink-soft"><span className="text-ink-muted">Resultado:</span> {s.resultado}</p>}
                                        {(s.foto_antes || s.foto_despues) && (
                                            <div className="mt-3 flex gap-3">
                                                {[['Antes', s.foto_antes], ['Después', s.foto_despues]].filter(([, f]) => f).map(([l, f]) => (
                                                    <a key={l} href={`/storage/${f}`} target="_blank" rel="noopener noreferrer" className="group block">
                                                        <img src={`/storage/${f}`} alt={`${l} · ${s.tratamiento?.nombre ?? ''}`} className="h-24 w-24 rounded-2xl object-cover shadow-card transition-transform group-hover:scale-[1.02]" />
                                                        <span className="mt-1 block text-center text-xs text-ink-muted">{l}</span>
                                                    </a>
                                                ))}
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <EmptyState icon="notebook" title="Sin sesiones registradas">Registra cada procedimiento con sus fotos de antes y después.</EmptyState>
                        ))}

                    {tab === 'cotizaciones' &&
                        (p.cotizaciones.length ? (
                            <ul className="divide-y divide-cocoa/10">
                                {p.cotizaciones.map((c) => (
                                    <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5">
                                        <span className="w-28 text-sm text-ink-muted">{fecha(c.created_at)}</span>
                                        <span className="flex-1 truncate text-sm text-ink-soft">{c.tratamientos.map((t) => t.nombre).join(', ')}</span>
                                        <span className="font-medium tabular-nums text-espresso">{bs(c.total)}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <EmptyState icon="receipt" title="Sin cotizaciones" />
                        ))}
                </div>
            </div>
        </AdminLayout>
    );
}
