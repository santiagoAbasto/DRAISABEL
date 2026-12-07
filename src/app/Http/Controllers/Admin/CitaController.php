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
        $this->conCandado(function () use ($validated) {
            if ($validated['estado'] !== 'cancelada') {
                $this->revisarCruce($validated['fecha_hora'], $validated['duracion_min']);
            }
            Cita::create($validated + ['origen' => 'admin']);
        });

        return redirect()->route('admin.citas.index')
                         ->with('success', 'Cita agendada correctamente.');
    }

    /**
     * Confirmar o cancelar una cita (las solicitudes web llegan pendientes),
     * o reprogramarla a otra fecha y hora, con la misma revisión de cruces.
     */
    public function update(Request $request, Cita $cita)
    {
        if (! $request->has('fecha_hora')) {
            $cita->update($request->validate([
                'estado' => 'required|in:pendiente,confirmada,cancelada',
            ]));

            return back()->with('success', 'Cita '.$cita->estado.'.');
        }

        $datos = $request->validate([
            'fecha_hora' => 'required|date|after:now',
            'sede' => 'required|in:cochabamba,iquique',
        ]);

        $this->conCandado(function () use ($cita, $datos) {
            $this->revisarCruce($datos['fecha_hora'], $cita->duracion_min, $cita->id);
            // Una cita cancelada que se reprograma vuelve a la agenda como confirmada.
            $cita->update($datos + ['estado' => $cita->estado === 'cancelada' ? 'confirmada' : $cita->estado]);
        });

        return back()->with('success', 'Cita reprogramada para el '.$cita->fecha_hora->format('d/m H:i').'.');
    }

    private function conCandado(callable $guardar): void
    {
        try {
            Cache::lock('agenda:reservar', 10)->block(5, $guardar);
        } catch (LockTimeoutException) {
            throw ValidationException::withMessages(['fecha_hora' => 'La agenda está ocupada guardando otra cita. Intenta de nuevo.']);
        }
    }

    /** La Dra. es una sola: no se le cruzan dos citas, aunque sean en sedes distintas. */
    private function revisarCruce(string $fechaHora, int $duracion, ?int $excepto = null): void
    {
        $ini = \Carbon\CarbonImmutable::parse($fechaHora);
        $fin = $ini->addMinutes($duracion);
        $cruce = Cita::with('paciente')->where('estado', '!=', 'cancelada')
            ->when($excepto, fn ($q) => $q->whereKeyNot($excepto))
            ->whereBetween('fecha_hora', [$ini->subDay(), $fin])->get()
            ->first(fn ($c) => $c->fecha_hora < $fin && $c->fecha_hora->copy()->addMinutes($c->duracion_min) > $ini);
        if ($cruce) {
            throw ValidationException::withMessages([
                'fecha_hora' => sprintf('Se cruza con la cita de %s a las %s.', $cruce->paciente?->nombre_completo ?? 'otra paciente', $cruce->fecha_hora->format('H:i')),
            ]);
        }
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
