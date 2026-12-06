import type { ReactElement } from "react";
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { colors } from "../../common/lib/theme";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { UserLocation } from "../../common/types/types";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { HomeSetupLabel } from "../enums/homeSetup";
import { useHomeSetupForm, type HomeSetupForm } from "../hooks/useHomeSetupForm";
import { destinationSelectionOf } from "../lib/destinationSelection";
import { homeSetupViewOf } from "../services/homeSetup";
import type { DestinationSelection, HomeSetupView } from "../types/place";
import {
  ADDRESS_ICON_SIZE, BACK_ICON_SIZE, HOME_SETUP_MAP_LEVEL, SEARCH_ICON_SIZE, styles
} from "./HomeSetupScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "HomeSetup">;

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;
const SEARCH_ICON: ReactElement = <Icon name={IconName.SEARCH} size={SEARCH_ICON_SIZE} color={colors.textDim} />;
const ADDRESS_ICON: ReactElement = (
  <View style={styles.addressIcon}>
    <Icon name={IconName.PIN} size={ADDRESS_ICON_SIZE} color={colors.primary} />
  </View>
);

export function HomeSetupScreen({ navigation, route }: Props): ReactElement {
  const goBack = (): void => navigation.goBack();
  const openSearch = (): void => navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.HOME });
  const selection: DestinationSelection = destinationSelectionOf(route.params.place);
  const userLocation: UserLocation = useUserLocation();
  const { center, markers, address, addressHint, canSave }: HomeSetupView = homeSetupViewOf(selection, userLocation);
  const { detail, changeDetail, save }: HomeSetupForm = useHomeSetupForm(selection, goBack);

  return (
    <View style={styles.root}>
      <KakaoMapView center={center} level={HOME_SETUP_MAP_LEVEL} markers={markers} style={styles.mapFill} />

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <View style={styles.searchBar}>
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel={HomeSetupLabel.BACK}
            style={({ pressed }: PressableStateCallbackType) => [styles.backButton, pressed ? styles.pressed : null]}
          >
            {BACK_ICON}
          </Pressable>
          <Pressable
            onPress={openSearch}
            accessibilityRole="button"
            accessibilityLabel={HomeSetupLabel.SEARCH}
            style={({ pressed }: PressableStateCallbackType) => [styles.searchTrigger, pressed ? styles.pressed : null]}
          >
            <Text style={styles.searchText} numberOfLines={1}>{HomeSetupLabel.SEARCH_PLACEHOLDER}</Text>
            {SEARCH_ICON}
          </Pressable>
        </View>
        {canSave ? null : <Text style={styles.mapHint}>{HomeSetupLabel.MAP_HINT}</Text>}
      </SafeAreaView>

      <KeyboardAvoidingView
        style={styles.keyboardAvoider}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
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
              onChangeText={changeDetail}
              placeholder={HomeSetupLabel.DETAIL_PLACEHOLDER}
              placeholderTextColor={colors.textDim}
              accessibilityLabel={HomeSetupLabel.DETAIL}
              style={styles.detailInput}
            />
          </View>
          <Button label={HomeSetupLabel.SAVE} onPress={() => void save()} disabled={!canSave} />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
