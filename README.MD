<div align="center">
<img src="docs/readme/banner.svg" alt="DRAISABEL — Sitio público y panel para pacientes, tratamientos, citas, sesiones y cotizaciones" width="100%">
<br/>

**Sistema de gestión y sitio público para un centro estético: pacientes, tratamientos, citas, sesiones con fotos y cotizaciones con PDF.**

![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=111)
![Estado](https://img.shields.io/badge/estado-demo_funcional-6E5147?style=for-the-badge)
![Licencia](https://img.shields.io/badge/licencia-no_especificada-6B7280?style=for-the-badge)
<br/>
![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=flat-square&logo=php&logoColor=white)
![Inertia](https://img.shields.io/badge/Inertia-2-9553E9?style=flat-square)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![PHPUnit](https://img.shields.io/badge/PHPUnit-11-3D6E9E?style=flat-square)
</div>

<img src="docs/readme/divider.svg" alt="" width="100%">

## <img src="docs/readme/ic-indice.svg" width="24" height="24" alt=""> Contenido

- [El problema](#-el-problema)
- [La solución](#-la-solución)
- [Funcionalidades](#-funcionalidades)
- [Arquitectura](#-arquitectura)
- [Flujos de trabajo](#-flujos-de-trabajo)
- [Modelo de datos](#-modelo-de-datos)
- [Criterios y decisiones](#-criterios-y-decisiones)
- [Stack](#-stack)
- [Estructura del repo](#-estructura-del-repo)
- [Puesta en marcha](#-puesta-en-marcha)
- [Pruebas y calidad](#-pruebas-y-calidad)
- [Despliegue](#-despliegue)
- [Estado y pendientes](#-estado-y-pendientes)
- [Licencia y autoría](#-licencia-y-autoría)

<img src="docs/readme/divider.svg" alt="" width="100%">

## <img src="docs/readme/ic-problema.svg" width="24" height="24" alt=""> El problema

Un centro estético lleva a la vez sus pacientes, sus tratamientos, la agenda, el seguimiento de cada sesión (con fotos de antes y después) y los presupuestos. Cuando esa información vive en cuadernos, agendas y mensajes separados, es difícil saber qué se hizo, qué quedó agendado y cuánto corresponde cobrar.

## <img src="docs/readme/ic-solucion.svg" width="24" height="24" alt=""> La solución

DRAISABEL es un sistema con un sitio público (catálogo con precios y agenda en línea), un panel interno que concentra la operación de la Dra. (agenda por sedes y viajes, pacientes, tratamientos, sesiones con fotos y cotizaciones en PDF) y un área para cada paciente.

Roles que usa el sistema:

- **Visitante**: consulta tratamientos y precios, pide hora en `/agendar` o escribe por WhatsApp.
- **Admin** (la Dra.): confirma las solicitudes y administra agenda, pacientes, tratamientos, sesiones y cotizaciones.
- **Cliente** (paciente con cuenta): ve sus citas, sesiones y cotizaciones.

## <img src="docs/readme/ic-funcionalidades.svg" width="24" height="24" alt=""> Funcionalidades

**Sitio público**
- Catálogo de tratamientos con los precios que la Dra. edita en el panel.
- Agenda en `/agendar`: evaluación o tratamiento, en Cochabamba o Iquique, con las horas libres reales. Toda solicitud entra como pendiente.

**Cuentas**
- Registro, inicio y cierre de sesión, recuperación y confirmación de contraseña, y verificación de correo.
- Perfil de usuario y roles `admin` y `cliente`.

**Operación (panel)**
- Inicio con lo de hoy, próximos 7 días, pedidos por confirmar y cifras del mes; búsqueda rápida con Ctrl/⌘K.
- Tema claro u oscuro con un botón en la barra superior; si la Dra. no elige, sigue al del sistema.
- Agenda: horarios por sede, viajes a Iquique por temporadas y bloqueos. La Dra. es una sola: una cita ocupa su tiempo en todas las sedes.
- Citas (por confirmar, próximas, pasadas) y calendario por sede.
- Ficha de cada paciente con citas, sesiones, cotizaciones y alergias destacadas.
- Tratamientos con precio, duración y la ficha del sitio donde se muestran.
- Sesiones con fotos de antes y después (se achican en el celular antes de subir).
- Cotizaciones con precio del día; PDF en Bs para WhatsApp o por correo.

## <img src="docs/readme/ic-arquitectura.svg" width="24" height="24" alt=""> Arquitectura

<p align="center">
  <img src="docs/readme/flujo.svg" alt="Del paciente a la cotización: paciente, cita, sesión, cotización y correo" width="100%">
</p>

Monolito Laravel en MVC: rutas web, controladores, validación, autenticación, persistencia y correo. Inertia conecta los controladores con páginas React. No hay API REST propia.

```mermaid
flowchart TB
    NV(["Navegador"]) --> NG["Nginx"]
    NG --> LV["Laravel 12<br/>rutas · controladores · Eloquent"]
    LV --> IN["Inertia<br/>páginas React"]
    IN --> VT["Vite<br/>React 18 · Tailwind"]
    LV --> PG[("PostgreSQL 16")]
    LV --> PDF["DomPDF<br/>cotizaciones"]
    PDF --> ML["Mailable<br/>CotizacionMail"]
    ML --> MH["MailHog en desarrollo<br/>o SMTP configurado"]
    LV --> ST["Disco público<br/>imágenes de sesiones"]
```

Docker Compose separa `app` (PHP-FPM), `vite`, `nginx`, `db` (PostgreSQL 16) y `mailhog`. Hay perfiles opcionales de Cloudflare Tunnel. No hay workers de cola en ejecución ni multi-tenancy.

## <img src="docs/readme/ic-flujos.svg" width="24" height="24" alt=""> Flujos de trabajo

**Cotización con PDF y correo**

```mermaid
sequenceDiagram
    autonumber
    participant AD as Admin
    participant L as Laravel
    participant DB as PostgreSQL
    participant P as DomPDF
    participant M as Correo
    AD->>L: Crea cotización con tratamientos y cantidades
    L->>L: Calcula subtotales y total
    L->>DB: Guarda Cotizacion y CotizacionTratamiento
    L->>P: Renderiza la vista a PDF
    L->>M: CotizacionMail con el PDF adjunto
    M-->>AD: Envío registrado
```

**Registro de una sesión con fotos**

```mermaid
sequenceDiagram
    autonumber
    participant AD as Admin
    participant L as Laravel
    participant DB as PostgreSQL
    AD->>L: Registra sesión del tratamiento de la cita
    L->>L: Valida tipo (JPG, PNG, WEBP) y tamaño (el celular la achica antes)
    L->>DB: Guarda la sesión y las rutas de imágenes
    L-->>AD: Sesión visible en la ficha del paciente
```

## <img src="docs/readme/ic-datos.svg" width="24" height="24" alt=""> Modelo de datos

```mermaid
erDiagram
    USER ||--o| PACIENTE : asociado
    PACIENTE ||--o{ CITA : agenda
    PACIENTE ||--o{ SESION : registra
    PACIENTE ||--o{ COTIZACION : recibe
    TRATAMIENTO ||--o{ CITA : corresponde
    TRATAMIENTO ||--o{ SESION : corresponde
    COTIZACION ||--o{ COTIZACIONTRATAMIENTO : incluye
    TRATAMIENTO ||--o{ COTIZACIONTRATAMIENTO : aparece_en
```

La agenda suma tres tablas sin claves hacia las demás: `horarios` (por sede y día), `temporadas` (viajes con fechas) y `bloqueos`. `tratamientos.seccion_web` indica en qué ficha del sitio aparece cada precio.

Las migraciones aplican claves foráneas y borrado en cascada. El correo de usuario es único. Precios y totales usan decimal `10,2`. La tabla `cotizacion_tratamiento` guarda `cantidad` y `subtotal`. No hay transacciones explícitas, auditoría de cambios ni aislamiento multi-tenant.

## <img src="docs/readme/ic-criterios.svg" width="24" height="24" alt=""> Criterios y decisiones

| Decisión | Por qué |
|---|---|
| Total de la cotización calculado en el servidor | El precio final no depende de lo que envíe el navegador. |
| Inertia con React en lugar de una API propia | El panel necesita interacción; la navegación sigue siendo de servidor y no hay dos bases de rutas. |
| Código montado desde `src/` en Docker, dependencias en volúmenes | Los cambios locales aplican sin copias intermedias y sin sincronizar `vendor` ni `node_modules`. |
| PostgreSQL 16 en Docker | Base relacional con claves foráneas y decimales precisos para precios. |
| MailHog en desarrollo | Los correos de cotización se ven en local sin enviar nada a pacientes reales. |
| Fotos de sesión JPG, PNG o WEBP, achicadas en el celular | El servidor acepta hasta 8 MB, pero la foto sale de 1600 px para pasar el límite de subida de PHP. |
| Un solo candado de agenda (`agenda:reservar`) para la web y el panel | La Dra. es una sola: nadie toma un cupo entre la revisión y el guardado. |
| Los precios viven en la base | La Dra. los edita en el panel y el sitio y la agenda leen los mismos. |
| Colores como variables CSS (`--c-*`) | El tema oscuro del panel redefine las variables en `html.dark`; ninguna pantalla lleva colores propios del modo. |

## <img src="docs/readme/ic-stack.svg" width="24" height="24" alt=""> Stack

| Capa | Tecnología | Versión (composer.json / package.json / Docker) |
|---|---|---|
| Backend | PHP · Laravel · Eloquent | PHP ^8.2 (imagen PHP 8.3-FPM) · Laravel ^12.0 |
| Autenticación | Laravel Breeze · Sanctum | Breeze ^2.3 · Sanctum ^4.0 |
| Puente Inertia | `inertiajs/inertia-laravel` · `@inertiajs/react` | ^2.0 · ^2 |
| Frontend | React · Vite · Tailwind CSS | React ^18.2 · Vite ^6.2 · Tailwind ^3.4 |
| Interfaz | FullCalendar · GSAP · Framer Motion · Lenis · Headless UI | según `package.json` |
| PDF | `barryvdh/laravel-dompdf` | ^3.1 |
| Base de datos | PostgreSQL 16 (Docker) · SQLite en memoria para pruebas | `postgres:16` |
| Pruebas | PHPUnit | ^11 |

## <img src="docs/readme/ic-estructura.svg" width="24" height="24" alt=""> Estructura del repo

```text
src/app/
├── Http/Controllers/   Admin/ (panel por módulos), ReservaController (/agendar), ClienteController, perfil
├── Http/Middleware/    control de acceso por rol (admin, cliente)
├── Http/Requests/      validación de formularios
├── Mail/               CotizacionMail
├── Services/           Disponibilidad (motor de cupos)
└── Models/             User, Paciente, Tratamiento, Cita, Sesion, Cotizacion, Horario, Temporada, Bloqueo
src/resources/          páginas React, vistas Blade para PDF y correos
src/routes/             web.php, auth.php, console.php
src/database/           migraciones, factories y seeders
src/tests/              Feature (agenda, reservas, panel, área de la paciente, autenticación) y Unit
docker/                 app.Dockerfile, entrypoint y configuración de Nginx
docker-compose.yml      servicios app, vite, nginx, db y mailhog
docs/                   PLAN-AGENDA-WHATSAPP.md (etapas) y assets del README
```

El código de Laravel vive en `src/`. La raíz del repositorio contiene la orquestación de Docker.

## <img src="docs/readme/ic-arranque.svg" width="24" height="24" alt=""> Puesta en marcha

Requisitos: **Docker** con Compose. El `.nvmrc` del repositorio indica Node 24.

```bash
cp src/.env.example src/.env     # completar valores locales
docker compose up -d --build
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate
```

Servicios locales (puertos del `docker-compose.yml`): sitio por Nginx en `http://localhost:8011`, Vite en el puerto 5175 y MailHog para ver los correos. El entrypoint instala dependencias de Composer y npm en volúmenes cuando cambia el lockfile.

Variables de entorno: definidas en `src/.env` (no versionado). Los valores reales no se documentan aquí; las credenciales de la base de desarrollo del compose son locales.

## <img src="docs/readme/ic-pruebas.svg" width="24" height="24" alt=""> Pruebas y calidad

- PHPUnit con suites `Unit` y `Feature`, sobre SQLite en memoria, mailer `array` y cola síncrona.
- Pruebas existentes: motor de disponibilidad, reservas web, horarios y viajes, panel (búsqueda, cotizaciones, borrados), precios de la web, área de la paciente, autenticación y perfil.
- Comando: `docker compose exec app php artisan test`.
- Al 7 de diciembre de 2026: 48 pruebas en verde. Laravel Pint está declarado, pero no hay script de lint ni CI versionado.

## <img src="docs/readme/ic-despliegue.svg" width="24" height="24" alt=""> Despliegue

No hay pipeline de CI/CD ni configuración de producción en el repositorio. El entorno documentado es local, con Docker Compose y perfiles opcionales de Cloudflare Tunnel (incluido Quick Tunnel para compartir el entorno de prueba). El despliegue productivo no está documentado.

## <img src="docs/readme/ic-estado.svg" width="24" height="24" alt=""> Estado y pendientes

- **Estado:** demo funcional y completa en local: sitio, agenda web, panel por módulos y área de la paciente. Sin producción todavía.
- **Última actualización:** 7 de diciembre de 2026 (agenda propia, panel rediseñado con tema oscuro y precios desde la base).
- **Pendientes detectados:**
  - Las imágenes de sesiones se guardan en el **disco público**. Antes de un uso productivo debe revisarse el control de acceso a esos archivos.
  - Falta revisar la retención de datos clínicos y el cumplimiento normativo aplicable. El repositorio no documenta esa revisión.
  - No hay auditoría de cambios ni CI (la cotización sí se guarda en una transacción).
  - Bot de WhatsApp y conexión con CalendarioW: etapas 3 a 6 de `docs/PLAN-AGENDA-WHATSAPP.md`.
  - Los perfiles de Cloudflare Tunnel son para compartir el entorno, no para producción.

## <img src="docs/readme/ic-licencia.svg" width="24" height="24" alt=""> Licencia y autoría

Desarrollado por el **Ing. Santiago Abasto**.


Repositorio sin archivo de licencia. Sistema de uso del centro estético cliente; no se distribuye sin autorización. Autoría: no especificada en el repositorio.
