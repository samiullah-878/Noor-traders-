@echo off
REM pc-remote-auto.bat - PC chalao: malik ke phone se is PC ki screen (pc-remote.js), ruk jaye to dobara
cd /d C:\khata-sync
:loop
node pc-remote.js >> pc-remote-log.txt 2>&1
if errorlevel 3 if not errorlevel 4 exit /b
ping -n 31 127.0.0.1 >nul
goto loop
