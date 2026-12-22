ARG RUST_BUILDER_BASE_IMAGE
FROM ${RUST_BUILDER_BASE_IMAGE}

# 配置 crates.io 稀疏索引镜像（rsproxy），加速容器内增量编译
ENV CARGO_REGISTRIES_CRATES_IO_PROTOCOL=sparse
RUN mkdir -p /usr/local/cargo \
    && printf '[source.crates-io]\nreplace-with = "rsproxy-sparse"\n\n[source.rsproxy-sparse]\nregistry = "sparse+https://rsproxy.cn/index/"\n\n[net]\ngit-fetch-with-cli = true\n' > /usr/local/cargo/config.toml

WORKDIR /workspace/server
