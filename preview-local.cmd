@echo off
setlocal
cd /d "%~dp0"
title RARE Air local preview
set WRANGLER_SEND_METRICS=false
set "URL=http://127.0.0.1:8790"
curl.exe --noproxy "*" -fsS --max-time 2 "%URL%/api/puzzle" -o NUL 2>NUL
if not errorlevel 1 (
  echo Local preview is already running at %URL%/zh/
  exit /b 0
)
if not exist node_modules\wrangler\bin\wrangler.js (
  echo Run npm ci in this folder before starting the preview.
  pause
  exit /b 1
)
node node_modules\wrangler\bin\wrangler.js d1 migrations apply DB --local --persist-to .wrangler/acceptance120
if errorlevel 1 goto failed
echo Open %URL%/zh/ in Chrome. Keep this window open during testing.
node node_modules\wrangler\bin\wrangler.js dev --local --ip 127.0.0.1 --port 8790 --persist-to .wrangler/acceptance120 --infer-origin-from-routes false
if not errorlevel 1 exit /b 0
:failed
echo Local preview failed. Check the message above.
pause
exit /b 1
