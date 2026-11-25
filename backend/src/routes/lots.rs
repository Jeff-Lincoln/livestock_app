use std::sync::Arc;
use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    response::IntoResponse,
    Json,
};
use serde::Deserialize;
use uuid::Uuid;

use crate::models::{CreateLotRequest, LivestockBreed, LivestockLot, PastoralCounty};
use crate::state::AppState;

#[derive(Debug, Deserialize)]
pub struct LotFilterParams {
    pub county: Option<String>,
    pub breed: Option<String>,
    pub search: Option<String>,
}

pub async fn list_lots(
    State(state): State<Arc<AppState>>,
    Query(params): Query<LotFilterParams>,
) -> impl IntoResponse {
    let lots_map = state.lots.read();
    let mut lots: Vec<LivestockLot> = lots_map.values().cloned().collect();

    // Sort by created_at desc
    lots.sort_by(|a, b| b.created_at.cmp(&a.created_at));

    // Filter by county
    if let Some(county_str) = params.county {
        let county_lower = county_str.to_lowercase();
        lots.retain(|l| {
            let lot_county_name = match l.county {
                PastoralCounty::Garissa => "garissa",
                PastoralCounty::Wajir => "wajir",
                PastoralCounty::Mandera => "mandera",
                PastoralCounty::Marsabit => "marsabit",
                PastoralCounty::Isiolo => "isiolo",
                PastoralCounty::Turkana => "turkana",
                PastoralCounty::Samburu => "samburu",
                PastoralCounty::MoyaleBorder => "moyale",
            };
            lot_county_name.contains(&county_lower)
        });
    }

    // Filter by breed
    if let Some(breed_str) = params.breed {
        let breed_lower = breed_str.to_lowercase();
        lots.retain(|l| {
            let lot_breed_name = match l.breed {
                LivestockBreed::BoranBull => "boran bull",
                LivestockBreed::BoranHeifer => "boran heifer",
                LivestockBreed::GallaGoat => "galla goat",
                LivestockBreed::SomaliBlackheadSheep => "sheep",
                LivestockBreed::TurkanaZebu => "zebu",
                LivestockBreed::DromedaryCamel => "camel",
                LivestockBreed::SahiwalCross => "sahiwal",
            };
            lot_breed_name.contains(&breed_lower)
        });
    }

    // Filter by search keyword
    if let Some(query) = params.search {
        let q = query.to_lowercase();
        lots.retain(|l| {
            l.title.to_lowercase().contains(&q)
                || l.rangeland_ward.to_lowercase().contains(&q)
                || l.seller_name.to_lowercase().contains(&q)
        });
    }

    Json(lots)
}

pub async fn get_lot(
    State(state): State<Arc<AppState>>,
    Path(id): Path<Uuid>,
) -> Result<Json<LivestockLot>, (StatusCode, String)> {
    let lots = state.lots.read();
    let lot = lots.get(&id).ok_or_else(|| {
        (StatusCode::NOT_FOUND, format!("Livestock lot {} not found", id))
    })?;
    Ok(Json(lot.clone()))
}

pub async fn create_lot(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<CreateLotRequest>,
) -> impl IntoResponse {
    let created = state.create_lot(payload);
    (StatusCode::CREATED, Json(created))
}
