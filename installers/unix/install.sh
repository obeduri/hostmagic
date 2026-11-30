#!/bin/sh
set -eu

REPO="${HOSTMAGIC_REPO:-obeduri/hostmagic}"
VERSION="${HOSTMAGIC_VERSION:-latest}"
PREFIX=""
LOCAL_DIR=""
AUTOSTART="prompt"
ENABLE_SETCAP="auto"
UNINSTALL="0"
ASSUME_YES="0"

usage() {
  cat <<'EOF'
Hostmagic Installer for macOS and Linux

Usage:
  install.sh [options]

Options:
  --version <ver>     Install specific release tag (default: latest)
  --prefix <dir>      Install prefix (default: /usr/local if writable/root, else ~/.local)
  --local <dir>       Install from an unpacked local release directory
  --autostart         Enable starting Hostmagic Gateway on OS login
  --no-autostart      Do not enable OS start-on-boot
  --setcap            On Linux, grant cap_net_bind_service=+ep so port 80 works without sudo
  --no-setcap         Skip Linux setcap configuration
  --uninstall         Uninstall Hostmagic binaries, autostart entry, and PATH hooks
  -y, --yes           Non-interactive yes for optional setup steps
  -h, --help          Show this help
EOF
}

log_mark() {
  printf '\033[1;31m[H]\033[0m %s\n' "$1"
}

log_info() {
  printf '    %s\n' "$1"
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --version)
      VERSION="$2"
      shift 2
      ;;
    --prefix)
      PREFIX="$2"
      shift 2
      ;;
    --local)
      LOCAL_DIR="$2"
      shift 2
      ;;
    --autostart)
      AUTOSTART="yes"
      shift
      ;;
    --no-autostart)
      AUTOSTART="no"
      shift
      ;;
    --setcap)
      ENABLE_SETCAP="yes"
      shift
      ;;
    --no-setcap)
      ENABLE_SETCAP="no"
      shift
      ;;
    --uninstall)
      UNINSTALL="1"
      shift
      ;;
    -y|--yes)
      ASSUME_YES="1"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      printf 'Unknown option: %s\n' "$1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

detect_os() {
  case "$(uname -s)" in
    Darwin) echo "darwin" ;;
    Linux) echo "linux" ;;
    *)
      printf 'Unsupported operating system: %s\n' "$(uname -s)" >&2
      exit 1
      ;;
  esac
}

detect_arch() {
  case "$(uname -m)" in
    x86_64|amd64) echo "x64" ;;
    arm64|aarch64) echo "arm64" ;;
    *)
      printf 'Unsupported CPU architecture: %s\n' "$(uname -m)" >&2
      exit 1
      ;;
  esac
}

resolve_prefix() {
  if [ -n "$PREFIX" ]; then
    echo "$PREFIX"
    return
  fi
  if [ "$(id -u)" -eq 0 ] || [ -w "/usr/local/bin" ] || { [ ! -d "/usr/local/bin" ] && [ -w "/usr/local" ]; }; then
    echo "/usr/local"
  else
    echo "$HOME/.local"
  fi
}

compute_sha256() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print $1}'
  elif command -v openssl >/dev/null 2>&1; then
    openssl dgst -sha256 "$1" | awk '{print $NF}'
  else
    echo ""
  fi
}

resolve_release_tag() {
  if [ "$VERSION" != "latest" ]; then
    case "$VERSION" in
      v*) echo "$VERSION" ;;
      *) echo "v$VERSION" ;;
    esac
    return
  fi

  resolved=""
  if command -v curl >/dev/null 2>&1; then
    effective_url="$(curl -fsSLI -o /dev/null -w '%{url_effective}' "https://github.com/$REPO/releases/latest" 2>/dev/null || true)"
    case "$effective_url" in
      */releases/tag/*)
        resolved="${effective_url##*/}"
        ;;
    esac
  fi

  if [ -z "$resolved" ] && command -v curl >/dev/null 2>&1; then
    resolved="$(curl -fsSL "https://api.github.com/repos/$REPO/releases/latest" | sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)"
  fi

  if [ -z "$resolved" ]; then
    printf 'Failed to resolve latest release tag for %s\n' "$REPO" >&2
    exit 1
  fi
  echo "$resolved"
}

download_file() {
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$1" -o "$2"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$2" "$1"
  else
    printf 'Neither curl nor wget is installed.\n' >&2
    exit 1
  fi
}

ensure_path_profile() {
  bin_dir="$1"
  case ":$PATH:" in
    *":$bin_dir:"*) return ;;
  esac

  export_line="export PATH=\"$bin_dir:\$PATH\" # hostmagic-installer"
  for rc in "$HOME/.zshrc" "$HOME/.bashrc" "$HOME/.profile"; do
    if [ -f "$rc" ] || [ "$rc" = "$HOME/.profile" ]; then
      if [ -f "$rc" ] && grep -F "$bin_dir" "$rc" >/dev/null 2>&1; then
        continue
      fi
      printf '\n%s\n' "$export_line" >> "$rc"
      log_info "Added $bin_dir to $rc"
    fi
  done
}

remove_path_profile() {
  for rc in "$HOME/.zshrc" "$HOME/.bashrc" "$HOME/.profile"; do
    if [ -f "$rc" ] && grep -F '# hostmagic-installer' "$rc" >/dev/null 2>&1; then
      tmp_rc="${rc}.hm.tmp"
      grep -v '# hostmagic-installer' "$rc" > "$tmp_rc" || true
      mv "$tmp_rc" "$rc"
      log_info "Cleaned Hostmagic PATH entry from $rc"
    fi
  done
}

TARGET_PREFIX="$(resolve_prefix)"
BIN_DIR="$TARGET_PREFIX/bin"
SHARE_DIR="$TARGET_PREFIX/share/hostmagic"

if [ "$UNINSTALL" = "1" ]; then
  log_mark "Uninstalling Hostmagic from $TARGET_PREFIX..."
  if [ -x "$BIN_DIR/hostmagic" ]; then
    "$BIN_DIR/hostmagic" autostart --disable >/dev/null 2>&1 || true
  fi
  rm -f "$BIN_DIR/hostmagic" "$BIN_DIR/hm"
  rm -rf "$SHARE_DIR"
  remove_path_profile "$BIN_DIR"
  log_mark "Hostmagic removed cleanly."
  exit 0
fi

OS_NAME="$(detect_os)"
ARCH_NAME="$(detect_arch)"
log_mark "Installing Hostmagic ($OS_NAME-$ARCH_NAME)..."

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" 2>/dev/null && pwd || pwd)"
if [ -z "$LOCAL_DIR" ] && [ -f "$SCRIPT_DIR/hostmagic" ]; then
  LOCAL_DIR="$SCRIPT_DIR"
fi

TMP_STAGE=""
cleanup() {
  if [ -n "$TMP_STAGE" ] && [ -d "$TMP_STAGE" ]; then
    rm -rf "$TMP_STAGE"
  fi
}
trap cleanup EXIT INT TERM

if [ -n "$LOCAL_DIR" ]; then
  if [ ! -f "$LOCAL_DIR/hostmagic" ]; then
    printf 'hostmagic binary not found in local directory: %s\n' "$LOCAL_DIR" >&2
    exit 1
  fi
  SOURCE_DIR="$LOCAL_DIR"
  log_info "Source: local directory $SOURCE_DIR"
else
  TAG="$(resolve_release_tag)"
  ARCHIVE_NAME="hostmagic-$TAG-$OS_NAME-$ARCH_NAME.tar.gz"
  ARCHIVE_URL="https://github.com/$REPO/releases/download/$TAG/$ARCHIVE_NAME"
  CHECKSUMS_URL="https://github.com/$REPO/releases/download/$TAG/checksums-sha256.txt"

  TMP_STAGE="$(mktemp -d)"
  ARCHIVE_PATH="$TMP_STAGE/$ARCHIVE_NAME"
  CHECKSUMS_PATH="$TMP_STAGE/checksums-sha256.txt"

  log_info "Downloading $ARCHIVE_NAME..."
  download_file "$ARCHIVE_URL" "$ARCHIVE_PATH"

  if download_file "$CHECKSUMS_URL" "$CHECKSUMS_PATH" 2>/dev/null; then
    expected_sha="$(grep -F " $ARCHIVE_NAME" "$CHECKSUMS_PATH" | awk '{print $1}' | head -n 1 || true)"
    actual_sha="$(compute_sha256 "$ARCHIVE_PATH")"
    if [ -n "$expected_sha" ] && [ -n "$actual_sha" ]; then
      if [ "$expected_sha" != "$actual_sha" ]; then
        printf 'SHA-256 checksum mismatch for %s\n' "$ARCHIVE_NAME" >&2
        exit 1
      fi
      log_info "Verified SHA-256 checksum."
    fi
  fi

  EXTRACT_DIR="$TMP_STAGE/unpacked"
  mkdir -p "$EXTRACT_DIR"
  tar -xzf "$ARCHIVE_PATH" -C "$EXTRACT_DIR"
  SOURCE_DIR="$EXTRACT_DIR"
fi

mkdir -p "$BIN_DIR" "$SHARE_DIR"
cp "$SOURCE_DIR/hostmagic" "$BIN_DIR/hostmagic"
chmod 755 "$BIN_DIR/hostmagic"
ln -sf "$BIN_DIR/hostmagic" "$BIN_DIR/hm"

for asset in magichost.webp LICENSE README.md uninstall.sh; do
  if [ -f "$SOURCE_DIR/$asset" ]; then
    cp "$SOURCE_DIR/$asset" "$SHARE_DIR/$asset"
  fi
done
if [ -f "$SHARE_DIR/uninstall.sh" ]; then
  chmod 755 "$SHARE_DIR/uninstall.sh"
fi

ensure_path_profile "$BIN_DIR"

if [ "$OS_NAME" = "linux" ] && [ "$ENABLE_SETCAP" != "no" ]; then
  SETCAP_BIN=""
  if command -v setcap >/dev/null 2>&1; then
    SETCAP_BIN="$(command -v setcap)"
  elif [ -x /sbin/setcap ]; then
    SETCAP_BIN="/sbin/setcap"
  elif [ -x /usr/sbin/setcap ]; then
    SETCAP_BIN="/usr/sbin/setcap"
  fi

  if [ -n "$SETCAP_BIN" ]; then
    apply_setcap="0"
    if [ "$ENABLE_SETCAP" = "yes" ] || [ "$ASSUME_YES" = "1" ] || [ "$(id -u)" -eq 0 ]; then
      apply_setcap="1"
    elif [ -t 0 ]; then
      printf '[H] Grant cap_net_bind_service=+ep on Linux so port 80 works without sudo? [Y/n] '
      read -r cap_ans || true
      case "${cap_ans:-y}" in
        y|Y|yes|YES) apply_setcap="1" ;;
      esac
    fi

    if [ "$apply_setcap" = "1" ]; then
      if [ "$(id -u)" -eq 0 ]; then
        "$SETCAP_BIN" 'cap_net_bind_service=+ep' "$BIN_DIR/hostmagic" && log_info "Configured cap_net_bind_service=+ep."
      elif command -v sudo >/dev/null 2>&1; then
        sudo "$SETCAP_BIN" 'cap_net_bind_service=+ep' "$BIN_DIR/hostmagic" && log_info "Configured cap_net_bind_service=+ep."
      fi
    fi
  fi
fi

INSTALLED_VERSION="$("$BIN_DIR/hostmagic" --version)"
log_mark "Installed Hostmagic v$INSTALLED_VERSION to $BIN_DIR (commands: hostmagic, hm)."

if [ "$AUTOSTART" = "yes" ]; then
  "$BIN_DIR/hostmagic" autostart --enable
elif [ "$AUTOSTART" = "prompt" ] && [ -t 0 ]; then
  if [ "$ASSUME_YES" = "1" ]; then
    "$BIN_DIR/hostmagic" autostart --enable
  else
    printf '[H] Start Hostmagic Gateway automatically on login? [y/N] '
    read -r boot_ans || true
    case "${boot_ans:-n}" in
      y|Y|yes|YES) "$BIN_DIR/hostmagic" autostart --enable ;;
    esac
  fi
else
  log_info "Optional boot startup: run 'hm autostart --enable' anytime."
fi

printf '\n    Run:\n      hm --version\n      hm start --open\n'
