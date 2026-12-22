#![allow(non_snake_case)]

use proc_macro::TokenStream;
use quote::quote;
use syn::{parse_macro_input, Data, DeriveInput, Fields};

/// 为结构体自动生成 `Injectable` 实现：
/// - 扫描所有带有 `#[inject]` 属性的字段；
/// - 启动期由 `di::Container::inject_all()` 自动解析并注入对应单例（支持 `Inject<T>` 必填与 `OptionalInject<T>` 可选）。
#[proc_macro_derive(Injectable, attributes(inject))]
pub fn derive_injectable(input: TokenStream) -> TokenStream {
    let deriveInput = parse_macro_input!(input as DeriveInput);
    let structName = &deriveInput.ident;
    let structNameText = structName.to_string();
    let (implGenerics, typeGenerics, whereClause) = deriveInput.generics.split_for_impl();

    let mut injectStatements = Vec::new();

    if let Data::Struct(dataStruct) = &deriveInput.data {
        if let Fields::Named(fieldsNamed) = &dataStruct.fields {
            for field in &fieldsNamed.named {
                let hasInject = field
                    .attrs
                    .iter()
                    .any(|attribute| attribute.path().is_ident("inject"));
                if hasInject {
                    let fieldIdentifier = field.ident.as_ref().expect("named field");
                    let fieldNameText = fieldIdentifier.to_string();
                    injectStatements.push(quote! {
                        ::common::di::InjectSlot::inject_from(
                            &self.#fieldIdentifier,
                            container,
                            #structNameText,
                            #fieldNameText,
                        )?;
                    });
                }
            }
        }
    }

    let expanded = quote! {
        impl #implGenerics ::common::di::Injectable for #structName #typeGenerics #whereClause {
            fn inject(&self, container: &::common::di::Container) -> ::anyhow::Result<()> {
                #(#injectStatements)*
                Ok(())
            }
        }
    };

    TokenStream::from(expanded)
}
