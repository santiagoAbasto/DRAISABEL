<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Rango de atención de una sede en un día de la semana (1 = lunes … 7 = domingo). */
class Horario extends Model
{
    protected $fillable = ['sede', 'dia', 'desde', 'hasta'];

    protected $casts = ['dia' => 'integer'];
}
