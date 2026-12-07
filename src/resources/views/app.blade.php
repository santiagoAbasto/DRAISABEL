<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#FAF7F2">
        <link rel="icon" href="/brand/favicon.png" type="image/png">
        <link rel="apple-touch-icon" href="/brand/favicon.png">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        {{-- Google y vista previa al compartir (WhatsApp, Facebook): desde el CMS, sin depender de JS. --}}
        @unless (request()->is('admin*'))
            @php($sitio = \App\Models\Contenido::seccion('general'))
            <meta name="description" content="{{ $sitio['seoDescription'] }}">
            <meta property="og:type" content="website">
            <meta property="og:site_name" content="{{ $sitio['name'] }}">
            <meta property="og:title" content="{{ $sitio['seoTitle'] }}">
            <meta property="og:description" content="{{ $sitio['seoDescription'] }}">
            @if ($sitio['seoImage'])
                <meta property="og:image" content="{{ url($sitio['seoImage']) }}">
            @endif
            <meta name="twitter:card" content="summary_large_image">
        @endunless

        <!-- Fuentes de marca: serif editorial (Cormorant) + sans de interfaz (Inter) -->
        <link rel="preconnect" href="https://fonts.bunny.net" crossorigin>
        <link href="https://fonts.bunny.net/css?family=cormorant-garamond:400,500,600,600i,700|instrument-sans:400,500,600,700&display=swap" rel="stylesheet" />

        <!-- El reveal solo se activa cuando hay JS (evita contenido invisible sin JS) -->
        <script>document.documentElement.classList.add('js-reveal');</script>
        <!-- Tema oscuro del panel antes de pintar (misma regla que AdminLayout) -->
        <script>try{var t=localStorage.getItem('panel-tema');if(location.pathname.indexOf('/admin')===0&&(t?t==='oscuro':matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');document.querySelector('meta[name="theme-color"]').setAttribute('content','#17110F')}}catch(e){}</script>

        <!-- Scripts -->
        @routes
        @unless(is_file(storage_path('framework/share-mode')))
            @viteReactRefresh
        @endunless
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
