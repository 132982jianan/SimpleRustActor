use proc_macro::TokenStream;
use quote::quote;
use syn::{parse_macro_input, Data, DeriveInput, Fields};

/// 为结构体自动生成 `Injectable` 实现：
/// - 扫描所有带有 `#[inject]` 属性的字段；
/// - 启动期由 `di::Container::inject_all()` 自动解析并注入对应单例（支持 `Inject<T>` 必填与 `OptionalInject<T>` 可选）。
#[proc_macro_derive(Injectable, attributes(inject))]
pub fn derive_injectable(input: TokenStream) -> TokenStream {
    let input = parse_macro_input!(input as DeriveInput);
    let struct_name = &input.ident;
    let struct_name_str = struct_name.to_string();
    let (impl_generics, ty_generics, where_clause) = input.generics.split_for_impl();

    let mut inject_stmts = Vec::new();

    if let Data::Struct(data_struct) = &input.data {
        if let Fields::Named(fields_named) = &data_struct.fields {
            for field in &fields_named.named {
                let has_inject = field.attrs.iter().any(|attr| attr.path().is_ident("inject"));
                if has_inject {
                    let field_ident = field.ident.as_ref().expect("named field");
                    let field_name_str = field_ident.to_string();
                    inject_stmts.push(quote! {
                        ::common::di::InjectSlot::inject_from(
                            &self.#field_ident,
                            container,
                            #struct_name_str,
                            #field_name_str,
                        )?;
                    });
                }
            }
        }
    }

    let expanded = quote! {
        impl #impl_generics ::common::di::Injectable for #struct_name #ty_generics #where_clause {
            fn inject(&self, container: &::common::di::Container) -> ::anyhow::Result<()> {
                #(#inject_stmts)*
                Ok(())
            }
        }
    };

    TokenStream::from(expanded)
}
