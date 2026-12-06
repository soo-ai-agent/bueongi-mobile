import type { ReactElement } from "react";
import { colors } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./GuardianScreen.styles";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { AppTab } from "../../common/enums/navigation";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { GUARDIAN_NAME_MAX_LENGTH, GuardianLabel, removeGuardianLabelOf } from "../enums/emergency";
import { useGuardians, type Guardians } from "../hooks/useGuardians";
import { FormModal } from "../../common/components/modal/FormModal";
import { AdBanner } from "../../common/components/ads/AdBanner";

type Props = NativeStackScreenProps<RootStackParamList, "Guardians">;

export function GuardianScreen({ navigation }: Props): ReactElement {
  const {
    guardians, noticeText, isGuardianListEmpty, canAddGuardian, isAddFormOpen, guardianName, guardianPhone,
    changeGuardianName, changeGuardianPhone, openAddForm, closeAddForm, submitGuardian, removeGuardianById
  }: Guardians = useGuardians();
  const goBack = (): void => navigation.goBack();
  const openAppLegal = (): void => navigation.navigate("AppLegal");

  const guardianCards: ReactElement[] = [];
  for (const guardian of guardians) {
    guardianCards.push(
      <View key={guardian.id} style={styles.guardianCard}>
        <View style={styles.guardianAccent} />
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{GuardianLabel.AVATAR}</Text>
        </View>
        <View style={styles.guardianBody}>
          <Text style={styles.guardianName}>{guardian.name}</Text>
          <Text style={styles.guardianPhone}>{GuardianLabel.PHONE_ICON} {guardian.phone}</Text>
        </View>
        <Pressable
          onPress={() => void removeGuardianById(guardian.id)}
          accessibilityRole="button"
          accessibilityLabel={removeGuardianLabelOf(guardian.name)}
          style={styles.removeButton}
        >
          <Text style={styles.removeButtonText}>{GuardianLabel.REMOVE_ICON}</Text>
        </Pressable>
      </View>,
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={GuardianLabel.BACK}
          style={styles.headerButton}
        >
          <Text style={styles.headerButtonText}>{GuardianLabel.BACK_ICON}</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{GuardianLabel.TITLE}</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>{GuardianLabel.SECTION_TITLE}</Text>
        <View style={styles.notice}>
          <Text style={styles.noticeIcon}>{GuardianLabel.NOTICE_ICON}</Text>
          <Text style={styles.noticeText}>{noticeText}</Text>
        </View>

        {isGuardianListEmpty && <Text style={styles.emptyText}>{GuardianLabel.EMPTY}</Text>}

        {guardianCards}

        {canAddGuardian && (
          <Pressable
            onPress={openAddForm}
            accessibilityRole="button"
            style={styles.addButton}
          >
            <View style={styles.addButtonIcon}>
              <Text style={styles.addButtonPlus}>{GuardianLabel.ADD_ICON}</Text>
            </View>
            <Text style={styles.addButtonLabel}>{GuardianLabel.ADD}</Text>
          </Pressable>
        )}

        <Pressable
          onPress={openAppLegal}
          accessibilityRole="button"
          style={styles.legalLink}
        >
          <Text style={styles.legalLinkText}>{GuardianLabel.LEGAL_LINK}</Text>
        </Pressable>
      </ScrollView>

      <FormModal
        visible={isAddFormOpen}
        title={GuardianLabel.ADD}
        submitText={GuardianLabel.ADD_FORM_SUBMIT}
        cancelText={GuardianLabel.CANCEL}
        onCancel={closeAddForm}
        onSubmit={submitGuardian}
      >
        <TextInput
          autoFocus
          placeholder={GuardianLabel.NAME_PLACEHOLDER}
          placeholderTextColor={colors.textMuted}
          value={guardianName}
          onChangeText={changeGuardianName}
          maxLength={GUARDIAN_NAME_MAX_LENGTH}
          style={styles.input}
        />
        <TextInput
          placeholder={GuardianLabel.PHONE_PLACEHOLDER}
          placeholderTextColor={colors.textMuted}
          value={guardianPhone}
          onChangeText={changeGuardianPhone}
          keyboardType="phone-pad"
          style={styles.input}
        />
      </FormModal>

      <View style={styles.adSlot}>
        <AdBanner />
      </View>
      <BottomTabBar active={AppTab.ME} />
    </SafeAreaView>
  );
}
