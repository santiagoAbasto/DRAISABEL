<?php

namespace Tests\Feature;

use App\Models\Bloqueo;
use App\Models\Cita;
use App\Models\Horario;
use App\Models\Paciente;
use App\Models\Temporada;
use App\Services\Disponibilidad;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** La migración ya carga el horario real de Cochabamba (L–V 15–20, Sáb 10–16). */
class DisponibilidadTest extends TestCase
{
    use RefreshDatabase;

    private CarbonImmutable $lunes;

    protected function setUp(): void
    {
        parent::setUp();
        $this->lunes = CarbonImmutable::now()->next('Monday');
    }

    private function dia(string $sede, int $duracion, ?CarbonImmutable $fecha = null): array
    {
        $fecha ??= $this->lunes;

        return app(Disponibilidad::class)->dias($sede, $duracion, $fecha, 1)[$fecha->toDateString()];
    }

    private function cita(string $hora, int $duracion, string $estado = 'confirmada'): void
    {
        $paciente = Paciente::firstOrCreate(['nombre_completo' => 'Prueba']);
        Cita::create([
            'paciente_id' => $paciente->id, 'tipo' => 'evaluacion', 'sede' => 'cochabamba',
            'profesional' => 'Dra.', 'estado' => $estado, 'duracion_min' => $duracion,
            'fecha_hora' => $this->lunes->toDateString()." {$hora}:00",
        ]);
    }

    public function test_cupos_respetan_horario_y_duracion(): void
    {
        $this->assertSame(['15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'], $this->dia('cochabamba', 60));
        $this->assertSame([], $this->dia('cochabamba', 60, $this->lunes->next('Sunday')));
    }

    public function test_una_cita_ocupa_su_tramo_y_una_cancelada_no(): void
    {
        $this->cita('16:00', 60);
        $this->cita('18:00', 60, 'cancelada');

        $this->assertSame(['15:00', '17:00', '17:30', '18:00', '18:30', '19:00'], $this->dia('cochabamba', 60));
    }

    public function test_un_bloqueo_quita_cupos(): void
    {
        Bloqueo::create(['sede' => null, 'inicio' => $this->lunes->setTime(15, 0), 'fin' => $this->lunes->setTime(18, 0)]);

        $this->assertSame(['18:00', '18:30', '19:00'], $this->dia('cochabamba', 60));
    }

    public function test_iquique_solo_atiende_en_su_temporada_y_cochabamba_cierra_esos_dias(): void
    {
        Horario::create(['sede' => 'iquique', 'dia' => 1, 'desde' => '10:00', 'hasta' => '12:00']);
        $this->assertSame([], $this->dia('iquique', 60));

        Temporada::create(['sede' => 'iquique', 'desde' => $this->lunes, 'hasta' => $this->lunes->addDays(4)]);

        $this->assertSame(['10:00', '10:30', '11:00'], $this->dia('iquique', 60));
        $this->assertSame([], $this->dia('cochabamba', 60));
        $this->assertNotEmpty($this->dia('cochabamba', 60, $this->lunes->addWeek()));
    }
}
