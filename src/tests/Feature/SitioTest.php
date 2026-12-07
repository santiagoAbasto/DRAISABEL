<?php

namespace Tests\Feature;

use App\Models\Contenido;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SitioTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    public function test_los_valores_iniciales_cumplen_sus_propias_reglas(): void
    {
        foreach (array_keys(Contenido::esquema()) as $seccion) {
            $v = validator(['datos' => Contenido::original($seccion)], Contenido::reglas($seccion));
            $this->assertFalse($v->fails(), "$seccion: ".json_encode($v->errors()->keys()));
        }
    }

    public function test_el_home_usa_los_valores_iniciales_sin_nada_guardado(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn ($p) => $p
            ->where('contenido.hero.title', 'Belleza natural con respaldo médico')
            ->where('contenido.about.photo', '/img/dra/bata-sonrisa.jpg')
            ->where('sitio.whatsappNumber', '59177911919'));
    }

    public function test_la_dra_edita_una_seccion_y_se_ve_en_el_sitio(): void
    {
        $hero = Contenido::seccion('hero');
        $hero['title'] = 'Nuevo título';
        $hero['stats'] = array_slice($hero['stats'], 0, 2);
        $hero['clave_inventada'] = 'no se guarda';

        $this->actingAs($this->admin())
            ->put(route('admin.sitio.update', 'hero'), ['datos' => $hero])
            ->assertSessionHasNoErrors();

        $guardado = Contenido::where('seccion', 'hero')->value('datos');
        $this->assertArrayNotHasKey('clave_inventada', $guardado);
        $this->get('/')->assertInertia(fn ($p) => $p
            ->where('contenido.hero.title', 'Nuevo título')
            ->has('contenido.hero.stats', 2));
    }

    public function test_rechaza_rutas_externas_y_listas_fuera_de_rango(): void
    {
        $hero = Contenido::seccion('hero');
        $hero['background'] = 'https://otro-sitio.com/x.jpg';
        $hero['stats'] = [];

        $this->actingAs($this->admin())
            ->put(route('admin.sitio.update', 'hero'), ['datos' => $hero])
            ->assertSessionHasErrors(['datos.background', 'datos.stats']);
    }

    public function test_las_sedes_no_se_agregan_ni_pierden_su_clave_de_agenda(): void
    {
        $general = Contenido::seccion('general');
        $general['locations'][0]['sede'] = 'otra';
        $general['locations'][0]['city'] = 'Cbba';
        $general['locations'][] = $general['locations'][1];

        $this->actingAs($this->admin())
            ->put(route('admin.sitio.update', 'general'), ['datos' => $general])
            ->assertSessionHasNoErrors();

        $sedes = Contenido::seccion('general')['locations'];
        $this->assertCount(2, $sedes);
        $this->assertSame(['cochabamba', 'Cbba'], [$sedes[0]['sede'], $sedes[0]['city']]);
    }

    public function test_volver_al_original_y_subir_foto(): void
    {
        Storage::fake('public');
        $admin = $this->admin();

        $url = $this->actingAs($admin)
            ->post(route('admin.sitio.archivo'), ['tipo' => 'imagen', 'archivo' => UploadedFile::fake()->createWithContent('f.jpg', file_get_contents(public_path('img/dra/beige.jpg')))])
            ->assertOk()->json('url');
        $this->assertStringStartsWith('/storage/sitio/', $url);
        Storage::disk('public')->assertExists(substr($url, strlen('/storage/')));

        $this->actingAs($admin)->post(route('admin.sitio.archivo'), ['tipo' => 'imagen', 'archivo' => UploadedFile::fake()->create('x.pdf', 10)])
            ->assertSessionHasErrors('archivo');

        Contenido::create(['seccion' => 'cta', 'datos' => ['title' => 'Cambiado']]);
        $this->assertSame('Cambiado', Contenido::seccion('cta')['title']); // caché caliente
        $this->actingAs($admin)->delete(route('admin.sitio.destroy', 'cta'))->assertRedirect();
        $this->assertSame('Tu mejor versión empieza con una evaluación', Contenido::seccion('cta')['title']);
    }

    public function test_solo_la_admin_entra_al_cms(): void
    {
        $this->get(route('admin.sitio.index'))->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create(['role' => 'cliente']))->get(route('admin.sitio.index'))->assertForbidden();
        $this->actingAs($this->admin())->get(route('admin.sitio.edit', 'no-existe'))->assertNotFound();
        $this->actingAs($this->admin())->get(route('admin.sitio.edit', 'about'))->assertOk();
    }
}
