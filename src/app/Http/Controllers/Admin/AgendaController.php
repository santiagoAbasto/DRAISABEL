<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Bloqueo;
use App\Models\Cita;
use App\Models\Horario;
use App\Models\Temporada;
use App\Services\Disponibilidad;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/** Cuándo atiende la Dra.: horarios semanales por sede, viajes (temporadas) y bloqueos. */
class AgendaController extends Controller
{
    private const DIAS = [1 => 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

    public function index(Disponibilidad $disponibilidad)
    {
        $ahora = $this->ahora();
        $hoy = $ahora->startOfDay();

        // Cupos de evaluación (los más cortos) por día y sede: vista rápida de dónde atiende.
        $resumen = collect(config('agenda.sedes'))->keys()->mapWithKeys(fn ($sede) => [
            $sede => collect($disponibilidad->dias($sede, (int) config('agenda.evaluacion_min'), $hoy, 14))->map(fn ($horas) => count($horas)),
        ]);

        return Inertia::render('Admin/Agenda/Index', [
            'sedes' => config('agenda.sedes'),
            'horarios' => Horario::orderBy('dia')->orderBy('desde')->get(),
            'temporadas' => Temporada::where('hasta', '>=', $hoy->toDateString())->orderBy('desde')->get(),
            'bloqueos' => Bloqueo::where('fin', '>', $ahora)->orderBy('inicio')->get(),
            'resumen' => $resumen,
        ]);
    }

    public function storeHorario(Request $request)
    {
        $v = $request->validate([
            'sede' => ['required', Rule::in(array_keys(config('agenda.sedes')))],
            'dias' => 'required|array|min:1',
            'dias.*' => 'integer|between:1,7',
            'desde' => 'required|date_format:H:i',
            'hasta' => 'required|date_format:H:i|after:desde',
        ], [
            'dias.required' => 'Elige al menos un día.',
            'hasta.after' => 'La hora de cierre debe ser posterior a la de inicio.',
        ]);

        // Se compara en PHP: las columnas time difieren entre Postgres y SQLite.
        $cruces = Horario::where('sede', $v['sede'])->whereIn('dia', $v['dias'])->get()
            ->filter(fn ($h) => substr($h->desde, 0, 5) < $v['hasta'] && substr($h->hasta, 0, 5) > $v['desde']);
        if ($cruces->isNotEmpty()) {
            $h = $cruces->first();
            throw ValidationException::withMessages([
                'desde' => sprintf('Se cruza con el horario del %s de %s a %s.', self::DIAS[$h->dia], substr($h->desde, 0, 5), substr($h->hasta, 0, 5)),
            ]);
        }

        foreach (array_unique($v['dias']) as $dia) {
            Horario::create(['sede' => $v['sede'], 'dia' => $dia, 'desde' => $v['desde'], 'hasta' => $v['hasta']]);
        }

        return back()->with('success', 'Horario agregado.');
    }

    public function destroyHorario(Horario $horario)
    {
        $horario->delete();

        return back()->with('success', 'Horario quitado.');
    }

    public function storeTemporada(Request $request)
    {
        $viajes = collect(config('agenda.sedes'))->reject(fn ($s) => $s['base'])->keys()->all();
        $v = $request->validate([
            'sede' => ['required', Rule::in($viajes)],
            'desde' => 'required|date|after_or_equal:today',
            'hasta' => 'required|date|after_or_equal:desde',
            'nota' => 'nullable|string|max:255',
        ], [
            'desde.after_or_equal' => 'El viaje no puede empezar en el pasado.',
            'hasta.after_or_equal' => 'La fecha de regreso no puede ser anterior a la de ida.',
        ]);

        $cruce = Temporada::all()->first(
            fn ($t) => $t->desde->toDateString() <= $v['hasta'] && $t->hasta->toDateString() >= $v['desde']
        );
        if ($cruce) {
            throw ValidationException::withMessages([
                'desde' => sprintf('Se cruza con el viaje del %s al %s.', $cruce->desde->format('d/m'), $cruce->hasta->format('d/m')),
            ]);
        }

        Temporada::create($v);

        // Esos días la sede base cierra: avisar si ya había citas ahí.
        $afectadas = Cita::where('estado', '!=', 'cancelada')->where('sede', '!=', $v['sede'])
            ->where('fecha_hora', '>=', $v['desde'])
            ->where('fecha_hora', '<', CarbonImmutable::parse($v['hasta'])->addDay()->toDateString())
            ->count();

        return back()->with('success', 'Viaje guardado.'.$this->aviso($afectadas));
    }

    public function destroyTemporada(Temporada $temporada)
    {
        $temporada->delete();

        return back()->with('success', 'Viaje quitado.');
    }

    public function storeBloqueo(Request $request)
    {
        $v = $request->validate([
            'sede' => ['nullable', Rule::in(array_keys(config('agenda.sedes')))],
            'inicio' => 'required|date',
            'fin' => 'required|date|after:inicio',
            'motivo' => 'nullable|string|max:255',
        ], [
            'fin.after' => 'El final del bloqueo debe ser posterior al inicio.',
        ]);

        Bloqueo::create($v);

        $afectadas = Cita::where('estado', '!=', 'cancelada')
            ->when($v['sede'] ?? null, fn ($q, $sede) => $q->where('sede', $sede))
            ->where('fecha_hora', '>=', $v['inicio'])->where('fecha_hora', '<', $v['fin'])
            ->count();

        return back()->with('success', 'Bloqueo guardado.'.$this->aviso($afectadas));
    }

    public function destroyBloqueo(Bloqueo $bloqueo)
    {
        $bloqueo->delete();

        return back()->with('success', 'Bloqueo quitado.');
    }

    /** Hora local de la sede base, sin zona (como citas.fecha_hora). */
    private function ahora(): CarbonImmutable
    {
        $tz = collect(config('agenda.sedes'))->firstWhere('base', true)['tz'];

        return CarbonImmutable::parse(now($tz)->format('Y-m-d H:i:s'));
    }

    private function aviso(int $citas): string
    {
        return $citas
            ? sprintf(' Ojo: %s en esas fechas; revísala%s en Citas.', $citas === 1 ? 'hay 1 cita' : "hay {$citas} citas", $citas === 1 ? '' : 's')
            : '';
    }
}
