#!/bin/sh
set -eu

# Builds a Debian/Ubuntu .deb package from a compiled Linux binary.
# Usage:
#   build-deb.sh <version> <deb_arch: amd64|arm64> <binary_path> <out_dir>

if [ "$#" -lt 4 ]; then
  printf 'Usage: %s <version> <amd64|arm64> <binary_path> <out_dir>\n' "$0" >&2
  exit 1
fi

VERSION="$1"
DEB_ARCH="$2"
BINARY_PATH="$3"
OUT_DIR="$4"

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
ROOT_DIR="$(CDPATH= cd -- "$SCRIPT_DIR/../../.." && pwd)"

WORK_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT INT TERM

PKG_DIR="$WORK_DIR/hostmagic_${VERSION}_${DEB_ARCH}"
mkdir -p \
  "$PKG_DIR/DEBIAN" \
  "$PKG_DIR/usr/bin" \
  "$PKG_DIR/usr/share/hostmagic" \
  "$PKG_DIR/usr/share/doc/hostmagic" \
  "$OUT_DIR"

cp "$BINARY_PATH" "$PKG_DIR/usr/bin/hostmagic"
chmod 755 "$PKG_DIR/usr/bin/hostmagic"
ln -sf hostmagic "$PKG_DIR/usr/bin/hm"

cp "$ROOT_DIR/magichost.webp" "$PKG_DIR/usr/share/hostmagic/magichost.webp"
cp "$ROOT_DIR/LICENSE" "$PKG_DIR/usr/share/doc/hostmagic/copyright"
cp "$ROOT_DIR/README.md" "$PKG_DIR/usr/share/doc/hostmagic/README.md"

INSTALLED_KB="$(du -ks "$PKG_DIR/usr" | awk '{print $1}')"

cat > "$PKG_DIR/DEBIAN/control" <<EOF
Package: hostmagic
Version: $VERSION
Section: devel
Priority: optional
Architecture: $DEB_ARCH
Installed-Size: $INSTALLED_KB
Maintainer: Obed David Perez Uri <enobe220@gmail.com>
Homepage: https://github.com/obeduri/hostmagic
Description: Local fullstack .test routing and universal OAuth 2.0 gateway
 Zero-conflict ephemeral port allocation, Port 80 reverse proxy,
 automated system hosts synchronization, and universal OAuth 2.0 bridge.
EOF

cat > "$PKG_DIR/DEBIAN/postinst" <<'EOF'
#!/bin/sh
set -e
if command -v setcap >/dev/null 2>&1; then
  setcap 'cap_net_bind_service=+ep' /usr/bin/hostmagic || true
fi
EOF
chmod 755 "$PKG_DIR/DEBIAN/postinst"

OUTPUT_DEB="$OUT_DIR/hostmagic_${VERSION}_${DEB_ARCH}.deb"
dpkg-deb --build --root-owner-group "$PKG_DIR" "$OUTPUT_DEB"
printf '[build-deb] Created %s\n' "$OUTPUT_DEB"
