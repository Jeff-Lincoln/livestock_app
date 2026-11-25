mod escrow;
mod models;
mod routes;
mod state;
mod valuation;

use std::net::SocketAddr;
use axum::{
    routing::{get, post},
    Router,
};
use tower_http::cors::{Any, CorsLayer};
use tower_http::trace::TraceLayer;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use crate::state::AppState;

#[tokio::main]
async fn main() {
    // Initialize tracing / structured logging
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "livestock_backend_rust=debug,tower_http=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let state = AppState::new();

    // CORS configuration for React Native Expo & Web
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let app = Router::new()
        .route("/health", get(health_check))
        // Livestock Lots
        .route("/api/v1/lots", get(routes::lots::list_lots).post(routes::lots::create_lot))
        .route("/api/v1/lots/:id", get(routes::lots::get_lot))
        // Real-time Bidding & Auction WebSockets
        .route("/api/v1/lots/:id/bids", get(routes::bidding::get_bids).post(routes::bidding::place_bid))
        .route("/api/v1/ws/auction", get(routes::bidding::ws_auction_handler))
        // Algorithmic Valuation & Drought Engine
        .route("/api/v1/valuation/estimate", post(routes::valuation::estimate_valuation))
        // Desert Offline-First Delta Sync
        .route("/api/v1/sync/offline", post(routes::sync::handle_offline_sync))
        // Safaricom M-Pesa STK Push & Escrow
        .route("/api/v1/escrow/mpesa-stk", post(routes::escrow::trigger_mpesa_stk))
        .route("/api/v1/escrow/:contract_id/release", post(routes::escrow::release_escrow))
        .layer(cors)
        .layer(TraceLayer::new_for_http())
        .with_state(state);

    let addr = SocketAddr::from(([0, 0, 0, 0], 8080));
    tracing::info!("🚀 LiveStock NK Rust Core Engine listening on {}", addr);
    tracing::info!("📡 Arid pastoralist auction WebSocket stream ready at ws://{}/api/v1/ws/auction", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

async fn health_check() -> axum::Json<serde_json::Value> {
    axum::Json(serde_json::json!({
        "status": "healthy",
        "service": "livestock-backend-rust",
        "version": "1.0.0",
        "region": "Northern Kenya (Garissa, Marsabit, Isiolo, Wajir, Mandera, Turkana)",
        "concurrency_engine": "Tokio Async + Broadcast Channel",
        "payment_gateway": "Safaricom M-Pesa Daraja 2.0 Escrow",
        "timestamp": chrono::Utc::now()
    }))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::{
        LivestockBreed, PastoralCounty, PlaceBidRequest, ValuationEstimateRequest,
    };
    use crate::valuation::ValuationEngine;

    #[test]
    fn test_boran_bull_valuation_calculation() {
        let req = ValuationEstimateRequest {
            breed: LivestockBreed::BoranBull,
            county: PastoralCounty::MoyaleBorder,
            weight_kg: 500.0,
            body_condition_score: 4,
            age_months: 36,
            is_vaccinated: true,
        };

        let result = ValuationEngine::calculate_valuation(&req);
        // Boran bull dressing percentage is ~58%
        assert_eq!(result.dressing_percentage, 0.58);
        assert_eq!(result.estimated_carcass_weight_kg, 290.0);
        assert!(result.fair_market_value_kes > 150_000);
        assert!(result.recommended_buy_now_kes > result.recommended_reserve_kes);
    }

    #[test]
    fn test_auction_bidding_flow() {
        let state = AppState::new();
        let lots = state.lots.read();
        let first_lot_id = *lots.keys().next().unwrap();
        let first_lot = lots.get(&first_lot_id).unwrap();
        let highest = first_lot.current_highest_bid_kes;
        drop(lots);

        // Attempting a bid below current highest + 500 should fail
        let low_bid = PlaceBidRequest {
            bidder_id: "bidder_123".to_string(),
            bidder_name: "Ali Hussein".to_string(),
            bidder_phone: "+254711999888".to_string(),
            amount_kes: highest + 100, // less than 500 min increment
        };
        let err = state.place_bid(first_lot_id, low_bid);
        assert!(err.is_err());

        // Valid bid
        let valid_bid = PlaceBidRequest {
            bidder_id: "bidder_123".to_string(),
            bidder_name: "Ali Hussein".to_string(),
            bidder_phone: "+254711999888".to_string(),
            amount_kes: highest + 5000,
        };
        let success = state.place_bid(first_lot_id, valid_bid);
        assert!(success.is_ok());

        let updated_lots = state.lots.read();
        let updated_lot = updated_lots.get(&first_lot_id).unwrap();
        assert_eq!(updated_lot.current_highest_bid_kes, highest + 5000);
    }

    #[test]
    fn test_escrow_lifecycle() {
        use crate::escrow::EscrowManager;
        use crate::models::{EscrowStatus, MpesaStkPushRequest};

        let state = AppState::new();
        let lots = state.lots.read();
        let first_lot_id = *lots.keys().next().unwrap();
        drop(lots);

        let stk_req = MpesaStkPushRequest {
            lot_id: first_lot_id,
            buyer_phone: "+254712345678".to_string(),
            buyer_name: "KMC Abattoir Buyer".to_string(),
            amount_kes: 180_000,
        };

        let push_res = EscrowManager::initiate_mpesa_stk_push(&state, stk_req).unwrap();
        assert_eq!(push_res.response_code, "0");

        // Release escrow
        let released = EscrowManager::release_escrow_to_pastoralist(&state, push_res.escrow_contract_id).unwrap();
        assert_eq!(released.status, EscrowStatus::ReleasedToPastoralist);
        assert!(released.released_at.is_some());
    }
}
