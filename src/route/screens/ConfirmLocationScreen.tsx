import { Pressable, Text, View } from "react-native";
import { spacing, useStyles } from "../../common/lib/theme";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { createStyles } from "./ConfirmLocationScreen.styles";

import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { LatLng, NativeDestination } from "../../common/types/types";
import { MapMarkerType } from "../../common/enums/map";
import { MapBackButtonSize } from "../enums/mapBackButton";
type Props = NativeStackScreenProps<RootStackParamList, "ConfirmLocation">;

export function ConfirmLocationScreen({ navigation, route }: Props) {
  const styles = useStyles(createStyles);
  const insets: EdgeInsets = useSafeAreaInsets();
  const destination: NativeDestination = route.params.destination;
  const manualOrigin: LatLng | undefined = route.params.manualOrigin;

  const center: LatLng = { lat: destination.lat, lng: destination.lng };

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={center}
        level={2}
        markers={[{ lat: destination.lat, lng: destination.lng, type: MapMarkerType.END }]}
        style={styles.map}
      />
      <View pointerEvents="none" style={styles.crosshairWrap}>
        <Text style={styles.crosshair}>✛</Text>
      </View>
      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={["top"]}>
        <View pointerEvents="box-none" style={styles.header}>
          <MapBackButton onPress={navigation.goBack} size={MapBackButtonSize.LARGE} />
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
            onPress={() => {
              if (manualOrigin) {
                navigation.navigate("RouteComparison", { destination, manualOrigin });
              } else {
                navigation.navigate("RouteComparison", { destination });
              }
            }}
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
