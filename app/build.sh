#!/usr/bin/env bash
# Builds and signs the IUL Mobile APK.
#   VERSION_NAME / VERSION_CODE / BUILD / COMMIT   stamped into the app (CI sets these)
#   KS_FILE / KS_PASS                              release keystore (CI restores it from a secret)
# Without a keystore a throw-away debug one is created, so a local build always works.
set -euo pipefail
cd "$(dirname "$0")"
J="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
VERSION_NAME="${VERSION_NAME:-0.0.0-dev}"; VERSION_CODE="${VERSION_CODE:-1}"; BUILD="${BUILD:-0}"; COMMIT="${COMMIT:-local}"

rm -rf obj out build; mkdir -p obj out build/assets
# The web layer has one source of truth: the extension folder.
cp ../extension/style.css ../extension/content.js assets/offline.html build/assets/
sed -i "s/__IUX_VERSION__/${VERSION_NAME}/" build/assets/content.js
sed -e "s/@VERSION_CODE@/${VERSION_CODE}/" -e "s/@VERSION_NAME@/${VERSION_NAME}/" \
    -e "s/@BUILD@/${BUILD}/" -e "s/@COMMIT@/${COMMIT}/" AndroidManifest.xml > out/AndroidManifest.xml

javac -nowarn -source 8 -target 8 -classpath "$J" -d obj src/com/anas/iulapp/*.java 2>&1 | grep -v '^Note:\|^warning' || true
dalvik-exchange --dex --output=out/classes.dex obj
aapt package -f -M out/AndroidManifest.xml -S res -A build/assets -I "$J" -F out/base.apk
(cd out && aapt add base.apk classes.dex >/dev/null)
zipalign -f 4 out/base.apk out/aligned.apk

if [ -z "${KS_FILE:-}" ]; then
  KS_FILE=out/debug.keystore; KS_PASS=android
  keytool -genkeypair -keystore "$KS_FILE" -storepass "$KS_PASS" -keypass "$KS_PASS" -alias iul \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=IUL Mobile debug" >/dev/null 2>&1
  echo "note: signed with a throw-away debug key (set KS_FILE and KS_PASS for a release build)"
fi
export KS_PASS
apksigner sign --ks "$KS_FILE" --ks-key-alias iul --ks-pass env:KS_PASS --key-pass env:KS_PASS --out out/IUL-Mobile.apk out/aligned.apk
apksigner verify out/IUL-Mobile.apk
echo "built out/IUL-Mobile.apk ($VERSION_NAME, code $VERSION_CODE)"
