import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'escrow' | 'bid' | 'auction_won' | 'system';
  unread: boolean;
}

const NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    title: 'M-Pesa Escrow Funded: KES 178,000 🔒',
    body: 'Kenya Meat Commission (KMC) has deposited full escrow for Moyale Boran Bull (LITS-KE-MB-9021). Funds will disburse upon loading ramp veterinary scan.',
    timestamp: '12m ago',
    type: 'escrow',
    unread: true,
  },
  {
    id: '2',
    title: 'New Highest Bid on Galla Goats 🐐',
    body: 'Farah Adan Bare received a bid of KES 24,500 from Somali Butchery Eastleigh. 8 hours remaining on auction.',
    timestamp: '45m ago',
    type: 'bid',
    unread: true,
  },
  {
    id: '3',
    title: 'Escrow Released to Pastoralist Account 💰',
    body: 'KES 142,000 disbursed to Aden Sheikh Osman (0733***566) via Safaricom M-Pesa B2C following successful delivery of Wajir Dromedary Camel.',
    timestamp: '2h ago',
    type: 'escrow',
    unread: false,
  },
  {
    id: '4',
    title: 'NDVI Vegetation Alert: Marsabit & Moyale 🛰️',
    body: 'Satellite NDVI data shows dry forage stress in Sololo ward. LiveStock NK Algorithmic Pricing model adjusted recommended reserve floor by +4.2%.',
    timestamp: '5h ago',
    type: 'system',
    unread: false,
  },
];

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const getIcon = (type: string) => {
    switch (type) {
      case 'escrow':
        return <Ionicons name="lock-closed" size={22} color="#059669" />;
      case 'bid':
        return <Ionicons name="trending-up" size={22} color="#D97706" />;
      case 'system':
        return <Ionicons name="planet-outline" size={22} color="#2563EB" />;
      default:
        return <Ionicons name="notifications" size={22} color="#6B7280" />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>Marketplace Notifications</Text>
        <TouchableOpacity
          onPress={() =>
            setNotifications(notifications.map((n) => ({ ...n, unread: false })))
          }
        >
          <Text style={styles.markRead}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, item.unread && styles.cardUnread]}>
            <View style={styles.iconContainer}>{getIcon(item.type)}</View>
            <View style={styles.content}>
              <View style={styles.titleRow}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.timestamp}>{item.timestamp}</Text>
              </View>
              <Text style={styles.cardBody}>{item.body}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  markRead: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '600',
  },
  list: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardUnread: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
    marginRight: 6,
  },
  timestamp: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  cardBody: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
});
