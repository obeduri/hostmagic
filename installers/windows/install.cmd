@echo off
setlocal
powershell -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" -LocalDir "%~dp0" %*
if errorlevel 1 (
  echo.
  echo [H] Installation exited with code %errorlevel%.
  pause
  exit /b %errorlevel%
)
echo.
pause
