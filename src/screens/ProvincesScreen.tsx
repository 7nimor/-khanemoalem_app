import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdBanner } from '../components/AdBanner';
import { BrandHeader } from '../components/BrandHeader';
import { HouseItem } from '../components/HouseItem';
import { ProvinceCard } from '../components/ProvinceCard';
import { SearchBar } from '../components/SearchBar';
import { getProvinces, searchHouses } from '../db/database';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import type { House } from '../types/house';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Provinces'>;

export function ProvincesScreen() {
  const navigation = useNavigation<Nav>();
  const [loading, setLoading] = useState(true);
  const [provinces, setProvinces] = useState<{ province: string; count: number }[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<House[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const rows = await getProvinces();
        if (alive) setProvinces(rows);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    const q = query.trim();
    if (!q) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      const rows = await searchHouses(q);
      if (alive) {
        setResults(rows);
        setSearching(false);
      }
    }, 180);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [query]);

  const renderProvince = useCallback(
    ({ item }: { item: { province: string; count: number } }) => (
      <View style={styles.gridItem}>
        <ProvinceCard
          title={item.province}
          count={item.count}
          onPress={() => navigation.navigate('Houses', { province: item.province })}
        />
      </View>
    ),
    [navigation]
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>در حال آماده‌سازی...</Text>
      </View>
    );
  }

  const searchingMode = query.trim().length > 0;

  return (
    <View style={styles.screen}>
      <BrandHeader />
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="جستجوی نام، شهر، استان یا تلفن"
      />
      {searchingMode ? (
        <FlatList
          key="search-list"
          style={styles.flex}
          data={results}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <Text style={styles.sectionTitle}>
              {searching ? 'در حال جستجو...' : `${results.length} نتیجه`}
            </Text>
          }
          ListEmptyComponent={
            !searching ? <Text style={styles.empty}>موردی پیدا نشد.</Text> : undefined
          }
          renderItem={({ item }) => (
            <HouseItem
              house={item}
              showProvince
              onPress={() => navigation.navigate('Detail', { id: item.id })}
            />
          )}
        />
      ) : (
        <FlatList
          key="province-grid"
          style={styles.flex}
          data={provinces}
          keyExtractor={(item) => item.province}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>استان‌ها</Text>
              <Text style={styles.sectionMeta}>{provinces.length} استان</Text>
            </View>
          }
          renderItem={renderProvince}
        />
      )}
      <AdBanner />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  loadingText: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: 12,
  },
  sectionHead: {
    flexDirection: 'row',
    direction: 'ltr',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    marginBottom: 10,
    marginHorizontal: 4,
  },
  sectionTitle: {
    ...typography.subtitle,
    color: colors.primaryDeep,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sectionMeta: {
    ...typography.caption,
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  row: {
    gap: 10,
    marginBottom: 10,
  },
  gridItem: {
    flex: 1,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 40,
  },
});
