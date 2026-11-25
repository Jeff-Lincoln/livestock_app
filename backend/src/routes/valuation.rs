use axum::{http::StatusCode, Json};

use crate::models::{ValuationEstimateRequest, ValuationEstimateResponse};
use crate::valuation::ValuationEngine;

pub async fn estimate_valuation(
    Json(payload): Json<ValuationEstimateRequest>,
) -> Result<Json<ValuationEstimateResponse>, (StatusCode, String)> {
    if payload.weight_kg <= 0.0 {
        return Err((StatusCode::BAD_REQUEST, "Live weight must be greater than 0 kg".to_string()));
    }
    let estimate = ValuationEngine::calculate_valuation(&payload);
    Ok(Json(estimate))
}
