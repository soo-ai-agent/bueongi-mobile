import type { WebView } from "react-native-webview";

// ref 타입을 React 에서 가져오지 않는다 — lib 은 React 를 모른다. useRef 결과와 구조가 같다.
interface WebViewRef {
  current: WebView | null;
}

export function runInWebView(ref: WebViewRef, script: string): void {
  ref.current?.injectJavaScript(`${script} true;`);
}
