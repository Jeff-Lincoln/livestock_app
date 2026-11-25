import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { livestockApi, LivestockLot } from '../../../services/api';

const COUNTIES = ['All', 'Garissa', 'Marsabit', 'Wajir', 'Mandera', 'Isiolo', 'Turkana', 'Moyale'];
const BREEDS = ['All', 'Boran Bull', 'Galla Goat', 'Sheep', 'Camel', 'Zebu'];

export default function SearchScreen() {
  const [search, setSearch] = useState('');
  const [selectedCounty, setSelectedCounty] = useState('All');
  const [selectedBreed, setSelectedBreed] = useState('All');
  const [lots, setLots] = useState<LivestockLot[]>([]);
  const [loading, setLoading] = useState(false);

  const loadLots = async () => {
    setLoading(true);
    try {
      const countyParam = selectedCounty === 'All' ? undefined : selectedCounty;
      const breedParam = selectedBreed === 'All' ? undefined : selectedBreed;
      const data = await livestockApi.getLots({
        county: countyParam,
        breed: breedParam,
        search: search.trim() || undefined,
      });
      setLots(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLots();
  }, [selectedCounty, selectedBreed]);

  const renderLotItem = ({ item }: { item: LivestockLot }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image_urls[0] }} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.breedBadge}>{item.breed}</Text>
          <Text style={styles.countyBadge}>📍 {item.county}</Text>
        </View>

        <Text style={styles.lotTitle} numberOfLines={2}>
          {item.title}
        </Text>

        <View style={styles.statsRow}>
          <Text style={styles.stat}>⚖️ {item.weight_kg} kg</Text>
          <Text style={styles.stat}>🥩 BCS {item.body_condition_score}/5</Text>
          <Text style={styles.stat}>🏷️ {item.tag_rfid}</Text>
        </View>

        <View style={styles.pricingRow}>
          <View>
            <Text style={styles.priceLabel}>Current Bid</Text>
            <Text style={styles.currentBid}>
              KES {item.current_highest_bid_kes.toLocaleString()}
            </Text>
          </View>
          <TouchableOpacity style={styles.bidButton}>
            <Text style={styles.bidButtonText}>Place Bid</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>Northern Livestock Explorer</Text>
        <Text style={styles.subtitle}>Filter Boran Cattle, Galla Goats & Camels across Northern Kenya</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by breed, ward, or seller..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={loadLots}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => { setSearch(''); loadLots(); }}>
            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>

      {/* County Filter Chips */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>County Hub:</Text>
        <FlatList
          data={COUNTIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, selectedCounty === item && styles.chipActive]}
              onPress={() => setSelectedCounty(item)}
            >
              <Text style={[styles.chipText, selectedCounty === item && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Breed Filter Chips */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Breed Category:</Text>
        <FlatList
          data={BREEDS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, selectedBreed === item && styles.chipActive]}
              onPress={() => setSelectedBreed(item)}
            >
              <Text style={[styles.chipText, selectedBreed === item && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Results */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#059669" />
          <Text style={styles.loadingText}>Connecting to LiveStock NK Rust Core...</Text>
        </View>
      ) : (
        <FlatList
          data={lots}
          keyExtractor={(item) => item.id}
          renderItem={renderLotItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No livestock matching this filter found.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#111827',
  },
  filterSection: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filterTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
  },
  chipActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  chipText: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#E5E7EB',
  },
  cardContent: {
    padding: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  breedBadge: {
    backgroundColor: '#ECFDF5',
    color: '#065F46',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  countyBadge: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  lotTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  stat: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '500',
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  priceLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  currentBid: {
    fontSize: 16,
    fontWeight: '800',
    color: '#059669',
  },
  bidButton: {
    backgroundColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  bidButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    color: '#6B7280',
    fontSize: 13,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
});
