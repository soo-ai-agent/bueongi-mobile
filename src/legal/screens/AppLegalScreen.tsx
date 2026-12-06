import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { AppLegalLabel, PERMISSION_NOTICE_TEXT, SOURCE_NOTICE_TEXT } from "../enums/appLegal";
import { OSS_LICENSES } from "../lib/ossLicenses";
import { styles } from "./AppLegalScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "AppLegal">;

export function AppLegalScreen({ navigation }: Props): ReactElement {
  const goBack = (): void => navigation.goBack();
  const licenseRows: ReactElement[] = [];
  for (const row of OSS_LICENSES) {
    licenseRows.push(
      <View key={row.name} style={styles.itemRow}>
        <Text style={styles.itemName}>{row.name} {row.version}</Text>
        <Text style={styles.itemLicense}>{row.license}</Text>
      </View>,
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel={AppLegalLabel.BACK}
            style={styles.backButton}
          >
            <Text style={styles.back}>{AppLegalLabel.BACK_ICON}</Text>
          </Pressable>
          <Text style={styles.title}>{AppLegalLabel.TITLE}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{AppLegalLabel.PERMISSIONS_TITLE}</Text>
          <Text style={styles.body}>{PERMISSION_NOTICE_TEXT}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{AppLegalLabel.SOURCES_TITLE}</Text>
          <Text style={styles.body}>{SOURCE_NOTICE_TEXT}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{AppLegalLabel.LICENSES_TITLE}</Text>
          <Text style={styles.body}>{AppLegalLabel.LICENSES_BODY}</Text>
          {licenseRows}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
