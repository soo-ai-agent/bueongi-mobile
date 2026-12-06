import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { mapHeaderStyles, mapSheetStyles } from "../components/MapChrome.styles";
import { CROSSHAIR_ICON_SIZE, DESTINATION_ICON_SIZE, styles } from "./ConfirmLocationScreen.styles";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { CONFIRM_LOCATION_MAP_LEVEL, ConfirmLocationLabel } from "../enums/confirmLocation";
import { buildConfirmMarkers } from "../lib/confirmMarkers";

type Props = NativeStackScreenProps<RootStackParamList, "ConfirmLocation">;

const CROSSHAIR: ReactElement = (
  <View pointerEvents="none" style={styles.crosshairWrap}>
    <View style={styles.crosshair}>
      <Icon name={IconName.ADD} size={CROSSHAIR_ICON_SIZE} color={colors.primary} />
    </View>
  </View>
);

const DESTINATION_ICON: ReactElement = (
  <View style={styles.destIcon}>
    <Icon name={IconName.PIN} size={DESTINATION_ICON_SIZE} color={colors.primary} />
  </View>
);

export function ConfirmLocationScreen({ navigation, route }: Props): ReactElement {
  const { destination, origin }: RootStackParamList["ConfirmLocation"] = route.params;

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={destination}
        level={CONFIRM_LOCATION_MAP_LEVEL}
        markers={buildConfirmMarkers(destination)}
        style={styles.map}
      />
      {CROSSHAIR}
      <SafeAreaView pointerEvents="box-none" style={mapHeaderStyles.safe} edges={["top"]}>
        <View style={mapHeaderStyles.card}>
          <MapBackButton onPress={navigation.goBack} />
          <Text style={mapHeaderStyles.title}>{ConfirmLocationLabel.HEADER}</Text>
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={mapSheetStyles.dock}>
        <SafeAreaView style={mapSheetStyles.sheet} edges={["bottom"]}>
          <View style={mapSheetStyles.handle} />
          <View style={mapSheetStyles.content}>
            <Text style={mapSheetStyles.title}>{ConfirmLocationLabel.TITLE}</Text>
            <View style={styles.destCard}>
              {DESTINATION_ICON}
              <View style={styles.destBody}>
                <Text style={styles.destName}>{destination.name}</Text>
                <Text style={styles.destAddress}>{destination.address}</Text>
              </View>
            </View>
            <Button
              label={ConfirmLocationLabel.SHOW_ROUTES}
              onPress={() => navigation.navigate("RouteComparison", { destination, origin })}
            />
          </View>
        </SafeAreaView>
      </View>
    </View>
  );
}
