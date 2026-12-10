#!/usr/bin/env bash
# Builds the JTL-Shop 5 plugin zip: integrations/jtl-shop/dist/let_it_snow-<version>.zip
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
plugin="$here/let_it_snow"

if [ ! -f "$root/dist/snow.global.js" ]; then
  echo "dist/snow.global.js is missing: run 'npm run build' in $root first." >&2
  exit 1
fi

cp "$root/dist/snow.global.js" "$plugin/frontend/js/snow.global.js"
cp "$root/LICENSE" "$plugin/LICENSE"

version="$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' "$plugin/info.xml")"
mkdir -p "$here/dist"
zip_file="$here/dist/let_it_snow-$version.zip"
rm -f "$zip_file"
(cd "$here" && zip -qr "$zip_file" let_it_snow -x '*.DS_Store')

echo "Built $zip_file"
