import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

type Props = {
  subtitle?: string;
};

export function BrandHeader({ subtitle = 'فهرست مراکز اقامتی فرهنگیان سراسر کشور' }: Props) {
  return (
    <LinearGradient
      colors={[colors.heroTop, colors.heroBottom]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.wrap}
    >
      <View style={styles.glow} />
      <View style={styles.logoWrap}>
        <Image source={require('../../assets/icon.png')} style={styles.logo} />
      </View>
      <Text style={styles.brand}>خانه معلم</Text>
      <Text style={styles.lead}>{subtitle}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 14,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 18,
    overflow: 'hidden',
    alignItems: 'center',
  },
  glow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.12)',
    top: -50,
    right: -30,
  },
  logoWrap: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 12,
  },
  logo: {
    width: 72,
    height: 72,
    resizeMode: 'cover',
  },
  brand: {
    ...typography.hero,
    color: colors.textOnPrimary,
    textAlign: 'center',
    width: '100%',
    fontSize: 30,
  },
  lead: {
    ...typography.body,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    width: '100%',
    marginTop: 6,
  },
});
