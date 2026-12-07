<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Paciente;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PacienteController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Pacientes/Index', [
            'pacientes' => Paciente::withCount('citas')->with('ultimaCita')->latest()->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Pacientes/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre_completo'   => 'required|string|max:255',
            'rut'               => 'nullable|string|max:20',
            'telefono'          => 'nullable|string|max:20',
            'correo'            => 'nullable|email|max:255',
            'edad'              => 'nullable|integer|min:0|max:120', // ✅ nuevo
            'sexo'              => 'nullable|in:masculino,femenino', // ✅ nuevo
            'alergias'          => 'nullable|string',
            'historial_clinico' => 'nullable|string',
            'notas'             => 'nullable|string',
        ]);

        $paciente = Paciente::create($validated);

        return redirect()->route('admin.pacientes.show', $paciente)->with('success', 'Paciente registrada.');
    }

    /** Ficha: datos, salud, citas, sesiones y cotizaciones en una sola vista. */
    public function show(Paciente $paciente)
    {
        return Inertia::render('Admin/Pacientes/Show', [
            'paciente' => $paciente->load([
                'citas' => fn ($q) => $q->with('tratamiento:id,nombre')->orderByDesc('fecha_hora'),
                'sesiones' => fn ($q) => $q->with('tratamiento:id,nombre')->orderByDesc('fecha'),
                'cotizaciones' => fn ($q) => $q->with('tratamientos')->latest(),
            ]),
        ]);
    }

    public function edit(Paciente $paciente)
    {
        return Inertia::render('Admin/Pacientes/Edit', [
            'paciente' => $paciente,
        ]);
    }

    public function update(Request $request, Paciente $paciente)
    {
        $validated = $request->validate([
            'nombre_completo'   => 'required|string|max:255',
            'rut'               => 'nullable|string|max:20',
            'telefono'          => 'nullable|string|max:20',
            'correo'            => 'nullable|email|max:255',
            'edad'              => 'nullable|integer|min:0|max:120', // ✅ nuevo
            'sexo'              => 'nullable|in:masculino,femenino', // ✅ nuevo
            'alergias'          => 'nullable|string',
            'historial_clinico' => 'nullable|string',
            'notas'             => 'nullable|string',
        ]);

        $paciente->update($validated);

        return redirect()->route('admin.pacientes.show', $paciente)->with('success', 'Ficha actualizada.');
    }

    public function destroy(Paciente $paciente)
    {
        $paciente->delete();

        return redirect()->route('admin.pacientes.index')->with('success', 'Paciente eliminado.');
    }
}
