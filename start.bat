@echo off
echo Starting PhoneBridge System...
echo.

echo [1/3] Starting MQTT Broker...
start "MQTT Broker" cmd /k "cd broker && npm start"
timeout /t 3 /nobreak >nul

echo [2/3] Starting Bridge...
start "Bridge" cmd /k "cd bridge && npm start"
timeout /t 2 /nobreak >nul

echo [3/3] Starting UI Server...
start "UI Server" cmd /k "cd ui && npm start"
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo PhoneBridge System Started!
echo ========================================
echo.
echo MQTT Broker: ports 1883 (TCP) and 9001 (WebSocket)
echo Bridge: monitoring devices
echo UI Server: http://localhost:3001
echo.
echo Open your browser to: http://localhost:3001
echo.
echo Press any key to exit this window...
pause >nul
