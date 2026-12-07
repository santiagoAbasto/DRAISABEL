<?php

namespace App\Http\Controllers;

use App\Models\Cita;
use App\Models\Paciente;
use App\Models\Tratamiento;
use App\Services\Disponibilidad;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

/** Solicitud pública de cita: queda pendiente hasta que la Dra. la confirma. */
class ReservaController extends Controller
{
    public function create()
    {
        return Inertia::render('Agendar', [
            'sedes' => collect(config('agenda.sedes'))->map(fn ($s) => ['base' => $s['base']]),
            'ventana' => config('agenda.ventana_dias'),
            'precios' => Tratamiento::paraWeb(),
        ]);
    }

    /** Cupos libres de una sede en una ventana de días (lo consulta la página al elegir). */
    public function cupos(Request $request, Disponibilidad $agenda)
    {
        $data = $request->validate([
            'sede' => 'required|in:'.implode(',', array_keys(config('agenda.sedes'))),
            'tratamiento' => 'nullable|string|exists:tratamientos,nombre',
            'desde' => 'nullable|date_format:Y-m-d',
        ]);

        $manana = CarbonImmutable::now(config("agenda.sedes.{$data['sede']}.tz"))->addDay()->startOfDay();
        $tope = $manana->addDays(config('agenda.max_dias'));
        $desde = isset($data['desde']) ? CarbonImmutable::parse($data['desde']) : $manana;
        $desde = $desde->max($manana)->min($tope);
        $dias = min(config('agenda.ventana_dias'), $desde->diffInDays($tope) + 1);

        $tratamiento = isset($data['tratamiento']) ? Tratamiento::where('nombre', $data['tratamiento'])->first() : null;
        $cupos = $agenda->dias($data['sede'], $agenda->duracion($tratamiento), $desde, (int) $dias);

        return response()->json([
            'desde' => $desde->toDateString(),
            'minimo' => $manana->toDateString(),
            'maximo' => $tope->toDateString(),
            'dias' => collect($cupos)->map(fn ($horas, $fecha) => compact('fecha', 'horas'))->values(),
            'temporadas' => $agenda->proximasTemporadas($data['sede']),
        ]);
    }

    public function store(Request $request, Disponibilidad $agenda)
    {
        $data = $request->validate([
            'tipo' => 'required|in:evaluacion,tratamiento',
            'tratamiento' => 'nullable|required_if:tipo,tratamiento|string|exists:tratamientos,nombre',
            'sede' => 'required|in:cochabamba,iquique',
            'fecha' => 'required|date_format:Y-m-d|after:today|before:+6 months',
            'hora' => 'required|date_format:H:i',
            'nombre' => 'required|string|min:3|max:120',
            'telefono' => ['required', 'string', 'max:30', 'regex:/^\+?[\d\s()-]{7,}$/'],
            'correo' => 'nullable|email|max:120',
            'comentario' => 'nullable|string|max:1000',
        ], [
            'tratamiento.required_if' => 'Elige el tratamiento que te interesa.',
            'fecha.after' => 'Elige una fecha a partir de mañana.',
            'telefono.regex' => 'Escribe un número de WhatsApp válido, con código de país.',
        ]);

        $tratamiento = $data['tipo'] === 'tratamiento'
            ? Tratamiento::where('nombre', $data['tratamiento'])->first()
            : null;
        $duracion = $agenda->duracion($tratamiento);

        // Un solo candado para la agenda: la web y el admin no pueden tomar el mismo cupo a la vez.
        try {
            $propia = $request->user()?->paciente; // una paciente con cuenta reserva a su propia ficha
            $creada = Cache::lock('agenda:reservar', 10)->block(5, function () use ($agenda, $data, $tratamiento, $duracion, $propia) {
                if (! $agenda->libre($data['sede'], $duracion, $data['fecha'], $data['hora'])) {
                    return false;
                }
                $paciente = $propia ?? Paciente::firstOrCreate(
                    ['telefono' => preg_replace('/[^\d+]/', '', $data['telefono'])],
                    ['nombre_completo' => $data['nombre'], 'correo' => $data['correo'] ?? null],
                );
                Cita::create([
                    'paciente_id' => $paciente->id,
                    'tratamiento_id' => $tratamiento?->id,
                    'tipo' => $data['tipo'],
                    'sede' => $data['sede'],
                    'origen' => 'web',
                    'profesional' => config('agenda.profesional'),
                    'fecha_hora' => "{$data['fecha']} {$data['hora']}:00",
                    'duracion_min' => $duracion,
                    'estado' => 'pendiente',
                    'observaciones' => trim('Solicitud web de '.$data['nombre'].'. '.($data['comentario'] ?? '')),
                ]);

                return true;
            });
        } catch (LockTimeoutException) {
            $creada = false;
        }

        if (! $creada) {
            return back()->withErrors(['hora' => 'Ese horario ya no está disponible. Elige otro, por favor.'])->withInput();
        }

        return redirect()->route('agendar')->with('reserva', [
            'tipo' => $data['tipo'],
            'tratamiento' => $tratamiento?->nombre,
            'sede' => $data['sede'],
            'fecha' => $data['fecha'],
            'hora' => $data['hora'],
            'nombre' => strtok($data['nombre'], ' '),
        ]);
    }
}
