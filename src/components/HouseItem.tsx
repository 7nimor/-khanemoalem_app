import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { House } from '../types/house';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { displayHouseName } from '../utils/displayName';
import { displayPhone } from '../utils/phone';

type Props = {
  house: House;
  onPress: () => void;
  showProvince?: boolean;
};

export function HouseItem({ house, onPress, showProvince }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.accent} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {displayHouseName(house.name)}
        </Text>
        {showProvince ? <Text style={styles.province}>{house.province}</Text> : null}
        <Text style={styles.address} numberOfLines={2}>
          {house.address}
        </Text>
        <View style={styles.phoneWrap}>
          <Text style={styles.phone}>{displayPhone(house.phone)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  pressed: {
    opacity: 0.9,
  },
  accent: {
    width: 5,
    backgroundColor: colors.primary,
  },
  body: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    direction: 'ltr',
    alignItems: 'flex-end',
  },
  name: {
    ...typography.subtitle,
    color: colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
  },
  province: {
    ...typography.caption,
    color: colors.primary,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
    marginTop: 2,
  },
  address: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
    marginTop: 4,
  },
  phoneWrap: {
    marginTop: 8,
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  phone: {
    ...typography.body,
    color: colors.primaryDark,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
});
