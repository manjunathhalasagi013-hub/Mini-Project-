@echo off
title FraudShield AI - Enable Local Domain
echo ========================================================
echo    Configuring http://fraudshield.local:3000
echo ========================================================
echo.

findstr /C:"fraudshield.local" "%WINDIR%\System32\drivers\etc\hosts" >nul
if %errorlevel% equ 0 (
    echo [OK] fraudshield.local is already configured in your hosts file!
) else (
    echo. >> "%WINDIR%\System32\drivers\etc\hosts"
    echo 127.0.0.1       fraudshield.local >> "%WINDIR%\System32\drivers\etc\hosts"
    echo [SUCCESS] Successfully mapped fraudshield.local to 127.0.0.1!
)

echo.
echo ========================================================
echo  You can now access your project at:
echo  http://fraudshield.local:3000/
echo ========================================================
echo.
pause
