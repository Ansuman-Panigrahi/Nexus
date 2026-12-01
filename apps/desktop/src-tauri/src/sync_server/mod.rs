use axum::{
    body::Body,
    extract::{DefaultBodyLimit, Path, Query, State},
    http::{header, HeaderMap, StatusCode},
    response::Response,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use tower_http::cors::CorsLayer;
use uuid::Uuid;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LanMessage {
    pub id: String,
    pub text: String,
    pub sender: String,
    pub sent_at: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SharedFile {
    pub id: String,
    pub name: String,
    pub size: u64,
    pub sender: String,
}

#[derive(Clone)]
pub struct SyncState {
    pub messages: Arc<Mutex<Vec<LanMessage>>>,
    pub files: Arc<Mutex<Vec<SharedFile>>>,
    pub pairing_pin: Arc<Mutex<String>>,
    pub storage_dir: PathBuf,
}

#[derive(Deserialize)]
pub struct PairRequest {
    pub pin: String,
    pub device_name: Option<String>,
}

#[derive(Serialize)]
pub struct PairResponse {
    pub paired: bool,
    pub message: String,
}

#[derive(Deserialize)]
pub struct UploadQuery {
    pub name: Option<String>,
    pub sender: Option<String>,
}

async fn health() -> Json<serde_json::Value> {
    Json(serde_json::json!({ "status": "ok", "app": "nexus" }))
}

async fn pair_device(
    State(state): State<SyncState>,
    Json(payload): Json<PairRequest>,
) -> (StatusCode, Json<PairResponse>) {
    let pin = state.pairing_pin.lock().unwrap().clone();
    if payload.pin == pin {
        (
            StatusCode::OK,
            Json(PairResponse {
                paired: true,
                message: format!(
                    "Paired {}",
                    payload.device_name.unwrap_or_else(|| "Android".to_string())
                ),
            }),
        )
    } else {
        (
            StatusCode::UNAUTHORIZED,
            Json(PairResponse {
                paired: false,
                message: "Invalid pairing PIN".to_string(),
            }),
        )
    }
}

async fn list_messages(State(state): State<SyncState>) -> Json<Vec<LanMessage>> {
    let msgs = state.messages.lock().unwrap().clone();
    Json(msgs)
}

async fn post_message(
    State(state): State<SyncState>,
    Json(msg): Json<LanMessage>,
) -> Json<LanMessage> {
    let mut msgs = state.messages.lock().unwrap();
    msgs.insert(0, msg.clone());
    Json(msg)
}

async fn list_files(State(state): State<SyncState>) -> Json<Vec<SharedFile>> {
    let files = state.files.lock().unwrap().clone();
    Json(files)
}

async fn upload_file(
    State(state): State<SyncState>,
    Query(q): Query<UploadQuery>,
    headers: HeaderMap,
    body: axum::body::Bytes,
) -> Result<Json<SharedFile>, StatusCode> {
    let id = Uuid::new_v4().to_string()[..8].to_string();
    let raw_name = q
        .name
        .or_else(|| {
            headers
                .get("x-filename")
                .and_then(|v| v.to_str().ok())
                .map(|s| s.to_string())
        })
        .unwrap_or_else(|| format!("file-{}.bin", id));
    let safe_name = raw_name.replace(['/', '\\'], "_");
    let sender = q.sender.unwrap_or_else(|| "unknown".to_string());

    let dir = state.storage_dir.join(&id);
    std::fs::create_dir_all(&dir).map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
    let file_path = dir.join(&safe_name);
    std::fs::write(&file_path, &body).map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let entry = SharedFile {
        id,
        name: safe_name,
        size: body.len() as u64,
        sender,
    };
    state.files.lock().unwrap().insert(0, entry.clone());
    Ok(Json(entry))
}

async fn download_file(
    State(state): State<SyncState>,
    Path((id, name)): Path<(String, String)>,
) -> Result<Response, StatusCode> {
    let safe_name = name.replace(['/', '\\'], "_");
    let file_path = state.storage_dir.join(&id).join(&safe_name);
    let bytes = std::fs::read(&file_path).map_err(|_| StatusCode::NOT_FOUND)?;

    Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, "application/octet-stream")
        .header(
            header::CONTENT_DISPOSITION,
            format!("attachment; filename=\"{}\"", safe_name),
        )
        .body(Body::from(bytes))
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)
}

pub fn spawn_lan_server() {
    let storage_dir = std::env::temp_dir().join("nexus_lan_shared");
    let _ = std::fs::create_dir_all(&storage_dir);

    let state = SyncState {
        messages: Arc::new(Mutex::new(Vec::new())),
        files: Arc::new(Mutex::new(Vec::new())),
        pairing_pin: Arc::new(Mutex::new("123456".to_string())),
        storage_dir,
    };

    let app = Router::new()
        .route("/health", get(health))
        .route("/pair", post(pair_device))
        .route("/messages", get(list_messages).post(post_message))
        .route("/files", get(list_files))
        .route("/files/upload", post(upload_file))
        .route("/share/{id}/{name}", get(download_file))
        .layer(DefaultBodyLimit::max(100 * 1024 * 1024))
        .layer(CorsLayer::permissive())
        .with_state(state);

    tauri::async_runtime::spawn(async move {
        if let Ok(listener) = tokio::net::TcpListener::bind("0.0.0.0:8765").await {
            let _ = axum::serve(listener, app).await;
        }
    });
}
