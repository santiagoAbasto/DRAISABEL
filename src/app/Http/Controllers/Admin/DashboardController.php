<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Cita;
use App\Models\Cotizacion;
use App\Models\Horario;
use App\Models\Paciente;
use App\Models\Sesion;
use App\Models\Temporada;
use Carbon\CarbonImmutable;
use Inertia\Inertia;

/** Inicio del panel: lo de hoy primero, y las cifras reales del mes. */
class DashboardController extends Controller
{
    public function __invoke()
    {
        $base = collect(config('agenda.sedes'))->search(fn ($s) => $s['base']);
        // Hora local sin zona, igual que citas.fecha_hora.
        $ahora = CarbonImmutable::parse(now(config("agenda.sedes.{$base}.tz"))->format('Y-m-d H:i:s'));
        $hoy = $ahora->startOfDay();
        $mes = $hoy->startOfMonth();

        $viaje = Temporada::where('desde', '<=', $hoy->toDateString())->where('hasta', '>=', $hoy->toDateString())->first();
        $sedeHoy = $viaje?->sede ?? $base;

        return Inertia::render('Admin/Dashboard', [
            'hoy' => [
                'fecha' => $hoy->toDateString(),
                'sede' => $sedeHoy,
                'horario' => Horario::where('sede', $sedeHoy)->where('dia', $hoy->isoWeekday())->orderBy('desde')->get(['desde', 'hasta']),
                'citas' => Cita::with(['paciente:id,nombre_completo,telefono', 'tratamiento:id,nombre'])
                    ->where('fecha_hora', '>=', $hoy)->where('fecha_hora', '<', $hoy->addDay())
                    ->orderBy('fecha_hora')->get(),
            ],
            'proximas' => Cita::with(['paciente:id,nombre_completo', 'tratamiento:id,nombre'])
                ->where('estado', '!=', 'cancelada')
                ->where('fecha_hora', '>=', $hoy->addDay())->where('fecha_hora', '<', $hoy->addDays(8))
                ->orderBy('fecha_hora')->limit(8)->get(),
            'viaje' => Temporada::where('hasta', '>=', $hoy->toDateString())->orderBy('desde')->first(),
            'sinHorario' => collect(config('agenda.sedes'))->keys()
                ->reject(fn ($s) => Horario::where('sede', $s)->exists())->values(),
            'semanas' => $this->semanas($hoy),
            'servicios' => $this->servicios($hoy),
            'cifras' => [
                'pacientes' => Paciente::count(),
                'pacientesMes' => Paciente::where('created_at', '>=', $mes)->count(),
                'citasMes' => Cita::where('estado', '!=', 'cancelada')->where('fecha_hora', '>=', $mes)->where('fecha_hora', '<', $mes->addMonth())->count(),
                'webMes' => Cita::where('origen', 'web')->where('created_at', '>=', $mes)->count(),
                'sesionesMes' => Sesion::where('fecha', '>=', $mes->toDateString())->count(),
                'cotizadoMes' => (float) Cotizacion::where('created_at', '>=', $mes)->sum('total'),
            ],
        ]);
    }

    /** Citas no canceladas por semana (lunes a domingo), las últimas 10 incluida la actual. */
    private function semanas(CarbonImmutable $hoy): array
    {
        $inicio = $hoy->startOfWeek()->subWeeks(9);
        $porSemana = Cita::where('estado', '!=', 'cancelada')
            ->where('fecha_hora', '>=', $inicio)->where('fecha_hora', '<', $hoy->startOfWeek()->addWeek())
            ->get(['fecha_hora'])
            ->countBy(fn ($c) => $c->fecha_hora->copy()->startOfWeek()->toDateString());

        return collect(range(0, 9))->map(function ($i) use ($inicio, $porSemana) {
            $semana = $inicio->addWeeks($i)->toDateString();

            return ['semana' => $semana, 'citas' => $porSemana->get($semana, 0)];
        })->all();
    }

    /** Lo más pedido en los últimos 90 días (evaluaciones y cada tratamiento). */
    private function servicios(CarbonImmutable $hoy): array
    {
        return Cita::with('tratamiento:id,nombre')->where('estado', '!=', 'cancelada')
            ->where('fecha_hora', '>=', $hoy->subDays(90))
            ->get(['tipo', 'tratamiento_id'])
            ->countBy(fn ($c) => $c->tipo === 'evaluacion' ? 'Evaluación' : ($c->tratamiento?->nombre ?? 'Tratamiento'))
            ->sortDesc()->take(5)
            ->map(fn ($n, $nombre) => ['nombre' => $nombre, 'citas' => $n])->values()->all();
    }
}
