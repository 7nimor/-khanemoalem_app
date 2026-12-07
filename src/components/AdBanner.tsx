import { useEffect, useRef, useState } from 'react';
import { NativeModules, StyleSheet, Text, View } from 'react-native';
import { TAPSELL_BANNER_ZONE_ID } from '../ads/tapsell';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

const tapsellNative = NativeModules.RNTapsellMediation;

export function AdBanner() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const adIdRef = useRef<string | null>(null);

  useEffect(() => {
    let alive = true;

    if (!tapsellNative) {
      setFailed(true);
      return () => {
        alive = false;
      };
    }

    (async () => {
      try {
        const {
          BannerPosition,
          BannerSize,
          destroyBannerAd,
          requestBannerAd,
          showBannerAd,
        } = await import('@react-native-tapsell-mediation/tapsell');

        const adId = await requestBannerAd(
          TAPSELL_BANNER_ZONE_ID,
          BannerSize.BANNER_320_50
        );
        if (!alive) {
          destroyBannerAd(adId);
          return;
        }

        adIdRef.current = adId;
        showBannerAd(adId, BannerPosition.Bottom, {
          onAdImpression: () => {
            if (alive) setReady(true);
          },
          onAdClicked: () => {},
          onAdFailed: () => {
            if (alive) setFailed(true);
          },
        });
        if (alive) setReady(true);
      } catch {
        if (alive) setFailed(true);
      }
    })();

    return () => {
      alive = false;
      const adId = adIdRef.current;
      adIdRef.current = null;
      if (adId && tapsellNative) {
        import('@react-native-tapsell-mediation/tapsell')
          .then(({ destroyBannerAd }) => destroyBannerAd(adId))
          .catch(() => {});
      }
    };
  }, []);

  if (ready && !failed) {
    return <View style={styles.slot} accessibilityLabel="تبلیغات تپسل" />;
  }

  return (
    <View style={styles.wrap} accessibilityLabel="جای تبلیغات">
      <Text style={styles.label}>جای تبلیغات</Text>
      <Text style={styles.hint}>بنر تبلیغاتی تپسل</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    height: 56,
    marginBottom: 4,
  },
  wrap: {
    height: 56,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.adBorder,
    borderStyle: 'dashed',
    backgroundColor: colors.adBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.subtitle,
    color: colors.primaryDark,
    fontSize: 14,
    textAlign: 'center',
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
