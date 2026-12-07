<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tratamiento;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TratamientoController extends Controller
{
    // Categorías de la lista real de la Dra. (las mismas que agrupa el sitio público).
    private array $categorias = [
        'Botox y rellenos',
        'Bioestimuladores',
        'Rejuvenecimiento sin rellenos',
        'Blefaroplastia no quirúrgica',
        'Skin boosters',
        'Mesoterapia francesa',
        'Medicina regenerativa',
    ];

    public function index()
    {
        return Inertia::render('Admin/Tratamientos/Index', [
            'tratamientos' => Tratamiento::withCount('citas')->orderBy('categoria')->orderBy('nombre')->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Tratamientos/Create', [
            'categorias' => $this->categorias
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre'             => 'required|string|max:255',
            'categoria'          => 'required|string|max:255',
            'seccion_web'        => 'nullable|string|max:60|alpha_dash',
            'precio'             => 'required|numeric|min:0',
            'cantidad_sesiones' => 'nullable|integer|min:1',
            'duracion_min'       => 'required|integer|min:10|max:480',
            'observaciones'      => 'nullable|string',
        ]);

        Tratamiento::create($validated);

        return redirect()->route('admin.tratamientos.index')->with('success', 'Tratamiento creado con éxito.');
    }

    public function edit(Tratamiento $tratamiento)
    {
        return Inertia::render('Admin/Tratamientos/Edit', [
            'tratamiento' => $tratamiento,
            'categorias'  => $this->categorias
        ]);
    }

    public function update(Request $request, Tratamiento $tratamiento)
    {
        $validated = $request->validate([
            'nombre'             => 'required|string|max:255',
            'categoria'          => 'required|string|max:255',
            'seccion_web'        => 'nullable|string|max:60|alpha_dash',
            'precio'             => 'required|numeric|min:0',
            'cantidad_sesiones' => 'nullable|integer|min:1',
            'duracion_min'       => 'required|integer|min:10|max:480',
            'observaciones'      => 'nullable|string',
        ]);

        $tratamiento->update($validated);

        return redirect()->route('admin.tratamientos.index')->with('success', 'Tratamiento actualizado.');
    }

    public function destroy(Tratamiento $tratamiento)
    {
        // La base borra en cascada citas y sesiones: nunca perder historial clínico por esto.
        if ($tratamiento->citas()->exists() || $tratamiento->sesiones()->exists() || $tratamiento->cotizaciones()->exists()) {
            return back()->with('error', 'No se puede eliminar: hay citas, sesiones o cotizaciones con este tratamiento. Puedes cambiarle el nombre o el precio.');
        }

        $tratamiento->delete();

        return redirect()->route('admin.tratamientos.index')->with('success', 'Tratamiento eliminado.');
    }
}
