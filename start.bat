@echo off
title orzist DevTools Hub
cd /d "%~dp0"
echo Starting orzist turbo server on http://127.0.0.1:8080/ ...
start "" "http://127.0.0.1:8080/"
where node >nul 2>nul && (
  node scripts\serve.mjs 8080
) || (
  python scripts\serve.py 8080
)
pause
