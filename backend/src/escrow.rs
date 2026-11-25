use std::sync::Arc;
use chrono::Utc;
use uuid::Uuid;

use crate::models::{
    EscrowContract, EscrowStatus, MpesaStkPushRequest, MpesaStkPushResponse,
};
use crate::state::AppState;

pub struct EscrowManager;

impl EscrowManager {
    /// Simulates initiating Safaricom M-Pesa Daraja STK Push (Lipa na M-Pesa Online)
    /// for escrow funding of a livestock auction lot.
    pub fn initiate_mpesa_stk_push(
        state: &Arc<AppState>,
        req: MpesaStkPushRequest,
    ) -> Result<MpesaStkPushResponse, String> {
        let lots = state.lots.read();
        let lot = lots.get(&req.lot_id).ok_or_else(|| "Livestock lot not found".to_string())?;

        let contract_id = Uuid::new_v4();
        let checkout_id = format!("ws_CO_25112026_{}", Uuid::new_v4().simple());
        let merchant_id = format!("MRCH_{}", Uuid::new_v4().simple());

        let contract = EscrowContract {
            id: contract_id,
            lot_id: req.lot_id,
            buyer_id: req.buyer_name.clone(),
            buyer_name: req.buyer_name,
            buyer_phone: req.buyer_phone.clone(),
            seller_id: lot.seller_name.clone(),
            seller_phone: lot.seller_phone.clone(),
            agreed_amount_kes: req.amount_kes,
            mpesa_checkout_request_id: checkout_id.clone(),
            status: EscrowStatus::HeldInEscrow,
            created_at: Utc::now(),
            funded_at: Some(Utc::now()),
            released_at: None,
        };

        let mut escrows = state.escrows.write();
        escrows.insert(contract_id, contract);

        Ok(MpesaStkPushResponse {
            checkout_request_id: checkout_id,
            merchant_request_id: merchant_id,
            response_code: "0".to_string(),
            customer_message: format!(
                "Success: STK push sent to {}. KES {} is held securely in LiveStock NK Escrow.",
                req.buyer_phone, req.amount_kes
            ),
            escrow_contract_id: contract_id,
        })
    }

    /// Releases escrowed funds to the pastoralist after physical handoff and ear-tag verification
    pub fn release_escrow_to_pastoralist(
        state: &Arc<AppState>,
        contract_id: Uuid,
    ) -> Result<EscrowContract, String> {
        let mut escrows = state.escrows.write();
        let contract = escrows
            .get_mut(&contract_id)
            .ok_or_else(|| "Escrow contract not found".to_string())?;

        if contract.status != EscrowStatus::HeldInEscrow {
            return Err("Escrow contract is not in HeldInEscrow status".to_string());
        }

        contract.status = EscrowStatus::ReleasedToPastoralist;
        contract.released_at = Some(Utc::now());

        // Update lot status to DeliveredAndPaid
        let mut lots = state.lots.write();
        if let Some(lot) = lots.get_mut(&contract.lot_id) {
            lot.status = crate::models::LotStatus::DeliveredAndPaid;
        }

        Ok(contract.clone())
    }
}
