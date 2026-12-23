--[[
 功能：轻量级面向对象类工厂，支持单继承与 New 构造调用。
--]]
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
    function cls.New(...)
        local instance = setmetatable({}, cls)
        if instance.Ctor then
            instance:Ctor(...)
        end
        return instance
    end

    return cls
end

return Class
