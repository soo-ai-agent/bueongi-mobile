import { Pressable, Text, View } from "react-native";
import { spacing } from "../../common/lib/theme";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { KakaoMapView } from "../../common/components/map/KakaoMapView";
import { MissingDestination } from "../components/MissingDestination";
import { MapBackButton } from "../../common/components/map/MapBackButton";
import { styles } from "./ConfirmLocationScreen.styles";

import { decodeRouteParam, encodeRouteParam } from "../../common/lib/routeParams";
import type { LatLng, NativeDestination } from "../../common/types/types";
import { MapMarkerType } from "../../common/enums/map";
import { MapBackButtonSize } from "../../common/enums/map";

export function ConfirmLocationScreen() {
  const insets: EdgeInsets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ destination?: string; manualOrigin?: string }>();
  const destination = decodeRouteParam<NativeDestination>(params.destination);
  const manualOrigin = decodeRouteParam<LatLng>(params.manualOrigin);

  if (!destination) {
    return (
      <MissingDestination
        action={
          <Pressable
            onPress={() => router.push("/place-search")}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>목적지 검색하기</Text>
          </Pressable>
        }
      />
    );
  }

  const center = { lat: destination.lat, lng: destination.lng };

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={center}
        level={2}
        markers={[
          {
            lat: destination.lat, lng: destination.lng, type: MapMarkerType.END
          },
        ]}
        style={styles.map}
      />
      <View pointerEvents="none" style={styles.crosshairWrap}>
        <Text style={styles.crosshair}>✛</Text>
      </View>
      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={["top"]}>
        <View pointerEvents="box-none" style={styles.header}>
          <MapBackButton onPress={() => router.back()} size={MapBackButtonSize.LARGE} />
          <View style={styles.headerPill}>
            <Text style={styles.headerPillText}>목적지 확인</Text>
          </View>
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View style={[styles.sheet, { paddingBottom: spacing(8) + insets.bottom }]}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>이 목적지가 맞나요?</Text>
          <View style={styles.destCard}>
            <View style={styles.destIcon}>
              <Text style={styles.destIconText}>📍</Text>
            </View>
            <View style={styles.destBody}>
              <Text style={styles.destName}>{destination.name}</Text>
              <Text style={styles.destAddress}>{destination.address}</Text>
            </View>
          </View>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/route-comparison",
                params: {
                  destination: encodeRouteParam(destination),
                  ...(manualOrigin ? { manualOrigin: encodeRouteParam(manualOrigin) } : {}),
                },
              })
            }
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>안심 경로 보기</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
