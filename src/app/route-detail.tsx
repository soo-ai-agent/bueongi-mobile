import { Redirect } from "expo-router";
import { getActiveRouteSelection } from "../route/lib/activeRouteSelection";
import { RouteDetailScreen } from "../route/screens/RouteDetailScreen";

export default function RouteDetailRoute() {
  const selection = getActiveRouteSelection();
  // 앱 재시작·핫리로드로 보관소가 비어 있으면 홈으로 — 빈 화면을 그릴 수 없다.
  if (!selection) {
    return <Redirect href="/" />;
  }
  return <RouteDetailScreen selection={selection} />;
}
