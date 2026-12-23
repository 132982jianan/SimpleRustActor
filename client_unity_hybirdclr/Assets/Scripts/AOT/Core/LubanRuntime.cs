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
        int GetTypeId();
    }

    public abstract class BeanBase : ITypeId
    {
        public abstract int GetTypeId();
    }

    public class SerializationException : Exception
    {
        public SerializationException()
        {
        }

        public SerializationException(string message) : base(message)
        {
        }

        public SerializationException(string message, Exception innerException) : base(message, innerException)
        {
        }
    }

    public static class StringUtil
    {
        public static string CollectionToString(IEnumerable collection)
        {
            if (collection == null) return "null";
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
