import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType, StyleProp, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ICON_SIZE, styles } from "./GuardianScreen.styles";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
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
import { FormModal } from "../../common/components/modal/FormModal";
import { AdBanner } from "../../common/components/ads/AdBanner";

type Props = NativeStackScreenProps<RootStackParamList, "Guardians">;

const AVATAR_ICON: ReactElement = <Icon name={IconName.PERSON} size={ICON_SIZE} color={colors.text} />;
const REMOVE_ICON: ReactElement = <Icon name={IconName.TRASH} size={ICON_SIZE} color={colors.textDim} />;
const NOTICE_ICON: ReactElement = <Icon name={IconName.INFO} size={ICON_SIZE} color={colors.blue} />;
const LEGAL_ICON: ReactElement = <Icon name={IconName.DOCUMENT} size={ICON_SIZE} color={colors.text} />;
const LEGAL_CHEVRON: ReactElement = <Icon name={IconName.FORWARD} size={ICON_SIZE} color={colors.textDim} />;

function removeButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.removeButton, pressed ? styles.pressed : null];
}

function legalLinkStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.legalLink, pressed ? styles.pressed : null];
}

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
          <Button label={GuardianLabel.RETRY} variant={ButtonVariant.SECONDARY} onPress={onRetry} />
        </View>
      );
    case GuardianListStatus.LOADED:
      return (
        <>
          {isEmpty ? <Text style={styles.emptyText}>{GuardianLabel.EMPTY}</Text> : null}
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
  const { isAddFormOpen, openAddForm, closeAddForm, finishAdding }: GuardianAddForm =
    useGuardianAddForm(clearGuardianForm, replaceGuardians);
  const { registerGuardian }: GuardianRegistration =
    useGuardianRegistration(guardianName, guardianPhone, finishAdding);
  const goBack = (): void => navigation.goBack();
  const openAppLegal = (): void => navigation.navigate("AppLegal");

  const guardianCards: ReactElement[] = [];
  for (const guardian of guardians) {
    guardianCards.push(
      <View key={guardian.id} style={styles.guardianCard}>
        <View style={styles.avatar}>{AVATAR_ICON}</View>
        <View style={styles.guardianBody}>
          <Text style={styles.guardianName}>{guardian.name}</Text>
          <Text style={styles.guardianPhone}>{guardian.phone}</Text>
        </View>
        <Pressable
          onPress={() => void removeGuardianById(guardian.id)}
          accessibilityRole="button"
          accessibilityLabel={removeGuardianLabelOf(guardian.name)}
          style={removeButtonStyle}
        >
          {REMOVE_ICON}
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
          {NOTICE_ICON}
          <Text style={styles.noticeText}>{guardianNoticeOf(MAX_GUARDIANS)}</Text>
        </View>

        <GuardianList
          listStatus={listStatus}
          isEmpty={isGuardianListEmpty}
          guardianCards={guardianCards}
          onRetry={reloadGuardians}
        />

        {canAddGuardian ? (
          <Button
            label={GuardianLabel.ADD} variant={ButtonVariant.SECONDARY} icon={IconName.ADD} onPress={openAddForm}
          />
        ) : null}

        <Pressable onPress={openAppLegal} accessibilityRole="button" style={legalLinkStyle}>
          <View style={styles.legalIcon}>{LEGAL_ICON}</View>
          <Text style={styles.legalLinkText}>{GuardianLabel.LEGAL_LINK}</Text>
          {LEGAL_CHEVRON}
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
