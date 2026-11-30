#!/bin/sh
set -eu

# Builds a Fedora/RHEL/Rocky .rpm package from a compiled Linux binary.
# Usage:
#   build-rpm.sh <version> <rpm_arch: x86_64|aarch64> <binary_path> <out_dir>

if [ "$#" -lt 4 ]; then
  printf 'Usage: %s <version> <x86_64|aarch64> <binary_path> <out_dir>\n' "$0" >&2
  exit 1
fi

VERSION="$1"
RPM_ARCH="$2"
BINARY_PATH="$3"
OUT_DIR="$4"

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
ROOT_DIR="$(CDPATH= cd -- "$SCRIPT_DIR/../../.." && pwd)"

WORK_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT INT TERM

mkdir -p \
  "$WORK_DIR/BUILD" \
  "$WORK_DIR/RPMS" \
  "$WORK_DIR/SOURCES" \
  "$WORK_DIR/SPECS" \
  "$WORK_DIR/SRPMS" \
  "$OUT_DIR"

cp "$BINARY_PATH" "$WORK_DIR/SOURCES/hostmagic"
cp "$ROOT_DIR/magichost.webp" "$WORK_DIR/SOURCES/magichost.webp"
cp "$ROOT_DIR/LICENSE" "$WORK_DIR/SOURCES/LICENSE"
cp "$ROOT_DIR/README.md" "$WORK_DIR/SOURCES/README.md"

SPEC_FILE="$WORK_DIR/SPECS/hostmagic.spec"
cat > "$SPEC_FILE" <<EOF
Name:           hostmagic
Version:        $VERSION
Release:        1
Summary:        Local fullstack .test routing and universal OAuth 2.0 gateway
License:        MIT
URL:            https://github.com/obeduri/hostmagic
BuildArch:      $RPM_ARCH
AutoReqProv:    no
%global _build_id_links none

%description
Zero-conflict ephemeral port allocation, Port 80 reverse proxy,
automated system hosts synchronization, and universal OAuth 2.0 bridge.

%install
mkdir -p %{buildroot}/usr/bin %{buildroot}/usr/share/hostmagic %{buildroot}/usr/share/doc/hostmagic
install -m 0755 %{_sourcedir}/hostmagic %{buildroot}/usr/bin/hostmagic
ln -sf hostmagic %{buildroot}/usr/bin/hm
install -m 0644 %{_sourcedir}/magichost.webp %{buildroot}/usr/share/hostmagic/magichost.webp
install -m 0644 %{_sourcedir}/LICENSE %{buildroot}/usr/share/doc/hostmagic/LICENSE
install -m 0644 %{_sourcedir}/README.md %{buildroot}/usr/share/doc/hostmagic/README.md

%post
if command -v setcap >/dev/null 2>&1; then
  setcap 'cap_net_bind_service=+ep' /usr/bin/hostmagic || true
fi

%files
/usr/bin/hostmagic
/usr/bin/hm
/usr/share/hostmagic/magichost.webp
%doc /usr/share/doc/hostmagic/README.md
%license /usr/share/doc/hostmagic/LICENSE
EOF

rpmbuild -bb --target "$RPM_ARCH" --define "_topdir $WORK_DIR" "$SPEC_FILE"
BUILT_RPM="$(find "$WORK_DIR/RPMS" -name '*.rpm' | head -n 1)"
if [ -z "$BUILT_RPM" ]; then
  printf 'Failed to locate built RPM\n' >&2
  exit 1
fi
cp "$BUILT_RPM" "$OUT_DIR/"
printf '[build-rpm] Created %s/%s\n' "$OUT_DIR" "$(basename "$BUILT_RPM")"
