<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * El sitio público muestra los precios de la BD (los que edita el panel).
 * seccion_web = slug de la ficha del catálogo web (resources/js/data/treatments.js);
 * null = el tratamiento no aparece en la web.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tratamientos', function (Blueprint $table) {
            $table->string('seccion_web', 60)->nullable();
        });

        // Las filas ya cargadas toman su sección de la lista inicial de la Dra.
        $path = resource_path('js/data/precios.json');
        if (is_file($path)) {
            foreach (json_decode(file_get_contents($path), true) as $p) {
                DB::table('tratamientos')->where('nombre', $p['nombre'])->update(['seccion_web' => $p['tratamiento']]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('tratamientos', function (Blueprint $table) {
            $table->dropColumn('seccion_web');
        });
    }
};
