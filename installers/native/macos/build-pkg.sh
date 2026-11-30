#!/bin/sh
set -eu

# Builds a native macOS .pkg installer (universal arm64 + x64 when both binaries are passed).
# Usage:
#   build-pkg.sh <version> <out_dir> <arm64_bin> [x64_bin]

if [ "$#" -lt 3 ]; then
  printf 'Usage: %s <version> <out_dir> <arm64_bin> [x64_bin]\n' "$0" >&2
  exit 1
fi

VERSION="$1"
OUT_DIR="$2"
ARM64_BIN="$3"
X64_BIN="${4:-}"

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
ROOT_DIR="$(CDPATH= cd -- "$SCRIPT_DIR/../../.." && pwd)"

WORK_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT INT TERM

PAYLOAD_ROOT="$WORK_DIR/payload"
SCRIPTS_DIR="$WORK_DIR/scripts"
BIN_DIR="$PAYLOAD_ROOT/usr/local/bin"
SHARE_DIR="$PAYLOAD_ROOT/usr/local/share/hostmagic"
PATHS_DIR="$PAYLOAD_ROOT/etc/paths.d"

mkdir -p "$BIN_DIR" "$SHARE_DIR" "$PATHS_DIR" "$SCRIPTS_DIR" "$OUT_DIR"

PKG_ARCH_LABEL="arm64"
if [ -n "$X64_BIN" ] && [ -f "$X64_BIN" ] && [ -f "$ARM64_BIN" ]; then
  lipo -create -output "$BIN_DIR/hostmagic" "$ARM64_BIN" "$X64_BIN"
  PKG_ARCH_LABEL="universal"
else
  cp "$ARM64_BIN" "$BIN_DIR/hostmagic"
fi

chmod 755 "$BIN_DIR/hostmagic"
ln -sf hostmagic "$BIN_DIR/hm"

cp "$ROOT_DIR/magichost.webp" "$SHARE_DIR/magichost.webp"
cp "$ROOT_DIR/LICENSE" "$SHARE_DIR/LICENSE"
cp "$ROOT_DIR/README.md" "$SHARE_DIR/README.md"
cp "$ROOT_DIR/installers/unix/uninstall.sh" "$SHARE_DIR/uninstall.sh"
chmod 755 "$SHARE_DIR/uninstall.sh"

printf '/usr/local/bin\n' > "$PATHS_DIR/hostmagic"
chmod 644 "$PATHS_DIR/hostmagic"

cat > "$SCRIPTS_DIR/postinstall" <<'EOF'
#!/bin/sh
set -eu
chmod 755 /usr/local/bin/hostmagic
ln -sf /usr/local/bin/hostmagic /usr/local/bin/hm
exit 0
EOF
chmod 755 "$SCRIPTS_DIR/postinstall"

COMPONENT_PKG="$WORK_DIR/hostmagic-component.pkg"
OUTPUT_PKG="$OUT_DIR/Hostmagic-v$VERSION-macos-$PKG_ARCH_LABEL.pkg"

pkgbuild \
  --root "$PAYLOAD_ROOT" \
  --scripts "$SCRIPTS_DIR" \
  --identifier "dev.hostmagic.cli" \
  --version "$VERSION" \
  --install-location "/" \
  "$COMPONENT_PKG"

cat > "$WORK_DIR/distribution.xml" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<installer-gui-script minSpecVersion="2">
  <title>Hostmagic v$VERSION</title>
  <organization>dev.hostmagic</organization>
  <options customize="never" require-scripts="false" hostArchitectures="arm64,x86_64" />
  <pkg-ref id="dev.hostmagic.cli" />
  <choices-outline>
    <line choice="default">
      <line choice="dev.hostmagic.cli" />
    </line>
  </choices-outline>
  <choice id="default" />
  <choice id="dev.hostmagic.cli" visible="false">
    <pkg-ref id="dev.hostmagic.cli" />
  </choice>
  <pkg-ref id="dev.hostmagic.cli" version="$VERSION" onConclusion="none">hostmagic-component.pkg</pkg-ref>
</installer-gui-script>
EOF

productbuild \
  --distribution "$WORK_DIR/distribution.xml" \
  --package-path "$WORK_DIR" \
  "$OUTPUT_PKG"

printf '[build-pkg] Created %s\n' "$OUTPUT_PKG"
