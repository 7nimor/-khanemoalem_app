import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

type Props = {
  title: string;
  count: number;
  onPress: () => void;
};

export function ProvinceCard({ title, count, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.inner}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.count}>خانه معلم</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 118,
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  inner: {
    flex: 1,
    width: '100%',
    direction: 'ltr',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  badge: {
    minWidth: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  badgeText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontFamily: typography.subtitle.fontFamily,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  title: {
    ...typography.subtitle,
    color: colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
    marginTop: 12,
  },
  count: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
    marginTop: 8,
  },
});
