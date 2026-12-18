@echo off
REM Stop Accountable. The data stays in the accountable-data volume.
cd /d "%~dp0.."
docker compose down || exit /b 1
echo Accountable se ha detenido. Tus datos se conservan.
