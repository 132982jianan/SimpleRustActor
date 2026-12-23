@echo off
chcp 65001 >nul
setlocal EnableExtensions

set "SCRIPT_DIR=%~dp0"
for %%I in ("%SCRIPT_DIR%..") do set "UNITY_ROOT=%%~fI"
set "SRC_DIR=%SCRIPT_DIR%src"
set "BUILD_DIR=%SCRIPT_DIR%build_win64"
set "OUT_DIR=%UNITY_ROOT%\Assets\Plugins\x86_64"

if not exist "%SRC_DIR%" mkdir "%SRC_DIR%"

if not exist "%SRC_DIR%\xLua" (
    echo [NativeBuild] 正在克隆 Tencent/xLua ...
    git clone --depth 1 https://github.com/Tencent/xLua.git "%SRC_DIR%\xLua"
    if errorlevel 1 exit /b 1
)

if not exist "%SRC_DIR%\lua-protobuf" (
    echo [NativeBuild] 正在克隆 starwing/lua-protobuf ...
    git clone --depth 1 https://github.com/starwing/lua-protobuf.git "%SRC_DIR%\lua-protobuf"
    if errorlevel 1 exit /b 1
)

set "PB_DIR=%SRC_DIR:\=/%/lua-protobuf"
set "PB_C=%PB_DIR%/pb.c"

if exist "%BUILD_DIR%" rmdir /s /q "%BUILD_DIR%"

where gcc >nul 2>&1
if not errorlevel 1 (
    echo [NativeBuild] 使用 MinGW-w64 GCC + CMake 编译 xLua (Lua 5.3.5) + lua-protobuf ...
    for /f "delims=" %%G in ('where gcc') do set "GCC_PATH=%%G"
    for /f "delims=" %%G in ('where g++') do set "GXX_PATH=%%G"
    set "GEN=MinGW Makefiles"
    where ninja >nul 2>&1 && set "GEN=Ninja"
    cmake -S "%SRC_DIR%\xLua\build" -B "%BUILD_DIR%" -G "!GEN!" ^
        -DCMAKE_BUILD_TYPE=Release ^
        "-DCMAKE_C_COMPILER=%GCC_PATH:\=/%" ^
        "-DCMAKE_CXX_COMPILER=%GXX_PATH:\=/%" ^
        "-DCMAKE_C_FLAGS_RELEASE=-O2 -DNDEBUG" ^
        "-DCMAKE_CXX_FLAGS_RELEASE=-O2 -DNDEBUG" ^
        "-DCMAKE_SHARED_LINKER_FLAGS=-static-libgcc -static" ^
        "-DTHIRDPART_INC=%PB_DIR%" ^
        "-DTHIRDPART_SRC=%PB_C%"
    if errorlevel 1 exit /b 1
    cmake --build "%BUILD_DIR%" --config Release
    if errorlevel 1 exit /b 1
    if not exist "%OUT_DIR%" mkdir "%OUT_DIR%"
    if exist "%BUILD_DIR%\libxlua.dll" (
        copy /Y "%BUILD_DIR%\libxlua.dll" "%OUT_DIR%\xlua.dll" >nul
    ) else (
        copy /Y "%BUILD_DIR%\xlua.dll" "%OUT_DIR%\xlua.dll" >nul
    )
) else (
    echo [NativeBuild] 使用 Visual Studio + CMake 编译 xLua (Lua 5.3.5) + lua-protobuf ...
    cmake -S "%SRC_DIR%\xLua\build" -B "%BUILD_DIR%" -A x64 ^
        "-DTHIRDPART_INC=%PB_DIR%" ^
        "-DTHIRDPART_SRC=%PB_C%"
    if errorlevel 1 exit /b 1
    cmake --build "%BUILD_DIR%" --config Release -- /m
    if errorlevel 1 exit /b 1
    if not exist "%OUT_DIR%" mkdir "%OUT_DIR%"
    copy /Y "%BUILD_DIR%\Release\xlua.dll" "%OUT_DIR%\xlua.dll" >nul
)

if errorlevel 1 exit /b 1
echo [NativeBuild] 编译完成: %OUT_DIR%\xlua.dll
endlocal
