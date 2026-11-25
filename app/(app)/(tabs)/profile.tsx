import { useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SignOutButton from '../../../components/SignOutButton';

export default function ProfileScreen() {
  const { user } = useUser();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.profileHeader}>
          <Image
            source={{ uri: user?.imageUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' }}
            style={styles.avatar}
          />
          <View style={styles.profileMeta}>
            <Text style={styles.name}>{user?.fullName || 'Jeff Lincoln Gitari'}</Text>
            <Text style={styles.role}>Nomadic Pastoralist & Trader (Northern Corridor)</Text>
            <View style={styles.badgeRow}>
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#059669" />
                <Text style={styles.verifiedText}>LITS Verified Herder</Text>
              </View>
              <View style={styles.regionBadge}>
                <Text style={styles.regionText}>📍 Marsabit & Moyale</Text>
              </View>
            </View>
          </View>
        </View>

        {/* M-Pesa Escrow Wallet */}
        <View style={styles.walletCard}>
          <View style={styles.walletHeader}>
            <View>
              <Text style={styles.walletSubtitle}>Safaricom M-Pesa Escrow Balance</Text>
              <Text style={styles.walletBalance}>KES 320,500</Text>
            </View>
            <View style={styles.darajaBadge}>
              <Text style={styles.darajaText}>Daraja 2.0</Text>
            </View>
          </View>

          <View style={styles.walletStats}>
            <View style={styles.walletStatItem}>
              <Text style={styles.wStatNum}>KES 178,000</Text>
              <Text style={styles.wStatLabel}>In Escrow Lock</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.walletStatItem}>
              <Text style={styles.wStatNum}>KES 142,500</Text>
              <Text style={styles.wStatLabel}>Available Payout</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.walletStatItem}>
              <Text style={styles.wStatNum}>14</Text>
              <Text style={styles.wStatLabel}>Heads Sold</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.withdrawBtn}>
            <Ionicons name="phone-portrait-outline" size={18} color="#FFFFFF" />
            <Text style={styles.withdrawBtnText}>Withdraw to M-Pesa (Instant B2C)</Text>
          </TouchableOpacity>
        </View>

        {/* System & Architecture Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Backend Architecture</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Engine Runtime:</Text>
            <Text style={styles.infoVal}>🦀 Rust 1.80 (Tokio / Axum)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Concurrency Model:</Text>
            <Text style={styles.infoVal}>Async Reactor & Broadcast Channels</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Offline Protocol:</Text>
            <Text style={styles.infoVal}>CRDT Delta-Sync for Desert Rangelands</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Traceability System:</Text>
            <Text style={styles.infoVal}>Kenya LITS Ear-Tag Biometrics</Text>
          </View>
        </View>

        {/* Sign Out */}
        <View style={styles.signOutContainer}>
          <SignOutButton />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    marginRight: 14,
  },
  profileMeta: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  role: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginRight: 6,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
    marginLeft: 3,
  },
  regionBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  regionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#92400E',
  },
  walletCard: {
    backgroundColor: '#064E3B',
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  walletSubtitle: {
    color: '#A7F3D0',
    fontSize: 12,
    fontWeight: '500',
  },
  walletBalance: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 4,
  },
  darajaBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  darajaText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  walletStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  walletStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  wStatNum: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  wStatLabel: {
    color: '#A7F3D0',
    fontSize: 10,
    marginTop: 2,
  },
  divider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  withdrawBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 8,
  },
  withdrawBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 6,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoKey: {
    fontSize: 13,
    color: '#6B7280',
  },
  infoVal: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '600',
  },
  signOutContainer: {
    marginTop: 10,
  },
});
