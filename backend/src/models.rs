use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub enum LivestockBreed {
    BoranBull,
    BoranHeifer,
    GallaGoat,
    SomaliBlackheadSheep,
    TurkanaZebu,
    DromedaryCamel,
    SahiwalCross,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub enum PastoralCounty {
    Garissa,
    Wajir,
    Mandera,
    Marsabit,
    Isiolo,
    Turkana,
    Samburu,
    MoyaleBorder,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub enum LotStatus {
    Draft,
    ActiveAuction,
    BuyNowOnly,
    Sold,
    EscrowPending,
    DeliveredAndPaid,
    Cancelled,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LivestockLot {
    pub id: Uuid,
    pub tag_rfid: String,
    pub title: String,
    pub breed: LivestockBreed,
    pub county: PastoralCounty,
    pub rangeland_ward: String,
    pub seller_name: String,
    pub seller_phone: String,
    pub community_group: String,
    pub weight_kg: f32,
    pub age_months: u32,
    pub body_condition_score: u8, // 1 (emaciated) to 5 (prime fattened beef)
    pub is_vaccinated: bool,
    pub veterinary_certificate_id: Option<String>,
    pub reserve_price_kes: u64,
    pub buy_now_price_kes: Option<u64>,
    pub current_highest_bid_kes: u64,
    pub highest_bidder_id: Option<String>,
    pub bid_count: u32,
    pub auction_ends_at: DateTime<Utc>,
    pub status: LotStatus,
    pub image_urls: Vec<String>,
    pub ndvi_vegetation_index: f32, // 0.0 (extreme desert drought) to 1.0 (lush forage)
    pub fair_market_appraisal_kes: u64,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Bid {
    pub id: Uuid,
    pub lot_id: Uuid,
    pub bidder_id: String,
    pub bidder_name: String,
    pub bidder_phone: String,
    pub amount_kes: u64,
    pub sequence_number: u64,
    pub placed_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlaceBidRequest {
    pub bidder_id: String,
    pub bidder_name: String,
    pub bidder_phone: String,
    pub amount_kes: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CreateLotRequest {
    pub title: String,
    pub breed: LivestockBreed,
    pub county: PastoralCounty,
    pub rangeland_ward: String,
    pub seller_name: String,
    pub seller_phone: String,
    pub community_group: String,
    pub weight_kg: f32,
    pub age_months: u32,
    pub body_condition_score: u8,
    pub is_vaccinated: bool,
    pub tag_rfid: Option<String>,
    pub reserve_price_kes: u64,
    pub buy_now_price_kes: Option<u64>,
    pub auction_duration_hours: Option<u32>,
    pub image_urls: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EscrowContract {
    pub id: Uuid,
    pub lot_id: Uuid,
    pub buyer_id: String,
    pub buyer_name: String,
    pub buyer_phone: String,
    pub seller_id: String,
    pub seller_phone: String,
    pub agreed_amount_kes: u64,
    pub mpesa_checkout_request_id: String,
    pub status: EscrowStatus,
    pub created_at: DateTime<Utc>,
    pub funded_at: Option<DateTime<Utc>>,
    pub released_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub enum EscrowStatus {
    Initiated,
    HeldInEscrow,
    ReleasedToPastoralist,
    RefundedToBuyer,
    Disputed,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ValuationEstimateRequest {
    pub breed: LivestockBreed,
    pub county: PastoralCounty,
    pub weight_kg: f32,
    pub body_condition_score: u8,
    pub age_months: u32,
    pub is_vaccinated: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ValuationEstimateResponse {
    pub estimated_carcass_weight_kg: f32,
    pub dressing_percentage: f32,
    pub base_beef_price_per_kg_kes: f32,
    pub drought_resilience_factor: f32,
    pub fair_market_value_kes: u64,
    pub recommended_reserve_kes: u64,
    pub recommended_buy_now_kes: u64,
    pub market_insights: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OfflineSyncBatch {
    pub client_device_id: String,
    pub sync_timestamp: DateTime<Utc>,
    pub created_lots: Vec<CreateLotRequest>,
    pub queued_bids: Vec<PlaceBidRequestLotItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlaceBidRequestLotItem {
    pub lot_id: Uuid,
    pub bid: PlaceBidRequest,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OfflineSyncResponse {
    pub synchronized_lots_count: usize,
    pub synchronized_bids_count: usize,
    pub server_time: DateTime<Utc>,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MpesaStkPushRequest {
    pub lot_id: Uuid,
    pub buyer_phone: String,
    pub buyer_name: String,
    pub amount_kes: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MpesaStkPushResponse {
    pub checkout_request_id: String,
    pub merchant_request_id: String,
    pub response_code: String,
    pub customer_message: String,
    pub escrow_contract_id: Uuid,
}
