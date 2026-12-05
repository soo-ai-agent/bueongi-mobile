import type { WebView } from "react-native-webview";

interface WebViewRef {
  current: WebView | null;
}

export function runInWebView(ref: WebViewRef, script: string): void {
  ref.current?.injectJavaScript(`${script} true;`);
}
