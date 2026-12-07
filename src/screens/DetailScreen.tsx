import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdBanner } from '../components/AdBanner';
import { getHouseById } from '../db/database';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import type { House } from '../types/house';
import { displayHouseName } from '../utils/displayName';
import { callPhone, displayPhone } from '../utils/phone';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export function DetailScreen({ route }: Props) {
  const { id } = route.params;
  const [house, setHouse] = useState<House | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const row = await getHouseById(id);
        if (alive) setHouse(row);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!house) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>اطلاعات پیدا نشد.</Text>
      </View>
    );
  }

  const title = displayHouseName(house.name);

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <LinearGradient
          colors={[colors.heroTop, colors.heroBottom]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroGlow} />
          <View style={styles.heroTopRow}>
            <View style={styles.logoWrap}>
              <Image source={require('../../assets/icon.png')} style={styles.logo} />
            </View>
            <View style={styles.heroCopy}>
              <Text style={styles.province}>{house.province}</Text>
              <Text style={styles.heroEyebrow}>مرکز اقامتی فرهنگیان</Text>
            </View>
          </View>
          <Text style={styles.name}>{title}</Text>
        </LinearGradient>

        <View style={styles.block}>
          <View style={styles.blockHead}>
            <Text style={styles.label}>آدرس</Text>
          </View>
          <Text style={styles.value}>{house.address}</Text>
        </View>

        <Pressable
          onPress={() => callPhone(house.phone)}
          style={({ pressed }) => [styles.block, pressed && styles.pressed]}
        >
          <View style={styles.blockHead}>
            <View style={[styles.chip, styles.chipPhone]}>
              <Text style={styles.chipText}>تماس</Text>
            </View>
            <Text style={styles.label}>تلفن</Text>
          </View>
          <View style={styles.phoneBox}>
            <Text style={styles.phone}>{displayPhone(house.phone)}</Text>
          </View>
          <Text style={styles.actionHint}>برای برقراری تماس لمس کنید</Text>
        </Pressable>

        <View style={styles.actions}>
          <Pressable
            onPress={() => callPhone(house.phone)}
            style={({ pressed }) => [styles.btnPrimary, pressed && styles.pressed]}
          >
            <Text style={styles.btnPrimaryText}>تماس بگیرید</Text>
          </Pressable>
        </View>
      </ScrollView>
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
  content: {
    padding: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  hero: {
    borderRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 22,
    marginBottom: 14,
    overflow: 'hidden',
    minHeight: 168,
    justifyContent: 'space-between',
  },
  heroGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.14)',
    top: -48,
    left: -28,
  },
  heroTopRow: {
    flexDirection: 'row',
    direction: 'ltr',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
    marginBottom: 18,
  },
  logoWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 52,
    height: 52,
    resizeMode: 'cover',
  },
  heroCopy: {
    flex: 1,
    direction: 'ltr',
    alignItems: 'flex-end',
  },
  province: {
    ...typography.caption,
    color: colors.primaryDark,
    textAlign: 'right',
    writingDirection: 'rtl',
    backgroundColor: 'rgba(255,255,255,0.94)',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 6,
  },
  heroEyebrow: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
  },
  name: {
    ...typography.title,
    color: colors.textOnPrimary,
    textAlign: 'center',
    writingDirection: 'rtl',
    width: '100%',
    fontSize: 24,
    lineHeight: 38,
  },
  block: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
    direction: 'ltr',
    alignItems: 'flex-end',
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  pressed: {
    opacity: 0.9,
  },
  blockHead: {
    width: '100%',
    flexDirection: 'row',
    direction: 'ltr',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 10,
  },
  label: {
    ...typography.subtitle,
    color: colors.primaryDeep,
    textAlign: 'right',
    writingDirection: 'rtl',
    fontSize: 15,
  },
  chip: {
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  chipPhone: {
    backgroundColor: '#FFE8C2',
  },
  chipText: {
    ...typography.caption,
    color: colors.primaryDark,
    textAlign: 'right',
  },
  value: {
    ...typography.body,
    color: colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
    fontSize: 15,
    lineHeight: 26,
  },
  phoneBox: {
    backgroundColor: colors.primarySoft,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 2,
  },
  phone: {
    ...typography.subtitle,
    color: colors.primaryDark,
    writingDirection: 'ltr',
    textAlign: 'right',
    fontSize: 18,
  },
  actionHint: {
    ...typography.caption,
    color: colors.accent,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
    marginTop: 12,
  },
  actions: {
    gap: 10,
    marginTop: 6,
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  btnPrimaryText: {
    ...typography.subtitle,
    color: colors.textOnPrimary,
  },
});
