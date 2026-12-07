<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\CotizacionMail;
use App\Models\Cotizacion;
use App\Models\Paciente;
use App\Models\Tratamiento;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class CotizacionController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Cotizaciones/Index', [
            'cotizaciones' => Cotizacion::with(['paciente:id,nombre_completo,telefono,correo', 'tratamientos'])->latest()->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Cotizaciones/Create', [
            'pacientes' => Paciente::orderBy('nombre_completo')->get(['id', 'nombre_completo', 'telefono', 'correo']),
            'tratamientos' => Tratamiento::orderBy('categoria')->orderBy('nombre')->get(['id', 'nombre', 'categoria', 'precio', 'cantidad_sesiones']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'paciente_id' => 'required|exists:pacientes,id',
            'tratamientos' => 'required|array|min:1',
            'tratamientos.*.id' => 'required|distinct|exists:tratamientos,id',
            'tratamientos.*.cantidad' => 'required|integer|min:1|max:50',
            'enviar' => 'boolean',
        ], [
            'tratamientos.required' => 'Agrega al menos un tratamiento.',
            'tratamientos.*.id.distinct' => 'Ese tratamiento ya está en la lista: sube la cantidad.',
        ]);

        // El precio se copia al subtotal: si mañana cambia, la cotización conserva el de hoy.
        $cotizacion = DB::transaction(function () use ($validated) {
            $precios = Tratamiento::whereIn('id', collect($validated['tratamientos'])->pluck('id'))->pluck('precio', 'id');
            $lineas = collect($validated['tratamientos'])->mapWithKeys(fn ($t) => [
                $t['id'] => ['cantidad' => $t['cantidad'], 'subtotal' => $precios[$t['id']] * $t['cantidad']],
            ]);
            $cotizacion = Cotizacion::create(['paciente_id' => $validated['paciente_id'], 'total' => $lineas->sum('subtotal')]);
            $cotizacion->tratamientos()->attach($lineas->all());

            return $cotizacion;
        });

        $mensaje = 'Cotización guardada.';
        $correo = $cotizacion->paciente->correo;
        if (($validated['enviar'] ?? false) && $correo) {
            try {
                Mail::to($correo)->send(new CotizacionMail($cotizacion));
                $mensaje = "Cotización guardada y enviada a {$correo}.";
            } catch (\Throwable $e) {
                report($e);
                $mensaje = 'Cotización guardada, pero el correo no salió. Descarga el PDF y envíalo por WhatsApp.';
            }
        }

        return redirect()->route('admin.cotizaciones.index')->with('success', $mensaje);
    }

    public function pdf(Cotizacion $cotizacion)
    {
        $cotizacion->load('paciente', 'tratamientos');

        return Pdf::loadView('pdf.cotizacion', compact('cotizacion'))
            ->stream("cotizacion-{$cotizacion->id}.pdf");
    }

    public function destroy(Cotizacion $cotizacion)
    {
        $cotizacion->delete();

        return back()->with('success', 'Cotización eliminada.');
    }
}
