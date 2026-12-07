<?php

/*
| Agenda de la Dra. Los horarios, temporadas y bloqueos se editan en /admin/agenda.
| Sede base: atiende todos los días que tengan horario, salvo los que caen en una
| temporada de otra sede. Las demás sedes solo atienden dentro de sus temporadas.
*/
return [
    'sedes' => [
        'cochabamba' => ['base' => true, 'tz' => 'America/La_Paz'],
        'iquique' => ['base' => false, 'tz' => 'America/Santiago'],
    ],
    'paso_min' => 30,        // cada cuánto puede empezar una cita
    'evaluacion_min' => 30,  // duración de una evaluación (por confirmar con la Dra.)
    'ventana_dias' => 14,    // días que muestra la web por página
    'max_dias' => 180,       // hasta cuándo se puede reservar
    'profesional' => 'Dra. Isabel Piérola',
];
