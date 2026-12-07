<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Cita;
use App\Models\Paciente;
use App\Models\Tratamiento;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class CitaController extends Controller
{
    /**
     * Listar todas las citas.
     */
    public function index(Request $request)
    {
        $vista = in_array($request->query('vista'), ['proximas', 'pendientes', 'pasadas', 'todas'], true)
            ? $request->query('vista') : 'proximas';
        // fecha_hora es hora local sin zona: se compara con el inicio del día local.
        $hoy = now(config('agenda.sedes.cochabamba.tz'))->toDateString();

        $citas = Cita::with(['paciente', 'tratamiento'])
            ->when($vista === 'proximas', fn ($q) => $q->where('fecha_hora', '>=', $hoy)->orderBy('fecha_hora'))
            ->when($vista === 'pendientes', fn ($q) => $q->where('estado', 'pendiente')->orderBy('fecha_hora'))
            ->when($vista === 'pasadas', fn ($q) => $q->where('fecha_hora', '<', $hoy)->orderByDesc('fecha_hora'))
            ->when($vista === 'todas', fn ($q) => $q->orderByDesc('fecha_hora'))
            ->limit(300)
            ->get();

        return Inertia::render('Admin/Citas/Index', compact('citas', 'vista'));
    }

    /**
     * Formulario para agendar nueva cita.
     */
    public function create()
    {
        $pacientes = Paciente::orderBy('nombre_completo')->get();
        $tratamientos = Tratamiento::orderBy('nombre')->get();

        return Inertia::render('Admin/Citas/Create', compact('pacientes', 'tratamientos'));
    }

    /**
     * Guardar nueva cita en base de datos.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'paciente_id'    => 'required|exists:pacientes,id',
            'tipo'           => 'required|in:evaluacion,tratamiento',
            'tratamiento_id' => 'nullable|required_if:tipo,tratamiento|exists:tratamientos,id',
            'sede'           => 'required|in:cochabamba,iquique',
            'profesional'    => 'nullable|string|max:255',
            'sala'           => 'nullable|string|max:255',
            'fecha_hora'     => 'required|date|after:now',
            'estado'         => 'required|in:pendiente,confirmada,cancelada',
            'observaciones'  => 'nullable|string',
        ]);

        $validated['profesional'] = ($validated['profesional'] ?? null) ?: config('agenda.profesional');
        if ($validated['tipo'] === 'evaluacion') {
            $validated['tratamiento_id'] = null;
        }
        $validated['duracion_min'] = app(\App\Services\Disponibilidad::class)
            ->duracion(Tratamiento::find($validated['tratamiento_id']));

        // Mismo candado que la web (ReservaController): nadie toma el cupo entre la revisión y el guardado.
        try {
            Cache::lock('agenda:reservar', 10)->block(5, function () use ($validated) {
                // La Dra. es una sola: no se le cruzan dos citas, aunque sean en sedes distintas.
                if ($validated['estado'] !== 'cancelada') {
                    $ini = \Carbon\CarbonImmutable::parse($validated['fecha_hora']);
                    $fin = $ini->addMinutes($validated['duracion_min']);
                    $cruce = Cita::with('paciente')->where('estado', '!=', 'cancelada')
                        ->whereBetween('fecha_hora', [$ini->subDay(), $fin])->get()
                        ->first(fn ($c) => $c->fecha_hora < $fin && $c->fecha_hora->copy()->addMinutes($c->duracion_min) > $ini);
                    if ($cruce) {
                        throw ValidationException::withMessages([
                            'fecha_hora' => sprintf('Se cruza con la cita de %s a las %s.', $cruce->paciente?->nombre_completo ?? 'otra paciente', $cruce->fecha_hora->format('H:i')),
                        ]);
                    }
                }

                Cita::create($validated + ['origen' => 'admin']);
            });
        } catch (LockTimeoutException) {
            throw ValidationException::withMessages(['fecha_hora' => 'La agenda está ocupada guardando otra cita. Intenta de nuevo.']);
        }

        return redirect()->route('admin.citas.index')
                         ->with('success', 'Cita agendada correctamente.');
    }

    /**
     * Confirmar o cancelar una cita (las solicitudes web llegan pendientes).
     */
    public function update(Request $request, Cita $cita)
    {
        $cita->update($request->validate([
            'estado' => 'required|in:pendiente,confirmada,cancelada',
        ]));

        return back()->with('success', 'Cita '.$cita->estado.'.');
    }

    /**
     * Vista de calendario con todas las citas.
     */
    public function calendario()
    {
        return Inertia::render('Admin/Citas/Calendario', [
            'citas' => Cita::with(['paciente', 'tratamiento'])->get(),
            'temporadas' => \App\Models\Temporada::all(),
            'bloqueos' => \App\Models\Bloqueo::all(),
        ]);
    }

    /**
     * Eliminar una cita existente.
     */
    public function destroy(Cita $cita)
    {
        $cita->delete();

        return redirect()->route('admin.citas.index')
                         ->with('success', 'Cita eliminada correctamente.');
    }
}
