use std::sync::Arc;
use axum::{
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        Path, State,
    },
    http::StatusCode,
    response::IntoResponse,
    Json,
};
use futures_util::{sink::SinkExt, stream::StreamExt};
use uuid::Uuid;

use crate::models::{Bid, PlaceBidRequest};
use crate::state::AppState;

pub async fn get_bids(
    State(state): State<Arc<AppState>>,
    Path(lot_id): Path<Uuid>,
) -> impl IntoResponse {
    let bids = state.bids.read();
    let lot_bids = bids.get(&lot_id).cloned().unwrap_or_default();
    Json(lot_bids)
}

pub async fn place_bid(
    State(state): State<Arc<AppState>>,
    Path(lot_id): Path<Uuid>,
    Json(payload): Json<PlaceBidRequest>,
) -> Result<Json<Bid>, (StatusCode, String)> {
    match state.place_bid(lot_id, payload) {
        Ok(bid) => Ok(Json(bid)),
        Err(err) => Err((StatusCode::BAD_REQUEST, err)),
    }
}

pub async fn ws_auction_handler(
    ws: WebSocketUpgrade,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle_socket(socket, state))
}

async fn handle_socket(socket: WebSocket, state: Arc<AppState>) {
    let (mut sender, mut receiver) = socket.split();
    let mut rx = state.auction_broadcaster.subscribe();

    // Task that forwards broadcast messages to the connected client
    let mut send_task = tokio::spawn(async move {
        while let Ok(msg) = rx.recv().await {
            let json_str = match serde_json::to_string(&msg) {
                Ok(s) => s,
                Err(_) => continue,
            };
            if sender.send(Message::Text(json_str)).await.is_err() {
                break;
            }
        }
    });

    // Task that receives incoming client messages (e.g. pings or subscription filters)
    let mut recv_task = tokio::spawn(async move {
        while let Some(Ok(msg)) = receiver.next().await {
            if let Message::Close(_) = msg {
                break;
            }
        }
    });

    // If either task exits, abort the other
    tokio::select! {
        _ = (&mut send_task) => recv_task.abort(),
        _ = (&mut recv_task) => send_task.abort(),
    };
}
