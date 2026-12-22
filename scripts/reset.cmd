@echo off
REM Replace all data with the sample data, after asking. --yes skips the question.
cd /d "%~dp0.."
docker compose run --rm app uv run --no-sync python -m backend.seed %* || exit /b 1
echo Datos de ejemplo restablecidos. Recarga el navegador.
