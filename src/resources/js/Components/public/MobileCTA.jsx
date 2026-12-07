import Button from '@/Components/public/Button';
import { usePage } from '@inertiajs/react';

/**
 * CTA fijo inferior — solo móvil. "Agendar evaluación" siempre a un toque.
 */
export default function MobileCTA() {
    // En la propia página de agenda sobra: el formulario ya está a la vista.
    if (usePage().url.startsWith('/agendar')) return null;

    return (
        <div className="fixed inset-x-0 bottom-0 z-[55] border-t border-cocoa/10 bg-ivory/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:hidden">
            <Button
                href={route('agendar')}
                variant="primary"
                size="lg"
                icon="calendar"
                className="w-full"
            >
                Agendar evaluación
            </Button>
        </div>
    );
}
