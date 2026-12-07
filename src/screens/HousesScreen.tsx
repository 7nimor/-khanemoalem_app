import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdBanner } from '../components/AdBanner';
import { HouseItem } from '../components/HouseItem';
import { SearchBar } from '../components/SearchBar';
import { getHousesByProvince } from '../db/database';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import type { House } from '../types/house';

type Props = NativeStackScreenProps<RootStackParamList, 'Houses'>;

export function HousesScreen({ navigation, route }: Props) {
  const { province } = route.params;
  const [loading, setLoading] = useState(true);
  const [houses, setHouses] = useState<House[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const rows = await getHousesByProvince(province);
        if (alive) setHouses(rows);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [province]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return houses;
    return houses.filter(
      (h) =>
        h.name.includes(q) ||
        h.address.includes(q) ||
        h.phone.includes(q)
    );
  }, [houses, query]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder={`جستجو در ${province}`}
      />
      <FlatList
        style={styles.flex}
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <Text style={styles.count}>{filtered.length} خانه معلم</Text>
        }
        ListEmptyComponent={<Text style={styles.empty}>موردی پیدا نشد.</Text>}
        renderItem={({ item }) => (
          <HouseItem
            house={item}
            onPress={() => navigation.navigate('Detail', { id: item.id })}
          />
        )}
      />
      <AdBanner />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: 8,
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
  list: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  count: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'right',
    marginBottom: 8,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 40,
  },
});
