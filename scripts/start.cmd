@echo off
REM Build (the first time) and start Accountable in Docker.
cd /d "%~dp0.."
docker compose up -d --build || exit /b 1
echo Accountable esta en marcha en http://localhost:8000
