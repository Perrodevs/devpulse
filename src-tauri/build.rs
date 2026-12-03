fn main() {
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&[
            "ai_request",
            "ai_cancel",
            "ai_credential",
            "github_request",
            "cancel_request",
            "connection_status",
            "save_token",
            "validate_connection",
            "disconnect",
            "open_external",
            "export_report",
        ]),
    ))
    .expect("desktop build");
}
