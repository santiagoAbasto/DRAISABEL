import { useId, useState } from 'react';
import axios from 'axios';
import Icon from '@/Components/public/Icon';
import Medallion from '@/Components/public/Medallion';

/**
 * Campos del CMS: cada tipo de config/sitio.php con su control, su número de
 * guía, «dónde se ve», contador de caracteres y, en fotos, la medida recomendada
 * con el encuadre real y el aviso si la foto queda chica o con otra forma.
 */

const input =
    'w-full rounded-xl bg-ivory/70 px-4 py-3 text-espresso placeholder:text-ink-muted/70 shadow-well transition-all duration-200 focus:bg-porcelain focus:outline-none focus:ring-2 focus:ring-gold/80';
const conError = 'ring-1 ring-danger/60 focus:ring-danger';

/** Iconos que tienen sentido en el sitio (el resto es del panel). */
export const iconosSitio = [
    'award', 'star', 'route', 'shieldcheck', 'shield', 'cap', 'leafduo', 'sparkduo', 'heartpulse', 'heart',
    'consult', 'facescan', 'face', 'plan', 'syringe', 'followup', 'calendar', 'clock', 'map-pin', 'users',
    'profile', 'collagen', 'dna', 'cell', 'flask', 'glow', 'gel', 'drop', 'leaf', 'spark', 'layers', 'eye',
];

const mcd = (a, b) => (b ? mcd(b, a % b) : a);
export function formaDe([w, h]) {
    const d = mcd(w, h);
    const razon = w / d <= 21 ? `${w / d}:${h / d}` : `${(w / h).toFixed(2).replace('.', ',')}:1`;
    const forma = w > h * 1.1 ? 'horizontal' : h > w * 1.1 ? 'vertical' : 'cuadrada';
    return { razon, forma };
}

const kb = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * Achica la foto en el navegador hasta cubrir la medida recomendada (nunca la
 * agranda) y la pasa a WebP (JPG en Safari). Así sube liviana aunque venga del celular.
 */
async function optimizar(file, [W, H]) {
    const bmp = await createImageBitmap(file); // respeta la orientación EXIF del celular
    const escala = Math.min(1, Math.max(W / bmp.width, H / bmp.height));
    const w = Math.round(bmp.width * escala);
    const h = Math.round(bmp.height * escala);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(bmp, 0, 0, w, h);
    const aBlob = (tipo, q) => new Promise((ok) => canvas.toBlob(ok, tipo, q));
    let blob = await aBlob('image/webp', 0.84);
    if (!blob || blob.type !== 'image/webp') blob = await aBlob('image/jpeg', 0.86);
    return { blob, w, h, ow: bmp.width, oh: bmp.height };
}

async function subir(blob, tipo, nombre) {
    const fd = new FormData();
    fd.append('tipo', tipo);
    fd.append('archivo', blob, nombre);
    try {
        const { data } = await axios.post(route('admin.sitio.archivo'), fd);
        return data.url;
    } catch (e) {
        if (e.response?.status === 413) throw new Error('El archivo pesa demasiado para subirlo.');
        throw new Error(e.response?.data?.errors?.archivo?.[0] ?? 'No se pudo subir. Revisa tu conexión e inténtalo otra vez.');
    }
}

/** Fila de etiqueta: número de guía, nombre y contador. */
function Etiqueta({ id, numero, etiqueta, largo, max }) {
    const cerca = max && largo > max * 0.9;
    return (
        <div className="mb-1.5 flex items-center gap-2.5">
            {numero != null && (
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold/20 text-xs font-semibold tabular-nums text-espresso">
                    {numero}
                </span>
            )}
            <label htmlFor={id} className="flex-1 text-sm font-medium text-espresso">{etiqueta}</label>
            {max != null && (
                <span className={`text-xs tabular-nums ${cerca ? 'text-danger' : 'text-ink-muted'}`} aria-live="polite">
                    {largo}/{max}
                </span>
            )}
        </div>
    );
}

function Pie({ campo, error, id }) {
    return (
        <>
            {campo.donde && (
                <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-muted">
                    <Icon name="eye" className="mt-px h-3.5 w-3.5 shrink-0 text-cocoa/70" />
                    <span>{campo.donde}</span>
                </p>
            )}
            {campo.ayuda && <p className="mt-1 text-xs text-ink-muted">{campo.ayuda}</p>}
            {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">{error}</p>}
        </>
    );
}

function Interruptor({ id, valor, onChange, etiqueta }) {
    return (
        <button
            id={id}
            type="button"
            role="switch"
            aria-checked={!!valor}
            onClick={() => onChange(!valor)}
            className="inline-flex items-center gap-3 text-sm text-espresso"
        >
            <span className={`relative h-7 w-12 rounded-full shadow-well transition-colors ${valor ? 'bg-sage' : 'bg-mist'}`}>
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-porcelain shadow-card transition-all ${valor ? 'left-6' : 'left-1'}`} />
            </span>
            {etiqueta}
        </button>
    );
}

function SelectorIcono({ id, valor, onChange }) {
    const [abierto, setAbierto] = useState(false);
    return (
        <div>
            <button
                id={id}
                type="button"
                aria-expanded={abierto}
                onClick={() => setAbierto(!abierto)}
                className="btn-secondary inline-flex h-11 items-center gap-3 rounded-full pl-1.5 pr-4 text-sm font-medium"
            >
                <Medallion icon={valor} size="sm" />
                {abierto ? 'Cerrar' : 'Cambiar icono'}
            </button>
            {abierto && (
                <div role="radiogroup" aria-label="Iconos" className="mt-3 grid grid-cols-6 gap-2 rounded-2xl bg-mist/60 p-3 shadow-well sm:grid-cols-8">
                    {iconosSitio.map((n) => (
                        <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={valor === n}
                            aria-label={n}
                            onClick={() => {
                                onChange(n);
                                setAbierto(false);
                            }}
                            className={`grid aspect-square place-items-center rounded-xl transition-all ${
                                valor === n ? 'bg-porcelain text-espresso shadow-card ring-2 ring-gold' : 'text-cocoa hover:bg-porcelain/70'
                            }`}
                        >
                            <Icon name={n} className="h-5 w-5" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function CampoImagen({ id, campo, valor, onChange }) {
    const [estado, setEstado] = useState(null); // { tipo: 'trabajando'|'lista'|'error', texto, avisos }
    const medida = campo.medida;
    const { razon, forma } = formaDe(medida);
    const ancho = forma === 'horizontal' ? 'max-w-md' : forma === 'vertical' ? 'max-w-[13rem]' : 'max-w-[11rem]';

    const elegir = async (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) return setEstado({ tipo: 'error', texto: 'Elige una foto (JPG, PNG o WebP).' });
        try {
            setEstado({ tipo: 'trabajando', texto: 'Ajustando la foto…' });
            const r = await optimizar(file, medida);
            setEstado({ tipo: 'trabajando', texto: 'Subiendo…' });
            const url = await subir(r.blob, 'imagen', r.blob.type === 'image/webp' ? 'foto.webp' : 'foto.jpg');
            const avisos = [];
            if (r.ow < medida[0] * 0.8 || r.oh < medida[1] * 0.8)
                avisos.push(`Tu foto mide ${r.ow} × ${r.oh} px: puede verse algo borrosa. Lo ideal es ${medida[0]} × ${medida[1]} px o más.`);
            const suya = formaDe([r.ow, r.oh]).forma;
            if (suya !== forma) avisos.push(`Tu foto es ${suya} y aquí va ${forma}: se recortan los bordes, como ves en el recuadro.`);
            onChange(url);
            setEstado({ tipo: 'lista', texto: `Lista: ${r.w} × ${r.h} px · ${kb(r.blob.size)}`, avisos });
        } catch (e) {
            setEstado({ tipo: 'error', texto: e.message });
        }
    };

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className={`w-full ${ancho} shrink-0`}>
                <div
                    className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-champagne/60 to-nude/60 shadow-well ring-1 ring-cocoa/10"
                    style={{ aspectRatio: `${medida[0]} / ${medida[1]}` }}
                >
                    {valor ? (
                        <img src={valor} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    ) : (
                        <span className="absolute inset-0 grid place-items-center text-xs text-ink-muted">Sin foto</span>
                    )}
                    {estado?.tipo === 'trabajando' && (
                        <span className="absolute inset-0 grid place-items-center bg-ivory/70 text-sm font-medium text-espresso backdrop-blur-sm">
                            {estado.texto}
                        </span>
                    )}
                </div>
            </div>
            <div className="min-w-0 flex-1 space-y-3">
                <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-champagne/40 px-3 py-2 text-xs text-espresso">
                    <Icon name="layers" className="h-4 w-4 text-cocoa" />
                    <span className="font-semibold tabular-nums">{medida[0]} × {medida[1]} px</span>
                    <span>· {forma} ({razon})</span>
                    <span className="text-ink-muted">· JPG, PNG o WebP. Se ajusta sola al subirla.</span>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={id} className="btn-primary inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium focus-within:ring-2 focus-within:ring-gold">
                        <Icon name="plus" className="h-4 w-4" />
                        {valor ? 'Cambiar foto' : 'Subir foto'}
                        <input
                            id={id}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            disabled={estado?.tipo === 'trabajando'}
                            onChange={(e) => {
                                elegir(e.target.files[0]);
                                e.target.value = '';
                            }}
                        />
                    </label>
                    {valor && campo.opcional && (
                        <button type="button" onClick={() => onChange('')} className="btn-secondary inline-flex h-10 items-center rounded-full px-4 text-sm font-medium">
                            Quitar
                        </button>
                    )}
                </div>
                {estado && estado.tipo !== 'trabajando' && (
                    <div className="space-y-1 text-sm" aria-live="polite">
                        <p className={estado.tipo === 'error' ? 'text-danger' : 'flex items-center gap-1.5 text-espresso'}>
                            {estado.tipo === 'lista' && <Icon name="check" className="h-4 w-4 text-sage" />}
                            {estado.texto}
                        </p>
                        {estado.avisos?.map((a) => (
                            <p key={a} className="rounded-lg bg-gold/15 px-3 py-1.5 text-xs text-espresso">{a}</p>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function CampoVideo({ id, campo, valor, onChange, maxKb }) {
    const [estado, setEstado] = useState(null);
    const elegir = async (file) => {
        if (!file) return;
        if (file.size > maxKb * 1024) return setEstado({ tipo: 'error', texto: `El video pesa ${Math.round(file.size / 1048576)} MB; el máximo es ${Math.round(maxKb / 1024)} MB.` });
        try {
            setEstado({ tipo: 'trabajando', texto: 'Subiendo video…' });
            onChange(await subir(file, 'video', file.name));
            setEstado({ tipo: 'lista', texto: `Listo · ${Math.round(file.size / 1048576)} MB` });
        } catch (e) {
            setEstado({ tipo: 'error', texto: e.message });
        }
    };
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative aspect-video w-full max-w-md shrink-0 overflow-hidden rounded-2xl bg-espresso/90 shadow-well">
                {valor ? (
                    <video key={valor} src={valor} muted loop autoPlay playsInline className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                    <span className="absolute inset-0 grid place-items-center text-xs text-ivory/70">Sin video: se ve solo la imagen de fondo</span>
                )}
            </div>
            <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                    <label htmlFor={id} className="btn-primary inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium">
                        <Icon name="plus" className="h-4 w-4" />
                        {valor ? 'Cambiar video' : 'Subir video'}
                        <input id={id} type="file" accept="video/mp4,video/webm" className="sr-only" disabled={estado?.tipo === 'trabajando'} onChange={(e) => { elegir(e.target.files[0]); e.target.value = ''; }} />
                    </label>
                    {valor && (
                        <button type="button" onClick={() => onChange('')} className="btn-secondary inline-flex h-10 items-center rounded-full px-4 text-sm font-medium">
                            Quitar video
                        </button>
                    )}
                </div>
                {estado && <p className={`text-sm ${estado.tipo === 'error' ? 'text-danger' : 'text-espresso'}`} aria-live="polite">{estado.texto}</p>}
            </div>
        </div>
    );
}

/** Ítem nuevo de una lista: cada subcampo con su valor vacío o el primero válido. */
const itemVacio = (campos) =>
    Object.fromEntries(
        campos.map((c) => [c.clave, c.tipo === 'si_no' ? false : c.tipo === 'opcion' ? c.valor ?? Object.keys(c.opciones)[0] : c.tipo === 'icono' ? c.valor ?? 'spark' : '']),
    );

function CampoLista({ campo, valor = [], onChange, errores, ruta, maxKb }) {
    const conErrores = (i) => Object.keys(errores).some((k) => k.startsWith(`${ruta}.${i}.`));
    const [abierto, setAbierto] = useState(-1);
    const fija = !!campo.fija;
    const min = campo.min ?? 0;
    const max = campo.max ?? 99;

    const cambiar = (i, clave, v) => onChange(valor.map((it, j) => (j === i ? { ...it, [clave]: v } : it)));
    const mover = (i, d) => {
        const copia = [...valor];
        [copia[i], copia[i + d]] = [copia[i + d], copia[i]];
        onChange(copia);
        setAbierto(i + d);
    };
    const imagen = campo.campos.find((c) => c.tipo === 'imagen');

    return (
        <div>
            <ul className="space-y-2.5">
                {valor.map((item, i) => {
                    const titulo = item[campo.titulo] || item.label || `Elemento ${i + 1}`;
                    const visible = abierto === i || conErrores(i);
                    return (
                        <li key={i} className={`rounded-2xl bg-porcelain/70 shadow-card ring-1 ${conErrores(i) ? 'ring-danger/50' : 'ring-cocoa/10'}`}>
                            <div className="flex items-center gap-3 p-2.5 pl-3">
                                <span className="w-5 shrink-0 text-center text-xs font-semibold tabular-nums text-ink-muted">{i + 1}</span>
                                {imagen && (
                                    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-champagne/60">
                                        {item[imagen.clave] && <img src={item[imagen.clave]} alt="" className="h-full w-full object-cover" />}
                                    </span>
                                )}
                                {item.icon && !imagen && <Medallion icon={item.icon} size="sm" />}
                                <button
                                    type="button"
                                    aria-expanded={visible}
                                    onClick={() => setAbierto(visible ? -1 : i)}
                                    className="min-w-0 flex-1 truncate text-left text-sm font-medium text-espresso hover:text-cocoa"
                                >
                                    {titulo}
                                </button>
                                {!fija && (
                                    <div className="flex shrink-0 items-center gap-1">
                                        <button type="button" disabled={i === 0} onClick={() => mover(i, -1)} aria-label="Subir" title="Subir" className="grid h-9 w-9 place-items-center rounded-full text-cocoa transition-colors hover:bg-champagne/40 disabled:opacity-30">
                                            <Icon name="chevron-down" className="h-4 w-4 rotate-180" />
                                        </button>
                                        <button type="button" disabled={i === valor.length - 1} onClick={() => mover(i, 1)} aria-label="Bajar" title="Bajar" className="grid h-9 w-9 place-items-center rounded-full text-cocoa transition-colors hover:bg-champagne/40 disabled:opacity-30">
                                            <Icon name="chevron-down" className="h-4 w-4" />
                                        </button>
                                        <button type="button" disabled={valor.length <= min} onClick={() => { onChange(valor.filter((_, j) => j !== i)); setAbierto(-1); }} aria-label="Quitar" title={valor.length <= min ? `Deben quedar al menos ${min}` : 'Quitar'} className="grid h-9 w-9 place-items-center rounded-full text-danger transition-colors hover:bg-danger/10 disabled:opacity-30">
                                            <Icon name="trash" className="h-4 w-4" />
                                        </button>
                                    </div>
                                )}
                                <button type="button" onClick={() => setAbierto(visible ? -1 : i)} aria-label={visible ? 'Cerrar' : 'Editar'} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-cocoa hover:bg-champagne/40">
                                    <Icon name="chevron-down" className={`h-4 w-4 transition-transform ${visible ? 'rotate-180' : ''}`} />
                                </button>
                            </div>
                            {visible && (
                                <div className="space-y-5 border-t border-cocoa/10 p-4 sm:p-5">
                                    {campo.campos.filter((c) => c.tipo !== 'oculto').map((c) => (
                                        <Campo
                                            key={c.clave}
                                            campo={c}
                                            valor={item[c.clave]}
                                            onChange={(v) => cambiar(i, c.clave, v)}
                                            errores={errores}
                                            ruta={`${ruta}.${i}.${c.clave}`}
                                            maxKb={maxKb}
                                        />
                                    ))}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
            {!fija && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        disabled={valor.length >= max}
                        onClick={() => {
                            onChange([...valor, itemVacio(campo.campos)]);
                            setAbierto(valor.length);
                        }}
                        className="btn-secondary inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium disabled:opacity-50"
                    >
                        <Icon name="plus" className="h-4 w-4" />
                        Agregar
                    </button>
                    <span className="text-xs text-ink-muted">
                        {valor.length} de {max} como máximo{min ? ` · mínimo ${min}` : ''}
                    </span>
                </div>
            )}
        </div>
    );
}

/** Un campo del esquema con su control. `numero` es la guía numerada de la sección. */
export function Campo({ campo, valor, onChange, errores, ruta, numero, maxKb }) {
    const id = `c-${useId().replace(/:/g, '')}`;
    const error = errores[ruta];
    const comun = { id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-error` : undefined };
    const largo = typeof valor === 'string' ? valor.length : 0;
    const conMax = campo.tipo === 'texto' || campo.tipo === 'parrafo';

    let control;
    switch (campo.tipo) {
        case 'parrafo':
            control = <textarea {...comun} rows={Math.min(8, Math.max(3, Math.ceil(largo / 70)))} maxLength={campo.max} value={valor ?? ''} onChange={(e) => onChange(e.target.value)} className={`${input} resize-y ${error ? conError : ''}`} />;
            break;
        case 'texto':
            control = <input {...comun} type="text" maxLength={campo.max} value={valor ?? ''} onChange={(e) => onChange(e.target.value)} className={`${input} ${error ? conError : ''}`} />;
            break;
        case 'enlace':
            control = <input {...comun} type="url" inputMode="url" placeholder="https://" value={valor ?? ''} onChange={(e) => onChange(e.target.value.trim())} className={`${input} ${error ? conError : ''}`} />;
            break;
        case 'telefono':
            control = <input {...comun} type="text" inputMode="numeric" placeholder="59177911919" value={valor ?? ''} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} className={`${input} tabular-nums ${error ? conError : ''}`} />;
            break;
        case 'fecha':
            control = <input {...comun} type="date" value={valor ?? ''} onChange={(e) => onChange(e.target.value)} className={`${input} max-w-xs ${error ? conError : ''}`} />;
            break;
        case 'si_no':
            return (
                <div className="flex flex-wrap items-center gap-2.5">
                    {numero != null && (
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold/20 text-xs font-semibold tabular-nums text-espresso">{numero}</span>
                    )}
                    <Interruptor id={id} valor={valor} onChange={onChange} etiqueta={campo.etiqueta} />
                    <div className="w-full">
                        <Pie campo={campo} error={error} id={id} />
                    </div>
                </div>
            );
        case 'opcion': {
            const opciones = Object.entries(campo.opciones);
            control =
                campo.clave === 'background' ? (
                    <div role="radiogroup" aria-labelledby={`${id}-l`} className="flex flex-wrap gap-2">
                        {opciones.map(([v, l]) => (
                            <button
                                key={v}
                                type="button"
                                role="radio"
                                aria-checked={valor === v}
                                onClick={() => onChange(v)}
                                className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-all ${valor === v ? 'bg-porcelain text-espresso shadow-card ring-2 ring-gold' : 'bg-mist/60 text-ink-soft shadow-well hover:text-espresso'}`}
                            >
                                <span className={`h-4 w-4 rounded-full ring-1 ring-cocoa/20 ${{ claro: 'bg-[#faf7f2]', suave: 'bg-[#f1ebe5]', calido: 'bg-[#f3e6d6]' }[v]}`} />
                                {l}
                            </button>
                        ))}
                    </div>
                ) : (
                    <select {...comun} value={valor} onChange={(e) => onChange(e.target.value)} className={`${input} appearance-none`}>
                        {opciones.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                );
            break;
        }
        case 'icono':
            control = <SelectorIcono id={id} valor={valor} onChange={onChange} />;
            break;
        case 'imagen':
            control = <CampoImagen id={id} campo={campo} valor={valor} onChange={onChange} />;
            break;
        case 'video':
            control = <CampoVideo id={id} campo={campo} valor={valor} onChange={onChange} maxKb={maxKb} />;
            break;
        case 'lista':
            control = <CampoLista campo={campo} valor={valor} onChange={onChange} errores={errores} ruta={ruta} maxKb={maxKb} />;
            break;
        default:
            return null;
    }

    return (
        <div>
            <span id={`${id}-l`} className="sr-only">{campo.etiqueta}</span>
            <Etiqueta id={id} numero={numero} etiqueta={campo.etiqueta} largo={largo} max={conMax ? campo.max : null} />
            {control}
            <Pie campo={campo} error={error} id={id} />
        </div>
    );
}
