#!/bin/sh
# Build (the first time) and start Accountable in Docker.
set -e
cd "$(dirname "$0")/.."
docker compose up -d --build
echo "Accountable está en marcha en http://localhost:8000"
