use std::sync::Arc;
use axum::{extract::State, http::StatusCode, response::IntoResponse, Json};
use chrono::Utc;

use crate::models::{OfflineSyncBatch, OfflineSyncResponse};
use crate::state::AppState;

pub async fn handle_offline_sync(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<OfflineSyncBatch>,
) -> impl IntoResponse {
    let mut synched_lots = 0;
    let mut synched_bids = 0;

    // Process created lots from offline storage
    for lot_req in payload.created_lots {
        state.create_lot(lot_req);
        synched_lots += 1;
    }

    // Process queued bids from offline storage
    for item in payload.queued_bids {
        if state.place_bid(item.lot_id, item.bid).is_ok() {
            synched_bids += 1;
        }
    }

    let response = OfflineSyncResponse {
        synchronized_lots_count: synched_lots,
        synchronized_bids_count: synched_bids,
        server_time: Utc::now(),
        status: format!(
            "Device {} delta sync complete: {} lots, {} bids merged.",
            payload.client_device_id, synched_lots, synched_bids
        ),
    };

    (StatusCode::OK, Json(response))
}
