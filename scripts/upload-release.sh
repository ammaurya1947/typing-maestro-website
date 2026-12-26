#!/usr/bin/env bash
# Upload Android, Windows, and macOS builds (up to 2 GB per asset) to GitHub Releases.
# The live Typing Maestro website automatically resolves assets from GitHub Releases.
#
# Example:
#   ./scripts/upload-release.sh v1.0.0 \
#     --android ~/AndroidProjects/TypingMaestro/dist/TypingMaestro-1.0-release.apk \
#     --windows ./TypingMaestro-1.0-win64.exe \
#     --mac ./TypingMaestro-1.0-macOS.dmg \
#     --notes "Initial multi-platform release"

set -euo pipefail

REPO="${TM_WEBSITE_REPO:-ammaurya1947/typing-maestro-website}"
VERSION="${1:-}"
if [ -z "$VERSION" ] || [[ "$VERSION" == --* ]]; then
  echo "Usage: $0 <version-tag> [--android file.apk] [--windows file.exe] [--mac file.dmg] [--notes \"text\"]" >&2
  exit 1
fi
shift

ANDROID_FILE=""
WINDOWS_FILE=""
MAC_FILE=""
NOTES="Typing Maestro $VERSION release for Android, Windows, and macOS."

while [ $# -gt 0 ]; do
  case "$1" in
    --android) ANDROID_FILE="${2:-}"; shift 2 ;;
    --windows) WINDOWS_FILE="${2:-}"; shift 2 ;;
    --mac|--macos) MAC_FILE="${2:-}"; shift 2 ;;
    --notes) NOTES="${2:-}"; shift 2 ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

ASSETS=()
CHECKSUMS=""
for f in "$ANDROID_FILE" "$WINDOWS_FILE" "$MAC_FILE"; do
  if [ -n "$f" ]; then
    if [ ! -f "$f" ]; then
      echo "File not found: $f" >&2
      exit 1
    fi
    ASSETS+=("$f")
    if command -v sha256sum >/dev/null 2>&1; then
      SHA=$(sha256sum "$f" | awk '{print $1}')
    elif command -v shasum >/dev/null 2>&1; then
      SHA=$(shasum -a 256 "$f" | awk '{print $1}')
    else
      SHA="(unavailable)"
    fi
    CHECKSUMS="${CHECKSUMS}"$'\n'"- \`$(basename "$f")\`: \`$SHA\`"
  fi
done

if [ "${#ASSETS[@]}" -eq 0 ]; then
  echo "Provide at least one asset (--android, --windows, or --mac)." >&2
  exit 1
fi

FULL_NOTES="${NOTES}"$'\n\n'"### SHA-256 Checksums${CHECKSUMS}"

if gh release view "$VERSION" -R "$REPO" >/dev/null 2>&1; then
  echo "Updating existing release $VERSION on $REPO..."
  gh release upload "$VERSION" "${ASSETS[@]}" -R "$REPO" --clobber
  gh release edit "$VERSION" -R "$REPO" --notes "$FULL_NOTES"
else
  echo "Creating release $VERSION on $REPO..."
  gh release create "$VERSION" "${ASSETS[@]}" -R "$REPO" --title "Typing Maestro $VERSION" --notes "$FULL_NOTES"
fi

echo "Done! Live download cards on https://ammaurya1947.github.io/typing-maestro-website/ update automatically."
