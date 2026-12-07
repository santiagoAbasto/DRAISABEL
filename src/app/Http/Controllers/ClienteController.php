<?php

namespace App\Http\Controllers;

use App\Models\Cotizacion;
use App\Models\Paciente;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;

/** Área de la paciente: solo ve su propia ficha (pacientes.user_id). */
class ClienteController extends Controller
{
    public function index(Request $request)
    {
        // Sin ficha enlazada, un Paciente vacío devuelve listas vacías en vez de fallar.
        $p = $request->user()->paciente ?? new Paciente;
        $base = collect(config('agenda.sedes'))->search(fn ($s) => $s['base']);
        $ahora = now(config("agenda.sedes.{$base}.tz"))->format('Y-m-d H:i:s');

        return Inertia::render('Cliente/Dashboard', [
            'proximas' => $p->citas()->with('tratamiento:id,nombre')->where('fecha_hora', '>=', $ahora)->orderBy('fecha_hora')->get(),
            'pasadas' => $p->citas()->with('tratamiento:id,nombre')->where('fecha_hora', '<', $ahora)->orderByDesc('fecha_hora')->limit(20)->get(),
            'sesiones' => $p->sesiones()->with('tratamiento:id,nombre')->orderByDesc('fecha')
                ->get(['id', 'paciente_id', 'tratamiento_id', 'fecha', 'foto_antes', 'foto_despues']),
            'cotizaciones' => $p->cotizaciones()->with('tratamientos')->latest()->get(),
        ]);
    }

    public function pdf(Request $request, Cotizacion $cotizacion)
    {
        abort_unless((int) $cotizacion->paciente_id === (int) $request->user()->paciente?->id, 404);
        $cotizacion->load('paciente', 'tratamientos');

        return Pdf::loadView('pdf.cotizacion', compact('cotizacion'))->stream("cotizacion-{$cotizacion->id}.pdf");
    }
}
