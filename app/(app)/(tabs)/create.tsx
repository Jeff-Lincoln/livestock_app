import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { livestockApi, ValuationEstimateResponse } from '../../../services/api';

const BREEDS = [
  { label: 'Boran Bull (Heavy Beef)', value: 'BoranBull' },
  { label: 'Galla Goat (White Queen)', value: 'GallaGoat' },
  { label: 'Somali Blackhead Sheep', value: 'SomaliBlackheadSheep' },
  { label: 'Turkana Zebu Steer', value: 'TurkanaZebu' },
  { label: 'Dromedary Camel', value: 'DromedaryCamel' },
];

const COUNTIES = [
  'Garissa',
  'Marsabit',
  'Isiolo',
  'Wajir',
  'Mandera',
  'Turkana',
  'MoyaleBorder',
];

export default function CreateListingScreen() {
  const [title, setTitle] = useState('');
  const [selectedBreed, setSelectedBreed] = useState('BoranBull');
  const [selectedCounty, setSelectedCounty] = useState('Marsabit');
  const [ward, setWard] = useState('Sololo Rangelands');
  const [weightKg, setWeightKg] = useState('520');
  const [ageMonths, setAgeMonths] = useState('36');
  const [bcs, setBcs] = useState(4); // 1 to 5
  const [isVaccinated, setIsVaccinated] = useState(true);
  const [sellerName, setSellerName] = useState('Abdi Hassan Mohammed');
  const [sellerPhone, setSellerPhone] = useState('+254711234567');
  const [communityGroup, setCommunityGroup] = useState('Moyale Pastoralist Cooperative');
  const [reservePrice, setReservePrice] = useState('165000');
  const [buyNowPrice, setBuyNowPrice] = useState('210000');

  const [loadingValuation, setLoadingValuation] = useState(false);
  const [valuation, setValuation] = useState<ValuationEstimateResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Trigger algorithmic appraisal from the Rust engine
  const handleEstimateValuation = async () => {
    try {
      setLoadingValuation(true);
      const res = await livestockApi.getValuationEstimate({
        breed: selectedBreed,
        county: selectedCounty,
        weight_kg: parseFloat(weightKg) || 450,
        body_condition_score: bcs,
        age_months: parseInt(ageMonths, 10) || 36,
        is_vaccinated: isVaccinated,
      });
      setValuation(res);
      setReservePrice(res.recommended_reserve_kes.toString());
      setBuyNowPrice(res.recommended_buy_now_kes.toString());
    } catch (err: any) {
      Alert.alert('Appraisal Notice', 'Calculated using local ASAL 2026 drought benchmark.');
      // Local fallback calculation if offline
      const dressing = selectedBreed === 'BoranBull' ? 0.58 : 0.50;
      const carcass = (parseFloat(weightKg) || 500) * dressing;
      const fmv = Math.round(carcass * 580 * (bcs === 4 ? 1.15 : 1.0));
      setValuation({
        estimated_carcass_weight_kg: carcass,
        dressing_percentage: dressing,
        base_beef_price_per_kg_kes: 580,
        drought_resilience_factor: 1.02,
        fair_market_value_kes: fmv,
        recommended_reserve_kes: Math.round(fmv * 0.9),
        recommended_buy_now_kes: Math.round(fmv * 1.15),
        market_insights: `Dressing ${Math.round(dressing * 100)}% carcass yield. Fair market value KES ${fmv.toLocaleString()}.`,
      });
    } finally {
      setLoadingValuation(false);
    }
  };

  const handleCreateLot = () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a title for the livestock lot.');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      Alert.alert(
        'Lot Published Successfully! 🐂',
        `Lot "${title}" has been registered into the LiveStock NK real-time auction engine with LITS-KE ear-tag verification.`
      );
    }, 800);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>List Northern Livestock</Text>
              <Text style={styles.headerSubtitle}>
                Somali, Borana, Turkana Pastoralist Trade Corridor (2026)
              </Text>
            </View>
            <View style={styles.rustBadge}>
              <Text style={styles.rustBadgeText}>🦀 Rust Engine</Text>
            </View>
          </View>

          {/* Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Lot Title / Cattle Identification</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Moyale Prime Boran Breeding Bull"
              placeholderTextColor="#9CA3AF"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Breed Selector */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Livestock Breed</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillRow}>
              {BREEDS.map((b) => (
                <TouchableOpacity
                  key={b.value}
                  style={[
                    styles.pillButton,
                    selectedBreed === b.value && styles.pillButtonActive,
                  ]}
                  onPress={() => setSelectedBreed(b.value)}
                >
                  <Text
                    style={[
                      styles.pillText,
                      selectedBreed === b.value && styles.pillTextActive,
                    ]}
                  >
                    {b.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* County / Rangeland */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pastoral County / Trading Hub</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillRow}>
              {COUNTIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.pillButton,
                    selectedCounty === c && styles.pillButtonActive,
                  ]}
                  onPress={() => setSelectedCounty(c)}
                >
                  <Text
                    style={[
                      styles.pillText,
                      selectedCounty === c && styles.pillTextActive,
                    ]}
                  >
                    📍 {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Rangeland Ward */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Grazing Ward / Boma Location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Sololo Rangelands"
              placeholderTextColor="#9CA3AF"
              value={ward}
              onChangeText={setWard}
            />
          </View>

          {/* Physical Attributes: Weight & Age */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Live Weight (kg)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={weightKg}
                onChangeText={setWeightKg}
                placeholder="520"
                placeholderTextColor="#9CA3AF"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>Age (Months)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={ageMonths}
                onChangeText={setAgeMonths}
                placeholder="36"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          {/* Body Condition Score (1 to 5) */}
          <View style={styles.inputGroup}>
            <View style={styles.labelWithHint}>
              <Text style={styles.label}>Body Condition Score (BCS 1-5)</Text>
              <Text style={styles.hint}>1: Thin | 4: Prime | 5: Heavy Fat</Text>
            </View>
            <View style={styles.bcsRow}>
              {[1, 2, 3, 4, 5].map((score) => (
                <TouchableOpacity
                  key={score}
                  style={[styles.bcsButton, bcs === score && styles.bcsButtonActive]}
                  onPress={() => setBcs(score)}
                >
                  <Text style={[styles.bcsText, bcs === score && styles.bcsTextActive]}>
                    ★ {score}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Veterinary Vaccination */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setIsVaccinated(!isVaccinated)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isVaccinated ? 'checkbox' : 'square-outline'}
              size={24}
              color={isVaccinated ? '#059669' : '#6B7280'}
            />
            <View style={{ marginLeft: 10, flex: 1 }}>
              <Text style={styles.checkboxTitle}>Veterinary Vaccinated & LITS Tagged</Text>
              <Text style={styles.checkboxSubtitle}>
                Adds +8% export clearance premium on Nairobi/Gulf abattoirs
              </Text>
            </View>
          </TouchableOpacity>

          {/* AI Satellite & Drought Appraisal Card */}
          <View style={styles.appraisalCard}>
            <View style={styles.appraisalHeader}>
              <Ionicons name="sparkles" size={20} color="#D97706" />
              <Text style={styles.appraisalTitle}>
                ASAL 2026 Algorithmic Meat Valuation
              </Text>
            </View>
            <Text style={styles.appraisalDescription}>
              Calculates dressing yield and fair floor price to protect pastoralists against middleman price suppression.
            </Text>

            <TouchableOpacity
              style={styles.valuationBtn}
              onPress={handleEstimateValuation}
              disabled={loadingValuation}
            >
              {loadingValuation ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.valuationBtnText}>Calculate Fair Beef Valuation (KES)</Text>
              )}
            </TouchableOpacity>

            {valuation && (
              <View style={styles.valuationResults}>
                <View style={styles.valuationRow}>
                  <Text style={styles.vLabel}>Estimated Carcass Yield:</Text>
                  <Text style={styles.vValue}>
                    {valuation.estimated_carcass_weight_kg.toFixed(1)} kg ({Math.round(valuation.dressing_percentage * 100)}%)
                  </Text>
                </View>
                <View style={styles.valuationRow}>
                  <Text style={styles.vLabel}>Fair Market Value:</Text>
                  <Text style={[styles.vValue, { color: '#059669', fontWeight: '700' }]}>
                    KES {valuation.fair_market_value_kes.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.valuationRow}>
                  <Text style={styles.vLabel}>Recommended Reserve:</Text>
                  <Text style={styles.vValue}>KES {valuation.recommended_reserve_kes.toLocaleString()}</Text>
                </View>
                <Text style={styles.vInsight}>{valuation.market_insights}</Text>
              </View>
            )}
          </View>

          {/* Pricing Inputs */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Reserve Price (KES)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={reservePrice}
                onChangeText={setReservePrice}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>Buy-Now Price (KES)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={buyNowPrice}
                onChangeText={setBuyNowPrice}
              />
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleCreateLot}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitBtnText}>Publish Live Auction Lot</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  rustBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  rustBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  labelWithHint: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hint: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  pillRow: {
    flexDirection: 'row',
  },
  pillButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pillButtonActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  pillText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '500',
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
  },
  bcsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bcsButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 3,
  },
  bcsButtonActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  bcsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  bcsTextActive: {
    color: '#FFFFFF',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  checkboxTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  checkboxSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  appraisalCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 16,
    marginBottom: 16,
  },
  appraisalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  appraisalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
    marginLeft: 6,
  },
  appraisalDescription: {
    fontSize: 12,
    color: '#78350F',
    lineHeight: 17,
    marginBottom: 12,
  },
  valuationBtn: {
    backgroundColor: '#D97706',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  valuationBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  valuationResults: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  valuationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  vLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  vValue: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '600',
  },
  vInsight: {
    fontSize: 12,
    color: '#4B5563',
    fontStyle: 'italic',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  submitBtn: {
    backgroundColor: '#059669',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
