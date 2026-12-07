<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cita extends Model
{
    use HasFactory;

    /**
     * Atributos asignables masivamente.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'paciente_id',
        'tratamiento_id',
        'tipo',
        'sede',
        'origen',
        'profesional',
        'sala',
        'fecha_hora',
        'duracion_min',
        'estado',
        'observaciones',
    ];

    /**
     * Casting de atributos.
     *
     * @var array<string, string>
     */
    protected $casts = [
        // Hora local de la sede, sin zona: el navegador la muestra tal cual (sin pasar por UTC).
        'fecha_hora' => 'datetime:Y-m-d\TH:i:s',
    ];

    /**
     * Relación con el paciente.
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function paciente()
    {
        return $this->belongsTo(Paciente::class);
    }

    /**
     * Relación con el tratamiento.
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function tratamiento()
    {
        return $this->belongsTo(Tratamiento::class);
    }

    /** El cast con formato propio no normaliza al guardar: sin esto SQLite guarda la «T» y las comparaciones fallan. */
    public function setFechaHoraAttribute($valor): void
    {
        $this->attributes['fecha_hora'] = $valor ? \Carbon\Carbon::parse($valor)->format('Y-m-d H:i:s') : null;
    }
}
