import { useCallback, useRef } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useNativeInterstitial } from '../useNativeInterstitial';

/**
 * 기존 bueongi 웹앱을 담는 WebView 화면 + 네이티브 AdMob 전면광고 브리지.
 * 화면이 네이티브로 이관될수록 이 WebView가 담당하는 경로가 줄어든다(MIGRATION.md).
 */

const extra = (Constants.expoConfig?.extra ?? {}) as { webAppUrl?: string; admobInterstitialId?: string };
const WEB_APP_URL = extra.webAppUrl ?? 'https://localhost:3619';
const ADMOB_INTERSTITIAL_ID = extra.admobInterstitialId ?? '';

export function WebAppScreen() {
  const webViewRef = useRef<WebView>(null);

  const postToWeb = useCallback((message: object) => {
    webViewRef.current?.postMessage(JSON.stringify(message));
  }, []);

  const { request } = useNativeInterstitial(ADMOB_INTERSTITIAL_ID, () => {
    postToWeb({ type: 'interstitial:dismissed' });
  });

  const onMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const message = JSON.parse(event.nativeEvent.data) as { type?: string };
        if (message.type === 'interstitial:show') {
          request();
        }
      } catch {
        // JSON이 아닌 메시지는 무시한다.
      }
    },
    [request],
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <WebView
        ref={webViewRef}
        source={{ uri: WEB_APP_URL }}
        onMessage={onMessage}
        style={styles.web}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        geolocationEnabled
        allowsInlineMediaPlayback
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#60a5fa" />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f172a' },
  web: { flex: 1, backgroundColor: '#0f172a' },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f172a',
  },
});
