@echo off
title TABLELINE - Restaurant QR Ordering System
echo ================================================================
echo   TABLELINE - Restaurant QR Ordering System (Demo Momos)
echo   WhatsApp: +91 7838956429
echo ================================================================
cd /d "%~dp0app"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening standalone index.html instead...
  start "" "%~dp0index.html"
  exit /b
)
echo Starting local server...
node server.js
pause
