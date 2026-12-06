import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { positionMarker } from "../../common/lib/mapMarker";
import { spacing } from "../../common/lib/theme";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { styles } from "./ConfirmLocationScreen.styles";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { MapMarkerType } from "../../common/enums/map";
import { CONFIRM_LOCATION_MAP_LEVEL, ConfirmLocationLabel } from "../enums/confirmLocation";
import { MapBackButtonSize } from "../enums/mapBackButton";

type Props = NativeStackScreenProps<RootStackParamList, "ConfirmLocation">;

export function ConfirmLocationScreen({ navigation, route }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { destination, origin }: RootStackParamList["ConfirmLocation"] = route.params;

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={destination}
        level={CONFIRM_LOCATION_MAP_LEVEL}
        markers={[positionMarker(MapMarkerType.END, destination)]}
        style={styles.map}
      />
      <View pointerEvents="none" style={styles.crosshairWrap}>
        <Text style={styles.crosshair}>{ConfirmLocationLabel.CROSSHAIR}</Text>
      </View>
      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={["top"]}>
        <View pointerEvents="box-none" style={styles.header}>
          <MapBackButton onPress={navigation.goBack} size={MapBackButtonSize.LARGE} />
          <View style={styles.headerPill}>
            <Text style={styles.headerPillText}>{ConfirmLocationLabel.HEADER}</Text>
          </View>
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View style={[styles.sheet, { paddingBottom: spacing(8) + insets.bottom }]}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>{ConfirmLocationLabel.TITLE}</Text>
          <View style={styles.destCard}>
            <View style={styles.destIcon}>
              <Text style={styles.destIconText}>{ConfirmLocationLabel.DESTINATION_ICON}</Text>
            </View>
            <View style={styles.destBody}>
              <Text style={styles.destName}>{destination.name}</Text>
              <Text style={styles.destAddress}>{destination.address}</Text>
            </View>
          </View>
          <Pressable
            onPress={() => navigation.navigate("RouteComparison", { destination, origin })}
            accessibilityRole="button"
            style={({ pressed }: PressableStateCallbackType) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>{ConfirmLocationLabel.SHOW_ROUTES}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
