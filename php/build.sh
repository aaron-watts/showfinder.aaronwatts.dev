#!/bin/bash

PHP_DIR=$( cd -- "$( dirname -- "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )
PROJECT_ROOT="$(dirname "$PHP_DIR")"
BUILD_DIR="${PROJECT_ROOT}/docs"

rm -R "${BUILD_DIR}"
mkdir "${BUILD_DIR}"
mkdir "${BUILD_DIR}/search" "${BUILD_DIR}/show"

php "${PHP_DIR}/index.php" > "${BUILD_DIR}/index.html"
php "${PHP_DIR}/search/index.php" > "${BUILD_DIR}/search/index.html"
php "${PHP_DIR}/show/index.php" > "${BUILD_DIR}/show/index.html"

cp -R "${PHP_DIR}/assets" "${BUILD_DIR}"
cp "${PHP_DIR}/site.webmanifest" "${BUILD_DIR}"
