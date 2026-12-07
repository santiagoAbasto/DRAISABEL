<?php

namespace Tests\Feature;

use App\Models\Cita;
use App\Models\Cotizacion;
use App\Models\Paciente;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClienteTest extends TestCase
{
    use RefreshDatabase;

    private function cita(Paciente $p, string $cuando): Cita
    {
        return Cita::create(['paciente_id' => $p->id, 'tipo' => 'evaluacion', 'sede' => 'cochabamba', 'profesional' => 'Dra.',
            'estado' => 'pendiente', 'duracion_min' => 30, 'fecha_hora' => $cuando]);
    }

    public function test_la_paciente_ve_solo_lo_suyo(): void
    {
        $user = User::factory()->create(['role' => 'cliente']);
        $mia = Paciente::create(['user_id' => $user->id, 'nombre_completo' => 'Mía']);
        $otra = Paciente::create(['nombre_completo' => 'Otra']);
        $this->cita($mia, now()->addDays(3)->format('Y-m-d 10:00:00'));
        $this->cita($mia, now()->subDays(3)->format('Y-m-d 10:00:00'));
        $this->cita($otra, now()->addDays(4)->format('Y-m-d 10:00:00'));
        $cotMia = Cotizacion::create(['paciente_id' => $mia->id, 'total' => 100]);
        $cotOtra = Cotizacion::create(['paciente_id' => $otra->id, 'total' => 200]);

        $this->actingAs($user)->get(route('cliente.dashboard'))->assertInertia(fn ($page) => $page
            ->component('Cliente/Dashboard')->has('proximas', 1)->has('pasadas', 1)->has('cotizaciones', 1));
        $this->get(route('cliente.cotizaciones.pdf', $cotMia))->assertOk();
        $this->get(route('cliente.cotizaciones.pdf', $cotOtra))->assertNotFound();
    }

    public function test_cuenta_sin_ficha_no_falla(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'cliente']))
            ->get(route('cliente.dashboard'))->assertOk()->assertInertia(fn ($page) => $page->has('proximas', 0));
    }
}
