import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import type { SavedPlace, SavedPlaceRow } from "../types/place";
import { SavedPlaceForm } from "./SavedPlaceForm";
import { SavedPlaceFormFields } from "./SavedPlaceFormFields";
import { ROW_ICON_SIZE, styles } from "./SavedPlacesSection.styles";
import { PlaceResultMessages, SavedPlaceListStatus, savedPlaceLimitMessage } from "../enums/place";
import { clearLabelOf, editLabelOf, SavedPlaceFormMode, SavedPlaceLabel } from "../enums/savedPlaceForm";
import { useSavedPlaceChanges, type SavedPlaceChanges } from "../hooks/useSavedPlaceChanges";
import { useSavedPlaceForm, type SavedPlaceFormState } from "../hooks/useSavedPlaceForm";
import { useSavedPlaceList, type SavedPlaceList } from "../hooks/useSavedPlaceList";
import { savedPlaceRowsOf } from "../services/savedPlaceForm";
import { MAX_SAVED_PLACES } from "../services/savedPlaces";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { FormModal } from "../../common/components/modal/FormModal";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";

const CLEAR_ICON: ReactElement = <Icon name={IconName.TRASH} size={ROW_ICON_SIZE} color={colors.textDim} />;
const CHEVRON: ReactElement = (
  <View style={styles.chevron}>
    <Icon name={IconName.FORWARD} size={ROW_ICON_SIZE} color={colors.textMuted} />
  </View>
);
const ADD_ICON: ReactElement = <Icon name={IconName.ADD} size={ROW_ICON_SIZE} color={colors.textDim} />;

export function SavedPlacesSection({ onRegister }: { onRegister: (savedPlace: SavedPlace) => void }): ReactElement {
  const savedPlaceList: SavedPlaceList = useSavedPlaceList();
  const savedPlaceForm: SavedPlaceFormState = useSavedPlaceForm();
  const { form, openAddForm, closeForm, changeFormIcon, changeFormLabel }: SavedPlaceFormState = savedPlaceForm;
  const { canAdd, isFull, toggleEditForm, submitForm, removeSavedPlaceById, clearPlace }: SavedPlaceChanges =
    useSavedPlaceChanges(savedPlaceList, savedPlaceForm);
  const rows: SavedPlaceRow[] = savedPlaceRowsOf(savedPlaceList.savedPlaces, form);

  const rowElements: ReactElement[] = [];
  for (const row of rows) {
    const { savedPlace }: SavedPlaceRow = row;
    rowElements.push(
      <View key={savedPlace.id}>
        <View style={styles.row}>
          <Pressable
            onPress={() => toggleEditForm(row)}
            accessibilityRole="button"
            accessibilityLabel={editLabelOf(savedPlace.label)}
            style={({ pressed }: PressableStateCallbackType) => [styles.iconButton, pressed ? styles.rowPressed : null]}
          >
            <Text style={styles.icon}>{savedPlace.icon}</Text>
          </Pressable>
          <Pressable
            onPress={() => onRegister(savedPlace)}
            accessibilityRole="button"
            accessibilityLabel={row.registerLabel}
            style={({ pressed }: PressableStateCallbackType) => [styles.body, pressed ? styles.rowPressed : null]}
          >
            <Text style={styles.label}>{savedPlace.label}</Text>
            <Text style={styles.value} numberOfLines={1}>{row.valueText}</Text>
          </Pressable>
          {row.isRegistered ? (
            <Pressable
              onPress={() => void clearPlace(savedPlace)}
              accessibilityRole="button"
              accessibilityLabel={clearLabelOf(savedPlace.label)}
              style={({ pressed }: PressableStateCallbackType) => [
                styles.clearButton, pressed ? styles.rowPressed : null,
              ]}
            >
              {CLEAR_ICON}
            </Pressable>
          ) : CHEVRON}
        </View>

        {row.isEditing ? (
          <SavedPlaceForm
            form={form}
            onChangeIcon={changeFormIcon}
            onChangeLabel={changeFormLabel}
            onCancel={closeForm}
            onSubmit={submitForm}
            onRemove={() => void removeSavedPlaceById(savedPlace.id)}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <View>
        <Text style={styles.title}>{SavedPlaceLabel.TITLE}</Text>
        <Text style={styles.description}>{SavedPlaceLabel.DESCRIPTION}</Text>
      </View>

      <View style={styles.list}>
        {rowElements}
      </View>

      {savedPlaceList.listStatus === SavedPlaceListStatus.UNREADABLE ? (
        <View style={styles.unreadable}>
          <Text style={styles.description}>{PlaceResultMessages.LIST_UNREADABLE}</Text>
          <Button
            label={SavedPlaceLabel.RETRY}
            variant={ButtonVariant.SECONDARY}
            icon={IconName.REFRESH}
            onPress={savedPlaceList.reloadSavedPlaces}
          />
        </View>
      ) : null}

      {canAdd ? (
        <Pressable
          onPress={openAddForm}
          accessibilityRole="button"
          accessibilityLabel={SavedPlaceLabel.ADD}
          style={({ pressed }: PressableStateCallbackType) => [styles.addButton, pressed ? styles.rowPressed : null]}
        >
          {ADD_ICON}
          <Text style={styles.addButtonText}>{SavedPlaceLabel.ADD_FORM_TITLE}</Text>
        </Pressable>
      ) : null}

      {isFull ? <Text style={styles.description}>{savedPlaceLimitMessage(MAX_SAVED_PLACES)}</Text> : null}

      <FormModal
        visible={form.mode === SavedPlaceFormMode.ADD}
        title={SavedPlaceLabel.ADD_FORM_TITLE}
        submitText={SavedPlaceLabel.ADD_FORM_SUBMIT}
        cancelText={SavedPlaceLabel.CANCEL}
        onCancel={closeForm}
        onSubmit={submitForm}
      >
        <SavedPlaceFormFields
          form={form}
          onChangeIcon={changeFormIcon}
          onChangeLabel={changeFormLabel}
        />
      </FormModal>
    </View>
  );
}
