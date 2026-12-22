use std::env;
use std::path::PathBuf;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    if env::var("PROTOC").is_err() {
        if let Ok(protoc_path) = protoc_bin_vendored::protoc_bin_path() {
            env::set_var("PROTOC", protoc_path);
        }
    }

    let manifest_dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR")?);
    let proto_root = manifest_dir.join("../../protobuf");
    let client_dir = proto_root.join("client");
    let rpc_dir = proto_root.join("rpc");
    let out_dir = PathBuf::from(env::var("OUT_DIR")?);

    let proto_files = vec![
        client_dir.join("msgId.proto"),
        client_dir.join("common.proto"),
        client_dir.join("error.proto"),
        client_dir.join("login.proto"),
        client_dir.join("shop.proto"),
        client_dir.join("rank.proto"),
        client_dir.join("chat.proto"),
        client_dir.join("gomoku.proto"),
        rpc_dir.join("actor_internal.proto"),
        rpc_dir.join("daemon_rpc.proto"),
        rpc_dir.join("game_rpc.proto"),
        rpc_dir.join("center_rpc.proto"),
        rpc_dir.join("gomoku_room_rpc.proto"),
    ];

    for f in &proto_files {
        println!("cargo:rerun-if-changed={}", f.display());
    }

    tonic_build::configure()
        .file_descriptor_set_path(out_dir.join("descriptor.bin"))
        .compile_protos(&proto_files, &[client_dir, rpc_dir])?;

    Ok(())
}
