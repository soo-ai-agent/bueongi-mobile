import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./GuardianScreen.styles";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { ScreenHeader } from "../../common/components/layout/ScreenHeader";
import { AppTab } from "../../common/enums/navigation";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { GuardianFormFields } from "../components/GuardianFormFields";
import {
  GuardianLabel, GuardianListStatus, GuardianResultMessages, guardianNoticeOf, removeGuardianLabelOf
} from "../enums/emergency";
import { useGuardianAddForm, type GuardianAddForm } from "../hooks/useGuardianAddForm";
import { useGuardianForm, type GuardianForm } from "../hooks/useGuardianForm";
import { useGuardianList, type GuardianList as GuardianListState } from "../hooks/useGuardianList";
import { useGuardianRegistration, type GuardianRegistration } from "../hooks/useGuardianRegistration";
import { MAX_GUARDIANS } from "../services/guardianRegistration";
import type { Guardian } from "../types/emergency";
import { FormModal } from "../../common/components/modal/FormModal";
import { AdBanner } from "../../common/components/ads/AdBanner";

type Props = NativeStackScreenProps<RootStackParamList, "Guardians">;

interface GuardianListProps {
  listStatus: GuardianListStatus;
  isEmpty: boolean;
  guardianCards: ReactElement[];
  onRetry: () => void;
}

function GuardianList({ listStatus, isEmpty, guardianCards, onRetry }: GuardianListProps): ReactElement {
  switch (listStatus) {
    case GuardianListStatus.LOADING:
      return <></>;
    case GuardianListStatus.UNREADABLE:
      return (
        <View style={styles.unreadable}>
          <Text style={styles.emptyText}>{GuardianResultMessages.LIST_UNREADABLE}</Text>
          <Pressable onPress={onRetry} accessibilityRole="button" style={styles.retryButton}>
            <Text style={styles.retryButtonText}>{GuardianLabel.RETRY}</Text>
          </Pressable>
        </View>
      );
    case GuardianListStatus.LOADED:
      return (
        <>
          {isEmpty && <Text style={styles.emptyText}>{GuardianLabel.EMPTY}</Text>}
          {guardianCards}
        </>
      );
    default: {
      const unhandled: never = listStatus;
      return unhandled;
    }
  }
}

export function GuardianScreen({ navigation }: Props): ReactElement {
  const {
    guardians, listStatus, isGuardianListEmpty, canAddGuardian, replaceGuardians, reloadGuardians, removeGuardianById
  }: GuardianListState = useGuardianList();
  const {
    guardianName, guardianPhone, changeGuardianName, changeGuardianPhone, clearGuardianForm
  }: GuardianForm = useGuardianForm();
  const { isAddFormOpen, openAddForm, closeAddForm }: GuardianAddForm = useGuardianAddForm(clearGuardianForm);
  const finishAdding = (registered: Guardian[]): void => {
    replaceGuardians(registered);
    closeAddForm();
  };
  const { registerGuardian }: GuardianRegistration =
    useGuardianRegistration(guardianName, guardianPhone, finishAdding);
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
      <ScreenHeader title={GuardianLabel.TITLE} onBack={goBack} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>{GuardianLabel.SECTION_TITLE}</Text>
        <View style={styles.notice}>
          <Text style={styles.noticeIcon}>{GuardianLabel.NOTICE_ICON}</Text>
          <Text style={styles.noticeText}>{guardianNoticeOf(MAX_GUARDIANS)}</Text>
        </View>

        <GuardianList
          listStatus={listStatus}
          isEmpty={isGuardianListEmpty}
          guardianCards={guardianCards}
          onRetry={reloadGuardians}
        />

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
        onSubmit={registerGuardian}
      >
        <GuardianFormFields
          guardianName={guardianName}
          guardianPhone={guardianPhone}
          onChangeName={changeGuardianName}
          onChangePhone={changeGuardianPhone}
          inputStyle={styles.input}
          shouldFocusName
        />
      </FormModal>

      <View style={styles.adSlot}>
        <AdBanner />
      </View>
      <BottomTabBar active={AppTab.ME} />
    </SafeAreaView>
  );
}
