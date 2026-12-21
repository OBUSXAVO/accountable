#!/bin/sh
# Replace all data with the sample data, after asking. --yes skips the question.
set -e
cd "$(dirname "$0")/.."
docker compose run --rm app uv run --no-sync python -m backend.seed "$@"
echo "Datos de ejemplo restablecidos. Recarga el navegador."
