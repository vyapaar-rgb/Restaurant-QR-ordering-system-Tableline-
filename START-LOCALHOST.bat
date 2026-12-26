@echo off
title TABLELINE - Restaurant QR Ordering System
echo ================================================================
echo   TABLELINE - Restaurant QR Ordering System (Demo Momos)
echo   WhatsApp: +91 7838956429
echo ================================================================
cd /d "%~dp0source"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Opening standalone index.html instead...
  start "" "%~dp0index.html"
  exit /b
)
echo Starting full-stack local server...
node server.js
pause
