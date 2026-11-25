use std::sync::Arc;
use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use uuid::Uuid;

use crate::escrow::EscrowManager;
use crate::models::{EscrowContract, MpesaStkPushRequest, MpesaStkPushResponse};
use crate::state::AppState;

pub async fn trigger_mpesa_stk(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<MpesaStkPushRequest>,
) -> Result<Json<MpesaStkPushResponse>, (StatusCode, String)> {
    match EscrowManager::initiate_mpesa_stk_push(&state, payload) {
        Ok(res) => Ok(Json(res)),
        Err(e) => Err((StatusCode::BAD_REQUEST, e)),
    }
}

pub async fn release_escrow(
    State(state): State<Arc<AppState>>,
    Path(contract_id): Path<Uuid>,
) -> Result<Json<EscrowContract>, (StatusCode, String)> {
    match EscrowManager::release_escrow_to_pastoralist(&state, contract_id) {
        Ok(contract) => Ok(Json(contract)),
        Err(e) => Err((StatusCode::BAD_REQUEST, e)),
    }
}
