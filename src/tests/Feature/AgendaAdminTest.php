<?php

namespace Tests\Feature;

use App\Models\Bloqueo;
use App\Models\Cita;
use App\Models\Horario;
use App\Models\Paciente;
use App\Models\Temporada;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AgendaAdminTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create(['role' => 'admin']);
    }

    public function test_solo_el_admin_ve_la_agenda(): void
    {
        $this->get(route('admin.agenda.index'))->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create(['role' => 'cliente']))
            ->get(route('admin.agenda.index'))->assertForbidden();
        $this->actingAs($this->admin)->get(route('admin.agenda.index'))->assertOk()
            ->assertInertia(fn ($p) => $p->component('Admin/Agenda/Index')->has('resumen.cochabamba', 14)->has('resumen.iquique', 14));
    }

    public function test_agrega_horario_en_varios_dias_y_rechaza_cruces(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.agenda.horarios.store'), ['sede' => 'iquique', 'dias' => [1, 2], 'desde' => '09:00', 'hasta' => '13:00'])
            ->assertSessionHasNoErrors();
        $this->assertSame(2, Horario::where('sede', 'iquique')->count());

        // Pegado al anterior (13:00) sí se puede; cruzado no.
        $this->post(route('admin.agenda.horarios.store'), ['sede' => 'iquique', 'dias' => [1], 'desde' => '13:00', 'hasta' => '15:00'])
            ->assertSessionHasNoErrors();
        $this->post(route('admin.agenda.horarios.store'), ['sede' => 'iquique', 'dias' => [2], 'desde' => '12:00', 'hasta' => '14:00'])
            ->assertSessionHasErrors('desde');
        // Cochabamba ya tiene L–V 15–20 desde la migración.
        $this->post(route('admin.agenda.horarios.store'), ['sede' => 'cochabamba', 'dias' => [3], 'desde' => '19:00', 'hasta' => '21:00'])
            ->assertSessionHasErrors('desde');
        $this->post(route('admin.agenda.horarios.store'), ['sede' => 'iquique', 'dias' => [4], 'desde' => '15:00', 'hasta' => '10:00'])
            ->assertSessionHasErrors('hasta');
        $this->assertSame(3, Horario::where('sede', 'iquique')->count());
    }

    public function test_viajes_no_se_cruzan_y_avisan_citas_afectadas(): void
    {
        $lunes = CarbonImmutable::now()->next('Monday');
        $paciente = Paciente::create(['nombre_completo' => 'Prueba']);
        Cita::create([
            'paciente_id' => $paciente->id, 'tipo' => 'evaluacion', 'sede' => 'cochabamba', 'profesional' => 'Dra.',
            'estado' => 'confirmada', 'duracion_min' => 30, 'fecha_hora' => $lunes->setTime(16, 0),
        ]);

        $this->actingAs($this->admin)
            ->post(route('admin.agenda.temporadas.store'), ['sede' => 'iquique', 'desde' => $lunes->toDateString(), 'hasta' => $lunes->addDays(4)->toDateString()])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success', fn ($m) => str_contains($m, 'hay 1 cita'));

        $this->post(route('admin.agenda.temporadas.store'), ['sede' => 'iquique', 'desde' => $lunes->addDays(4)->toDateString(), 'hasta' => $lunes->addDays(8)->toDateString()])
            ->assertSessionHasErrors('desde');
        // La sede base no tiene viajes: siempre atiende salvo durante un viaje.
        $this->post(route('admin.agenda.temporadas.store'), ['sede' => 'cochabamba', 'desde' => $lunes->addDays(10)->toDateString(), 'hasta' => $lunes->addDays(11)->toDateString()])
            ->assertSessionHasErrors('sede');
        $this->assertSame(1, Temporada::count());

        $this->delete(route('admin.agenda.temporadas.destroy', Temporada::first()))->assertSessionHasNoErrors();
        $this->assertSame(0, Temporada::count());
    }

    public function test_bloqueo_valida_el_rango_y_quita_horas_de_la_web(): void
    {
        $lunes = CarbonImmutable::now()->next('Monday');
        $this->actingAs($this->admin)
            ->post(route('admin.agenda.bloqueos.store'), ['sede' => null, 'inicio' => $lunes->format('Y-m-d\T18:00'), 'fin' => $lunes->format('Y-m-d\T17:00')])
            ->assertSessionHasErrors('fin');

        $this->post(route('admin.agenda.bloqueos.store'), ['sede' => null, 'inicio' => $lunes->format('Y-m-d\T00:00'), 'fin' => $lunes->addDay()->format('Y-m-d\T00:00'), 'motivo' => 'Feriado'])
            ->assertSessionHasNoErrors();
        $this->assertSame(1, Bloqueo::count());

        $this->getJson(route('agendar.cupos', ['sede' => 'cochabamba', 'desde' => $lunes->toDateString()]))
            ->assertOk()
            ->assertJsonPath('dias.0.fecha', $lunes->toDateString())
            ->assertJsonPath('dias.0.horas', []);
    }

    public function test_el_panel_no_cruza_dos_citas_de_la_dra(): void
    {
        $lunes = CarbonImmutable::now()->next('Monday');
        $paciente = Paciente::create(['nombre_completo' => 'Prueba']);
        $cita = fn ($hora) => [
            'paciente_id' => $paciente->id, 'tipo' => 'evaluacion', 'sede' => 'iquique',
            'fecha_hora' => $lunes->format("Y-m-d\T{$hora}"), 'estado' => 'confirmada',
        ];

        $this->actingAs($this->admin)->post(route('admin.citas.store'), $cita('16:00'))->assertSessionHasNoErrors();
        $this->post(route('admin.citas.store'), $cita('16:15'))->assertSessionHasErrors('fecha_hora');
        $this->post(route('admin.citas.store'), $cita('16:30'))->assertSessionHasNoErrors();
        $this->assertSame(2, Cita::count());
    }

    public function test_reprograma_una_cita_sin_cruzarla_con_otra(): void
    {
        $lunes = CarbonImmutable::now()->next('Monday');
        $paciente = Paciente::create(['nombre_completo' => 'Prueba']);
        $nueva = fn ($hora, $estado = 'confirmada') => Cita::create([
            'paciente_id' => $paciente->id, 'tipo' => 'evaluacion', 'sede' => 'iquique',
            'fecha_hora' => $lunes->format("Y-m-d {$hora}"), 'estado' => $estado, 'duracion_min' => 30, 'profesional' => 'Dra.',
        ]);
        $a = $nueva('10:00');
        $nueva('16:00');
        $mover = fn ($cita, $hora) => $this->patch(route('admin.citas.update', $cita), [
            'fecha_hora' => $lunes->format("Y-m-d\T{$hora}"), 'sede' => 'cochabamba',
        ]);

        $this->actingAs($this->admin);
        $mover($a, '16:15')->assertSessionHasErrors('fecha_hora');
        $mover($a, '10:15')->assertSessionHasNoErrors(); // se cruza solo consigo misma: vale
        $this->assertSame('10:15', $a->fresh()->fecha_hora->format('H:i'));
        $this->assertSame('cochabamba', $a->fresh()->sede);

        $c = $nueva('12:00', 'cancelada');
        $mover($c, '12:30')->assertSessionHasNoErrors();
        $this->assertSame('confirmada', $c->fresh()->estado);

        $this->patch(route('admin.citas.update', $a), ['fecha_hora' => '2020-01-01T10:00', 'sede' => 'iquique'])->assertSessionHasErrors('fecha_hora');
    }
}
