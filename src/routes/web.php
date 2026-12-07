<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Página de bienvenida pública
|--------------------------------------------------------------------------
*/
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin'       => Route::has('login'),
        'canRegister'    => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion'     => PHP_VERSION,
        'precios'        => \App\Models\Tratamiento::paraWeb(),
        'contenido'      => \App\Models\Contenido::todo(),
    ]);
});

// Solicitud pública de cita (evaluación o tratamiento, Cochabamba o Iquique).
Route::get('/agendar', [\App\Http\Controllers\ReservaController::class, 'create'])->name('agendar');
Route::get('/agendar/cupos', [\App\Http\Controllers\ReservaController::class, 'cupos'])
    ->middleware('throttle:60,1')->name('agendar.cupos');
Route::post('/agendar', [\App\Http\Controllers\ReservaController::class, 'store'])
    ->middleware('throttle:6,1')->name('agendar.store');

/*
|--------------------------------------------------------------------------
| Perfil de Usuario (Autenticado)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth'])->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

/*
|--------------------------------------------------------------------------
| Panel de Administración
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', \App\Http\Controllers\Admin\DashboardController::class)->name('dashboard');
    Route::get('buscar', \App\Http\Controllers\Admin\BuscarController::class)->middleware('throttle:120,1')->name('buscar');

    // Sitio web (CMS): textos, fotos y fondos de cada sección del home.
    Route::controller(\App\Http\Controllers\Admin\SitioController::class)->prefix('sitio')->name('sitio.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('archivo', 'archivo')->middleware('throttle:30,1')->name('archivo');
        Route::get('{seccion}', 'edit')->name('edit');
        Route::put('{seccion}', 'update')->name('update');
        Route::delete('{seccion}', 'destroy')->name('destroy');
    });

    // Recursos del admin
    Route::resource('tratamientos', \App\Http\Controllers\Admin\TratamientoController::class)->except('show');
    Route::resource('pacientes', \App\Http\Controllers\Admin\PacienteController::class);
    Route::resource('cotizaciones', \App\Http\Controllers\Admin\CotizacionController::class)->only(['index', 'create', 'store', 'destroy'])->parameters(['cotizaciones' => 'cotizacion']);
    Route::get('cotizaciones/{cotizacion}/pdf', [\App\Http\Controllers\Admin\CotizacionController::class, 'pdf'])->name('cotizaciones.pdf');
    Route::resource('sesiones', \App\Http\Controllers\Admin\SesionController::class)->only(['index', 'create', 'store', 'destroy'])->parameters(['sesiones' => 'sesion']);
    Route::resource('citas', \App\Http\Controllers\Admin\CitaController::class)->except(['show', 'edit']);
    Route::get('citas-calendario', [\App\Http\Controllers\Admin\CitaController::class, 'calendario'])->name('citas.calendario');

    // Agenda: horarios semanales, viajes (temporadas) y bloqueos
    Route::controller(\App\Http\Controllers\Admin\AgendaController::class)->prefix('agenda')->name('agenda.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::post('horarios', 'storeHorario')->name('horarios.store');
        Route::delete('horarios/{horario}', 'destroyHorario')->name('horarios.destroy');
        Route::post('temporadas', 'storeTemporada')->name('temporadas.store');
        Route::delete('temporadas/{temporada}', 'destroyTemporada')->name('temporadas.destroy');
        Route::post('bloqueos', 'storeBloqueo')->name('bloqueos.store');
        Route::delete('bloqueos/{bloqueo}', 'destroyBloqueo')->name('bloqueos.destroy');
    });
});

/*
|--------------------------------------------------------------------------
| Panel del Cliente
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'role:cliente'])->prefix('cliente')->name('cliente.')->group(function () {
    Route::get('/', [\App\Http\Controllers\ClienteController::class, 'index'])->name('dashboard');
    Route::get('cotizaciones/{cotizacion}/pdf', [\App\Http\Controllers\ClienteController::class, 'pdf'])->name('cotizaciones.pdf');
});

// Destino genérico de Breeze (verificar correo, confirmar contraseña): cada rol a su panel.
Route::get('/dashboard', fn () => redirect()->route(auth()->user()->isAdmin() ? 'admin.dashboard' : 'cliente.dashboard'))
    ->middleware('auth')->name('dashboard');

/*
|--------------------------------------------------------------------------
| Autenticación (login, registro, etc.)
|--------------------------------------------------------------------------
*/
require __DIR__.'/auth.php';
