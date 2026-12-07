<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Una cita puede ser una evaluación (sin tratamiento) o un tratamiento,
 * en Cochabamba o Iquique, y se registra desde dónde llegó (web, admin, WhatsApp).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('citas', function (Blueprint $table) {
            $table->foreignId('tratamiento_id')->nullable()->change();
            $table->string('tipo', 20)->default('tratamiento');
            $table->string('sede', 20)->default('cochabamba');
            $table->string('origen', 20)->default('admin');
        });
    }

    public function down(): void
    {
        Schema::table('citas', function (Blueprint $table) {
            $table->dropColumn(['tipo', 'sede', 'origen']);
        });
    }
};
