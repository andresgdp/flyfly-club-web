#!/usr/bin/env bash
# Sube el código de apps-script/ a Google y actualiza las implementaciones sin cambiar sus URL.
# Uso: bash apps-script/subir.sh [api|admin]   (sin argumento: los dos)
# Requiere haber iniciado sesión una vez con: npx @google/clasp login
# Las carpetas .build/<proyecto> guardan .clasp.json, .deployment y Config.gs (no se suben al repositorio).
set -euo pipefail
cd "$(dirname "$0")"
CLASP="npx -y @google/clasp@3.4.1"
subir() {
  local p=$1 dir=".build/$1"
  [ -f "$dir/.clasp.json" ] || { echo "Falta $dir/.clasp.json (proyecto no creado)"; exit 1; }
  cp Comun.gs "$dir/"
  if [ "$p" = api ]; then cp api/Api.gs api/appsscript.json "$dir/"; else cp admin/Panel.gs admin/panel.html admin/appsscript.json "$dir/"; fi
  (cd "$dir" && $CLASP push --force && $CLASP update-deployment "$(cat .deployment)" -d "actualización $(date +%F\ %H:%M)")
}
for p in ${1:-api admin}; do subir "$p"; done
