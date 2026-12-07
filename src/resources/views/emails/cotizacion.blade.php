<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Tu cotización</title>
</head>
<body style="margin:0;background:#FAF7F2;font-family:Helvetica,Arial,sans-serif;color:#2C211E">
    <div style="max-width:520px;margin:0 auto;padding:32px 24px">
        <p style="font-family:Georgia,serif;font-size:22px;margin:0 0 4px">Dra. Isabel Piérola</p>
        <p style="color:#75605A;font-size:13px;margin:0 0 24px">Medicina estética</p>
        <div style="background:#ffffff;border-radius:16px;padding:24px;box-shadow:0 8px 24px -12px rgba(44,33,30,.25)">
            <p style="margin:0 0 12px">Hola, {{ $cotizacion->paciente->nombre_completo }}:</p>
            <p style="margin:0 0 16px;line-height:1.5">Te enviamos la cotización de los tratamientos que conversamos. El detalle va en el PDF adjunto.</p>
            <p style="margin:0;font-size:18px"><strong>Total: Bs {{ number_format($cotizacion->total, 0, ',', '.') }}</strong></p>
            <p style="color:#75605A;font-size:12px;margin:16px 0 0;line-height:1.5">Precios referenciales, sujetos a la evaluación médica previa.</p>
        </div>
        <p style="color:#75605A;font-size:12px;margin-top:20px">¿Dudas? Escríbenos por WhatsApp: Cochabamba +591 779 11919 · Iquique +56 9 4586 9627</p>
    </div>
</body>
</html>
