import { Redirect } from "expo-router";
import { getActiveRouteSelection } from "../route/lib/activeRouteSelection";
import { NavigationScreen } from "../route/screens/NavigationScreen";

export default function NavigationRoute() {
  const selection = getActiveRouteSelection();
  // 앱 재시작·핫리로드로 보관소가 비어 있으면 홈으로 — 빈 화면을 그릴 수 없다.
  if (!selection) {
    return <Redirect href="/" />;
  }
  return <NavigationScreen selection={selection} />;
}
