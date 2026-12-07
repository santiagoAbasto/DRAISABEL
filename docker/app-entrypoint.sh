#!/bin/sh
set -eu

TARGET_DIR="/var/www/html"

mkdir -p "${TARGET_DIR}"

cd "${TARGET_DIR}"

mkdir -p \
    "${TARGET_DIR}/storage/framework/cache" \
    "${TARGET_DIR}/storage/framework/sessions" \
    "${TARGET_DIR}/storage/framework/views" \
    "${TARGET_DIR}/bootstrap/cache"

# Se regeneran únicamente cuando cambia el lockfile. Así las dependencias
# quedan aisladas en volúmenes de Docker y sobreviven a reinicios sin depender
# de archivos descargados por iCloud.
COMPOSER_LOCK_HASH="$(sha256sum composer.lock | awk '{print $1}')"
if [ "$(cat vendor/.lock-hash 2>/dev/null || true)" != "${COMPOSER_LOCK_HASH}" ]; then
    composer install --no-interaction --prefer-dist --no-progress
    printf '%s\n' "${COMPOSER_LOCK_HASH}" > vendor/.lock-hash
fi

NPM_LOCK_HASH="$(sha256sum package-lock.json | awk '{print $1}')"
if [ "$(cat node_modules/.lock-hash 2>/dev/null || true)" != "${NPM_LOCK_HASH}" ]; then
    npm ci --no-audit --no-fund
    printf '%s\n' "${NPM_LOCK_HASH}" > node_modules/.lock-hash
fi

# Un `public/hot` huérfano (Vite detenido de golpe, reinicio del equipo) hace que
# Laravel pida los assets a http://localhost:5175 y la página quede sin CSS ni
# JS. Solo se borra cuando el servidor de Vite no responde, para no interrumpir
# una sesión de HMR que esté activa.
if [ -f public/hot ]; then
    if ! php -r 'exit(@fsockopen("vite", 5175, $errno, $errstr, 1) ? 0 : 1);' >/dev/null 2>&1; then
        rm -f public/hot
    fi
fi

# Laravel necesita este enlace para servir archivos públicos. No se reemplaza
# una ruta existente para evitar borrar contenido que ya pertenezca al usuario.
if [ ! -e public/storage ]; then
    ln -s ../storage/app/public public/storage
fi

chown -R www-data:www-data \
    "${TARGET_DIR}/storage" \
    "${TARGET_DIR}/bootstrap/cache"
find "${TARGET_DIR}/storage" "${TARGET_DIR}/bootstrap/cache" -type d -exec chmod ug+rwx {} +
find "${TARGET_DIR}/storage" "${TARGET_DIR}/bootstrap/cache" -type f ! -name '.gitignore' -exec chmod ug+rw {} +

exec "$@"
