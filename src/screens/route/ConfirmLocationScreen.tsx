import { Pressable, Text, View } from "react-native";
import { spacing } from "../../lib/common/theme";
import {
  SafeAreaView,
  useSafeAreaInsets,
  type EdgeInsets,
} from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../components/common/KakaoMapView";
import { MissingDestination } from "../../components/route/MissingDestination";
import { MapBackButton } from "../../components/common/MapBackButton";
import { styles } from "./ConfirmLocationScreen.styles";

import type { RootStackParamList } from "../../types/route/navigationTypes";
import { MapMarkerType } from "../../enums/common/map";
import { MapBackButtonSize } from "../../enums/common/map";
type Props = NativeStackScreenProps<RootStackParamList, "ConfirmLocation">;

export function ConfirmLocationScreen({ navigation, route }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const destination = route.params?.destination;
  const manualOrigin = route.params?.manualOrigin;

  if (!destination) {
    return (
      <MissingDestination
        action={
          <Pressable
            onPress={() => navigation.navigate("PlaceSearch")}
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
        level={3}
        markers={[
          {
            lat: destination.lat,
            lng: destination.lng,
            type: MapMarkerType.END,
          },
        ]}
        style={styles.map}
      />
      <View pointerEvents="none" style={styles.crosshairWrap}>
        <Text style={styles.crosshair}>✛</Text>
      </View>
      <SafeAreaView
        pointerEvents="box-none"
        style={styles.headerSafe}
        edges={["top"]}
      >
        <View pointerEvents="box-none" style={styles.header}>
          <MapBackButton
            onPress={navigation.goBack}
            size={MapBackButtonSize.LARGE}
          />
          <View style={styles.headerPill}>
            <Text style={styles.headerPillText}>목적지 확인</Text>
          </View>
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View
          style={[styles.sheet, { paddingBottom: spacing(8) + insets.bottom }]}
        >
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
              navigation.navigate("RouteComparison", {
                destination,
                ...(manualOrigin ? { manualOrigin } : {}),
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
