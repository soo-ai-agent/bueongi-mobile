import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { NativeAd } from 'react-native-google-mobile-ads';
import { getAdMob } from '../ads/admob';
import { recordAdImpression } from '../ads/impression';

/**
 * 네이티브 고급형(native advanced) 광고 카드 — 홈 하단 인라인 노출용(진짜 AdMob 네이티브 광고).
 *
 * 웹 홈(`../../../frontend-src/src/pages/Home.tsx`)의 자리표시자와 짝이 되는 **실제 네이티브 렌더 경로**다. AdMob은
 * 네이티브 SDK라 웹/WebView에선 자리표시자만, 이 컴포넌트(Expo 네이티브 앱)에서만 실 광고가 그려진다.
 *
 * `admobNativeId`가 비어 있으면 Google 공식 **테스트 네이티브 광고 단위**([TestIds.NATIVE])를 쓴다 —
 * 실제 계정/수익화 없이도 광고가 뜬다. 실서비스는 app.json extra.admobNativeId 에 실 단위 ID를 넣는다.
 *
 * 광고 로드 실패/미준비면 아무것도 렌더하지 않아 레이아웃이 자연스럽게 접힌다(빈 카드 방지).
 * AdMob 자체가 미가용인 런타임(Expo Go 등)에서도 동일하게 접힌다 — [getAdMob] 참고.
 */
export function NativeAdCard({ admobNativeId }: { admobNativeId: string }) {
  const admob = getAdMob();
  const adUnitId: string = admobNativeId && admobNativeId.length > 0 ? admobNativeId : (admob?.TestIds.NATIVE ?? '');
  const [nativeAd, setNativeAd] = useState<NativeAd | null>(null);

  useEffect(() => {
    if (!admob || adUnitId.length === 0) {
      return;
    }
    let cancelled = false;
    admob.NativeAd.createForAdRequest(adUnitId, { requestNonPersonalizedAdsOnly: true })
      .then((ad) => {
        if (cancelled) {
          ad.destroy();
          return;
        }
        setNativeAd(ad);
        // 광고가 로드돼 렌더되는 시점에 노출 1건 집계(전면광고와 동일 경로).
        recordAdImpression('native');
      })
      .catch(() => {
        // 로드 실패(네트워크/미채움 등)면 광고 없이 진행한다.
      });
    return () => {
      cancelled = true;
      setNativeAd((current) => {
        current?.destroy();
        return null;
      });
    };
  }, [admob, adUnitId]);

  if (!admob || !nativeAd) {
    return null;
  }

  const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView } = admob;

  return (
    <NativeAdView nativeAd={nativeAd} style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.badge}>광고</Text>
        {nativeAd.advertiser ? <Text style={styles.advertiser}>{nativeAd.advertiser}</Text> : null}
      </View>

      <View style={styles.row}>
        {nativeAd.icon?.url ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: nativeAd.icon.url }} style={styles.icon} />
          </NativeAsset>
        ) : null}
        <View style={styles.textCol}>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text style={styles.headline} numberOfLines={1}>
              {nativeAd.headline}
            </Text>
          </NativeAsset>
          {nativeAd.body ? (
            <NativeAsset assetType={NativeAssetType.BODY}>
              <Text style={styles.body} numberOfLines={2}>
                {nativeAd.body}
              </Text>
            </NativeAsset>
          ) : null}
        </View>
      </View>

      <NativeMediaView style={styles.media} />

      {nativeAd.callToAction ? (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <View style={styles.cta}>
            <Text style={styles.ctaText}>{nativeAd.callToAction}</Text>
          </View>
        </NativeAsset>
      ) : null}
    </NativeAdView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#334155', borderRadius: 24, borderWidth: 1, borderColor: '#475569', padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: {
    color: '#fcd34d',
    backgroundColor: 'rgba(245,158,11,0.15)',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  advertiser: { color: '#94a3b8', fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 12 },
  textCol: { flex: 1 },
  headline: { color: '#f1f5f9', fontSize: 14, fontWeight: '700' },
  body: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  media: { width: '100%', height: 140, borderRadius: 16 },
  cta: { backgroundColor: '#10b981', borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: '#052e2b', fontSize: 14, fontWeight: '800' },
});
