use crate::models::{LivestockBreed, PastoralCounty, ValuationEstimateRequest, ValuationEstimateResponse};

pub struct ValuationEngine;

impl ValuationEngine {
    /// Evaluates Northern Kenya beef and livestock fair market valuation
    /// Based on Arid & Semi-Arid Land (ASAL) 2026 livestock market metrics:
    /// - Liveweight & dressing carcass yield
    /// - Breed-specific meat characteristics
    /// - Regional vegetation & drought stress factors (NDVI index)
    /// - Veterinary compliance premium
    pub fn calculate_valuation(req: &ValuationEstimateRequest) -> ValuationEstimateResponse {
        // Base dressing percentage (% of live weight that converts to dressed beef/meat)
        let dressing_percentage = match req.breed {
            LivestockBreed::BoranBull => 0.58,              // Exceptional carcass conversion
            LivestockBreed::BoranHeifer => 0.55,
            LivestockBreed::GallaGoat => 0.50,              // Lean desert goat meat
            LivestockBreed::SomaliBlackheadSheep => 0.48,   // Prized fat-tail mutton
            LivestockBreed::TurkanaZebu => 0.52,            // Hardy arid zebu
            LivestockBreed::DromedaryCamel => 0.54,         // High-protein lean camel beef
            LivestockBreed::SahiwalCross => 0.56,
        };

        let estimated_carcass_weight_kg = req.weight_kg * dressing_percentage;

        // Base 2026 market price per kg carcass meat in Kenya (KES)
        // Kenya Meat Commission (KMC) & Nairobi/Mombasa export quality benchmarks
        let base_carcass_price_per_kg = match req.breed {
            LivestockBreed::BoranBull => 580.0,
            LivestockBreed::BoranHeifer => 550.0,
            LivestockBreed::GallaGoat => 680.0, // High demand in Somali & Swahili cuisine
            LivestockBreed::SomaliBlackheadSheep => 700.0,
            LivestockBreed::TurkanaZebu => 520.0,
            LivestockBreed::DromedaryCamel => 620.0,
            LivestockBreed::SahiwalCross => 560.0,
        };

        // Body condition score multiplier (1 to 5 scale standard in livestock markets)
        // 1: Poor/Emaciated (-25%)
        // 2: Thin (-10%)
        // 3: Moderate (1.0x baseline)
        // 4: Good/Prime (+15%)
        // 5: Fattened Feedlot Quality (+25%)
        let bcs_factor = match req.body_condition_score {
            1 => 0.75,
            2 => 0.90,
            3 => 1.00,
            4 => 1.15,
            _ => 1.25,
        };

        // Regional drought resilience and transit distance factor
        let (drought_factor, regional_note) = match req.county {
            PastoralCounty::Garissa => (1.05, "Garissa central market - high liquidity and immediate abattoir transit access."),
            PastoralCounty::Isiolo => (1.08, "Isiolo livestock staging hub - direct access to central abattoirs and feedlots."),
            PastoralCounty::MoyaleBorder => (1.02, "Moyale cross-border trade corridor - high volume Boran cattle influx."),
            PastoralCounty::Marsabit => (0.98, "Marsabit rangeland - premium Boran genetics, transit cost factored."),
            PastoralCounty::Wajir => (0.97, "Wajir rangeland - excellent camel and Galla goat supply."),
            PastoralCounty::Mandera => (0.95, "Mandera border region - high drought resilience, longer transit route."),
            PastoralCounty::Turkana => (0.96, "Turkana basin - resilient indigenous Zebu cattle and sheep."),
            PastoralCounty::Samburu => (1.00, "Samburu plateau - balanced grazing conditions."),
        };

        // Veterinary & LITS ear-tag compliance bonus (+8% premium for traceability & export clearance)
        let vet_bonus = if req.is_vaccinated { 1.08 } else { 0.95 };

        let calculated_value = (estimated_carcass_weight_kg as f64)
            * (base_carcass_price_per_kg as f64)
            * (bcs_factor as f64)
            * (drought_factor as f64)
            * (vet_bonus as f64);

        let fair_market_value_kes = (calculated_value / 100.0).round() as u64 * 100;
        let recommended_reserve_kes = ((fair_market_value_kes as f64) * 0.90 / 500.0).round() as u64 * 500;
        let recommended_buy_now_kes = ((fair_market_value_kes as f64) * 1.15 / 500.0).round() as u64 * 500;

        let market_insights = format!(
            "Appraisal: {} kg liveweight yields ~{:.1} kg dressed meat ({:.0}% dressing). {}. Body Condition Score {}/5 applied.",
            req.weight_kg, estimated_carcass_weight_kg, dressing_percentage * 100.0, regional_note, req.body_condition_score
        );

        ValuationEstimateResponse {
            estimated_carcass_weight_kg,
            dressing_percentage,
            base_beef_price_per_kg_kes: base_carcass_price_per_kg,
            drought_resilience_factor: drought_factor,
            fair_market_value_kes,
            recommended_reserve_kes,
            recommended_buy_now_kes,
            market_insights,
        }
    }
}
