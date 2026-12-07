<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/**
 * Contenido editable del sitio público (CMS). Una fila por sección con solo lo
 * que la Dra. cambió; el resto sale de los valores iniciales de config/sitio.php.
 */
class Contenido extends Model
{
    protected $fillable = ['seccion', 'datos'];

    protected $casts = ['datos' => 'array'];

    private const CACHE = 'sitio:contenidos';

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget(self::CACHE));
        static::deleted(fn () => Cache::forget(self::CACHE));
    }

    public static function esquema(): array
    {
        return config('sitio.secciones');
    }

    /** Todas las secciones ya mezcladas, listas para el sitio. */
    public static function todo(): array
    {
        // Solo se cachea lo guardado: si cambian los valores iniciales en config, se ven al instante.
        $guardado = Cache::rememberForever(self::CACHE, fn () => static::pluck('datos', 'seccion')->all());

        $todo = [];
        foreach (static::esquema() as $clave => $seccion) {
            $todo[$clave] = static::mezclar($seccion['campos'], $guardado[$clave] ?? []);
        }

        return $todo;
    }

    public static function seccion(string $clave): array
    {
        return static::todo()[$clave];
    }

    /** Valores iniciales de la sección (lo que devuelve «Volver al original»). */
    public static function original(string $clave): array
    {
        return static::mezclar(static::esquema()[$clave]['campos'], []);
    }

    private static function mezclar(array $campos, array $datos): array
    {
        $salida = [];
        foreach ($campos as $campo) {
            $clave = $campo['clave'];
            $valor = array_key_exists($clave, $datos) ? $datos[$clave] : ($campo['valor'] ?? null);

            if ($campo['tipo'] === 'lista') {
                // Cada ítem recibe los subcampos que falten (p. ej. uno nuevo agregado al esquema).
                $valor = array_map(fn ($item) => static::mezclar($campo['campos'], (array) $item), (array) $valor);
            }
            $salida[$clave] = $valor;
        }

        return $salida;
    }

    /** Reglas de validación de una sección, armadas desde su esquema. */
    public static function reglas(string $clave): array
    {
        return static::reglasDe(static::esquema()[$clave]['campos'], 'datos');
    }

    private static function reglasDe(array $campos, string $prefijo): array
    {
        $reglas = [];
        foreach ($campos as $c) {
            $ruta = "$prefijo.{$c['clave']}";
            $reglas[$ruta] = match ($c['tipo']) {
                'texto', 'parrafo' => ['nullable', 'string', 'max:'.($c['max'] ?? 400)],
                'enlace' => ['nullable', 'url:https,http', 'max:500'],
                'telefono' => ['nullable', 'regex:/^\d{8,15}$/'],
                'fecha' => ['nullable', 'date_format:Y-m-d'],
                'si_no' => ['boolean'],
                'opcion' => ['required', 'in:'.implode(',', array_keys($c['opciones']))],
                'icono' => ['required', 'string', 'max:30', 'alpha_dash'],
                // Solo rutas locales del propio sitio (subidas o de fábrica): nunca URLs externas ni javascript:.
                'imagen', 'video' => ['nullable', 'string', 'max:255', 'regex:#^/(storage/sitio|img|media|brand)/[\w\-./]+$#'],
                'oculto' => ['nullable', 'string', 'max:60'],
                'lista' => array_values(array_filter([
                    'array',
                    isset($c['min']) ? 'min:'.$c['min'] : null,
                    isset($c['max']) ? 'max:'.$c['max'] : null,
                ])),
            };
            if ($c['tipo'] === 'lista') {
                $reglas += static::reglasDe($c['campos'], "$ruta.*");
            }
        }

        return $reglas;
    }

    /**
     * Deja solo las claves del esquema (lo demás se descarta) y, en las listas
     * fijas (sedes, categorías), conserva los campos ocultos de fábrica.
     */
    public static function limpiar(string $clave, array $datos): array
    {
        return static::limpiarCon(static::esquema()[$clave]['campos'], $datos, static::original($clave));
    }

    private static function limpiarCon(array $campos, array $datos, array $original): array
    {
        $salida = [];
        foreach ($campos as $c) {
            $k = $c['clave'];
            $valor = $datos[$k] ?? null;

            if ($c['tipo'] === 'oculto') {
                $valor = $original[$k] ?? $valor;
            } elseif ($c['tipo'] === 'si_no') {
                $valor = (bool) $valor;
            } elseif ($c['tipo'] === 'lista') {
                $items = array_values((array) $valor);
                if (! empty($c['fija'])) {
                    // Ni se agregan ni se quitan ítems: siempre los mismos de fábrica, en su orden.
                    $items = array_map(fn ($base, $i) => $items[$i] ?? $base, $original[$k], array_keys($original[$k]));
                }
                $valor = array_map(
                    fn ($item, $i) => static::limpiarCon($c['campos'], (array) $item, $original[$k][$i] ?? []),
                    $items,
                    array_keys($items),
                );
            }
            $salida[$k] = $valor;
        }

        return $salida;
    }

    /** Rutas de archivos subidos (/storage/sitio/…) que aparecen en unos datos. */
    public static function archivos(array $datos): array
    {
        $rutas = [];
        array_walk_recursive($datos, function ($v) use (&$rutas) {
            if (is_string($v) && str_starts_with($v, '/storage/sitio/')) {
                $rutas[] = $v;
            }
        });

        return $rutas;
    }
}
