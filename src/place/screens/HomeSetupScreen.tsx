import type { ReactElement } from "react";
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import type { PlatformOSType, PressableStateCallbackType, StyleProp, TextStyle, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors } from "../../common/lib/theme";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, UserLocation, DestinationPick } from "../../common/types/types";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { BASIC_MAP } from "../../map/enums/basicMap";
import { HomeSetupLabel } from "../enums/homeSetup";
import { useHomeSetupForm, type HomeSetupForm } from "../hooks/useHomeSetupForm";
import { useHomeSetupPick, type HomeSetupPickState } from "../hooks/useHomeSetupPick";
import {
  getHomeSetupCenter, getHomeSetupMapKey, getHomeSetupSearchText, getHomeSetupView,
} from "../services/homeSetup";
import type { HomeSetupView } from "../types/place";
import {
  ADDRESS_ICON_SIZE, BACK_ICON_SIZE, HOME_SETUP_MAP_LEVEL, PIN_ICON_SIZE, SEARCH_ICON_SIZE, styles
} from "./HomeSetupScreen.styles";

const NO_MARKERS: MapMarker[] = [];

type Props = NativeStackScreenProps<RootStackParamList, "HomeSetup">;

type KeyboardBehavior = "padding" | "height";

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;
const SEARCH_ICON: ReactElement = <Icon name={IconName.SEARCH} size={SEARCH_ICON_SIZE} color={colors.textDim} />;
const ADDRESS_ICON: ReactElement = (
  <View style={styles.addressIcon}>
    <Icon name={IconName.PIN} size={ADDRESS_ICON_SIZE} color={colors.primary} />
  </View>
);

const HOME_PIN: ReactElement = (
  <View style={styles.pinOverlay} pointerEvents="none">
    <View style={styles.pinBox}>
      <Text style={styles.mapHint}>{HomeSetupLabel.MAP_HINT}</Text>
      <View style={styles.pinShadow} />
      <View style={styles.pinHead} accessibilityRole="image" accessibilityLabel={HomeSetupLabel.PIN}>
        <View style={styles.pinIcon}>
          <Icon name={IconName.HOME} size={PIN_ICON_SIZE} color={colors.onPrimaryText} />
        </View>
      </View>
    </View>
  </View>
);

function getBackButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.backButton, getStyleWhen(pressed, styles.pressed)];
}

function getSearchButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.searchButton, getStyleWhen(pressed, styles.pressed)];
}

function getSearchTextStyle(isPicked: boolean): TextStyle {
  if (isPicked) {
    return styles.searchTextFilled;
  }
  return styles.searchText;
}

function getKeyboardBehavior(os: PlatformOSType): KeyboardBehavior {
  if (os === "ios") {
    return "padding";
  }
  return "height";
}

export function HomeSetupScreen({ navigation, route }: Props): ReactElement {
  const goBack = (): void => navigation.goBack();
  const openSearch = (): void => navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.HOME });
  const destinationPick: DestinationPick = route.params.place;
  const userLocation: UserLocation = useUserLocation();
  const center: LatLng = getHomeSetupCenter(destinationPick, userLocation);
  const { pick, pickCenter }: HomeSetupPickState = useHomeSetupPick();
  const { address, addressHint, canSave }: HomeSetupView = getHomeSetupView(pick);
  const { detail, saveDetail, save }: HomeSetupForm = useHomeSetupForm(pick, goBack);
  const searchTextStyle: TextStyle = getSearchTextStyle(destinationPick.isPicked);
  const keyboardBehavior: KeyboardBehavior = getKeyboardBehavior(Platform.OS);

  return (
    <View style={styles.root}>
      <View style={styles.mapArea}>
        <KakaoMapView
          {...BASIC_MAP}
          key={getHomeSetupMapKey(destinationPick)}
          center={center}
          level={HOME_SETUP_MAP_LEVEL}
          markers={NO_MARKERS}
          isCenterPickEnabled
          onCenterPick={pickCenter}
          style={styles.mapFill}
        />
        {HOME_PIN}
      </View>

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <View style={styles.searchBar}>
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel={HomeSetupLabel.BACK}
            style={getBackButtonStyle}
          >
            {BACK_ICON}
          </Pressable>
          <Pressable
            onPress={openSearch}
            accessibilityRole="button"
            accessibilityLabel={HomeSetupLabel.SEARCH}
            style={getSearchButtonStyle}
          >
            <Text style={searchTextStyle} numberOfLines={1}>
              {getHomeSetupSearchText(destinationPick)}
            </Text>
            {SEARCH_ICON}
          </Pressable>
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        style={styles.keyboardBox}
        behavior={keyboardBehavior}
        pointerEvents="box-none"
      >
        <SafeAreaView style={styles.sheet} edges={["bottom"]}>
          <Text style={styles.title} accessibilityRole="header">{HomeSetupLabel.TITLE}</Text>
          <View style={styles.addressRow}>
            {ADDRESS_ICON}
            <View style={styles.addressBody}>
              <Text style={styles.address}>{address}</Text>
              <Text style={styles.addressHint}>{addressHint}</Text>
            </View>
          </View>
          <View style={styles.detailField}>
            <Text style={styles.detailLabel}>{HomeSetupLabel.DETAIL}</Text>
            <TextInput
              value={detail}
              onChangeText={saveDetail}
              placeholder={HomeSetupLabel.DETAIL_PLACEHOLDER}
              placeholderTextColor={colors.textDim}
              accessibilityLabel={HomeSetupLabel.DETAIL}
              style={styles.detailInput}
            />
          </View>
          <Button {...BASIC_BUTTON} label={HomeSetupLabel.SAVE} onPress={() => void save()} disabled={!canSave} />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
