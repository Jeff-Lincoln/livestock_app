use std::collections::HashMap;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use chrono::{Duration, Utc};
use parking_lot::RwLock;
use tokio::sync::broadcast;
use uuid::Uuid;

use crate::models::{
    Bid, CreateLotRequest, LivestockBreed, LivestockLot, LotStatus,
    PastoralCounty, PlaceBidRequest, ValuationEstimateRequest,
};
use crate::valuation::ValuationEngine;

#[allow(dead_code)]
#[derive(Clone, Debug, serde::Serialize)]
pub enum AuctionBroadcastEvent {
    NewBidPlaced(Bid),
    AuctionTimeExtended { lot_id: Uuid, new_end_time: chrono::DateTime<Utc> },
    AuctionClosed { lot_id: Uuid, winner_id: Option<String>, winning_amount_kes: u64 },
}

pub struct AppState {
    pub lots: RwLock<HashMap<Uuid, LivestockLot>>,
    pub bids: RwLock<HashMap<Uuid, Vec<Bid>>>,
    pub escrows: RwLock<HashMap<Uuid, EscrowContract>>,
    pub bid_seq_counter: AtomicU64,
    pub auction_broadcaster: broadcast::Sender<AuctionBroadcastEvent>,
}

impl AppState {
    pub fn new() -> Arc<Self> {
        let (tx, _rx) = broadcast::channel(1024);
        let state = Arc::new(Self {
            lots: RwLock::new(HashMap::new()),
            bids: RwLock::new(HashMap::new()),
            escrows: RwLock::new(HashMap::new()),
            bid_seq_counter: AtomicU64::new(1000),
            auction_broadcaster: tx,
        });

        // Seed realistic Northern Kenya pastoralist livestock lots
        state.seed_initial_data();
        state
    }

    pub fn seed_initial_data(&self) {
        let now = Utc::now();

        // 1. Prime Boran Bull in Moyale / Marsabit
        let lot1_id = Uuid::new_v4();
        let lot1 = LivestockLot {
            id: lot1_id,
            tag_rfid: "LITS-KE-MB-9021".to_string(),
            title: "Moyale Prime Boran Breeding Bull (Heavy Beef Carcass)".to_string(),
            breed: LivestockBreed::BoranBull,
            county: PastoralCounty::MoyaleBorder,
            rangeland_ward: "Sololo Rangelands".to_string(),
            seller_name: "Abdi Hassan Mohammed".to_string(),
            seller_phone: "+254711234567".to_string(),
            community_group: "Moyale Pastoralist Cooperative".to_string(),
            weight_kg: 540.0,
            age_months: 42,
            body_condition_score: 4,
            is_vaccinated: true,
            veterinary_certificate_id: Some("VET-MARS-2026-081".to_string()),
            reserve_price_kes: 165_000,
            buy_now_price_kes: Some(210_000),
            current_highest_bid_kes: 178_000,
            highest_bidder_id: Some("buyer_nrb_meat_co".to_string()),
            bid_count: 7,
            auction_ends_at: now + Duration::hours(14),
            status: LotStatus::ActiveAuction,
            image_urls: vec![
                "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80".to_string(),
                "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80".to_string(),
            ],
            ndvi_vegetation_index: 0.62,
            fair_market_appraisal_kes: 182_000,
            created_at: now - Duration::hours(6),
        };

        // 2. High-Yield Galla Goats Batch in Garissa
        let lot2_id = Uuid::new_v4();
        let lot2 = LivestockLot {
            id: lot2_id,
            tag_rfid: "LITS-KE-GR-3310".to_string(),
            title: "Garissa Galla Bucks Batch (White Queen Arid Breed)".to_string(),
            breed: LivestockBreed::GallaGoat,
            county: PastoralCounty::Garissa,
            rangeland_ward: "Sankuri Ward".to_string(),
            seller_name: "Farah Adan Bare".to_string(),
            seller_phone: "+254722987654".to_string(),
            community_group: "Garissa Livestock Keepers Union".to_string(),
            weight_kg: 68.0,
            age_months: 24,
            body_condition_score: 4,
            is_vaccinated: true,
            veterinary_certificate_id: Some("VET-GSA-2026-441".to_string()),
            reserve_price_kes: 22_000,
            buy_now_price_kes: Some(27_500),
            current_highest_bid_kes: 24_500,
            highest_bidder_id: Some("buyer_somali_butchery".to_string()),
            bid_count: 5,
            auction_ends_at: now + Duration::hours(8),
            status: LotStatus::ActiveAuction,
            image_urls: vec![
                "https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80".to_string(),
            ],
            ndvi_vegetation_index: 0.45,
            fair_market_appraisal_kes: 25_000,
            created_at: now - Duration::hours(12),
        };

        // 3. Drought-Hardy Rendille/Somali Dromedary Camel in Wajir
        let lot3_id = Uuid::new_v4();
        let lot3 = LivestockLot {
            id: lot3_id,
            tag_rfid: "LITS-KE-WJ-7718".to_string(),
            title: "Wajir 5-Year Desert Camel (High Muscle & Lean Beef Yield)".to_string(),
            breed: LivestockBreed::DromedaryCamel,
            county: PastoralCounty::Wajir,
            rangeland_ward: "Habaswein Rangeland".to_string(),
            seller_name: "Aden Sheikh Osman".to_string(),
            seller_phone: "+254733445566".to_string(),
            community_group: "Wajir Pastoralist Livestock Association".to_string(),
            weight_kg: 480.0,
            age_months: 60,
            body_condition_score: 3,
            is_vaccinated: true,
            veterinary_certificate_id: Some("VET-WJR-2026-902".to_string()),
            reserve_price_kes: 135_000,
            buy_now_price_kes: Some(170_000),
            current_highest_bid_kes: 142_000,
            highest_bidder_id: Some("buyer_eastleigh_abattoir".to_string()),
            bid_count: 3,
            auction_ends_at: now + Duration::hours(22),
            status: LotStatus::ActiveAuction,
            image_urls: vec![
                "https://images.unsplash.com/photo-1565118531796-763e5082d113?auto=format&fit=crop&w=800&q=80".to_string(),
            ],
            ndvi_vegetation_index: 0.38,
            fair_market_appraisal_kes: 148_000,
            created_at: now - Duration::hours(4),
        };

        // 4. Turkana Indigenous Zebu Steer in Lodwar
        let lot4_id = Uuid::new_v4();
        let lot4 = LivestockLot {
            id: lot4_id,
            tag_rfid: "LITS-KE-TR-1049".to_string(),
            title: "Turkana Arid Zebu Steer (Heat Resilient Pasture Raised)".to_string(),
            breed: LivestockBreed::TurkanaZebu,
            county: PastoralCounty::Turkana,
            rangeland_ward: "Lodwar West Pastures".to_string(),
            seller_name: "Ekidor Lokales".to_string(),
            seller_phone: "+254700112233".to_string(),
            community_group: "Turkana Pastoralist Network".to_string(),
            weight_kg: 360.0,
            age_months: 36,
            body_condition_score: 3,
            is_vaccinated: true,
            veterinary_certificate_id: Some("VET-TUR-2026-119".to_string()),
            reserve_price_kes: 75_000,
            buy_now_price_kes: Some(95_000),
            current_highest_bid_kes: 82_000,
            highest_bidder_id: Some("buyer_eldoret_processors".to_string()),
            bid_count: 4,
            auction_ends_at: now + Duration::hours(18),
            status: LotStatus::ActiveAuction,
            image_urls: vec![
                "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80".to_string(),
            ],
            ndvi_vegetation_index: 0.42,
            fair_market_appraisal_kes: 84_500,
            created_at: now - Duration::hours(16),
        };

        // 5. Somali Blackhead Persian Fat-Tailed Sheep in Mandera
        let lot5_id = Uuid::new_v4();
        let lot5 = LivestockLot {
            id: lot5_id,
            tag_rfid: "LITS-KE-MN-5501".to_string(),
            title: "Mandera Blackhead Persian Sheep Batch (Export Standard Mutton)".to_string(),
            breed: LivestockBreed::SomaliBlackheadSheep,
            county: PastoralCounty::Mandera,
            rangeland_ward: "Rhamu Border Zone".to_string(),
            seller_name: "Khadar Nuur Ibrahim".to_string(),
            seller_phone: "+254799887766".to_string(),
            community_group: "Mandera Cross-Border Traders".to_string(),
            weight_kg: 45.0,
            age_months: 18,
            body_condition_score: 5,
            is_vaccinated: true,
            veterinary_certificate_id: Some("VET-MND-2026-788".to_string()),
            reserve_price_kes: 16_000,
            buy_now_price_kes: Some(21_000),
            current_highest_bid_kes: 18_500,
            highest_bidder_id: Some("buyer_gulf_exporter".to_string()),
            bid_count: 8,
            auction_ends_at: now + Duration::hours(6),
            status: LotStatus::ActiveAuction,
            image_urls: vec![
                "https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80".to_string(),
            ],
            ndvi_vegetation_index: 0.51,
            fair_market_appraisal_kes: 19_200,
            created_at: now - Duration::hours(20),
        };

        let mut lots = self.lots.write();
        lots.insert(lot1_id, lot1);
        lots.insert(lot2_id, lot2);
        lots.insert(lot3_id, lot3);
        lots.insert(lot4_id, lot4);
        lots.insert(lot5_id, lot5);
    }

    pub fn place_bid(&self, lot_id: Uuid, req: PlaceBidRequest) -> Result<Bid, String> {
        let mut lots = self.lots.write();
        let lot = lots.get_mut(&lot_id).ok_or_else(|| "Livestock lot not found".to_string())?;

        if lot.status != LotStatus::ActiveAuction {
            return Err("Auction is not actively accepting bids".to_string());
        }

        if Utc::now() > lot.auction_ends_at {
            lot.status = LotStatus::Sold;
            return Err("Auction has already closed".to_string());
        }

        // Min increment: 500 KES
        let min_required = if lot.current_highest_bid_kes == 0 {
            lot.reserve_price_kes
        } else {
            lot.current_highest_bid_kes + 500
        };

        if req.amount_kes < min_required {
            return Err(format!(
                "Bid amount {} KES is below the minimum required bid of {} KES",
                req.amount_kes, min_required
            ));
        }

        let seq = self.bid_seq_counter.fetch_add(1, Ordering::SeqCst);
        let bid = Bid {
            id: Uuid::new_v4(),
            lot_id,
            bidder_id: req.bidder_id.clone(),
            bidder_name: req.bidder_name,
            bidder_phone: req.bidder_phone,
            amount_kes: req.amount_kes,
            sequence_number: seq,
            placed_at: Utc::now(),
        };

        lot.current_highest_bid_kes = req.amount_kes;
        lot.highest_bidder_id = Some(req.bidder_id);
        lot.bid_count += 1;

        // Anti-sniping rule: if bid placed in last 3 minutes, extend auction by 5 minutes
        if lot.auction_ends_at - Utc::now() < Duration::minutes(3) {
            lot.auction_ends_at = Utc::now() + Duration::minutes(5);
            let _ = self.auction_broadcaster.send(AuctionBroadcastEvent::AuctionTimeExtended {
                lot_id,
                new_end_time: lot.auction_ends_at,
            });
        }

        // Save bid
        let mut bids = self.bids.write();
        bids.entry(lot_id).or_default().push(bid.clone());

        // Broadcast to WebSocket clients
        let _ = self.auction_broadcaster.send(AuctionBroadcastEvent::NewBidPlaced(bid.clone()));

        Ok(bid)
    }

    pub fn create_lot(&self, req: CreateLotRequest) -> LivestockLot {
        let id = Uuid::new_v4();
        let now = Utc::now();
        let duration = req.auction_duration_hours.unwrap_or(24);

        let valuation_req = ValuationEstimateRequest {
            breed: req.breed.clone(),
            county: req.county.clone(),
            weight_kg: req.weight_kg,
            body_condition_score: req.body_condition_score,
            age_months: req.age_months,
            is_vaccinated: req.is_vaccinated,
        };
        let valuation = ValuationEngine::calculate_valuation(&valuation_req);

        let tag_rfid = req.tag_rfid.unwrap_or_else(|| {
            format!("LITS-KE-{:04}", (id.as_u128() % 10000))
        });

        let lot = LivestockLot {
            id,
            tag_rfid,
            title: req.title,
            breed: req.breed,
            county: req.county,
            rangeland_ward: req.rangeland_ward,
            seller_name: req.seller_name,
            seller_phone: req.seller_phone,
            community_group: req.community_group,
            weight_kg: req.weight_kg,
            age_months: req.age_months,
            body_condition_score: req.body_condition_score,
            is_vaccinated: req.is_vaccinated,
            veterinary_certificate_id: Some("VET-NK-PENDING".to_string()),
            reserve_price_kes: req.reserve_price_kes,
            buy_now_price_kes: req.buy_now_price_kes,
            current_highest_bid_kes: 0,
            highest_bidder_id: None,
            bid_count: 0,
            auction_ends_at: now + Duration::hours(duration as i64),
            status: LotStatus::ActiveAuction,
            image_urls: req.image_urls,
            ndvi_vegetation_index: 0.50,
            fair_market_appraisal_kes: valuation.fair_market_value_kes,
            created_at: now,
        };

        let mut lots = self.lots.write();
        lots.insert(id, lot.clone());
        lot
    }
}
