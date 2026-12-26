import type { ReactElement } from "react";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import type { PlatformOSType, TextStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BackButton } from "../../common/components/BackButton";
import { ConfirmSheet } from "../../common/components/ConfirmSheet";
import { Icon } from "../../common/components/Icon";
import { BackIconSize } from "../../common/enums/backButton";
import { ButtonKind } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { useConfirmOpen, type ConfirmOpen } from "../../common/hooks/useConfirmOpen";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, UserLocation, DestinationPick } from "../../common/types/types";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { BASIC_MAP } from "../../map/enums/basicMap";
import { HomeSetupPin } from "../components/HomeSetupPin";
import { HomeSetupSheet } from "../components/HomeSetupSheet";
import { HomeDeleteLabel, HomeSetupLabel } from "../enums/homeSetup";
import { HomeAddressStatus } from "../enums/place";
import { useHomeAddress } from "../hooks/useHomeAddress";
import { useHomeSetupForm, type HomeSetupForm } from "../hooks/useHomeSetupForm";
import { useHomeSetupPick, type HomeSetupPickState } from "../hooks/useHomeSetupPick";
import { deleteHomeAddress, getHomeSetupCenter, getHomeSetupMapKey, getHomeSetupSearchText, getHomeSetupStart, getHomeSetupView } from "../services/homeSetup";
import type { HomeAddress, HomeSetupView } from "../types/place";
import { HOME_SETUP_MAP_LEVEL, SEARCH_ICON_SIZE, getSearchTextStyle, styles } from "./HomeSetupScreen.styles";

const NO_MARKERS: MapMarker[] = [];

type Props = NativeStackScreenProps<RootStackParamList, "HomeSetup">;

type KeyboardBehavior = "padding" | "height";

function getKeyboardBehavior(os: PlatformOSType): KeyboardBehavior {
  if (os === "ios") {
    return "padding";
  }
  return "height";
}

export function HomeSetupScreen({ navigation, route }: Props): ReactElement {
  const goBack = (): void => navigation.goBack();
  const openSearch = (): void => navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.HOME });
  const searchedPlace: DestinationPick = route.params.place;
  const homeAddress: HomeAddress = useHomeAddress();
  const isHomeRead: boolean = homeAddress.status !== HomeAddressStatus.LOADING;
  const startPlace: DestinationPick = getHomeSetupStart(searchedPlace, homeAddress);
  const userLocation: UserLocation = useUserLocation();
  const center: LatLng = getHomeSetupCenter(startPlace, userLocation);
  const { pick, pickCenter }: HomeSetupPickState = useHomeSetupPick();
  const { address, addressHint, canSave }: HomeSetupView = getHomeSetupView(pick);
  const { detail, saveDetail, save }: HomeSetupForm = useHomeSetupForm(pick, homeAddress, goBack);
  const searchTextStyle: TextStyle = getSearchTextStyle(searchedPlace.isPicked);
  const keyboardBehavior: KeyboardBehavior = getKeyboardBehavior(Platform.OS);
  const deleteConfirm: ConfirmOpen = useConfirmOpen();
  const deleteHome = (): void => {
    deleteConfirm.close();
    void deleteHomeAddress(goBack);
  };

  return (
    <View style={styles.root}>
      <View style={styles.mapArea}>
        {isHomeRead ? (
          <KakaoMapView
            {...BASIC_MAP}
            key={getHomeSetupMapKey(startPlace)}
            center={center}
            level={HOME_SETUP_MAP_LEVEL}
            markers={NO_MARKERS}
            isCenterPickEnabled
            onCenterPick={pickCenter}
            style={styles.mapFill}
          />
        ) : <></>}
        <HomeSetupPin />
      </View>

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <View style={styles.searchBar}>
          <BackButton onPress={goBack} iconSize={BackIconSize.ON_MAP} />
          <TouchableOpacity
            onPress={openSearch}
            accessibilityRole="button"
            accessibilityLabel={HomeSetupLabel.SEARCH}
            activeOpacity={PRESSED_OPACITY}
            style={styles.searchButton}
          >
            <Text style={searchTextStyle} numberOfLines={1}>
              {getHomeSetupSearchText(searchedPlace)}
            </Text>
            <Icon name={IconName.SEARCH} size={SEARCH_ICON_SIZE} color={colors.textDim} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        style={styles.keyboardBox}
        behavior={keyboardBehavior}
        pointerEvents="box-none"
      >
        <HomeSetupSheet
          address={address}
          addressHint={addressHint}
          detail={detail}
          canSave={canSave}
          canDelete={homeAddress.status === HomeAddressStatus.SAVED}
          onChangeDetail={saveDetail}
          onSave={(): void => void save()}
          onDelete={deleteConfirm.open}
        />
      </KeyboardAvoidingView>

      <ConfirmSheet
        visible={deleteConfirm.isOpen}
        title={HomeDeleteLabel.TITLE}
        body={HomeDeleteLabel.BODY}
        primaryText={HomeDeleteLabel.DELETE}
        secondaryText={HomeDeleteLabel.CANCEL}
        primaryKind={ButtonKind.DANGER}
        onPrimary={deleteHome}
        onSecondary={deleteConfirm.close}
        onClose={deleteConfirm.close}
      />
    </View>
  );
}
