#!/bin/sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" 2>/dev/null && pwd || pwd)"
if [ -x "$SCRIPT_DIR/install.sh" ]; then
  exec "$SCRIPT_DIR/install.sh" --uninstall "$@"
fi

PREFIX="${1:-}"
if [ -z "$PREFIX" ]; then
  if [ -x "/usr/local/bin/hostmagic" ]; then
    PREFIX="/usr/local"
  else
    PREFIX="$HOME/.local"
  fi
fi

BIN_DIR="$PREFIX/bin"
SHARE_DIR="$PREFIX/share/hostmagic"

if [ -x "$BIN_DIR/hostmagic" ]; then
  "$BIN_DIR/hostmagic" autostart --disable >/dev/null 2>&1 || true
fi

rm -f "$BIN_DIR/hostmagic" "$BIN_DIR/hm"
rm -rf "$SHARE_DIR"

for rc in "$HOME/.zshrc" "$HOME/.bashrc" "$HOME/.profile"; do
  if [ -f "$rc" ] && grep -F '# hostmagic-installer' "$rc" >/dev/null 2>&1; then
    tmp_rc="${rc}.hm.tmp"
    grep -v '# hostmagic-installer' "$rc" > "$tmp_rc" || true
    mv "$tmp_rc" "$rc"
  fi
done

printf '\033[1;31m[H]\033[0m Hostmagic removed from %s.\n' "$PREFIX"
