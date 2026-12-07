<?php

/*
|--------------------------------------------------------------------------
| CMS del sitio público: esquema de secciones y valores iniciales
|--------------------------------------------------------------------------
|
| Cada sección del home se describe aquí una sola vez: qué campos tiene, cómo
| se editan en el panel (tipo, largo máximo, medida recomendada de imagen,
| dónde se ve) y su valor inicial. La base (tabla `contenidos`) guarda solo lo
| que la Dra. cambió; App\Models\Contenido mezcla lo guardado sobre estos valores.
|
| Tipos: texto, parrafo, enlace, telefono, fecha, si_no, opcion, icono,
|        imagen (medida [ancho, alto] en px), video y lista (campos + valor).
| Las claves están en inglés porque son las que leen los componentes React.
|
*/

$texto = fn ($clave, $etiqueta, $valor, $max = 80, $extra = []) => ['clave' => $clave, 'tipo' => 'texto', 'etiqueta' => $etiqueta, 'valor' => $valor, 'max' => $max] + $extra;
$parrafo = fn ($clave, $etiqueta, $valor, $max = 400, $extra = []) => ['clave' => $clave, 'tipo' => 'parrafo', 'etiqueta' => $etiqueta, 'valor' => $valor, 'max' => $max] + $extra;
$imagen = fn ($clave, $etiqueta, $valor, $medida, $extra = []) => ['clave' => $clave, 'tipo' => 'imagen', 'etiqueta' => $etiqueta, 'valor' => $valor, 'medida' => $medida] + $extra;
$icono = fn ($valor = 'spark') => ['clave' => 'icon', 'tipo' => 'icono', 'etiqueta' => 'Icono', 'valor' => $valor];
$lista = fn ($clave, $etiqueta, $campos, $valor, $extra = []) => ['clave' => $clave, 'tipo' => 'lista', 'etiqueta' => $etiqueta, 'campos' => $campos, 'valor' => $valor] + $extra;
$visible = ['clave' => 'visible', 'tipo' => 'si_no', 'etiqueta' => 'Mostrar esta sección en el sitio', 'valor' => true];
$fondo = fn ($valor = 'claro') => [
    'clave' => 'background', 'tipo' => 'opcion', 'etiqueta' => 'Color de fondo de la sección', 'valor' => $valor,
    'opciones' => ['claro' => 'Marfil claro', 'suave' => 'Neblina suave', 'calido' => 'Champagne cálido'],
    'ayuda' => 'Alterna claro y suave entre secciones vecinas para que se distingan.',
];
$cabecera = fn ($kicker, $title, $lead) => [
    $texto('kicker', 'Rótulo pequeño sobre el título', $kicker, 40, ['donde' => 'Línea corta con raya dorada, encima del título.']),
    $texto('title', 'Título de la sección', $title, 80, ['donde' => 'Título grande de la sección.']),
    $parrafo('lead', 'Bajada', $lead, 260, ['donde' => 'Texto gris debajo del título.']),
];

return [

    /*
    | Medidas recomendadas: las fotos se achican y se convierten a WebP en el
    | navegador antes de subirse, así que la Dra. puede subir la foto del
    | celular tal cual. La medida guía el encuadre (proporción) y la nitidez.
    */
    'subida' => [
        'imagen_kb' => 6144,   // tope del archivo ya optimizado que acepta el servidor
        'video_kb' => 25600,
    ],

    'secciones' => [

        'general' => [
            'nombre' => 'Datos del consultorio',
            'descripcion' => 'Nombre, WhatsApp, redes, sedes, avisos legales y cómo se ve el sitio al compartirlo. Se usan en todas las páginas.',
            'icono' => 'consult',
            'ancla' => 'contacto',
            'global' => true,
            'campos' => [
                $texto('name', 'Nombre de la profesional', 'Dra. Isabel Piérola', 60, ['donde' => 'Logo, pie de página y pestaña del navegador.']),
                $texto('role', 'Especialidad', 'Medicina Estética y Antienvejecimiento', 70, ['donde' => 'Cápsula sobre el título de la portada y pestaña del navegador.']),
                $texto('concept', 'Lema', 'Potencio tu belleza con naturalidad y elegancia', 90, ['donde' => 'Frase grande del pie de página.']),
                ['clave' => 'whatsappNumber', 'tipo' => 'telefono', 'etiqueta' => 'WhatsApp principal', 'valor' => '59177911919', 'ayuda' => 'Con código de país, sin «+» ni espacios. Ejemplo: 59177911919.', 'donde' => 'Todos los botones «Escribir por WhatsApp».'],
                $parrafo('whatsappMessage', 'Mensaje que llega por WhatsApp', 'Hola, me gustaría agendar una evaluación con la Dra. Isabel Piérola.', 200, ['ayuda' => 'Es el texto que ya aparece escrito cuando la paciente abre el chat.']),
                ['clave' => 'instagram', 'tipo' => 'enlace', 'etiqueta' => 'Instagram', 'valor' => 'https://www.instagram.com/draisabelpierola', 'ayuda' => 'Ejemplo: https://www.instagram.com/tu_cuenta'],
                ['clave' => 'facebook', 'tipo' => 'enlace', 'etiqueta' => 'Facebook', 'valor' => 'https://www.facebook.com/share/18D4bBqz9g/'],
                ['clave' => 'tiktok', 'tipo' => 'enlace', 'etiqueta' => 'TikTok', 'valor' => 'https://www.tiktok.com/@dra.isabelpierola'],
                $parrafo('footerText', 'Texto del pie de página', 'Medicina estética avanzada con un enfoque natural, científico y cercano. Cada plan comienza con una evaluación médica.', 240),
                $lista('locations', 'Sedes', [
                    ['clave' => 'sede', 'tipo' => 'oculto'],
                    $texto('city', 'Ciudad', '', 40),
                    $texto('country', 'País', '', 40),
                    $texto('address', 'Dirección', '', 120),
                    $texto('hours', 'Horario', '', 120, ['ayuda' => 'Ejemplo: Lun a Vie · 15:00 – 20:00 · previo agendamiento']),
                    ['clave' => 'whatsapp', 'tipo' => 'telefono', 'etiqueta' => 'WhatsApp de la sede', 'valor' => '', 'ayuda' => 'Con código de país, sin «+» ni espacios.'],
                    $texto('phoneLabel', 'Teléfono como se muestra', '', 30, ['ayuda' => 'Ejemplo: +591 779 11919']),
                    ['clave' => 'mapUrl', 'tipo' => 'enlace', 'etiqueta' => 'Enlace de Google Maps', 'valor' => '', 'ayuda' => 'En Google Maps: Compartir → Copiar vínculo.'],
                    ['clave' => 'active', 'tipo' => 'si_no', 'etiqueta' => 'Mostrar esta sede', 'valor' => true],
                ], [
                    [
                        'sede' => 'cochabamba', 'country' => 'Bolivia', 'city' => 'Cochabamba',
                        'address' => 'Av. Papa Paulo 1151, Torre Isos, oficina 5F',
                        'hours' => 'Lun a Vie · 15:00 – 20:00 · Sáb 10:00 – 16:00 · previo agendamiento',
                        'whatsapp' => '59177911919', 'phoneLabel' => '+591 779 11919',
                        'mapUrl' => 'https://www.google.com/maps/search/?api=1&query=Torre+Isos+Av.+Papa+Paulo+1151+Cochabamba',
                        'active' => true,
                    ],
                    [
                        'sede' => 'iquique', 'country' => 'Chile', 'city' => 'Iquique',
                        'address' => 'Simón Bolívar 354, oficina 712',
                        'hours' => 'Siempre previo agendamiento por WhatsApp',
                        'whatsapp' => '56945869627', 'phoneLabel' => '+56 9 4586 9627',
                        'mapUrl' => 'https://www.google.com/maps/place/Dra+Isabel+Pi%C3%A9rola/@-20.2120609,-70.151625,17z/data=!4m6!3m5!1s0x91521100507ce321:0xcfc03acd8d42192!8m2!3d-20.2120609!4d-70.151625!16s%2Fg%2F11ln2k660l',
                        'active' => true,
                    ],
                ], ['fija' => true, 'titulo' => 'city', 'ayuda' => 'Las sedes están ligadas a la agenda: se editan, pero no se agregan ni se borran desde aquí.']),
                $parrafo('disclaimerResults', 'Aviso: resultados', 'Los resultados pueden variar según cada paciente. Todo tratamiento requiere evaluación médica previa.', 240),
                $parrafo('disclaimerEducational', 'Aviso: contenido educativo', 'La información publicada tiene fines educativos y no reemplaza una consulta médica personalizada.', 240),
                $parrafo('disclaimerImages', 'Aviso: imágenes', 'Las imágenes de referencia se utilizan de forma ética y con autorización.', 240),
                $texto('seoTitle', 'Título en Google', 'Dra. Isabel Piérola | Medicina Estética y Antienvejecimiento', 65, ['donde' => 'Línea azul del resultado de Google y título al compartir el enlace.']),
                $parrafo('seoDescription', 'Descripción en Google', 'Medicina estética inyectable y antienvejecimiento: botox, rellenos, bioestimuladores y medicina regenerativa. Consultas en Cochabamba (Bolivia) e Iquique (Chile).', 170, ['ayuda' => 'Google muestra unos 155 caracteres; lo demás se corta con «…».', 'donde' => 'Texto gris bajo el título en Google y en WhatsApp al compartir el enlace.']),
                $imagen('seoImage', 'Imagen al compartir el enlace', '/img/dra/compartir.jpg', [1200, 630], ['donde' => 'Vista previa al pegar el enlace en WhatsApp, Facebook o Instagram.']),
            ],
        ],

        'hero' => [
            'nombre' => 'Portada',
            'descripcion' => 'Lo primero que se ve al entrar: título, botones, fondo y cifras.',
            'icono' => 'home',
            'ancla' => 'inicio',
            'campos' => [
                $texto('title', 'Título principal', 'Belleza natural con respaldo médico', 60, ['donde' => 'Título más grande de toda la página, a la izquierda.', 'ayuda' => 'Corto: de 3 a 7 palabras se leen mejor.']),
                $parrafo('lead', 'Bajada', 'Tratamientos personalizados según las necesidades específicas de cada rostro, resaltando tu belleza natural sin caer en excesos.', 220, ['donde' => 'Texto gris bajo el título.']),
                $texto('ctaPrimary', 'Botón principal', 'Agendar evaluación', 28, ['donde' => 'Botón oscuro: lleva a la agenda en línea.']),
                $texto('ctaSecondary', 'Botón secundario', 'Ver tratamientos y precios', 34, ['donde' => 'Botón claro: baja a los tratamientos.']),
                $imagen('background', 'Imagen de fondo', '/media/hero-poster.jpg', [1920, 1080], ['donde' => 'Detrás del texto, aclarada con un velo marfil. Se ve mientras carga el video.', 'ayuda' => 'Mejor una foto clara, sin texto, con el motivo a la derecha.']),
                ['clave' => 'video', 'tipo' => 'video', 'etiqueta' => 'Video de fondo (opcional)', 'valor' => '/media/hero.mp4', 'ayuda' => 'MP4 horizontal de 10 a 20 segundos, sin sonido, hasta 25 MB. Si lo dejas vacío, queda solo la imagen.', 'donde' => 'Reemplaza a la imagen de fondo cuando termina de cargar.'],
                $imagen('doctorPhoto', 'Foto pequeña de la Dra.', '/img/dra/avatar.jpg', [400, 400], ['donde' => 'Círculo junto a «Te atiende personalmente…».', 'ayuda' => 'Encuadre de rostro: se recorta en círculo.']),
                $texto('doctorLine1', 'Frase junto a la foto', 'Te atiende personalmente la Dra. Isabel Piérola', 70),
                $texto('doctorLine2', 'Segunda línea junto a la foto', 'Postgrado en Medicina Estética, Universidad Autónoma de Chile', 90),
                $texto('faceHint', 'Indicación bajo el rostro interactivo', 'Toca una zona para ver su tratamiento', 60),
                $lista('stats', 'Cifras', [
                    $texto('value', 'Cifra', '', 8, ['ayuda' => 'Ejemplo: 6, 5,0 o 100%']),
                    $texto('label', 'Qué significa', '', 50),
                    $icono('award'),
                ], [
                    ['value' => '6', 'label' => 'años en medicina estética inyectable', 'icon' => 'award'],
                    ['value' => '5,0', 'label' => 'valoración en Google (9 reseñas)', 'icon' => 'star'],
                    ['value' => '2', 'label' => 'sedes: Cochabamba e Iquique', 'icon' => 'route'],
                    ['value' => '100%', 'label' => 'planes personalizados', 'icon' => 'shieldcheck'],
                ], ['min' => 2, 'max' => 4, 'titulo' => 'label', 'donde' => 'Placa blanca al pie de la portada.', 'ayuda' => 'Solo cifras reales y comprobables: no son promesas de resultado.']),
            ],
        ],

        'treatments' => [
            'nombre' => 'Tratamientos',
            'descripcion' => 'Encabezado y fotos de cada categoría. Los tratamientos y precios se editan en Catálogo → Tratamientos.',
            'icono' => 'syringe',
            'ancla' => 'tratamientos',
            'campos' => [
                $visible,
                ...$cabecera('Tratamientos', 'Un plan para cada rostro, diseñado contigo', 'Cada rostro tiene una historia. Por eso cada plan comienza con una evaluación médica personalizada. Explora nuestras áreas de tratamiento.'),
                $lista('categoryImages', 'Foto de cada categoría', [
                    ['clave' => 'category', 'tipo' => 'oculto'],
                    ['clave' => 'label', 'tipo' => 'oculto'],
                    $imagen('image', 'Foto', '', [1200, 900], ['ayuda' => 'Foto de detalle (piel, rostro, producto) sin texto.']),
                ], [
                    ['category' => 'inyectables', 'label' => 'Botox y rellenos', 'image' => '/media/armonizacion-profile.jpg'],
                    ['category' => 'bioestimuladores', 'label' => 'Bioestimuladores', 'image' => '/media/edu-bioestimuladores.jpg'],
                    ['category' => 'sin-rellenos', 'label' => 'Rejuvenecimiento sin rellenos', 'image' => '/media/skin-texture.jpg'],
                    ['category' => 'piel', 'label' => 'Skin boosters y mesoterapia', 'image' => '/media/piel-dewy.jpg'],
                    ['category' => 'regenerativa', 'label' => 'Medicina regenerativa', 'image' => '/media/regenerativa-serum.jpg'],
                ], ['fija' => true, 'titulo' => 'label', 'donde' => 'Panel de detalle a la derecha al elegir una categoría.']),
                $fondo('claro'),
            ],
        ],

        'about' => [
            'nombre' => 'Sobre la Dra.',
            'descripcion' => 'Quién es la Dra.: retrato, historia, frase, sello y credenciales.',
            'icono' => 'profile',
            'ancla' => 'sobre-la-dra',
            'campos' => [
                $visible,
                $texto('kicker', 'Rótulo pequeño sobre el título', 'Sobre la Dra. Isabel Piérola', 40),
                $texto('title', 'Título de la sección', 'Medicina estética con criterio, calidez y naturalidad', 80),
                $parrafo('bio', 'Presentación', 'Con 6 años de experiencia en medicina estética inyectable, la Dra. Isabel Piérola realiza tratamientos personalizados según las necesidades de cada rostro, resaltando la belleza natural de sus pacientes sin caer en excesos.', 500, ['donde' => 'Primer párrafo, junto al retrato.']),
                $parrafo('bio2', 'Su forma de trabajar', 'Escucha primero, evalúa con calma y propone solo lo que tu rostro necesita. Atiende personalmente cada consulta, en Cochabamba y en Iquique, y te acompaña en el seguimiento.', 500, ['donde' => 'Segundo párrafo.']),
                $texto('quote', 'Frase de la Dra.', 'Potencio tu belleza con naturalidad y elegancia.', 90, ['donde' => 'Cita en letra grande con su firma, sobre el retrato.']),
                $imagen('photo', 'Retrato principal', '/img/dra/bata-sonrisa.jpg', [1200, 1500], ['donde' => 'Foto grande vertical de la sección.', 'ayuda' => 'Vertical, de cuerpo medio, con aire arriba de la cabeza.']),
                $imagen('photo2', 'Foto secundaria', '/img/dra/guantes.jpg', [900, 1125], ['donde' => 'Foto chica que se superpone al retrato, abajo a la derecha.', 'ayuda' => 'Una foto trabajando: con un instrumento, evaluando, en consulta.', 'opcional' => true]),
                $texto('seal', 'Texto del sello circular', 'Medicina estética · Bolivia y Chile · ', 48, ['donde' => 'Sello dorado que gira alrededor de un monograma, sobre el retrato.', 'ayuda' => 'Termina con « · » para que la vuelta cierre pareja.']),
                $lista('credentials', 'Credenciales', [
                    $icono('cap'),
                    $texto('title', 'Título', '', 50),
                    $parrafo('text', 'Detalle', '', 180),
                ], [
                    ['icon' => 'cap', 'title' => 'Postgrado en Medicina Estética', 'text' => 'Graduada del postgrado de Medicina Estética de la Universidad Autónoma de Chile.'],
                    ['icon' => 'award', 'title' => 'Formación con referentes mundiales', 'text' => 'Capacitaciones con reconocidos inyectores como el Dr. Daniel Díaz Torrado, el Dr. Silik y la Dra. Gladys Velazco.'],
                    ['icon' => 'route', 'title' => 'Atención en Bolivia y Chile', 'text' => 'Consultas en Cochabamba e Iquique, siempre previo agendamiento.'],
                    ['icon' => 'leafduo', 'title' => 'Naturalidad sin excesos', 'text' => 'Cada tratamiento se adapta a las necesidades específicas de tu rostro.'],
                ], ['min' => 1, 'max' => 6, 'titulo' => 'title', 'donde' => 'Tarjetas con medallón bajo la presentación.']),
                $texto('cta', 'Botón', 'Agendar con la Dra.', 28),
            ],
        ],

        'gallery' => [
            'nombre' => 'En consulta',
            'descripcion' => 'Galería de fotos de la Dra. trabajando, con un pie de foto corto.',
            'icono' => 'eye',
            'ancla' => 'en-consulta',
            'campos' => [
                $visible,
                ...$cabecera('En consulta', 'El cuidado está en los detalles', 'Bioseguridad, técnica y escucha en cada cita. Así se ve una consulta con la Dra. Isabel Piérola.'),
                $lista('photos', 'Fotos', [
                    $imagen('image', 'Foto', '', [1000, 1500], ['ayuda' => 'Vertical 2:3, como sale del celular en modo retrato.']),
                    $texto('caption', 'Pie de foto', '', 60),
                ], [
                    ['image' => '/img/dra/jeringa.jpg', 'caption' => 'Técnica precisa, dosis justas'],
                    ['image' => '/img/dra/rosa-perfil.jpg', 'caption' => 'Diagnóstico del rostro y sus proporciones'],
                    ['image' => '/img/dra/negro-brazos-cruzados.jpg', 'caption' => 'Criterio médico en cada decisión'],
                    ['image' => '/img/dra/beige.jpg', 'caption' => 'Atención cercana y personal'],
                    ['image' => '/img/dra/negro-menton.jpg', 'caption' => 'Primero escuchar, después proponer'],
                    ['image' => '/img/dra/rosa-de-pie.jpg', 'caption' => 'Un plan pensado solo para ti'],
                ], ['min' => 3, 'max' => 8, 'titulo' => 'caption', 'donde' => 'Tira de fotos verticales; en el celular se desliza con el dedo.']),
                $fondo('suave'),
            ],
        ],

        'trust' => [
            'nombre' => 'Por qué la Dra.',
            'descripcion' => 'La filosofía de trabajo y los pilares de confianza.',
            'icono' => 'shieldcheck',
            'ancla' => 'por-que',
            'campos' => [
                $visible,
                $texto('kicker', 'Rótulo pequeño sobre la frase', 'Por qué la Dra. Isabel Piérola', 40),
                $parrafo('statement', 'Frase principal', 'No se trata de cambiar quién eres. Se trata de verte descansada, luminosa y en armonía contigo.', 180, ['donde' => 'Frase grande a la izquierda.']),
                $parrafo('text', 'Texto', 'Un enfoque médico, conservador y honesto. Aquí no se venden inseguridades: se diseñan planes seguros, con expectativas claras y acompañamiento real.', 300),
                $texto('cta', 'Botón', 'Conversemos sobre ti', 28, ['donde' => 'Abre WhatsApp.']),
                $lista('points', 'Pilares', [
                    $icono('shieldcheck'),
                    $texto('title', 'Título', '', 40),
                    $parrafo('text', 'Texto', '', 220),
                ], [
                    ['icon' => 'shieldcheck', 'title' => 'Respaldo médico real', 'text' => 'Cada plan parte de una evaluación médica. No vendemos procedimientos sueltos, diseñamos un tratamiento para ti.'],
                    ['icon' => 'leafduo', 'title' => 'Resultados naturales', 'text' => 'Un criterio conservador: realzar tu armonía sin cambiar quién eres. Que se note que estás bien, no qué te hiciste.'],
                    ['icon' => 'sparkduo', 'title' => 'Ciencia + arte', 'text' => 'Técnica médica actualizada y una mirada estética cuidada. La combinación que produce resultados sutiles y seguros.'],
                    ['icon' => 'heartpulse', 'title' => 'Acompañamiento integral', 'text' => 'Te acompañamos antes, durante y después. Indicaciones claras, seguimiento y una vía directa para tus dudas.'],
                ], ['min' => 2, 'max' => 6, 'titulo' => 'title', 'donde' => 'Lista con medallones a la derecha.']),
                $fondo('claro'),
            ],
        ],

        'journey' => [
            'nombre' => 'El proceso',
            'descripcion' => 'Los pasos desde la primera consulta hasta el seguimiento.',
            'icono' => 'plan',
            'ancla' => 'proceso',
            'campos' => [
                $visible,
                ...$cabecera('El proceso', 'Acompañamiento de principio a fin', 'Un camino claro y sin sorpresas. Así trabajamos cada plan, paso a paso.'),
                $lista('steps', 'Pasos', [
                    $icono('consult'),
                    $texto('title', 'Título', '', 40),
                    $parrafo('text', 'Texto', '', 200),
                ], [
                    ['icon' => 'consult', 'title' => 'Evaluación médica', 'text' => 'Conversamos sobre tus objetivos y revisamos tu salud y tu piel. Sin presión, con información clara.'],
                    ['icon' => 'facescan', 'title' => 'Diagnóstico personalizado', 'text' => 'Analizamos tu rostro y definimos qué se puede mejorar de forma realista y segura.'],
                    ['icon' => 'plan', 'title' => 'Plan de tratamiento', 'text' => 'Diseñamos un plan a tu medida, con tiempos, cuidados y expectativas honestas.'],
                    ['icon' => 'syringe', 'title' => 'Procedimiento seguro', 'text' => 'Realizamos el tratamiento con técnica médica, materiales de calidad y máxima atención al detalle.'],
                    ['icon' => 'followup', 'title' => 'Seguimiento y resultados', 'text' => 'Te acompañamos en el post-tratamiento y valoramos la evolución para cuidar tu resultado.'],
                ], ['min' => 2, 'max' => 7, 'titulo' => 'title', 'donde' => 'Línea de tiempo numerada; el número sale solo del orden.']),
                $fondo('claro'),
            ],
        ],

        'safety' => [
            'nombre' => 'Seguridad',
            'descripcion' => 'Los estándares médicos de cada tratamiento, con ilustraciones de línea.',
            'icono' => 'shield',
            'ancla' => 'seguridad',
            'campos' => [
                $visible,
                ...$cabecera('Tu seguridad', 'Estándares que no se negocian', 'La medicina estética es medicina. Por eso cada tratamiento sigue los mismos cuidados, sea cual sea su tamaño.'),
                $lista('items', 'Estándares', [
                    [
                        'clave' => 'art', 'tipo' => 'opcion', 'etiqueta' => 'Ilustración', 'valor' => 'consentimiento',
                        'opciones' => ['consentimiento' => 'Consentimiento (hoja y pluma)', 'marcas' => 'Producto original (ampolla con sello)', 'bioseguridad' => 'Bioseguridad (guante y escudo)', 'seguimiento' => 'Seguimiento (calendario)', 'evaluacion' => 'Evaluación (rostro con guías)'],
                    ],
                    $texto('title', 'Título', '', 40),
                    $parrafo('text', 'Texto', '', 200),
                ], [
                    ['art' => 'consentimiento', 'title' => 'Consentimiento informado', 'text' => 'Antes de cada procedimiento te explicamos qué se hará, qué esperar y sus cuidados, y lo firmas con todas tus dudas resueltas.'],
                    ['art' => 'marcas', 'title' => 'Marcas premium', 'text' => 'Trabajamos con productos originales y trazables, como Juvéderm, Perfectha y Croma Saypha.'],
                    ['art' => 'bioseguridad', 'title' => 'Bioseguridad', 'text' => 'Material estéril y descartable, asepsia de la piel y guantes en cada aplicación.'],
                    ['art' => 'seguimiento', 'title' => 'Control de evolución', 'text' => 'Revisamos cómo evoluciona tu resultado y resolvemos tus dudas después del tratamiento.'],
                ], ['min' => 2, 'max' => 5, 'titulo' => 'title', 'donde' => 'Tarjetas con ilustración de línea dorada.']),
                $fondo('suave'),
            ],
        ],

        'testimonials' => [
            'nombre' => 'Testimonios',
            'descripcion' => 'Experiencias de pacientes. Publica solo reseñas reales y autorizadas.',
            'icono' => 'star',
            'ancla' => 'testimonios',
            'campos' => [
                $visible,
                ...$cabecera('Resultados naturales', 'Que se note que estás bien, no qué te hiciste', 'Buscamos resultados sutiles y armónicos. Estas son algunas experiencias de pacientes, compartidas con respeto y de forma ética.'),
                $lista('items', 'Testimonios', [
                    $parrafo('quote', 'Testimonio', '', 260),
                    $texto('author', 'Quién lo dice', '', 50, ['ayuda' => 'Sin apellido si la paciente lo prefiere. Ejemplo: Carla · Cochabamba']),
                    $texto('context', 'Tratamiento', '', 40),
                ], [
                    ['quote' => 'Me sentí acompañada desde la evaluación. Me explicaron todo con calma y sin presionarme.', 'author' => 'Paciente · Cochabamba', 'context' => 'Calidad de piel'],
                    ['quote' => 'El resultado se ve natural y armónico. Justo lo que buscaba: verme descansada, no diferente.', 'author' => 'Paciente · Iquique', 'context' => 'Armonización facial'],
                    ['quote' => 'Me explicaron todo con claridad, incluidos los cuidados después. Mucha confianza.', 'author' => 'Paciente · Cochabamba', 'context' => 'Bioestimuladores'],
                    ['quote' => 'La atención fue muy profesional y cercana. Volvería sin dudarlo.', 'author' => 'Paciente · Iquique', 'context' => 'Skin boosters'],
                ], ['min' => 1, 'max' => 6, 'titulo' => 'author', 'donde' => 'El primero va destacado en grande; el resto, en tarjetas a la derecha.']),
                $fondo('suave'),
            ],
        ],

        'education' => [
            'nombre' => 'Contenido educativo',
            'descripcion' => 'Artículos y notas para pacientes.',
            'icono' => 'notebook',
            'ancla' => 'contenido',
            'campos' => [
                $visible,
                ...$cabecera('Contenido educativo', 'Aprende sobre tu piel, con criterio médico', 'Información clara y honesta para que tomes decisiones informadas. Sin tecnicismos innecesarios.'),
                $texto('cta', 'Botón', 'Recibir novedades', 28, ['donde' => 'Botón a la derecha del título: abre WhatsApp.']),
                $lista('articles', 'Artículos', [
                    $texto('title', 'Título', '', 80),
                    $parrafo('excerpt', 'Resumen', '', 180),
                    $texto('category', 'Tema', '', 30),
                    $texto('readingTime', 'Tiempo de lectura', '', 10, ['ayuda' => 'Ejemplo: 5 min']),
                    ['clave' => 'publishedAt', 'tipo' => 'fecha', 'etiqueta' => 'Fecha', 'valor' => ''],
                    $imagen('image', 'Foto', '', [1600, 1000], ['opcional' => true]),
                    ['clave' => 'url', 'tipo' => 'enlace', 'etiqueta' => 'Enlace para leer o ver (opcional)', 'valor' => '', 'ayuda' => 'Publicación de Instagram, video de TikTok o nota completa. Si lo dejas vacío, la tarjeta no lleva botón.'],
                    ['clave' => 'featured', 'tipo' => 'si_no', 'etiqueta' => 'Destacado (se muestra en grande)', 'valor' => false],
                ], [
                    ['title' => '¿Qué son los bioestimuladores de colágeno?', 'excerpt' => 'Cómo funcionan, para quién están indicados y por qué sus resultados son graduales y naturales.', 'category' => 'Bioestimulación', 'readingTime' => '5 min', 'publishedAt' => '2026-04-18', 'image' => '/media/edu-bioestimuladores.jpg', 'featured' => true],
                    ['title' => 'Diferencia entre rellenar y rejuvenecer', 'excerpt' => 'No siempre se trata de añadir volumen. A veces, rejuvenecer la piel es el camino más natural.', 'category' => 'Naturalidad', 'readingTime' => '4 min', 'publishedAt' => '2026-03-30', 'image' => '/media/skin-texture.jpg', 'featured' => false],
                    ['title' => 'Cómo cuidar tu piel después de un tratamiento', 'excerpt' => 'El post-tratamiento importa tanto como el procedimiento. Indicaciones para cuidar tu resultado.', 'category' => 'Cuidados post-tratamiento', 'readingTime' => '6 min', 'publishedAt' => '2026-03-12', 'image' => '/media/cuidados.jpg', 'featured' => false],
                    ['title' => 'Naturalidad en medicina estética: qué significa realmente', 'excerpt' => 'Un resultado natural no es hacerse menos, es hacerse bien. Hablemos de criterio y mesura.', 'category' => 'Naturalidad', 'readingTime' => '5 min', 'publishedAt' => '2026-02-20', 'image' => '/media/naturalidad.jpg', 'featured' => false],
                ], ['min' => 1, 'max' => 6, 'titulo' => 'title', 'donde' => 'El destacado va en grande a la izquierda; los demás, en lista a la derecha (hasta 3).']),
                $fondo('claro'),
            ],
        ],

        'faq' => [
            'nombre' => 'Preguntas frecuentes',
            'descripcion' => 'Respuestas a las dudas de siempre, en acordeón.',
            'icono' => 'info',
            'ancla' => 'preguntas',
            'campos' => [
                $visible,
                ...$cabecera('Preguntas frecuentes', 'Resolvemos tus dudas antes de empezar', 'Y si te queda alguna, escríbenos por WhatsApp: te respondemos con gusto.'),
                $lista('items', 'Preguntas', [
                    $texto('q', 'Pregunta', '', 120),
                    $parrafo('a', 'Respuesta', '', 600),
                ], [
                    ['q' => '¿Qué cuidados debo tener después de mi tratamiento?', 'a' => 'Usar protector solar de amplio espectro a diario, evitar el ejercicio extenuante y la exposición al calor (como saunas) durante al menos 24 a 48 horas, y no tocar ni masajear la zona tratada para evitar irritaciones o complicaciones.'],
                    ['q' => '¿Duelen los tratamientos?', 'a' => 'En la mayoría se utiliza anestesia local inyectable, por lo que son muy bien tolerados por nuestros pacientes.'],
                    ['q' => '¿Cuánto duran los resultados?', 'a' => 'Depende del tratamiento. El botox dura de 3 a 6 meses. Los rellenos de ácido hialurónico, alrededor de 18 a 24 meses; trabajamos con marcas premium como Juvéderm, Perfectha y Croma Saypha. Los bioestimuladores duran de 18 a 24 meses según la marca utilizada.'],
                    ['q' => '¿Cada cuánto tiempo debo repetir el procedimiento?', 'a' => 'Depende del tratamiento: el botox se recomienda cada 6 meses; los rellenos de ácido hialurónico, con mantención cada 10 a 14 meses (sujeto a evaluación); y los bioestimuladores, con una sesión de mantención cada 12 a 18 meses.'],
                    ['q' => '¿Dónde atienden y en qué horario?', 'a' => 'En Cochabamba (Av. Papa Paulo 1151, Torre Isos, oficina 5F), de lunes a viernes de 15:00 a 20:00 y sábados de 10:00 a 16:00, y en Iquique, Chile (Simón Bolívar 354, oficina 712). Siempre previo agendamiento por WhatsApp: +591 779 11919 o +56 9 4586 9627.'],
                ], ['min' => 1, 'max' => 14, 'titulo' => 'q']),
                $fondo('claro'),
            ],
        ],

        'contact' => [
            'nombre' => 'Dónde encontrarnos',
            'descripcion' => 'Encabezado del mapa. Direcciones y horarios se editan en Datos del consultorio.',
            'icono' => 'map-pin',
            'ancla' => 'contacto',
            'campos' => [
                $visible,
                ...$cabecera('Dónde encontrarnos', 'Atención en Bolivia y Chile', 'Consultas en Cochabamba e Iquique, siempre previo agendamiento. Escríbenos por WhatsApp a la sede que prefieras.'),
                $texto('cta', 'Botón', 'Escribir por WhatsApp', 28),
                $fondo('suave'),
            ],
        ],

        'cta' => [
            'nombre' => 'Cierre',
            'descripcion' => 'La invitación final antes del pie de página.',
            'icono' => 'calendar',
            'ancla' => 'agenda',
            'campos' => [
                $visible,
                $texto('chip', 'Cápsula sobre el título', 'Tu evaluación, sin compromiso', 40),
                $texto('title', 'Título', 'Tu mejor versión empieza con una evaluación', 70),
                $parrafo('text', 'Texto', 'Conversamos sobre tus objetivos y te proponemos un plan honesto, seguro y pensado para ti. Con respaldo médico y resultados naturales.', 260),
                $texto('ctaPrimary', 'Botón principal', 'Agendar evaluación', 28),
                $texto('ctaSecondary', 'Botón secundario', 'Ver tratamientos', 28),
                $texto('note', 'Nota al pie', 'Evaluación médica previa · Atención en Bolivia y Chile', 80),
                $imagen('background', 'Imagen de fondo', '/media/naturalidad.jpg', [1920, 1080], ['donde' => 'Detrás del recuadro, aclarada al centro para que el texto se lea.']),
            ],
        ],
    ],
];
