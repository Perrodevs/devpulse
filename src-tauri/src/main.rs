#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod ai;
mod calendar;
mod export;
mod github;
mod vault;
use tauri::{
    menu::{Menu, MenuItem, Submenu},
    Emitter,
};
use tauri_plugin_window_state::{Builder as WindowState, StateFlags};
use url::Url;
fn allowed_external(value: &str) -> Result<Url, String> {
    let u = Url::parse(value).map_err(|_| "Invalid link.")?;
    if u.scheme() != "https"
        || !u.username().is_empty()
        || u.password().is_some()
        || u.port().is_some()
        || !u.domain().is_some_and(|d| {
            d.contains('.') && !d.ends_with(".localhost") && !d.ends_with(".local")
        })
    {
        return Err("Only public HTTPS links are supported.".into());
    }
    Ok(u)
}
#[tauri::command]
fn open_external(url: String) -> Result<(), String> {
    open::that(allowed_external(&url)?.as_str())
        .map_err(|_| "Could not open the default browser.".into())
}
fn main() {
    tauri::Builder::default()
        .plugin(
            tauri::plugin::Builder::<tauri::Wry>::new("local-navigation")
                .on_navigation(|_, u| {
                    matches!(
                        (u.scheme(), u.host_str()),
                        ("tauri", Some("localhost")) | ("http" | "https", Some("tauri.localhost"))
                    ) || (cfg!(debug_assertions)
                        && u.scheme() == "http"
                        && u.host_str() == Some("127.0.0.1")
                        && u.port() == Some(4173))
                })
                .build(),
        )
        .plugin(
            WindowState::default()
                .with_state_flags(StateFlags::POSITION | StateFlags::SIZE | StateFlags::MAXIMIZED)
                .build(),
        )
        .manage(github::Engine::new())
        .manage(ai::Jobs::default())
        .menu(|app| {
            let menu = Menu::default(app)?;
            let search = MenuItem::with_id(
                app,
                "pulse-search",
                "Search workspace",
                true,
                Some("CmdOrCtrl+K"),
            )?;
            let settings =
                MenuItem::with_id(app, "pulse-settings", "Settings", true, Some("CmdOrCtrl+,"))?;
            let sub = Submenu::with_items(app, "Workspace", true, &[&search, &settings])?;
            menu.append(&sub)?;
            Ok(menu)
        })
        .on_menu_event(|app, e| {
            if matches!(e.id().as_ref(), "pulse-search" | "pulse-settings") {
                let _ = app.emit_to("main", "workspace-action", e.id().as_ref());
            }
        })
        .invoke_handler(tauri::generate_handler![
            ai::ai_request,
            ai::ai_cancel,
            vault::ai_credential,
            export::export_report,
            github::github_request,
            github::cancel_request,
            github::connection_status,
            github::save_token,
            github::validate_connection,
            github::disconnect,
            open_external
        ])
        .run(tauri::generate_context!())
        .expect("DevPulse startup");
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn link_policy() {
        for url in [
            "file:///tmp/a",
            "javascript:alert(1)",
            "https://user@github.com",
            "https://127.0.0.1",
            "https://localhost",
        ] {
            assert!(allowed_external(url).is_err())
        }
        assert!(allowed_external("https://github.com/octocat").is_ok())
    }
}
