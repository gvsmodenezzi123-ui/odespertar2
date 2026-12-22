#!/bin/sh
set -eu
project="$(cd "$(dirname "$0")" && pwd)/Despertar.uproject"
case "$(uname -s)" in
    Darwin)
        platform=Mac
        UE_ROOT=${UE_ROOT:-/Users/Shared/Epic Games/UE_5.7}
        editor="$UE_ROOT/Engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor"
        ;;
    Linux)
        platform=Linux
        UE_ROOT=${UE_ROOT:-/opt/UnrealEngine-5.7}
        editor="$UE_ROOT/Engine/Binaries/Linux/UnrealEditor"
        ;;
    *) echo "Sistema sem suporte neste script." >&2; exit 1 ;;
esac
build="$UE_ROOT/Engine/Build/BatchFiles/$platform/Build.sh"
if [ ! -f "$build" ] || [ ! -x "$editor" ]; then
    echo "Defina UE_ROOT para a pasta da Unreal 5.7 que contém Engine." >&2
    exit 1
fi
bash "$build" DespertarEditor "$platform" Development "-Project=$project" -WaitMutex
exec "$editor" "$project" -game -windowed -ResX=1280 -ResY=720
