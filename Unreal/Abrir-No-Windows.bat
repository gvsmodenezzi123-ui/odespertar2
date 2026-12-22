@echo off
setlocal
if not defined UE_ROOT set "UE_ROOT=%ProgramFiles%\Epic Games\UE_5.7"
set "BUILD_SCRIPT=%UE_ROOT%\Engine\Build\BatchFiles\Build.bat"
set "EDITOR=%UE_ROOT%\Engine\Binaries\Win64\UnrealEditor.exe"
set "PROJECT=%~dp0Despertar.uproject"
if not exist "%BUILD_SCRIPT%" goto missing
if not exist "%EDITOR%" goto missing
call "%BUILD_SCRIPT%" DespertarEditor Win64 Development -Project="%PROJECT%" -WaitMutex
if errorlevel 1 (
    echo Falha na compilacao. Confira a mensagem acima e as ferramentas C++ da Unreal.
    pause
    exit /b 1
)
start "" "%EDITOR%" "%PROJECT%" -game -windowed -ResX=1280 -ResY=720
exit /b 0
:missing
echo Unreal Engine 5.7 nao encontrada em "%UE_ROOT%".
echo Se a instalacao estiver em outro local, defina UE_ROOT para a pasta que contem Engine.
pause
exit /b 1
