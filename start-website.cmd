@echo off
setlocal
title GOLDOT.AI website
cd /d "%~dp0"

echo.
echo  GOLDOT.AI website - local preview
echo  -------------------------------------------

where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js was not found. Install the LTS version from https://nodejs.org
  echo  then run this file again.
  pause
  exit /b 1
)

echo  Checking packages...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo  npm install failed. Check your internet connection and run this file again.
  pause
  exit /b 1
)

echo.
echo  Starting at http://localhost:3000  (close this window to stop)
start "" cmd /c "timeout /t 6 >nul && start http://localhost:3000"
call npm run dev
pause
