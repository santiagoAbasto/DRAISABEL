/**
 * Datos de marca y contacto — Dra. Isabel Piérola.
 *
 * Los edita la Dra. en Panel → Sitio web → Datos del consultorio (tabla `contenidos`,
 * esquema y valores iniciales en config/sitio.php). Llegan a todas las páginas
 * como la prop compartida `sitio`. Teléfonos en formato internacional sin signos.
 */
import { usePage } from '@inertiajs/react';

export const useSitio = () => usePage().props.sitio;

/** Devuelve whatsappLink(mensaje?, numero?) con el número y el mensaje por defecto del CMS. */
export function useWhatsapp() {
    const s = useSitio();
    return (message, number = s.whatsappNumber) =>
        `https://wa.me/${number}?text=${encodeURIComponent(message || s.whatsappMessage)}`;
}

/** Fondo de cada sección del home, elegido en el CMS. */
export const fondo = { claro: '', suave: 'bg-mist/60', calido: 'bg-champagne/25' };

/** Navegación pública: anclas del home (desde otras páginas se antepone «/»). */
export const navLinks = [
    { label: 'Tratamientos', href: '#tratamientos', seccion: 'treatments' },
    { label: 'La Dra.', href: '#sobre-la-dra', seccion: 'about' },
    { label: 'Proceso', href: '#proceso', seccion: 'journey' },
    { label: 'Contenido', href: '#contenido', seccion: 'education' },
    { label: 'Contacto', href: '#contacto', seccion: 'contact' },
];

/** Enlaces del menú según la página: en el home se ocultan los de secciones apagadas en el CMS. */
export function useNavLinks() {
    const { url, props } = usePage();
    const home = url === '/' || url.startsWith('/#') || url.startsWith('/?');
    return navLinks
        .filter((l) => !home || props.contenido?.[l.seccion]?.visible !== false)
        .map((l) => ({ ...l, href: home ? l.href : `/${l.href}` }));
}
