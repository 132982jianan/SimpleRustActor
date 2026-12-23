--[[
 功能：轻量级面向对象类工厂，支持单继承与 New 构造调用。
--]]
--- 创建一个支持单继承与 New 构造调用的 Lua 类表
local function Class(name, super)
    -- 1. 创建类元表并挂载继承链
    local cls = {}
    cls.__cname = name
    cls.__index = cls
    if super then
        setmetatable(cls, { __index = super })
        cls.super = super
    end

    -- 2. 注入实例化方法 New 并触发 Ctor
    --- 构造当前类的新实例并自动调用 Ctor 初始化
    function cls.New(...)
        -- 1. 绑定实例元表为当前类
        local instance = setmetatable({}, cls)

        -- 2. 若定义了构造函数则透传参数执行初始化
        if instance.Ctor then
            instance:Ctor(...)
        end
        return instance
    end

    return cls
end

return Class
