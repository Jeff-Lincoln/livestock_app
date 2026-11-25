/**
 * LiveStock NK - Rust Core API Client
 * Connects Expo React Native to the high-performance Axum/Tokio Rust Backend
 */

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';
export const WS_BASE_URL = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080';

export interface LivestockLot {
  id: string;
  tag_rfid: string;
  title: string;
  breed: 'BoranBull' | 'BoranHeifer' | 'GallaGoat' | 'SomaliBlackheadSheep' | 'TurkanaZebu' | 'DromedaryCamel' | 'SahiwalCross';
  county: 'Garissa' | 'Wajir' | 'Mandera' | 'Marsabit' | 'Isiolo' | 'Turkana' | 'Samburu' | 'MoyaleBorder';
  rangeland_ward: string;
  seller_name: string;
  seller_phone: string;
  community_group: string;
  weight_kg: number;
  age_months: number;
  body_condition_score: number;
  is_vaccinated: boolean;
  veterinary_certificate_id?: string;
  reserve_price_kes: number;
  buy_now_price_kes?: number;
  current_highest_bid_kes: number;
  highest_bidder_id?: string;
  bid_count: number;
  auction_ends_at: string;
  status: 'Draft' | 'ActiveAuction' | 'BuyNowOnly' | 'Sold' | 'EscrowPending' | 'DeliveredAndPaid' | 'Cancelled';
  image_urls: string[];
  ndvi_vegetation_index: number;
  fair_market_appraisal_kes: number;
  created_at: string;
}

export interface PlaceBidPayload {
  bidder_id: string;
  bidder_name: string;
  bidder_phone: string;
  amount_kes: number;
}

export interface ValuationEstimateRequest {
  breed: string;
  county: string;
  weight_kg: number;
  body_condition_score: number;
  age_months: number;
  is_vaccinated: boolean;
}

export interface ValuationEstimateResponse {
  estimated_carcass_weight_kg: number;
  dressing_percentage: number;
  base_beef_price_per_kg_kes: number;
  drought_resilience_factor: number;
  fair_market_value_kes: number;
  recommended_reserve_kes: number;
  recommended_buy_now_kes: number;
  market_insights: string;
}

export interface MpesaEscrowRequest {
  lot_id: string;
  buyer_phone: string;
  buyer_name: string;
  amount_kes: number;
}

export const livestockApi = {
  // Fetch all lots with optional filters
  async getLots(params?: { county?: string; breed?: string; search?: string }): Promise<LivestockLot[]> {
    try {
      const query = new URLSearchParams();
      if (params?.county) query.append('county', params.county);
      if (params?.breed) query.append('breed', params.breed);
      if (params?.search) query.append('search', params.search);

      const res = await fetch(`${API_BASE_URL}/api/v1/lots?${query.toString()}`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (e) {
      console.warn('Backend unavailable, using initial mock data:', e);
      return getFallbackLots();
    }
  },

  // Get single lot
  async getLot(id: string): Promise<LivestockLot | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/lots/${id}`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch (e) {
      console.warn(`Failed to fetch lot ${id}:`, e);
      return null;
    }
  },

  // Place a real-time bid
  async placeBid(lotId: string, payload: PlaceBidPayload) {
    const res = await fetch(`${API_BASE_URL}/api/v1/lots/${lotId}/bids`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || 'Failed to place bid');
    }
    return await res.json();
  },

  // Get algorithmic drought & carcass valuation from Rust
  async getValuationEstimate(req: ValuationEstimateRequest): Promise<ValuationEstimateResponse> {
    const res = await fetch(`${API_BASE_URL}/api/v1/valuation/estimate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) {
      throw new Error('Failed to compute valuation');
    }
    return await res.json();
  },

  // Safaricom M-Pesa STK Push Escrow
  async initiateMpesaEscrow(req: MpesaEscrowRequest) {
    const res = await fetch(`${API_BASE_URL}/api/v1/escrow/mpesa-stk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error('STK push failed');
    return await res.json();
  },

  // WebSocket live auction connection
  subscribeToLiveAuction(onEvent: (event: any) => void): () => void {
    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(`${WS_BASE_URL}/api/v1/ws/auction`);
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onEvent(data);
        } catch (err) {
          console.error('Error parsing auction WS event:', err);
        }
      };
      ws.onerror = (e) => console.log('Auction WS connection error:', e);
    } catch (err) {
      console.log('WS init failed:', err);
    }

    return () => {
      if (ws) ws.close();
    };
  },
};

// Resilient fallback lots for offline or demo presentation
function getFallbackLots(): LivestockLot[] {
  return [
    {
      id: 'lot-01-moyale',
      tag_rfid: 'LITS-KE-MB-9021',
      title: 'Moyale Prime Boran Breeding Bull (Heavy Beef Carcass)',
      breed: 'BoranBull',
      county: 'MoyaleBorder',
      rangeland_ward: 'Sololo Rangelands',
      seller_name: 'Abdi Hassan Mohammed',
      seller_phone: '+254711234567',
      community_group: 'Moyale Pastoralist Cooperative',
      weight_kg: 540.0,
      age_months: 42,
      body_condition_score: 4,
      is_vaccinated: true,
      veterinary_certificate_id: 'VET-MARS-2026-081',
      reserve_price_kes: 165000,
      buy_now_price_kes: 210000,
      current_highest_bid_kes: 178000,
      highest_bidder_id: 'buyer_nrb_meat_co',
      bid_count: 7,
      auction_ends_at: new Date(Date.now() + 14 * 3600 * 1000).toISOString(),
      status: 'ActiveAuction',
      image_urls: [
        'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
      ],
      ndvi_vegetation_index: 0.62,
      fair_market_appraisal_kes: 182000,
      created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    },
    {
      id: 'lot-02-garissa',
      tag_rfid: 'LITS-KE-GR-3310',
      title: 'Garissa Galla Bucks Batch (White Queen Arid Breed)',
      breed: 'GallaGoat',
      county: 'Garissa',
      rangeland_ward: 'Sankuri Ward',
      seller_name: 'Farah Adan Bare',
      seller_phone: '+254722987654',
      community_group: 'Garissa Livestock Keepers Union',
      weight_kg: 68.0,
      age_months: 24,
      body_condition_score: 4,
      is_vaccinated: true,
      veterinary_certificate_id: 'VET-GSA-2026-441',
      reserve_price_kes: 22000,
      buy_now_price_kes: 27500,
      current_highest_bid_kes: 24500,
      highest_bidder_id: 'buyer_somali_butchery',
      bid_count: 5,
      auction_ends_at: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      status: 'ActiveAuction',
      image_urls: [
        'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80',
      ],
      ndvi_vegetation_index: 0.45,
      fair_market_appraisal_kes: 25000,
      created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    },
    {
      id: 'lot-03-wajir',
      tag_rfid: 'LITS-KE-WJ-7718',
      title: 'Wajir 5-Year Desert Camel (High Muscle & Lean Beef Yield)',
      breed: 'DromedaryCamel',
      county: 'Wajir',
      rangeland_ward: 'Habaswein Rangeland',
      seller_name: 'Aden Sheikh Osman',
      seller_phone: '+254733445566',
      community_group: 'Wajir Pastoralist Livestock Association',
      weight_kg: 480.0,
      age_months: 60,
      body_condition_score: 3,
      is_vaccinated: true,
      veterinary_certificate_id: 'VET-WJR-2026-902',
      reserve_price_kes: 135000,
      buy_now_price_kes: 170000,
      current_highest_bid_kes: 142000,
      highest_bidder_id: 'buyer_eastleigh_abattoir',
      bid_count: 3,
      auction_ends_at: new Date(Date.now() + 22 * 3600 * 1000).toISOString(),
      status: 'ActiveAuction',
      image_urls: [
        'https://images.unsplash.com/photo-1565118531796-763e5082d113?auto=format&fit=crop&w=800&q=80',
      ],
      ndvi_vegetation_index: 0.38,
      fair_market_appraisal_kes: 148000,
      created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    },
    {
      id: 'lot-04-turkana',
      tag_rfid: 'LITS-KE-TR-1049',
      title: 'Turkana Arid Zebu Steer (Heat Resilient Pasture Raised)',
      breed: 'TurkanaZebu',
      county: 'Turkana',
      rangeland_ward: 'Lodwar West Pastures',
      seller_name: 'Ekidor Lokales',
      seller_phone: '+254700112233',
      community_group: 'Turkana Pastoralist Network',
      weight_kg: 360.0,
      age_months: 36,
      body_condition_score: 3,
      is_vaccinated: true,
      veterinary_certificate_id: 'VET-TUR-2026-119',
      reserve_price_kes: 75000,
      buy_now_price_kes: 95000,
      current_highest_bid_kes: 82000,
      highest_bidder_id: 'buyer_eldoret_processors',
      bid_count: 4,
      auction_ends_at: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
      status: 'ActiveAuction',
      image_urls: [
        'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
      ],
      ndvi_vegetation_index: 0.42,
      fair_market_appraisal_kes: 84500,
      created_at: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
    },
    {
      id: 'lot-05-mandera',
      tag_rfid: 'LITS-KE-MN-5501',
      title: 'Mandera Blackhead Persian Sheep Batch (Export Standard Mutton)',
      breed: 'SomaliBlackheadSheep',
      county: 'Mandera',
      rangeland_ward: 'Rhamu Border Zone',
      seller_name: 'Khadar Nuur Ibrahim',
      seller_phone: '+254799887766',
      community_group: 'Mandera Cross-Border Traders',
      weight_kg: 45.0,
      age_months: 18,
      body_condition_score: 5,
      is_vaccinated: true,
      veterinary_certificate_id: 'VET-MND-2026-788',
      reserve_price_kes: 16000,
      buy_now_price_kes: 21000,
      current_highest_bid_kes: 18500,
      highest_bidder_id: 'buyer_gulf_exporter',
      bid_count: 8,
      auction_ends_at: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
      status: 'ActiveAuction',
      image_urls: [
        'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80',
      ],
      ndvi_vegetation_index: 0.51,
      fair_market_appraisal_kes: 19200,
      created_at: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
    },
  ];
}
