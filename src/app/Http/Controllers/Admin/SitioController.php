<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contenido;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

/** CMS del sitio público: lista de secciones, editor de cada una y subida de fotos. */
class SitioController extends Controller
{
    public function index()
    {
        $editadas = Contenido::pluck('updated_at', 'seccion');

        return Inertia::render('Admin/Sitio/Index', [
            'secciones' => collect(Contenido::esquema())->map(fn ($s, $clave) => [
                'clave' => $clave,
                'nombre' => $s['nombre'],
                'descripcion' => $s['descripcion'],
                'icono' => $s['icono'],
                'ancla' => $s['ancla'],
                'global' => $s['global'] ?? false,
                'visible' => Contenido::seccion($clave)['visible'] ?? true,
                'editada' => $editadas[$clave] ?? null,
            ])->values(),
        ]);
    }

    public function edit(string $seccion)
    {
        abort_unless(isset(Contenido::esquema()[$seccion]), 404);
        $esquema = Contenido::esquema();

        return Inertia::render('Admin/Sitio/Edit', [
            'clave' => $seccion,
            'seccion' => collect($esquema[$seccion])->except('campos'),
            'campos' => $esquema[$seccion]['campos'],
            'datos' => Contenido::seccion($seccion),
            'original' => Contenido::original($seccion),
            'editada' => Contenido::where('seccion', $seccion)->value('updated_at'),
            // Mapa de la página para la guía visual: orden y nombre de cada sección.
            'mapa' => collect($esquema)->reject(fn ($s) => $s['global'] ?? false)
                ->map(fn ($s, $k) => ['clave' => $k, 'nombre' => $s['nombre']])->values(),
            'subida' => config('sitio.subida'),
        ]);
    }

    public function update(Request $request, string $seccion)
    {
        abort_unless(isset(Contenido::esquema()[$seccion]), 404);

        $request->validate(Contenido::reglas($seccion), [], ['datos' => 'contenido']);
        $datos = Contenido::limpiar($seccion, $request->input('datos', []));

        Contenido::updateOrCreate(['seccion' => $seccion], ['datos' => $datos]);
        $this->barrerSubidas();

        return back()->with('success', 'Cambios publicados en el sitio.');
    }

    /** «Volver al original»: borra lo editado y la sección vuelve a sus textos y fotos de fábrica. */
    public function destroy(string $seccion)
    {
        abort_unless(isset(Contenido::esquema()[$seccion]), 404);

        // Borrado por modelo (no masivo) para que dispare el evento que limpia la caché.
        Contenido::where('seccion', $seccion)->first()?->delete();
        $this->barrerSubidas();

        return back()->with('success', 'La sección volvió a su contenido original.');
    }

    /** Sube una foto (ya achicada a WebP en el navegador) o el video de portada. */
    public function archivo(Request $request)
    {
        $kb = config('sitio.subida');
        $request->validate([
            'tipo' => 'required|in:imagen,video',
            'archivo' => $request->input('tipo') === 'video'
                ? ['required', 'file', 'mimetypes:video/mp4,video/webm', 'max:'.$kb['video_kb']]
                : ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:'.$kb['imagen_kb']],
        ], [
            'archivo.max' => 'El archivo pesa demasiado.',
            'archivo.image' => 'Ese archivo no es una foto (JPG, PNG o WebP).',
            'archivo.mimes' => 'Usa una foto JPG, PNG o WebP.',
            'archivo.mimetypes' => 'El video debe ser MP4 o WebM.',
        ]);

        $ruta = $request->file('archivo')->store('sitio', 'public');

        return response()->json(['url' => '/storage/'.$ruta]);
    }

    /**
     * Borra las subidas que ninguna sección usa (reemplazadas o descartadas sin
     * publicar). Espera un día: otra pestaña puede tener una foto subida sin publicar.
     */
    private function barrerSubidas(): void
    {
        $disco = Storage::disk('public');
        $enUso = Contenido::archivos(Contenido::todo());
        foreach ($disco->files('sitio') as $archivo) {
            if (! in_array('/storage/'.$archivo, $enUso, true) && $disco->lastModified($archivo) < now()->subDay()->getTimestamp()) {
                $disco->delete($archivo);
            }
        }
    }
}
