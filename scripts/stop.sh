#!/bin/sh
# Stop Accountable. The data stays in the accountable-data volume.
set -e
cd "$(dirname "$0")/.."
docker compose down
echo "Accountable se ha detenido. Tus datos se conservan."
