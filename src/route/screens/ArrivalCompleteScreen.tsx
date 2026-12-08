import type { ReactElement } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { NativeAdCard } from "../components/NativeAdCard";
import { ArrivalLabel } from "../enums/arrivalComplete";
import { arrivalStatTextsOf } from "../services/arrivalStats";
import type { ArrivalStatTexts } from "../services/arrivalStats";
import { useArrivalComplete } from "../hooks/useArrivalComplete";
import { useInterstitialPreload } from "../hooks/useInterstitialPreload";
import { styles } from "./ArrivalCompleteScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "Arrived">;

const OWL_SOURCE: { uri: string } = { uri: OWL_STATIC_DATA_URI };
const OWL_BADGE: ReactElement = (
  <View style={styles.owlBadge}>
    <Image source={OWL_SOURCE} style={styles.owl} accessible={false} />
  </View>
);

export function ArrivalCompleteScreen({ navigation, route }: Props): ReactElement {
  const stats: ArrivalStatTexts = arrivalStatTextsOf(route.params);
  const goHome = (): void => navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  useInterstitialPreload();
  const leave: () => void = useArrivalComplete(goHome);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {OWL_BADGE}
        <View style={styles.texts}>
          <Text style={styles.title} accessibilityRole="header">{ArrivalLabel.TITLE}</Text>
          <Text style={styles.subtitle}>{ArrivalLabel.SUBTITLE}</Text>
        </View>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.duration}</Text>
            <Text style={styles.statLabel}>{ArrivalLabel.DURATION}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.distance}</Text>
            <Text style={styles.statLabel}>{ArrivalLabel.DISTANCE}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.safetySpots}</Text>
            <Text style={styles.statLabel}>{ArrivalLabel.SAFETY_SPOTS}</Text>
          </View>
        </View>
        <View style={styles.adSlot}>
          <NativeAdCard />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label={ArrivalLabel.GO_HOME} onPress={leave} />
      </View>
    </SafeAreaView>
  );
}
