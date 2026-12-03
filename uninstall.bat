@echo off
chcp 65001 >nul
echo ========================================================
echo   Antigravity Custom Theme - Uninstaller
echo ========================================================
echo.
set "NODE_BIN=node"
if exist "%~dp0node_host.exe" (
    set "NODE_BIN=%~dp0node_host.exe"
)
"%NODE_BIN%" "%~dp0scripts\uninstall.js"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Go cai dat gap loi. Vui long kiem tra lai Node.js.
    pause
    exit /b %ERRORLEVEL%
)
echo.
echo [OK] Da go cai dat va khoi phuc giao dien goc cua Antigravity!
pause
