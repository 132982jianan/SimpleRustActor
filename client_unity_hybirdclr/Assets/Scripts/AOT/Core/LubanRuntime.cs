using System;
using System.Collections;
using System.Text;

namespace Luban
{
    /*
     功能：Luban cs-newtonsoft-json 极简运行时支持（位于 AOT 层），免引入额外第三方 DLL。
     */
    public interface ITypeId
    {
        /// <summary>返回当前 Luban 多态配置结构的唯一类型 ID</summary>
        int GetTypeId();
    }

    public abstract class BeanBase : ITypeId
    {
        /// <summary>返回派生配置 Bean 对应的 Luban 类型 ID</summary>
        public abstract int GetTypeId();
    }

    public class SerializationException : Exception
    {
        /// <summary>构造默认的 Luban 序列化异常实例</summary>
        public SerializationException()
        {
            // 1. 使用基类默认构造函数初始化空异常
        }

        /// <summary>使用指定错误描述构造 Luban 序列化异常实例</summary>
        public SerializationException(string message) : base(message)
        {
            // 1. 透传错误描述至基类异常构造函数
        }

        /// <summary>使用指定错误描述与内部异常构造 Luban 序列化异常实例</summary>
        public SerializationException(string message, Exception innerException) : base(message, innerException)
        {
            // 1. 透传错误描述与内部异常至基类构造函数
        }
    }

    public static class StringUtil
    {
        /// <summary>将任意集合格式化为方括号包裹的逗号分隔字符串</summary>
        public static string CollectionToString(IEnumerable collection)
        {
            // 1. 若集合为空直接返回 "null"
            if (collection == null) return "null";

            // 2. 遍历集合元素并用逗号拼接为 [a,b,c] 形式返回
            var sb = new StringBuilder();
            sb.Append('[');
            bool first = true;
            foreach (object item in collection)
            {
                if (!first) sb.Append(',');
                first = false;
                sb.Append(item);
            }
            sb.Append(']');
            return sb.ToString();
        }
    }
}
