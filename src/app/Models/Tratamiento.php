<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Tratamiento extends Model
{
    use HasFactory;

    /**
     * Los atributos que se pueden asignar masivamente.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nombre',
        'categoria',
        'seccion_web',
        'precio',
        'cantidad_sesiones',
        'duracion_min',
        'observaciones',
    ];

    /** Líneas de precio del sitio público, con la forma de precios.json (las edita el panel). */
    public static function paraWeb(): array
    {
        return static::whereNotNull('seccion_web')->orderBy('id')->get()
            ->map(fn (self $t) => [
                'tratamiento' => $t->seccion_web,
                'categoria' => $t->categoria,
                'nombre' => $t->nombre,
                'precio' => (float) $t->precio,
                'sesiones' => $t->cantidad_sesiones,
            ])->all();
    }

    /**
     * Relación muchos a muchos con cotizaciones.
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsToMany
     */
    public function cotizaciones()
    {
        return $this->belongsToMany(Cotizacion::class)
                    ->withPivot(['cantidad', 'subtotal'])
                    ->withTimestamps();
    }

    /**
     * Relación uno a muchos con sesiones.
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function sesiones()
    {
        return $this->hasMany(Sesion::class);
    }

    /**
     * Relación uno a muchos con citas.
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function citas()
    {
        return $this->hasMany(Cita::class);
    }
}
