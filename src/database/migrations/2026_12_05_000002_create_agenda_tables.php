<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Etapa 1 de la agenda: horarios por sede, temporadas (qué días está la Dra. en cada
 * ciudad), bloqueos y la duración de cada tratamiento y de cada cita.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('horarios', function (Blueprint $table) {
            $table->id();
            $table->string('sede', 20);
            $table->unsignedTinyInteger('dia'); // 1 = lunes … 7 = domingo (ISO)
            $table->time('desde');
            $table->time('hasta');
            $table->timestamps();
            $table->index(['sede', 'dia']);
        });

        Schema::create('temporadas', function (Blueprint $table) {
            $table->id();
            $table->string('sede', 20);
            $table->date('desde');
            $table->date('hasta');
            $table->string('nota', 160)->nullable();
            $table->timestamps();
        });

        Schema::create('bloqueos', function (Blueprint $table) {
            $table->id();
            $table->string('sede', 20)->nullable(); // null = todas las sedes
            $table->dateTime('inicio');
            $table->dateTime('fin');
            $table->string('motivo', 160)->nullable();
            $table->timestamps();
        });

        Schema::table('tratamientos', function (Blueprint $table) {
            $table->unsignedSmallInteger('duracion_min')->default(60);
        });

        Schema::table('citas', function (Blueprint $table) {
            $table->unsignedSmallInteger('duracion_min')->default(60);
        });

        // Horario real de Cochabamba: lunes a viernes 15:00–20:00, sábado 10:00–16:00.
        $now = now();
        $filas = collect(range(1, 5))->map(fn ($dia) => ['dia' => $dia, 'desde' => '15:00', 'hasta' => '20:00'])
            ->push(['dia' => 6, 'desde' => '10:00', 'hasta' => '16:00'])
            ->map(fn ($f) => $f + ['sede' => 'cochabamba', 'created_at' => $now, 'updated_at' => $now]);
        DB::table('horarios')->insert($filas->all());
    }

    public function down(): void
    {
        Schema::table('citas', fn (Blueprint $table) => $table->dropColumn('duracion_min'));
        Schema::table('tratamientos', fn (Blueprint $table) => $table->dropColumn('duracion_min'));
        Schema::dropIfExists('bloqueos');
        Schema::dropIfExists('temporadas');
        Schema::dropIfExists('horarios');
    }
};
