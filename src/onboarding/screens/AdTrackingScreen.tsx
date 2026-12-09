import type { ReactElement } from "react";
import { Image, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { colors } from "../../common/lib/theme";
import { AdTrackingLabel } from "../enums/adTracking";
import { useAdTrackingRequest, type AdTrackingRequest } from "../hooks/useAdTrackingRequest";
import { AD_TRACKING_POINTS, type AdTrackingPoint } from "../lib/adTrackingPoints";
import { POINT_ICON_SIZE, styles } from "./AdTrackingScreen.styles";

const OWL_SOURCE: { uri: string } = { uri: OWL_STATIC_DATA_URI };

export function AdTrackingScreen({ onDone }: { onDone: () => void }): ReactElement {
  const { askTracking }: AdTrackingRequest = useAdTrackingRequest(onDone);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.owlCircle}>
        <Image source={OWL_SOURCE} accessible={false} style={styles.owl} />
      </View>
      <View style={styles.header}>
        <Text style={styles.title}>{AdTrackingLabel.TITLE}</Text>
        <Text style={styles.description}>{AdTrackingLabel.DESCRIPTION}</Text>
      </View>
      <View style={styles.card}>
        {AD_TRACKING_POINTS.map((point: AdTrackingPoint) => (
          <View key={point.text} style={styles.point}>
            <View style={styles.pointIcon}>
              <Icon name={point.icon} size={POINT_ICON_SIZE} color={colors.primary} />
            </View>
            <Text style={styles.pointText}>{point.text}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.note}>{AdTrackingLabel.SETTINGS_NOTE}</Text>
      <View style={styles.footer}>
        <Button {...BASIC_BUTTON} label={AdTrackingLabel.CONTINUE} onPress={askTracking} />
      </View>
    </SafeAreaView>
  );
}
