import type { ReactElement } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { NativeAdCard } from "../components/NativeAdCard";
import { ArrivalLabel } from "../enums/arrivalEnd";
import { getWalkResultTexts } from "../services/walkResult";
import type { WalkResultTexts } from "../services/walkResult";
import { useArrivalEnd } from "../hooks/useArrivalEnd";
import { useEarlyAdLoad } from "../hooks/useEarlyAdLoad";
import { styles } from "./ArrivalScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "Arrived">;

const OWL_SOURCE: { uri: string } = { uri: OWL_STATIC_DATA_URI };
const OWL_BADGE: ReactElement = (
  <View style={styles.owlBadge}>
    <Image source={OWL_SOURCE} style={styles.owl} accessible={false} />
  </View>
);

export function ArrivalScreen({ navigation, route }: Props): ReactElement {
  const walkResult: WalkResultTexts = getWalkResultTexts(route.params);
  const goHome = (): void => navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  useEarlyAdLoad();
  const leave: () => void = useArrivalEnd(goHome);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {OWL_BADGE}
        <View style={styles.texts}>
          <Text style={styles.title} accessibilityRole="header">{ArrivalLabel.TITLE}</Text>
          <Text style={styles.subtitle}>{ArrivalLabel.SUBTITLE}</Text>
        </View>
        <View style={styles.walkResult}>
          <View style={styles.resultItem}>
            <Text style={styles.resultValue}>{walkResult.duration}</Text>
            <Text style={styles.resultLabel}>{ArrivalLabel.DURATION}</Text>
          </View>
          <View style={styles.resultItem}>
            <Text style={styles.resultValue}>{walkResult.distance}</Text>
            <Text style={styles.resultLabel}>{ArrivalLabel.DISTANCE}</Text>
          </View>
          <View style={styles.resultItem}>
            <Text style={styles.resultValue}>{walkResult.safetySpots}</Text>
            <Text style={styles.resultLabel}>{ArrivalLabel.SAFETY_SPOTS}</Text>
          </View>
        </View>
        <View style={styles.adSlot}>
          <NativeAdCard />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button {...BASIC_BUTTON} label={ArrivalLabel.GO_HOME} onPress={leave} />
      </View>
    </SafeAreaView>
  );
}
