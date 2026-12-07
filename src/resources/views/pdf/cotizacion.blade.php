<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Cotización {{ $cotizacion->id }}</title>
    <style>
        @page { margin: 42px 48px; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #2C211E; }
        .marca { border-bottom: 1px solid #C8A46A; padding-bottom: 14px; margin-bottom: 22px; }
        .marca h1 { font-family: 'DejaVu Serif', serif; font-weight: normal; font-size: 22px; margin: 0; letter-spacing: 0.5px; }
        .marca p { margin: 2px 0 0; color: #75605A; }
        .meta { width: 100%; margin-bottom: 20px; }
        .meta td { vertical-align: top; padding: 0; }
        .etiqueta { color: #75605A; font-size: 9.5px; }
        .valor { font-size: 12px; margin-top: 2px; }
        table.lineas { width: 100%; border-collapse: collapse; }
        .lineas th { text-align: left; font-weight: normal; color: #75605A; font-size: 9.5px; padding: 8px 10px; border-bottom: 1px solid #E8D6C3; }
        .lineas td { padding: 10px; border-bottom: 1px solid #EEE9E3; }
        .num { text-align: right; white-space: nowrap; }
        .total { margin-top: 18px; text-align: right; }
        .total span { display: inline-block; background: #2C211E; color: #FAF7F2; padding: 10px 18px; border-radius: 12px; font-size: 14px; }
        .nota { margin-top: 30px; padding: 12px 14px; background: #FAF7F2; border-radius: 10px; color: #6E5147; line-height: 1.5; }
        .pie { position: fixed; bottom: -10px; left: 0; right: 0; color: #75605A; font-size: 9px; text-align: center; }
    </style>
</head>
<body>
    <div class="marca">
        <h1>Dra. Isabel Piérola</h1>
        <p>Medicina estética · Cochabamba e Iquique</p>
    </div>

    <table class="meta">
        <tr>
            <td>
                <div class="etiqueta">Cotización para</div>
                <div class="valor">{{ $cotizacion->paciente->nombre_completo }}</div>
                @if($cotizacion->paciente->telefono)<div class="etiqueta" style="margin-top:2px">{{ $cotizacion->paciente->telefono }}</div>@endif
            </td>
            <td style="text-align:right">
                <div class="etiqueta">N.º {{ str_pad($cotizacion->id, 4, '0', STR_PAD_LEFT) }}</div>
                <div class="valor">{{ $cotizacion->created_at->format('d/m/Y') }}</div>
            </td>
        </tr>
    </table>

    <table class="lineas">
        <thead>
            <tr><th>Tratamiento</th><th class="num">Cantidad</th><th class="num">Precio</th><th class="num">Subtotal</th></tr>
        </thead>
        <tbody>
            @foreach ($cotizacion->tratamientos as $t)
                <tr>
                    <td>{{ $t->nombre }}</td>
                    <td class="num">{{ $t->pivot->cantidad }}</td>
                    {{-- Precio del día de la cotización (el subtotal guardado), no el actual --}}
                    <td class="num">Bs {{ number_format($t->pivot->subtotal / max($t->pivot->cantidad, 1), 0, ',', '.') }}</td>
                    <td class="num">Bs {{ number_format($t->pivot->subtotal, 0, ',', '.') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="total"><span>Total: Bs {{ number_format($cotizacion->total, 0, ',', '.') }}</span></div>

    <div class="nota">
        Precios referenciales, sujetos a la evaluación médica previa. La Dra. confirma el plan y la cantidad de sesiones en la consulta.
    </div>

    <div class="pie">Cochabamba +591 779 11919 · Iquique +56 9 4586 9627</div>
</body>
</html>
