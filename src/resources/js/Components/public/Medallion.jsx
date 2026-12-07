import Icon from '@/Components/public/Icon';

const box = { sm: 'h-10 w-10', md: 'h-12 w-12', lg: 'h-16 w-16' };
const glyph = { sm: 'h-5 w-5', md: 'h-6 w-6', lg: 'h-7 w-7' };

/** Disco convexo de porcelana con un icono a dos tonos (estilos en app.css). */
export default function Medallion({ icon, size = 'md', dark = false, className = '' }) {
    return (
        <span
            className={`grid shrink-0 place-items-center rounded-full ${
                dark ? 'medallion-dark' : 'medallion'
            } ${box[size]} ${className}`}
        >
            <Icon name={icon} className={glyph[size]} />
        </span>
    );
}
