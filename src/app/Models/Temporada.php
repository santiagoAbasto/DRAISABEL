<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Días en que la Dra. atiende en una sede (las temporadas no se cruzan entre sí). */
class Temporada extends Model
{
    protected $fillable = ['sede', 'desde', 'hasta', 'nota'];

    protected $casts = ['desde' => 'date:Y-m-d', 'hasta' => 'date:Y-m-d'];
}
