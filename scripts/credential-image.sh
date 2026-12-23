#!/usr/bin/env bash
# Turns a certificate or badge PDF into public/credentials/<id>.webp (E06a).
# Usage: npm run credential-image -- <file.pdf> <id> [--no-pdf] [--force]
set -euo pipefail

OUT_DIR="public/credentials"
RESOLUTION=200
MAX_WIDTH=1600
QUALITY=85

usage() {
  echo "Usage: npm run credential-image -- <file.pdf> <id> [--no-pdf] [--force]" >&2
  exit 1
}

PDF=""
ID=""
COPY_PDF=true
FORCE=false
for arg in "$@"; do
  case "$arg" in
    --no-pdf) COPY_PDF=false ;;
    --force) FORCE=true ;;
    -*) echo "Unknown option: $arg" >&2; usage ;;
    *)
      if [ -z "$PDF" ]; then PDF="$arg"
      elif [ -z "$ID" ]; then ID="$arg"
      else usage
      fi
      ;;
  esac
done
[ -n "$PDF" ] && [ -n "$ID" ] || usage

if ! command -v pdftoppm >/dev/null 2>&1; then
  echo "pdftoppm is missing. Install it with: brew install poppler" >&2
  exit 1
fi
if ! command -v cwebp >/dev/null 2>&1; then
  echo "cwebp is missing. Install it with: brew install webp" >&2
  exit 1
fi
if [ ! -f "$PDF" ]; then
  echo "No such file: $PDF" >&2
  exit 1
fi
if ! [[ "$ID" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "The id must be kebab-case, like aws-cloud-practitioner: $ID" >&2
  exit 1
fi

IMAGE="$OUT_DIR/$ID.webp"
COPY="$OUT_DIR/$ID.pdf"
for target in "$IMAGE" $($COPY_PDF && echo "$COPY"); do
  if [ -e "$target" ] && ! $FORCE; then
    echo "$target already exists. Add --force to replace it." >&2
    exit 1
  fi
done

mkdir -p "$OUT_DIR"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

pdftoppm -png -r "$RESOLUTION" -f 1 -l 1 -singlefile "$PDF" "$TMP/page"
cwebp -quiet -q "$QUALITY" -resize "$MAX_WIDTH" 0 "$TMP/page.png" -o "$IMAGE"
echo "Wrote $IMAGE"
$COPY_PDF && cp "$PDF" "$COPY" && echo "Copied $COPY"

echo
echo "Paste into src/content/portfolio.json:"
echo "  \"image\": \"/credentials/$ID.webp\","
$COPY_PDF && echo "  \"pdf\": \"/credentials/$ID.pdf\","
exit 0
