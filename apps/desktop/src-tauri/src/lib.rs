pub mod commands;
pub mod database;
pub mod sync_server;

use database::{init_db, DbState};
use std::sync::Mutex;
use tauri::Manager;

#[tauri::command]
fn ping() -> String {
    "pong".to_string()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let app_dir = app
                .path()
                .app_data_dir()
                .expect("failed to resolve app data dir");
            let db_path = app_dir.join("nexus.db");
            let conn = init_db(&db_path).expect("failed to initialize SQLite database");
            app.manage(DbState {
                conn: Mutex::new(conn),
            });
            sync_server::spawn_lan_server();
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            ping,
            commands::list_bookmarks,
            commands::create_bookmark,
            commands::toggle_bookmark_favorite,
            commands::delete_bookmark,
            commands::list_tasks,
            commands::create_task,
            commands::toggle_task_status,
            commands::delete_task,
            commands::list_reminders,
            commands::create_reminder,
            commands::delete_reminder,
            commands::get_local_ip,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
