import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { HomeScreen } from './src/screens/HomeScreen';
import { WebAppScreen } from './src/screens/WebAppScreen';

/**
 * 부엉이 Expo 앱 루트.
 *
 * 네이티브 전환 시작점: 첫 화면은 **네이티브**(HomeScreen), '시작하기'로 기존 웹앱(WebAppScreen=WebView)에 진입한다.
 * 화면을 하나씩 네이티브로 옮기면 이 단순 분기를 react-navigation 스택으로 확장한다(자세한 계획은 MIGRATION.md).
 */
export default function App() {
  const [screen, setScreen] = useState<'home' | 'web'>('home');

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {screen === 'home' ? <HomeScreen onStart={() => setScreen('web')} /> : <WebAppScreen />}
    </SafeAreaProvider>
  );
}
