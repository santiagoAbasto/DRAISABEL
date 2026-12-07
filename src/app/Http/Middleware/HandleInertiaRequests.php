<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'flash' => [
                'reserva' => fn () => $request->session()->get('reserva'),
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            // Datos del consultorio editables en el CMS (nombre, WhatsApp, redes, sedes, avisos).
            'sitio' => fn () => \App\Models\Contenido::seccion('general'),
            // Aviso del menú del panel: solicitudes por confirmar.
            'pendientes' => fn () => $request->user()?->isAdmin()
                ? \App\Models\Cita::where('estado', 'pendiente')->count()
                : null,
        ];
    }
}
