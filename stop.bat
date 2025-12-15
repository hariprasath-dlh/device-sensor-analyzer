@echo off
echo Stopping all PhoneBridge services...
taskkill /F /IM node.exe 2>nul
if %errorlevel% == 0 (
    echo All services stopped.
) else (
    echo No services were running.
)
pause
