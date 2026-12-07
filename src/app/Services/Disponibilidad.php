<?php

namespace App\Services;

use App\Models\Bloqueo;
use App\Models\Cita;
use App\Models\Horario;
use App\Models\Temporada;
use App\Models\Tratamiento;
use Carbon\CarbonImmutable;

/**
 * Cupos = horario de la sede ∩ días en que la Dra. está ahí − bloqueos − citas.
 * Las horas son locales de cada sede, sin zona (igual que citas.fecha_hora).
 * La Dra. es una sola: cualquier cita no cancelada ocupa su tiempo, en cualquier sede.
 */
class Disponibilidad
{
    public function duracion(?Tratamiento $tratamiento): int
    {
        return $tratamiento?->duracion_min ?? (int) config('agenda.evaluacion_min');
    }

    /**
     * Horas de inicio libres por día.
     *
     * @return array<string, list<string>>  'Y-m-d' => ['15:00', '15:30', …]
     */
    public function dias(string $sede, int $duracion, CarbonImmutable $desde, int $dias): array
    {
        $desde = $desde->startOfDay();
        $hasta = $desde->addDays($dias);
        $base = (bool) config("agenda.sedes.{$sede}.base");
        $paso = (int) config('agenda.paso_min');
        $ahora = CarbonImmutable::parse(now(config("agenda.sedes.{$sede}.tz"))->format('Y-m-d H:i:s'));

        $temporadas = Temporada::where('hasta', '>=', $desde->toDateString())
            ->where('desde', '<', $hasta->toDateString())->get();
        $horarios = Horario::where('sede', $sede)->orderBy('desde')->get()->groupBy('dia');

        $ocupado = Cita::where('estado', '!=', 'cancelada')
            ->where('fecha_hora', '>=', $desde->subDay())->where('fecha_hora', '<', $hasta)
            ->get(['fecha_hora', 'duracion_min'])
            ->map(function ($c) {
                $ini = $c->fecha_hora->toImmutable();

                return [$ini, $ini->addMinutes($c->duracion_min)];
            })
            ->concat(
                Bloqueo::where(fn ($q) => $q->whereNull('sede')->orWhere('sede', $sede))
                    ->where('inicio', '<', $hasta)->where('fin', '>', $desde)->get()
                    ->map(fn ($b) => [$b->inicio->toImmutable(), $b->fin->toImmutable()])
            );

        $out = [];
        for ($dia = $desde; $dia < $hasta; $dia = $dia->addDay()) {
            $fecha = $dia->toDateString();
            $temporada = $temporadas->first(
                fn ($t) => $t->desde->toDateString() <= $fecha && $t->hasta->toDateString() >= $fecha
            );
            // Base: abre salvo que la Dra. esté en otra sede. Resto: solo en sus temporadas.
            $abre = $base ? (! $temporada || $temporada->sede === $sede) : $temporada?->sede === $sede;

            $out[$fecha] = [];
            if (! $abre) {
                continue;
            }
            foreach ($horarios->get($dia->isoWeekday(), []) as $h) {
                $cierre = $dia->setTimeFromTimeString($h->hasta);
                for ($ini = $dia->setTimeFromTimeString($h->desde); $ini->addMinutes($duracion) <= $cierre; $ini = $ini->addMinutes($paso)) {
                    $fin = $ini->addMinutes($duracion);
                    if ($ini > $ahora && ! $ocupado->contains(fn ($o) => $ini < $o[1] && $fin > $o[0])) {
                        $out[$fecha][] = $ini->format('H:i');
                    }
                }
            }
        }

        return $out;
    }

    public function libre(string $sede, int $duracion, string $fecha, string $hora): bool
    {
        $dia = $this->dias($sede, $duracion, CarbonImmutable::parse($fecha), 1);

        return in_array($hora, $dia[$fecha] ?? [], true);
    }

    /** Próximas temporadas de una sede (para avisar en qué fechas estará la Dra.). */
    public function proximasTemporadas(string $sede, int $limite = 3)
    {
        return Temporada::where('sede', $sede)->where('hasta', '>=', now()->toDateString())
            ->orderBy('desde')->limit($limite)->get(['desde', 'hasta', 'nota']);
    }
}
