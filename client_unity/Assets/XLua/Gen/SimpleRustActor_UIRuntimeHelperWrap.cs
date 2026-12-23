#if USE_UNI_LUA
using LuaAPI = UniLua.Lua;
using RealStatePtr = UniLua.ILuaState;
using LuaCSFunction = UniLua.CSharpFunctionDelegate;
#else
using LuaAPI = XLua.LuaDLL.Lua;
using RealStatePtr = System.IntPtr;
using LuaCSFunction = XLua.LuaDLL.lua_CSFunction;
#endif

using XLua;
using System.Collections.Generic;


namespace XLua.CSObjectWrap
{
    using Utils = XLua.Utils;
    public class SimpleRustActorUIRuntimeHelperWrap 
    {
        public static void __Register(RealStatePtr L)
        {
			ObjectTranslator translator = ObjectTranslatorPool.Instance.Find(L);
			System.Type type = typeof(SimpleRustActor.UIRuntimeHelper);
			Utils.BeginObjectRegister(type, L, translator, 0, 0, 0, 0);
			
			
			
			
			
			
			Utils.EndObjectRegister(type, L, translator, null, null,
			    null, null, null);

		    Utils.BeginClassRegister(type, L, __CreateInstance, 10, 0, 0);
			Utils.RegisterFunc(L, Utils.CLS_IDX, "NowUnixMs", _m_NowUnixMs_xlua_st_);
            Utils.RegisterFunc(L, Utils.CLS_IDX, "FormatShanghaiTime", _m_FormatShanghaiTime_xlua_st_);
            Utils.RegisterFunc(L, Utils.CLS_IDX, "ParsePortalGameWsUrl", _m_ParsePortalGameWsUrl_xlua_st_);
            Utils.RegisterFunc(L, Utils.CLS_IDX, "ScrollToBottom", _m_ScrollToBottom_xlua_st_);
            Utils.RegisterFunc(L, Utils.CLS_IDX, "ForceRebuildLayout", _m_ForceRebuildLayout_xlua_st_);
            Utils.RegisterFunc(L, Utils.CLS_IDX, "GetPref", _m_GetPref_xlua_st_);
            Utils.RegisterFunc(L, Utils.CLS_IDX, "SetPref", _m_SetPref_xlua_st_);
            Utils.RegisterFunc(L, Utils.CLS_IDX, "CreateGobanTexture", _m_CreateGobanTexture_xlua_st_);
            Utils.RegisterFunc(L, Utils.CLS_IDX, "CreateCircleSprite", _m_CreateCircleSprite_xlua_st_);
            
			
            
			
			
			
			Utils.EndClassRegister(type, L, translator);
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int __CreateInstance(RealStatePtr L)
        {
            return LuaAPI.luaL_error(L, "SimpleRustActor.UIRuntimeHelper does not have a constructor!");
        }
        
		
        
		
        
        
        
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_NowUnixMs_xlua_st_(RealStatePtr L)
        {
		    try {
            
            
            
                
                {
                    
                        var gen_ret = SimpleRustActor.UIRuntimeHelper.NowUnixMs(  );
                        LuaAPI.lua_pushint64(L, gen_ret);
                    
                    
                    
                    return 1;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_FormatShanghaiTime_xlua_st_(RealStatePtr L)
        {
		    try {
            
            
            
                
                {
                    long _epochMs = LuaAPI.lua_toint64(L, 1);
                    string _format = LuaAPI.lua_tostring(L, 2);
                    
                        var gen_ret = SimpleRustActor.UIRuntimeHelper.FormatShanghaiTime( _epochMs, _format );
                        LuaAPI.lua_pushstring(L, gen_ret);
                    
                    
                    
                    return 1;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_ParsePortalGameWsUrl_xlua_st_(RealStatePtr L)
        {
		    try {
            
            
            
                
                {
                    string _json = LuaAPI.lua_tostring(L, 1);
                    
                        var gen_ret = SimpleRustActor.UIRuntimeHelper.ParsePortalGameWsUrl( _json );
                        LuaAPI.lua_pushstring(L, gen_ret);
                    
                    
                    
                    return 1;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_ScrollToBottom_xlua_st_(RealStatePtr L)
        {
		    try {
            
                ObjectTranslator translator = ObjectTranslatorPool.Instance.Find(L);
            
            
            
                
                {
                    UnityEngine.UI.ScrollRect _scrollRect = (UnityEngine.UI.ScrollRect)translator.GetObject(L, 1, typeof(UnityEngine.UI.ScrollRect));
                    
                    SimpleRustActor.UIRuntimeHelper.ScrollToBottom( _scrollRect );
                    
                    
                    
                    return 0;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_ForceRebuildLayout_xlua_st_(RealStatePtr L)
        {
		    try {
            
                ObjectTranslator translator = ObjectTranslatorPool.Instance.Find(L);
            
            
            
                
                {
                    UnityEngine.RectTransform _rect = (UnityEngine.RectTransform)translator.GetObject(L, 1, typeof(UnityEngine.RectTransform));
                    
                    SimpleRustActor.UIRuntimeHelper.ForceRebuildLayout( _rect );
                    
                    
                    
                    return 0;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_GetPref_xlua_st_(RealStatePtr L)
        {
		    try {
            
            
            
                
                {
                    string _key = LuaAPI.lua_tostring(L, 1);
                    string _defaultValue = LuaAPI.lua_tostring(L, 2);
                    
                        var gen_ret = SimpleRustActor.UIRuntimeHelper.GetPref( _key, _defaultValue );
                        LuaAPI.lua_pushstring(L, gen_ret);
                    
                    
                    
                    return 1;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_SetPref_xlua_st_(RealStatePtr L)
        {
		    try {
            
            
            
                
                {
                    string _key = LuaAPI.lua_tostring(L, 1);
                    string _value = LuaAPI.lua_tostring(L, 2);
                    
                    SimpleRustActor.UIRuntimeHelper.SetPref( _key, _value );
                    
                    
                    
                    return 0;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_CreateGobanTexture_xlua_st_(RealStatePtr L)
        {
		    try {
            
                ObjectTranslator translator = ObjectTranslatorPool.Instance.Find(L);
            
            
            
                
                {
                    int _boardSize = LuaAPI.xlua_tointeger(L, 1);
                    int _texSize = LuaAPI.xlua_tointeger(L, 2);
                    
                        var gen_ret = SimpleRustActor.UIRuntimeHelper.CreateGobanTexture( _boardSize, _texSize );
                        translator.Push(L, gen_ret);
                    
                    
                    
                    return 1;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        [MonoPInvokeCallbackAttribute(typeof(LuaCSFunction))]
        static int _m_CreateCircleSprite_xlua_st_(RealStatePtr L)
        {
		    try {
            
                ObjectTranslator translator = ObjectTranslatorPool.Instance.Find(L);
            
            
            
                
                {
                    int _size = LuaAPI.xlua_tointeger(L, 1);
                    string _fillHex = LuaAPI.lua_tostring(L, 2);
                    string _borderHex = LuaAPI.lua_tostring(L, 3);
                    float _borderPx = (float)LuaAPI.lua_tonumber(L, 4);
                    
                        var gen_ret = SimpleRustActor.UIRuntimeHelper.CreateCircleSprite( _size, _fillHex, _borderHex, _borderPx );
                        translator.Push(L, gen_ret);
                    
                    
                    
                    return 1;
                }
                
            } catch(System.Exception gen_e) {
                return LuaAPI.luaL_error(L, "c# exception:" + gen_e);
            }
            
        }
        
        
        
        
        
        
		
		
		
		
    }
}
