#!/usr/bin/env bash
# Build an offline universal APK with Android SDK tools. No Gradle daemon or online step.
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
bt="${BUILD_TOOLS:-$sdk/build-tools/35.0.0}"
platform="${ANDROID_JAR:-$sdk/platforms/android-35/android.jar}"
key="${WALK_KEYSTORE:-$PWD/.keys/walk.p12}"
alias_name="${WALK_ALIAS:-walk}"
mkdir -p build
work=$(mktemp -d "$PWD/build/work.XXXXXXXX")
mkdir -p "$work/classes" "$work/dex"
apk="$PWD/build/Kokoshkino.apk"
"$bt/aapt2" compile --dir res -o "$work/res.zip"
"$bt/aapt2" link -I "$platform" --manifest AndroidManifest.xml -A assets -o "$work/app.apk" "$work/res.zip"
compiler=(javac)
if [[ -n "${ECJ_JAR:-}" ]]; then compiler=(java -jar "$ECJ_JAR"); fi
"${compiler[@]}" -encoding UTF-8 -source 1.8 -target 1.8 -bootclasspath "$platform" -d "$work/classes" src/ru/kokoshkino/walk/*.java
"$bt/d8" --min-api 26 --release --lib "$platform" --output "$work/dex" "$work/classes"/ru/kokoshkino/walk/*.class
(cd "$work/dex" && zip -q "$work/app.apk" classes.dex)
"$bt/zipalign" -f -p 4 "$work/app.apk" "$work/aligned.apk"
if [[ ! -f "$key" ]]; then
    mkdir -p "$(dirname "$key")"
    umask 077
    if [[ -z "${WALK_PASS:-}" ]]; then
        export WALK_PASS="$(openssl rand -hex 24)"
        printf '%s\n' "$WALK_PASS" > "$key.pass"
    fi
    keytool -genkeypair -keystore "$key" -storetype PKCS12 -storepass:env WALK_PASS \
        -alias "$alias_name" -dname "CN=Kokoshkino Walk" -keyalg RSA -keysize 3072 -validity 10000
fi
if [[ -z "${WALK_PASS:-}" ]]; then export WALK_PASS="$(cat "$key.pass")"; fi
"$bt/apksigner" sign --ks "$key" --ks-key-alias "$alias_name" --ks-pass env:WALK_PASS --out "$apk" "$work/aligned.apk"
"$bt/apksigner" verify --verbose --print-certs "$apk"
"$bt/zipalign" -c 4 "$apk"
sha256sum "$apk"
