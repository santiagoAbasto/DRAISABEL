# Plan: agenda inteligente por sedes + WhatsApp con Claude

Fecha: 2026-12-05 · Estado: **decisiones aprobadas; adelanto de la etapa 2 hecho (solicitud web)**.

## Avance (2026-12-05)

- **Solicitud web de cita** en `/agendar` (`ReservaController`): evaluación o tratamiento, sede, fecha y hora, datos. Crea la cita `pendiente` con `origen=web` y ofrece avisar por WhatsApp a la sede.
- `citas` tiene ahora `tipo`, `sede` y `origen`, y `tratamiento_id` es opcional (una evaluación no lleva tratamiento).
- Admin: confirmar o cancelar desde la lista de citas.

**Etapa 1 terminada (2026-12-05, solo local):**
- Tablas `horarios`, `temporadas` y `bloqueos`; `duracion_min` en tratamientos y citas (migración `2026_12_05_000002`, aplicada en la BD local).
- Motor `App\Services\Disponibilidad`: horario de la sede ∩ días en que la Dra. está ahí − bloqueos − citas no canceladas de cualquier sede. Cochabamba (base) abre salvo durante un viaje; Iquique solo dentro de sus temporadas. Paso de 30 min.
- La web pide los cupos a `/agendar/cupos` y reserva con un candado (`agenda:reservar`) para que dos personas no tomen la misma hora.
- Panel «Horarios y viajes» (`/admin/agenda`): horario semanal por sede (varios días de una vez), viajes a Iquique, bloqueos por día u horas, vista de los próximos 14 días y aviso «¿Qué hago ahora?». Al guardar un viaje o bloqueo avisa cuántas citas quedan dentro.
- El panel tampoco deja cruzar dos citas de la Dra. al agendar a mano.
- Pruebas: `DisponibilidadTest`, `ReservaTest`, `AgendaAdminTest`.

**Cableado (2026-12-07):** precios del sitio desde la BD (`tratamientos.seccion_web`), área de la paciente con sus citas, sesiones y cotizaciones (PDF), una paciente con cuenta reserva a su propia ficha, y el panel usa el mismo candado `agenda:reservar` que la web. Diagramas en `cerebro/` (fuera del repo).

Falta de la Dra.: horario real de Iquique, fechas de viajes y duración real de cada tratamiento (hoy 60 min por defecto, evaluación 30).

## Decisiones tomadas (2026-12-05)

| Tema | Decisión |
|---|---|
| Dónde vive la agenda | **Dentro de DRAISABEL** (Laravel 12 + Inertia/React). Más adelante se conecta a **CalendarioW**. |
| Cochabamba / Iquique | **Por temporadas con fechas**: la Dra. marca qué días está en cada ciudad; solo se ofrecen cupos donde está ese día. |
| WhatsApp | **Ambos números en coexistencia** (siguen funcionando en la app WhatsApp Business del celular): +591 779 11919 → Cochabamba, +56 9 4586 9627 → Iquique. |
| Qué hace Claude | **Responde y agenda**: precios, preguntas frecuentes, sedes, ofrece cupos y reserva. Las dudas médicas y los casos raros pasan a la Dra. |

## Lo que ya existe y se reutiliza

- Modelos `Paciente`, `Cita`, `Sesion`, `Tratamiento`, `Cotizacion` y el admin (`/admin/citas`, `/admin/citas-calendario`).
- `citas`: paciente, tratamiento, profesional, sala, `fecha_hora`, estado (`pendiente|confirmada|cancelada`).
- Lista real de 27 tratamientos y precios en la tabla `tratamientos`: la Dra. los edita en el panel y el sitio y `/agendar` los leen con `Tratamiento::paraWeb()`. `src/resources/js/data/precios.json` solo es la lista inicial del seeder.
- Preguntas frecuentes reales en `src/resources/js/data/content.js` y las sedes en `site.js`: el bot responde desde esos mismos datos.

## Arquitectura

```
Paciente ──web──► Reserva pública (Inertia) ─┐
Paciente ──WhatsApp──► Meta Cloud API ──webhook──► Laravel (cola) ──► Agente Claude
                                                     │                  │ herramientas
                                                     ▼                  ▼
                                         Motor de disponibilidad ◄── buscar_cupos / reservar / cancelar
                                                     │
                                         citas · temporadas · horarios · bloqueos
Dra. en la app WhatsApp Business ──(eco por coexistencia)──► Laravel: el bot se pausa en esa conversación
```

### 1. Datos nuevos

- `sedes`: nombre, país, dirección, zona horaria (`America/La_Paz`, `America/Santiago`), número de WhatsApp y su `phone_number_id` de Meta.
- `temporadas`: sede, desde, hasta. Regla: dos sedes no pueden tener temporadas que se crucen.
- `horarios`: sede, día de la semana, hora de inicio y de fin (Cochabamba: L–V 15:00–20:00, Sáb 10:00–16:00; Iquique: **falta el dato**).
- `bloqueos`: inicio, fin, motivo (feriados, viajes, imprevistos).
- `tratamientos`: + `duracion_min` (**falta el dato**).
- `citas`: + `sede_id`, + `fin`, + `origen` (`web|whatsapp|admin`).
- `conversaciones` / `mensajes` de WhatsApp: teléfono, sede, estado del bot (activo o pausado por la Dra.), historial. Son datos de salud: solo el admin los ve.

### 2. Motor de disponibilidad (un solo servicio para web, admin y bot)

Cupos = horario de la sede ∩ temporadas − bloqueos − citas, según la duración del tratamiento y en la zona horaria de la sede.
La reserva va en una transacción con bloqueo del horario, para que la web y el bot no tomen el mismo cupo. Lleva pruebas automáticas.

### 3. Qué la hace "inteligente"

- Solo ofrece la ciudad donde estará la Dra.; si piden Iquique y no hay temporada abierta, anota a la paciente en **lista de espera** y le avisa cuando se abra.
- **Recordatorio por WhatsApp 24 h antes** con botones de confirmar o reprogramar.
- **Cupo liberado**: si alguien cancela, se ofrece a la lista de espera.
- **Mantención**: con las frecuencias reales de las FAQ (botox cada 6 meses, ácido hialurónico cada 10–14 meses, bioestimuladores cada 12–18 meses) se avisa cuando toca volver.

### 4. WhatsApp Business Platform con coexistencia

- Cada número sigue en la app WhatsApp Business del celular y se conecta a la Cloud API con el registro integrado de Meta (Embedded Signup), directo o mediante un proveedor (BSP).
- Los mensajes que la Dra. manda desde la app llegan como eco al webhook: así el bot sabe que ella tomó la conversación y se pausa.
- Laravel: un webhook que verifica la firma `X-Hub-Signature-256` → un job en cola → el agente → la respuesta por la Cloud API.
- Plantillas que Meta debe aprobar: confirmación de cita, recordatorio 24 h, cupo disponible y mantención.
- **Por confirmar antes de prometer nada**: que la coexistencia esté disponible para números de Bolivia (+591) y Chile (+56), los requisitos de antigüedad o actividad del número en la app, y las tarifas vigentes de Meta por plantilla.

### 5. Agente Claude

- **Plataforma**: por defecto **Claude Managed Agents** (beta). Anthropic aloja el ciclo del agente, y nuestras herramientas se ejecutan en Laravel. Se cobra el tiempo de sesión además de los tokens, y el historial de sesiones queda guardado hasta que se borra (a revisar por ser datos de salud). La alternativa es la Messages API con el SDK oficial de PHP (`toolRunner`), con el ciclo alojado por nosotros.
- **Modelo**: `claude-opus-5-5`, con `effort` bajo para el chat (se ajusta midiendo) y el respaldo de servidor `fallbacks: "default"` activo.
- **Herramientas**: `buscar_cupos(sede, tratamiento, desde)`, `reservar(...)`, `reprogramar(...)`, `cancelar(...)`, `consultar_precios(tratamiento)`, `derivar_a_la_dra(motivo)`.
- **Contexto fijo y cacheado**: precios (`precios.json`), FAQ, sedes y reglas.
- **Límites**: no diagnostica ni recomienda tratamientos; deriva embarazo, alergias, complicaciones y cualquier duda médica; en una urgencia indica el contacto directo; los precios salen solo de los datos, nunca inventados.
- **Credencial**: `ANTHROPIC_API_KEY` en el `.env` del servidor (nunca en el repo).

### 6. Conexión con CalendarioW (después)

Exponer las citas y la disponibilidad de DRAISABEL por API o webhooks, para que CalendarioW las lea o las administre.

## Etapas

| # | Etapa | Resultado | Depende de |
|---|---|---|---|
| 1 | Agenda por sedes y temporadas | Tablas nuevas, motor de disponibilidad con pruebas, admin de sedes/horarios/temporadas/bloqueos y calendario por sede | — |
| 2 | Reserva web pública | Flujo sede → tratamiento → fecha y hora → datos → confirmación | 1 |
| 3 | WhatsApp Cloud API | Webhook, envío, plantillas y ambos números en coexistencia | Acceso de Meta de la Dra. |
| 4 | Agente Claude | Responde y agenda por WhatsApp, deriva y se pausa cuando la Dra. escribe | 1, 3, clave de Anthropic |
| 5 | Automatizaciones | Recordatorios 24 h, lista de espera, avisos de mantención (scheduler + cola) | 3, 4 |
| 6 | CalendarioW | Sincronización de citas | 1 |

## Datos y accesos que faltan (de la Dra. o del usuario)

1. Duración de cada tratamiento y el tiempo entre citas.
2. Horario de atención en Iquique.
3. Las próximas temporadas: qué fechas está en cada ciudad.
4. Precios en Chile: ¿en CLP? Hoy todo está en Bs.
5. ¿Cobra reserva o adelanto? (el pago no está en este plan).
6. Portafolio de Meta Business de la Dra., con ambos números activos en la app WhatsApp Business (no en WhatsApp personal).
7. Cuenta de Anthropic para la clave de la API (¿quién paga el consumo?).
8. Servidor de producción con HTTPS (los webhooks de Meta lo exigen) y su dominio.
