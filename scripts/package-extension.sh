#!/usr/bin/env bash
# Zips the browser extension with the version stamped in. Usage: package-extension.sh <version> <build> <out.zip>
set -euo pipefail
cd "$(dirname "$0")/.."
VER="$1"; BUILD="$2"; OUT="$(realpath -m "$3")"
TMP="$(mktemp -d)"
cp -r extension/. "$TMP/"
sed -i "s/__IUX_VERSION__/${VER}/" "$TMP/content.js"
python3 - "$TMP/manifest.json" "$VER" "$BUILD" <<'PY'
import json, sys
p, ver, build = sys.argv[1:4]
m = json.load(open(p)); m["version"] = ver; m["version_name"] = f"{ver} (build {build})"
json.dump(m, open(p, "w"), indent=2)
PY
rm -f "$OUT"; (cd "$TMP" && zip -qr "$OUT" .)
echo "packaged $OUT"
