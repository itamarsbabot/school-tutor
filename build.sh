#!/usr/bin/env bash
# Builds each site from the shared app: ./yesodi and ./hativa.
# Each site gets its own config, syllabus, title, saved data and offline cache.
set -euo pipefail
cd "$(dirname "$0")"
VERSION="$(date +%Y%m%d%H%M)"
for site in yesodi hativa; do
  rm -rf "$site"
  cp -r app "$site"
  cp "sites/$site/config.js" "$site/js/config.js"
  cp "sites/$site/syllabus.js" "$site/js/syllabus.js"
  title="$(grep -o 'title: "[^"]*"' "sites/$site/config.js" | head -1 | cut -d'"' -f2)"
  desc="$(cat "sites/$site/meta.txt")"
  storage="$(grep -o 'storageKey: "[^"]*"' "sites/$site/config.js" | cut -d'"' -f2)"
  sed -i "s|__TITLE__|$title|g; s|__DESC__|$desc|g; s|__STORAGE__|$storage|g" "$site/index.html" "$site/manifest.webmanifest"
  sed -i "s|__CACHE_PREFIX__|tutor-$site|; s|__CACHE__|tutor-$site-$VERSION|" "$site/sw.js"
done
echo "built: yesodi/ hativa/"
