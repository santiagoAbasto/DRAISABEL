<?php

namespace Database\Seeders;

use App\Models\Tratamiento;
use Illuminate\Database\Seeder;

/**
 * Carga la lista inicial de tratamientos y precios (Bs) de la Dra. (resources/js/data/precios.json).
 * Desde ahí manda la BD: la Dra. edita precios en el panel y el sitio público los lee.
 * Por eso solo crea los que faltan y nunca pisa un precio ya editado.
 */
class TratamientoSeeder extends Seeder
{
    public function run(): void
    {
        $precios = json_decode(
            file_get_contents(resource_path('js/data/precios.json')),
            true,
            flags: JSON_THROW_ON_ERROR
        );

        foreach ($precios as $p) {
            Tratamiento::firstOrCreate(
                ['nombre' => $p['nombre']],
                [
                    'categoria' => $p['categoria'],
                    'seccion_web' => $p['tratamiento'],
                    'precio' => $p['precio'],
                    'cantidad_sesiones' => $p['sesiones'],
                ]
            );
        }
    }
}
