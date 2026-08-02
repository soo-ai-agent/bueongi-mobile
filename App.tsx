import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { EmergencyContactScreen } from './src/screens/EmergencyContactScreen';
import { ArrivalCompleteScreen } from './src/screens/ArrivalCompleteScreen';
import { ConfirmLocationScreen } from './src/screens/ConfirmLocationScreen';
import { PlaceSearchScreen } from './src/screens/PlaceSearchScreen';
import { RouteComparisonScreen } from './src/screens/RouteComparisonScreen';
import { RouteDetailScreen } from './src/screens/RouteDetailScreen';
import { NavigationScreen } from './src/screens/NavigationScreen';
import { colors } from './src/theme';
import { hasSeenOnboarding, markOnboardingSeen } from './src/storage';
import type { RootStackParamList } from './src/navigationTypes';
// 백그라운드 위치 태스크(F1)를 앱 기동 시 등록한다 — OS 가 백그라운드에서 앱을 깨워 위치를 넘길 때 정의가 있어야 한다.
import './src/api/backgroundShareLocation';

/**
 * 부엉이 앱 루트 — react-navigation 네이티브 스택.
 *
 * 사용자 앱 전 화면(온보딩·홈·검색·경로·길안내·도착·연락처·목적지확인)을 네이티브로 이관 완료했다(MIGRATION.md).
 * 사용자 앱은 100% 네이티브 — 전체 웹앱을 담던 WebView(WebApp) 래퍼는 제거됐다. 지도는 KakaoMapView(작은 WebView)만 쓴다.
 *
 * 흐름: 첫 실행은 네이티브 온보딩이 entry다. 온보딩을 이미 본 사용자는 곧장 네이티브 Home으로 들어간다.
 * 온보딩 완료 시 완료 플래그를 저장하고 Home으로 reset 진입한다 — 웹 온보딩 재노출 없이 실 홈을 연다.
 */

export type { RootStackParamList } from './src/navigationTypes';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  // 온보딩 완료 여부에 따라 entry가 갈린다. 비동기 조회 중에는 스플래시를 그려 깜빡임을 막는다.
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    let active: boolean = true;
    hasSeenOnboarding().then((seen) => {
      if (active) {
        setInitialRoute(seen ? 'Home' : 'Onboarding');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (initialRoute === null) {
    return (
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <StatusBar style="light" />
        <View style={styles.splash}>
          <Text style={styles.splashOwl}>🦉</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}
        >
          <Stack.Screen name="Onboarding">
            {({ navigation }) => (
              <OnboardingScreen
                onComplete={async () => {
                  await markOnboardingSeen();
                  navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
                }}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Navigation" component={NavigationScreen} />
          <Stack.Screen name="EmergencyContacts" component={EmergencyContactScreen} />
          <Stack.Screen name="Arrived" component={ArrivalCompleteScreen} />
          <Stack.Screen name="ConfirmLocation" component={ConfirmLocationScreen} />
          <Stack.Screen name="PlaceSearch" component={PlaceSearchScreen} />
          <Stack.Screen name="RouteComparison" component={RouteComparisonScreen} />
          <Stack.Screen name="RouteDetail" component={RouteDetailScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  splashOwl: { fontSize: 72 },
});
