@echo off
chcp 65001 >nul
setlocal EnableExtensions

rem 所有路径均相对本脚本目录（%~dp0）解析，不写任何本机绝对路径
set "EXCEL_ROOT=%~dp0"
for %%I in ("%EXCEL_ROOT%..") do set "REPO_ROOT=%%~fI"
set "LUBAN_CONF=%EXCEL_ROOT%luban.conf"

if "%LUBAN_DLL%"=="" (
    set "LUBAN_DLL=%EXCEL_ROOT%Tools\Luban\Luban.dll"
)

set "SERVER_DATA_OUT=%REPO_ROOT%\server\common\resources\config\json"
set "SERVER_CODE_TMP=%EXCEL_ROOT%.tmp_rust_cfg"
set "SERVER_CODE_OUT=%REPO_ROOT%\server\common\src\cfg"
set "CLIENT_DATA_OUT=%REPO_ROOT%\client_vue\src\config\json"
set "CLIENT_CODE_OUT=%REPO_ROOT%\client_vue\src\config\gen"
set "UNITY_LUA_DATA_OUT=%REPO_ROOT%\client_unity_xlua\Assets\LuaScripts\Config\Data"
set "UNITY_LUA_CODE_OUT=%REPO_ROOT%\client_unity_xlua\Assets\LuaScripts\Config\Gen"
set "COCOS_DATA_OUT=%REPO_ROOT%\client_cocos\assets\resources\config"
set "COCOS_CODE_OUT=%REPO_ROOT%\client_cocos\assets\scripts\config\gen"
set "UNITY_HYBRIDCLR_DATA_OUT=%REPO_ROOT%\client_unity_hybirdclr\Assets\StreamingAssets\Config\Json"
set "UNITY_HYBRIDCLR_CODE_OUT=%REPO_ROOT%\client_unity_hybirdclr\Assets\Scripts\HotUpdate\Config\Gen"

if not exist "%LUBAN_DLL%" (
    echo [ERROR] 未找到 Luban.dll: "%LUBAN_DLL%"
    echo         请将 Luban 放置于 excel\Tools\Luban\Luban.dll，或通过环境变量 LUBAN_DLL 指定路径
    exit /b 1
)

if not exist "%SERVER_DATA_OUT%" mkdir "%SERVER_DATA_OUT%"
if exist "%SERVER_CODE_TMP%" rmdir /s /q "%SERVER_CODE_TMP%"
mkdir "%SERVER_CODE_TMP%"
if not exist "%SERVER_CODE_OUT%" mkdir "%SERVER_CODE_OUT%"
if not exist "%CLIENT_DATA_OUT%" mkdir "%CLIENT_DATA_OUT%"
if not exist "%CLIENT_CODE_OUT%" mkdir "%CLIENT_CODE_OUT%"
if not exist "%UNITY_LUA_DATA_OUT%" mkdir "%UNITY_LUA_DATA_OUT%"
if not exist "%UNITY_LUA_CODE_OUT%" mkdir "%UNITY_LUA_CODE_OUT%"
if not exist "%COCOS_DATA_OUT%" mkdir "%COCOS_DATA_OUT%"
if not exist "%COCOS_CODE_OUT%" mkdir "%COCOS_CODE_OUT%"
if not exist "%UNITY_HYBRIDCLR_DATA_OUT%" mkdir "%UNITY_HYBRIDCLR_DATA_OUT%"
if not exist "%UNITY_HYBRIDCLR_CODE_OUT%" mkdir "%UNITY_HYBRIDCLR_CODE_OUT%"

set "USE_DOCKER=0"
where dotnet >nul 2>&1
if errorlevel 1 (
    set "USE_DOCKER=1"
) else (
    dotnet --list-runtimes 2>nul | findstr /C:"Microsoft.NETCore.App 8." >nul 2>&1
    if errorlevel 1 set "USE_DOCKER=1"
)

if "%USE_DOCKER%"=="0" (
    pushd "%EXCEL_ROOT%"
    echo [Luban] 1/5 正在使用本机 .NET 8 导出服务端 JSON 数据与 Rust 配置模块（server/common/src/cfg）...
    dotnet "%LUBAN_DLL%" ^
        -t server ^
        -c rust-json ^
        -d json ^
        --conf "%LUBAN_CONF%" ^
        -x outputDataDir="%SERVER_DATA_OUT%" ^
        -x outputCodeDir="%SERVER_CODE_TMP%"
    if errorlevel 1 (
        echo [ERROR] 服务端配置导出失败
        popd
        exit /b 1
    )

    echo [Luban] 2/5 正在使用本机 .NET 8 导出 Vue 前端 JSON 数据与 TypeScript 代码...
    dotnet "%LUBAN_DLL%" ^
        -t client ^
        -c typescript-json ^
        -d json ^
        --conf "%LUBAN_CONF%" ^
        -x outputDataDir="%CLIENT_DATA_OUT%" ^
        -x outputCodeDir="%CLIENT_CODE_OUT%"
    if errorlevel 1 (
        echo [ERROR] Vue 前端配置导出失败
        popd
        exit /b 1
    )

    echo [Luban] 3/5 正在使用本机 .NET 8 导出 Unity xLua 纯 Lua 配置表与 Schema...
    dotnet "%LUBAN_DLL%" ^
        -t client ^
        -c lua-lua ^
        -d lua ^
        --conf "%LUBAN_CONF%" ^
        -x outputDataDir="%UNITY_LUA_DATA_OUT%" ^
        -x outputCodeDir="%UNITY_LUA_CODE_OUT%"
    if errorlevel 1 (
        echo [ERROR] Unity Lua 配置导出失败
        popd
        exit /b 1
    )

    echo [Luban] 4/5 正在使用本机 .NET 8 导出 Cocos 3.8.8 JSON 数据与 TypeScript 代码...
    dotnet "%LUBAN_DLL%" ^
        -t client ^
        -c typescript-json ^
        -d json ^
        --conf "%LUBAN_CONF%" ^
        -x outputDataDir="%COCOS_DATA_OUT%" ^
        -x outputCodeDir="%COCOS_CODE_OUT%"
    if errorlevel 1 (
        echo [ERROR] Cocos 配置导出失败
        popd
        exit /b 1
    )

    echo [Luban] 5/5 正在使用本机 .NET 8 导出 Unity HybridCLR C#（Newtonsoft.Json）配置代码与 JSON 数据...
    dotnet "%LUBAN_DLL%" ^
        -t client ^
        -c cs-newtonsoft-json ^
        -d json ^
        --conf "%LUBAN_CONF%" ^
        -x outputDataDir="%UNITY_HYBRIDCLR_DATA_OUT%" ^
        -x outputCodeDir="%UNITY_HYBRIDCLR_CODE_OUT%"
    if errorlevel 1 (
        echo [ERROR] Unity HybridCLR 配置导出失败
        popd
        exit /b 1
    )
    popd
) else (
    echo [Luban] 本机未检测到 .NET 8 运行时，自动切换至 Docker mcr.microsoft.com/dotnet/runtime:8.0 执行导出...
    docker run --rm -v "%REPO_ROOT%:/workspace" -w /workspace/excel mcr.microsoft.com/dotnet/runtime:8.0 ^
        dotnet /workspace/excel/Tools/Luban/Luban.dll ^
        -t server -c rust-json -d json --conf /workspace/excel/luban.conf ^
        -x outputDataDir=/workspace/server/common/resources/config/json ^
        -x outputCodeDir=/workspace/excel/.tmp_rust_cfg
    if errorlevel 1 (
        echo [ERROR] Docker 服务端配置导出失败
        exit /b 1
    )

    docker run --rm -v "%REPO_ROOT%:/workspace" -w /workspace/excel mcr.microsoft.com/dotnet/runtime:8.0 ^
        dotnet /workspace/excel/Tools/Luban/Luban.dll ^
        -t client -c typescript-json -d json --conf /workspace/excel/luban.conf ^
        -x outputDataDir=/workspace/client_vue/src/config/json ^
        -x outputCodeDir=/workspace/client_vue/src/config/gen
    if errorlevel 1 (
        echo [ERROR] Docker Vue 前端配置导出失败
        exit /b 1
    )

    docker run --rm -v "%REPO_ROOT%:/workspace" -w /workspace/excel mcr.microsoft.com/dotnet/runtime:8.0 ^
        dotnet /workspace/excel/Tools/Luban/Luban.dll ^
        -t client -c lua-lua -d lua --conf /workspace/excel/luban.conf ^
        -x outputDataDir=/workspace/client_unity_xlua/Assets/LuaScripts/Config/Data ^
        -x outputCodeDir=/workspace/client_unity_xlua/Assets/LuaScripts/Config/Gen
    if errorlevel 1 (
        echo [ERROR] Docker Unity Lua 配置导出失败
        exit /b 1
    )

    docker run --rm -v "%REPO_ROOT%:/workspace" -w /workspace/excel mcr.microsoft.com/dotnet/runtime:8.0 ^
        dotnet /workspace/excel/Tools/Luban/Luban.dll ^
        -t client -c typescript-json -d json --conf /workspace/excel/luban.conf ^
        -x outputDataDir=/workspace/client_cocos/assets/resources/config ^
        -x outputCodeDir=/workspace/client_cocos/assets/scripts/config/gen
    if errorlevel 1 (
        echo [ERROR] Docker Cocos 配置导出失败
        exit /b 1
    )

    docker run --rm -v "%REPO_ROOT%:/workspace" -w /workspace/excel mcr.microsoft.com/dotnet/runtime:8.0 ^
        dotnet /workspace/excel/Tools/Luban/Luban.dll ^
        -t client -c cs-newtonsoft-json -d json --conf /workspace/excel/luban.conf ^
        -x outputDataDir=/workspace/client_unity_hybirdclr/Assets/StreamingAssets/Config/Json ^
        -x outputCodeDir=/workspace/client_unity_hybirdclr/Assets/Scripts/HotUpdate/Config/Gen
    if errorlevel 1 (
        echo [ERROR] Docker Unity HybridCLR 配置导出失败
        exit /b 1
    )
)

rem 将 Luban 生成的 cfg crate 源码同步为 common::cfg 模块（server/common/src/cfg/mod.rs），保持 common/src 为唯一代码目录
powershell -NoProfile -Command ^
    "$srcRoot = '%SERVER_CODE_TMP%\cfg\src'; $dstRoot = '%SERVER_CODE_OUT%';" ^
    "if (-not (Test-Path (Join-Path $srcRoot 'lib.rs'))) { Write-Error '未找到 Luban 生成的 cfg/src/lib.rs'; exit 1 }" ^
    "if (Test-Path $dstRoot) { Get-ChildItem -Path $dstRoot -Filter *.rs | Remove-Item -Force }" ^
    "New-Item -ItemType Directory -Force -Path $dstRoot | Out-Null;" ^
    "$utf8NoBom = New-Object System.Text.UTF8Encoding($false);" ^
    "Get-ChildItem -Path $srcRoot -Recurse -Filter *.rs | ForEach-Object {" ^
    "  $rel = $_.FullName.Substring($srcRoot.Length).TrimStart('\');" ^
    "  if ($rel -eq 'lib.rs') { $rel = 'mod.rs' }" ^
    "  $dst = Join-Path $dstRoot $rel;" ^
    "  $parent = Split-Path -Parent $dst;" ^
    "  if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }" ^
    "  $text = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8).Replace('crate::', 'crate::cfg::');" ^
    "  [System.IO.File]::WriteAllText($dst, $text, $utf8NoBom);" ^
    "}"
if errorlevel 1 (
    echo [ERROR] 同步 Rust 配置模块至 server/common/src/cfg 失败
    if exist "%SERVER_CODE_TMP%" rmdir /s /q "%SERVER_CODE_TMP%"
    exit /b 1
)
if exist "%SERVER_CODE_TMP%" rmdir /s /q "%SERVER_CODE_TMP%"

echo.
echo [SUCCESS] Luban 配置导出完成！
echo   服务端 JSON : %SERVER_DATA_OUT%
echo   服务端 Rust : %SERVER_CODE_OUT%
echo   Vue JSON    : %CLIENT_DATA_OUT%
echo   Vue TS      : %CLIENT_CODE_OUT%
echo   Unity Lua Data: %UNITY_LUA_DATA_OUT%
echo   Unity Lua Code: %UNITY_LUA_CODE_OUT%
echo   Cocos JSON    : %COCOS_DATA_OUT%
echo   Cocos TS      : %COCOS_CODE_OUT%
echo   Unity HybridCLR Data: %UNITY_HYBRIDCLR_DATA_OUT%
echo   Unity HybridCLR Code: %UNITY_HYBRIDCLR_CODE_OUT%
endlocal
