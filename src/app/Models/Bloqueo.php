<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Tramo sin atención (feriado, viaje, imprevisto). Sin sede = bloquea todas. */
class Bloqueo extends Model
{
    protected $fillable = ['sede', 'inicio', 'fin', 'motivo'];

    protected $casts = ['inicio' => 'datetime:Y-m-d\TH:i', 'fin' => 'datetime:Y-m-d\TH:i'];

    // Igual que Cita::fecha_hora: normalizar al guardar (el cast con formato no lo hace).
    public function setInicioAttribute($valor): void
    {
        $this->attributes['inicio'] = \Carbon\Carbon::parse($valor)->format('Y-m-d H:i:s');
    }

    public function setFinAttribute($valor): void
    {
        $this->attributes['fin'] = \Carbon\Carbon::parse($valor)->format('Y-m-d H:i:s');
    }
}
