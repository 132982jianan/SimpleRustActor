# xLua + lua-protobuf 原生库构建说明

本目录用于将 **[Tencent/xLua](https://github.com/Tencent/xLua)**（Lua 5.3.5）与 **[starwing/lua-protobuf](https://github.com/starwing/lua-protobuf)**（`pb.c` / `pb.h`）编译为内置 `luaopen_pb` 导出符号的 `xlua.dll`。

## Windows x64 一键构建

前置依赖：Git、CMake、Visual Studio 2019/2022（含 C++ 桌面开发工具集）。

```bat
build_xlua_pb_win64.bat
```

产物将自动拷贝至 `Assets/Plugins/x86_64/xlua.dll`。

## 后续扩展至 Android / iOS

在 `xLua/build/make_android_lua53_arm64.sh` 或 `make_ios_lua53.sh` 的 `cmake` 参数中同样附加：

```bash
-DTHIRDPART_INC=<path/to/lua-protobuf> -DTHIRDPART_SRC=<path/to/lua-protobuf/pb.c>
```

即可将 `luaopen_pb` 一并编入对应平台的 `libxlua.so` / `libxlua.a`。
