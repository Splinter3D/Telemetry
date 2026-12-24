#!/bin/sh
# Removes the browser fingerprinting from Grafana's frontend. Grafana computes one in every
# visitor's browser (FingerprintJS) and sends it as X-Grafana-Device-Id, with no setting to turn
# it off; that would need the visitors' consent. The privacy page says it is removed.
#
# Fails, and so does the image build, when the code is not as expected: after a Grafana upgrade,
# look for how it computes the device id (public/app/core/services/backend_srv.ts) and adapt this.
#
# Usage: remove-fingerprint.sh <grafana home>
set -eu

build="$1/public/build"
call='this\.initGrafanaDeviceID()'

fail() {
  echo "remove-fingerprint: $1" >&2
  exit 1
}

files=$(grep -l "$call" "$build"/*.js) || fail "no call to initGrafanaDeviceID in $build"

for file in $files; do
  name=$(basename "$file" .js)
  # Browsers and Cloudflare keep these files for a year: a new name, so none serves the old one.
  patched="$name-nofp"
  sed "s/$call/void 0/g" "$file" > "$build/$patched.js"
  chmod 644 "$build/$patched.js"
  rm "$file"

  manifests=$(grep -lF "$name.js" "$build"/assets-manifest*.json) || fail "$name.js is in no manifest"
  for manifest in $manifests; do
    # The hash of the original file no longer applies.
    sed -e "s/$name\.js/$patched.js/g" \
      -e "/\"src\": \".*$patched\.js\"/{n;s/\"integrity\": \"[^\"]*\"/\"integrity\": \"\"/;}" \
      "$manifest" > "$manifest.new"
    cat "$manifest.new" > "$manifest"
    rm "$manifest.new"
  done
  # Loaded by name from another script too: that reference would be broken. (The patched file
  # itself still names its source map.)
  if grep -lF "$name" "$build"/*.js | grep -vF "/$patched.js"; then fail "$name is referenced by the scripts above"; fi
  echo "remove-fingerprint: patched $name.js"
done

# Fingerprints may only be used by the method that is no longer called, and by a debug message of
# each copy of the library.
if grep -l "$call" "$build"/*.js; then fail 'a call is left in the scripts above'; fi
count() { cat "$build"/*.js | grep -oE "$1" | wc -l | tr -d ' '; }
uses=$(count '[A-Za-z0-9_$]+\.visitorId')
expected=$(($(count 'async initGrafanaDeviceID\(\)') + $(count 'timeBetweenLoadAndGet: ')))
[ "$uses" -eq "$expected" ] || fail "$uses uses of a fingerprint, $expected expected"
