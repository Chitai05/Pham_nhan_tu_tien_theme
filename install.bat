@echo off
chcp 65001 >nul
echo ========================================================
echo   Antigravity Custom Theme - One-Click Installer
echo   Theme: Pham Nhan Tu Tien (Lac Van Tong)
echo ========================================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\install-win.ps1"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Cai dat that bai. Vui long kiem tra lai Node.js hoac daemon.log.
    pause
    exit /b %ERRORLEVEL%
)
echo.
echo [OK] Cai dat hoan tat! Hay khoi dong lai Antigravity de ap dung theme.
pause
