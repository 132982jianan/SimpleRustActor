using System;
using System.Runtime.InteropServices;

namespace XLua.LuaDLL
{
    /*
     功能：P/Invoke 桥接层，将编译进 xlua.dll 的 starwing/lua-protobuf (pb.c) 符号暴露给 LuaEnv.AddBuildin。
     */
    public partial class Lua
    {
        /// <summary>原生 P/Invoke：打开 lua-protobuf 核心 pb 库</summary>
        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb(IntPtr L);

        /// <summary>原生 P/Invoke：打开 lua-protobuf pb.io 子库</summary>
        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb_io(IntPtr L);

        /// <summary>原生 P/Invoke：打开 lua-protobuf pb.conv 子库</summary>
        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb_conv(IntPtr L);

        /// <summary>原生 P/Invoke：打开 lua-protobuf pb.buffer 子库</summary>
        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb_buffer(IntPtr L);

        /// <summary>原生 P/Invoke：打开 lua-protobuf pb.slice 子库</summary>
        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb_slice(IntPtr L);

        /// <summary>xLua 内置库加载回调：注册 pb 核心模块</summary>
        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobuf(IntPtr L) =>
            // 1. 转调原生 luaopen_pb 初始化模块
            luaopen_pb(L);

        /// <summary>xLua 内置库加载回调：注册 pb.io 模块</summary>
        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobufIo(IntPtr L) =>
            // 1. 转调原生 luaopen_pb_io 初始化模块
            luaopen_pb_io(L);

        /// <summary>xLua 内置库加载回调：注册 pb.conv 模块</summary>
        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobufConv(IntPtr L) =>
            // 1. 转调原生 luaopen_pb_conv 初始化模块
            luaopen_pb_conv(L);

        /// <summary>xLua 内置库加载回调：注册 pb.buffer 模块</summary>
        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobufBuffer(IntPtr L) =>
            // 1. 转调原生 luaopen_pb_buffer 初始化模块
            luaopen_pb_buffer(L);

        /// <summary>xLua 内置库加载回调：注册 pb.slice 模块</summary>
        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobufSlice(IntPtr L) =>
            // 1. 转调原生 luaopen_pb_slice 初始化模块
            luaopen_pb_slice(L);
    }
}
