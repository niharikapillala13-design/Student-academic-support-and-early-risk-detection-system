@echo off
title Student Academic Support & Early Risk Detection System
echo ============================================================
echo   Starting Student Academic Support & Early Risk System...
echo ============================================================
echo.
cd /d "%~dp0"
start "" cmd /c "timeout /t 6 /nobreak >nul && start http://127.0.0.1:5000"
python backend\app.py
pause
