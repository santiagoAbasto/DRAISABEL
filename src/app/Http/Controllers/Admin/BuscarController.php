<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Paciente;
use App\Models\Tratamiento;
use Illuminate\Http\Request;

/** Búsqueda rápida del panel (Ctrl/⌘ + K): pacientes por nombre, CI o teléfono, y tratamientos. */
class BuscarController extends Controller
{
    public function __invoke(Request $request)
    {
        $q = mb_strtolower(trim((string) $request->query('q')));
        if (mb_strlen($q) < 2) {
            return ['pacientes' => [], 'tratamientos' => []];
        }
        $like = '%'.addcslashes($q, '%_\\').'%';
        $digitos = preg_replace('/\D/', '', $q);

        return [
            // LOWER(...) LIKE funciona igual en Postgres y en SQLite (pruebas).
            'pacientes' => Paciente::where(function ($w) use ($like, $digitos) {
                $w->whereRaw('LOWER(nombre_completo) LIKE ?', [$like])->orWhereRaw('LOWER(rut) LIKE ?', [$like]);
                if (strlen($digitos) >= 3) {
                    $w->orWhere('telefono', 'like', "%{$digitos}%");
                }
            })->orderBy('nombre_completo')->limit(6)->get(['id', 'nombre_completo', 'telefono']),
            'tratamientos' => Tratamiento::whereRaw('LOWER(nombre) LIKE ?', [$like])
                ->orderBy('nombre')->limit(4)->get(['id', 'nombre', 'categoria']),
        ];
    }
}
