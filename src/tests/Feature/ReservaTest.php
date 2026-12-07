<?php

namespace Tests\Feature;

use App\Models\Cita;
use App\Models\Paciente;
use App\Models\Tratamiento;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class ReservaTest extends TestCase
{
    use RefreshDatabase;

    private function datos(array $extra = []): array
    {
        return array_merge([
            'tipo' => 'evaluacion',
            'sede' => 'cochabamba',
            'fecha' => Carbon::now()->next(Carbon::MONDAY)->format('Y-m-d'),
            'hora' => '16:00',
            'nombre' => 'Ana Rojas',
            'telefono' => '+591 7123 4567',
        ], $extra);
    }

    public function test_la_pagina_de_agenda_carga(): void
    {
        $this->get('/agendar')->assertOk();
    }

    public function test_una_evaluacion_queda_pendiente_sin_tratamiento(): void
    {
        $this->post('/agendar', $this->datos())
            ->assertRedirect('/agendar')
            ->assertSessionHas('reserva.nombre', 'Ana');

        $cita = Cita::sole();
        $this->assertSame('evaluacion', $cita->tipo);
        $this->assertNull($cita->tratamiento_id);
        $this->assertSame(['web', 'pendiente', 'cochabamba'], [$cita->origen, $cita->estado, $cita->sede]);
        $this->assertSame('+59171234567', Paciente::sole()->telefono);
    }

    public function test_un_tratamiento_se_vincula_y_reutiliza_al_paciente(): void
    {
        Paciente::create(['nombre_completo' => 'Ana Rojas', 'telefono' => '+59171234567']);
        $botox = Tratamiento::create(['nombre' => 'Botox 1 zona', 'categoria' => 'Botox y rellenos', 'precio' => 1400]);

        $this->post('/agendar', $this->datos(['tipo' => 'tratamiento', 'tratamiento' => 'Botox 1 zona']))
            ->assertRedirect('/agendar');

        $this->assertSame($botox->id, Cita::sole()->tratamiento_id);
        $this->assertSame(1, Paciente::count());
    }

    public function test_no_se_puede_reservar_dos_veces_el_mismo_cupo(): void
    {
        $this->post('/agendar', $this->datos())->assertRedirect('/agendar');
        $this->post('/agendar', $this->datos(['telefono' => '+591 7999 9999']))->assertSessionHasErrors('hora');

        $this->assertSame(1, Cita::count());
        $this->assertSame(30, Cita::sole()->duracion_min);
    }

    public function test_cupos_devuelve_la_ventana_de_dias(): void
    {
        $this->getJson('/agendar/cupos?sede=cochabamba')
            ->assertOk()
            ->assertJsonCount(14, 'dias')
            ->assertJsonStructure(['desde', 'minimo', 'maximo', 'dias' => [['fecha', 'horas']], 'temporadas']);

        $this->getJson('/agendar/cupos?sede=lima')->assertStatus(422);
    }

    public function test_rechaza_tratamiento_vacio_y_horario_fuera_de_la_sede(): void
    {
        $this->post('/agendar', $this->datos(['tipo' => 'tratamiento']))
            ->assertSessionHasErrors('tratamiento');

        $domingo = Carbon::now()->next(Carbon::SUNDAY)->format('Y-m-d');
        $this->post('/agendar', $this->datos(['fecha' => $domingo]))
            ->assertSessionHasErrors('hora');

        $this->post('/agendar', $this->datos(['hora' => '09:00']))
            ->assertSessionHasErrors('hora');

        $this->assertSame(0, Cita::count());
    }
}
