<?php

namespace Tests\Feature;

use App\Models\Cita;
use App\Models\Cotizacion;
use App\Models\Paciente;
use App\Models\Sesion;
use App\Models\Tratamiento;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PanelTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private Tratamiento $botox;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->botox = Tratamiento::create(['nombre' => 'Toxina botulínica', 'categoria' => 'Facial', 'precio' => 1200, 'duracion_min' => 30]);
        $this->actingAs($this->admin);
    }

    public function test_paginas_del_panel_cargan(): void
    {
        $p = Paciente::create(['nombre_completo' => 'Ana Rojas', 'telefono' => '59170000001']);
        foreach (['admin.dashboard', 'admin.citas.index', 'admin.citas.calendario', 'admin.pacientes.index', 'admin.tratamientos.index',
            'admin.cotizaciones.index', 'admin.cotizaciones.create', 'admin.sesiones.index', 'admin.sesiones.create'] as $ruta) {
            $this->get(route($ruta))->assertOk();
        }
        $this->get(route('admin.pacientes.show', $p))->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/Pacientes/Show')->has('paciente.citas')->has('paciente.cotizaciones'));
    }

    public function test_busqueda_rapida_por_nombre_sin_mayusculas_y_por_telefono(): void
    {
        Paciente::create(['nombre_completo' => 'María Fernández', 'telefono' => '59177711122']);
        $this->getJson(route('admin.buscar', ['q' => 'fernán']))->assertJsonPath('pacientes.0.nombre_completo', 'María Fernández');
        $this->getJson(route('admin.buscar', ['q' => '7771']))->assertJsonCount(1, 'pacientes');
        $this->getJson(route('admin.buscar', ['q' => 'toxina']))->assertJsonPath('tratamientos.0.nombre', 'Toxina botulínica');
        $this->getJson(route('admin.buscar', ['q' => 'x']))->assertJsonCount(0, 'pacientes');
    }

    public function test_cotizacion_sin_correo_se_guarda_con_precio_del_dia(): void
    {
        Mail::fake();
        $p = Paciente::create(['nombre_completo' => 'Sin Correo']);
        $this->post(route('admin.cotizaciones.store'), ['paciente_id' => $p->id, 'enviar' => true, 'tratamientos' => [['id' => $this->botox->id, 'cantidad' => 2]]])
            ->assertRedirect(route('admin.cotizaciones.index'));
        Mail::assertNothingSent();

        $c = Cotizacion::first();
        $this->assertEquals(2400, $c->total);
        $this->botox->update(['precio' => 1500]);
        $this->assertEquals(2400, $c->fresh()->tratamientos->first()->pivot->subtotal);
        $this->get(route('admin.cotizaciones.pdf', $c))->assertOk()->assertHeader('content-type', 'application/pdf');
    }

    public function test_no_borra_un_tratamiento_con_historial(): void
    {
        $p = Paciente::create(['nombre_completo' => 'Con Historial']);
        Cita::create(['paciente_id' => $p->id, 'tipo' => 'tratamiento', 'tratamiento_id' => $this->botox->id, 'sede' => 'cochabamba',
            'profesional' => 'Dra.', 'estado' => 'confirmada', 'duracion_min' => 30, 'fecha_hora' => now()->addDay()]);

        $this->delete(route('admin.tratamientos.destroy', $this->botox))->assertSessionHas('error');
        $this->assertSame(1, Cita::count());
        $this->assertNotNull($this->botox->fresh());
    }

    public function test_eliminar_sesion_y_cotizacion_funciona(): void
    {
        $p = Paciente::create(['nombre_completo' => 'Borrar']);
        $s = Sesion::create(['paciente_id' => $p->id, 'tratamiento_id' => $this->botox->id, 'fecha' => now()->toDateString()]);
        $c = Cotizacion::create(['paciente_id' => $p->id, 'total' => 10]);

        $this->delete(route('admin.sesiones.destroy', $s))->assertSessionHas('success');
        $this->delete(route('admin.cotizaciones.destroy', $c))->assertSessionHas('success');
        $this->assertSame(0, Sesion::count());
        $this->assertSame(0, Cotizacion::count());
    }

    public function test_el_precio_del_panel_es_el_que_muestra_la_web(): void
    {
        Tratamiento::create(['nombre' => 'Interno', 'categoria' => 'Facial', 'precio' => 50, 'duracion_min' => 30]);
        $this->put(route('admin.tratamientos.update', $this->botox), [
            'nombre' => 'Botox 3 zonas', 'categoria' => 'Botox y rellenos', 'seccion_web' => 'botox',
            'precio' => 1550, 'duracion_min' => 30,
        ])->assertSessionHasNoErrors();

        $web = fn ($page) => $page->has('precios', 1)
            ->where('precios.0', ['tratamiento' => 'botox', 'categoria' => 'Botox y rellenos', 'nombre' => 'Botox 3 zonas', 'precio' => 1550, 'sesiones' => null]);
        $this->get('/')->assertInertia(fn ($page) => $web($page->component('Welcome')));
        $this->get(route('agendar'))->assertInertia(fn ($page) => $web($page->component('Agendar')));
    }
}
