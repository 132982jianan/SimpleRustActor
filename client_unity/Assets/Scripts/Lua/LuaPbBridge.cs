using System;
using System.Runtime.InteropServices;

namespace XLua.LuaDLL
{
    /*
     功能：P/Invoke 桥接层，将编译进 xlua.dll 的 starwing/lua-protobuf (pb.c) 符号暴露给 LuaEnv.AddBuildin。
     */
    public partial class Lua
    {
        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb(IntPtr L);

        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb_io(IntPtr L);

        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb_conv(IntPtr L);

        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb_buffer(IntPtr L);

        [DllImport(LUADLL, CallingConvention = CallingConvention.Cdecl)]
        public static extern int luaopen_pb_slice(IntPtr L);

        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobuf(IntPtr L) => luaopen_pb(L);

        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobufIo(IntPtr L) => luaopen_pb_io(L);

        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobufConv(IntPtr L) => luaopen_pb_conv(L);

        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobufBuffer(IntPtr L) => luaopen_pb_buffer(L);

        [MonoPInvokeCallback(typeof(lua_CSFunction))]
        public static int LoadLuaProtobufSlice(IntPtr L) => luaopen_pb_slice(L);
    }
}
