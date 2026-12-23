@echo off
chcp 65001 >nul
setlocal EnableExtensions EnableDelayedExpansion

set "SCRIPT_DIR=%~dp0"
set "ROOT_DIR=%SCRIPT_DIR%.."
set "CLIENT_DIR=%ROOT_DIR%\client_vue"
set "PROTO_CLIENT_DIR=%SCRIPT_DIR%client"
set "OUT_DIR=%CLIENT_DIR%\src\proto"
set "UNITY_PROTO_OUT=%ROOT_DIR%\client_unity_xlua\Assets\LuaScripts\Proto"
set "COCOS_DIR=%ROOT_DIR%\client_cocos"
set "COCOS_PROTO_OUT=%COCOS_DIR%\assets\scripts\proto"
set "UNITY_HYBRIDCLR_PROTO_OUT=%ROOT_DIR%\client_unity_hybirdclr\Assets\Scripts\HotUpdate\Proto\Gen"

if not exist "%OUT_DIR%" mkdir "%OUT_DIR%"
if not exist "%UNITY_PROTO_OUT%" mkdir "%UNITY_PROTO_OUT%"
if not exist "%COCOS_PROTO_OUT%" mkdir "%COCOS_PROTO_OUT%"
if not exist "%UNITY_HYBRIDCLR_PROTO_OUT%" mkdir "%UNITY_HYBRIDCLR_PROTO_OUT%"

set "PROTO_FILES="
for /f "delims=" %%F in ('dir /b /on "%PROTO_CLIENT_DIR%\*.proto" 2^>nul') do (
    set "PROTO_FILES=!PROTO_FILES! "%PROTO_CLIENT_DIR%\%%F""
)

if "!PROTO_FILES!"=="" (
    echo [protobuf] 未在 "%PROTO_CLIENT_DIR%" 下找到任何 .proto 文件
    exit /b 1
)

echo [protobuf] 1/4 正在导出 Vue 静态 JS/TS 协议代码...

pushd "%CLIENT_DIR%"
if not exist "node_modules\.bin\pbjs.cmd" (
    echo [protobuf] 未检测到 protobufjs-cli，请先在 client_vue 目录执行 npm install
    popd
    exit /b 1
)

call npx pbjs -t static-module -w es6 --keep-case -o "%OUT_DIR%\game_proto.js" !PROTO_FILES!
if errorlevel 1 (
    echo [protobuf] pbjs 导出失败
    popd
    exit /b 1
)

call npx pbts -o "%OUT_DIR%\game_proto.d.ts" "%OUT_DIR%\game_proto.js"
if errorlevel 1 (
    echo [protobuf] pbts 类型声明生成失败
    popd
    exit /b 1
)
popd

echo [protobuf] 2/4 正在导出 Unity lua-protobuf 二进制描述集与 ProtoDefs.lua...

where protoc >nul 2>&1
if errorlevel 1 (
    echo [protobuf] 未在 PATH 中检测到 protoc，请安装 protoc 后重试
    exit /b 1
)

protoc --proto_path="%PROTO_CLIENT_DIR%" --include_imports --descriptor_set_out="%UNITY_PROTO_OUT%\game_proto.pb.bytes" !PROTO_FILES!
if errorlevel 1 (
    echo [protobuf] protoc 导出 game_proto.pb.bytes 失败
    exit /b 1
)

node "%SCRIPT_DIR%gen_lua_proto_defs.mjs" "%PROTO_CLIENT_DIR%" "%UNITY_PROTO_OUT%\ProtoDefs.lua"
if errorlevel 1 (
    echo [protobuf] 生成 ProtoDefs.lua 失败
    exit /b 1
)

echo [protobuf] 3/4 正在导出 Cocos 3.8.8 静态 ESM 协议代码与类型声明...

pushd "%COCOS_DIR%"
if not exist "node_modules\.bin\pbjs.cmd" (
    echo [protobuf] 未检测到 Cocos 端 protobufjs-cli，请先在 client_cocos 目录执行 npm install
    popd
    exit /b 1
)

call npx pbjs -t static-module -w es6 --keep-case --no-beautify -o "%COCOS_PROTO_OUT%\game_proto.js" !PROTO_FILES!
if errorlevel 1 (
    echo [protobuf] Cocos pbjs 导出失败
    popd
    exit /b 1
)

call npx pbts -o "%COCOS_PROTO_OUT%\game_proto.d.ts" "%COCOS_PROTO_OUT%\game_proto.js"
if errorlevel 1 (
    echo [protobuf] Cocos pbts 类型声明生成失败
    popd
    exit /b 1
)

node "%COCOS_DIR%\tools\patch_proto_esm.mjs" "%COCOS_PROTO_OUT%\game_proto.js" "%COCOS_PROTO_OUT%\game_proto.d.ts"
if errorlevel 1 (
    echo [protobuf] Cocos ESM 兼容修补失败
    popd
    exit /b 1
)
popd

echo [protobuf] 4/4 正在导出 Unity HybridCLR protobuf-net C# 协议模型与路由映射...

node "%SCRIPT_DIR%gen_csharp_protobuf_net.mjs" "%PROTO_CLIENT_DIR%" "%UNITY_HYBRIDCLR_PROTO_OUT%"
if errorlevel 1 (
    echo [protobuf] 生成 HybridCLR protobuf-net C# 协议失败
    exit /b 1
)

echo [protobuf] 导出完成:
echo   Vue       : %OUT_DIR%\game_proto.js ^& game_proto.d.ts
echo   UnityLua  : %UNITY_PROTO_OUT%\game_proto.pb.bytes ^& ProtoDefs.lua
echo   Cocos     : %COCOS_PROTO_OUT%\game_proto.ts ^& game_proto_raw.ts ^& game_proto_types.d.ts
echo   HybridCLR : %UNITY_HYBRIDCLR_PROTO_OUT%\ProtoModels.cs ^& ProtoMsgRegistry.cs
endlocal
