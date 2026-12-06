import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import type { SavedPlace, SavedPlaceRow } from "../types/place";
import { SavedPlaceForm } from "./SavedPlaceForm";
import { SavedPlaceFormFields } from "./SavedPlaceFormFields";
import { styles } from "./SavedPlacesSection.styles";
import { clearLabelOf, editLabelOf, SavedPlaceFormMode, SavedPlaceLabel } from "../enums/savedPlaceForm";
import { useSavedPlacesSection } from "../hooks/useSavedPlacesSection";
import type { SavedPlacesSectionState } from "../hooks/useSavedPlacesSection";
import { FormModal } from "../../common/components/modal/FormModal";

export function SavedPlacesSection({ onRegister }: { onRegister: (savedPlace: SavedPlace) => void }): ReactElement {
  const {
    rows, form, canAdd, openAddForm, toggleEditForm, closeForm, changeFormIcon, changeFormLabel,
    submitForm, removeSavedPlaceById, clearPlace
  }: SavedPlacesSectionState = useSavedPlacesSection();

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
            style={({ pressed }: PressableStateCallbackType) => [styles.iconButton, pressed && styles.rowPressed]}
          >
            <Text style={styles.icon}>{savedPlace.icon}</Text>
          </Pressable>
          <Pressable
            onPress={() => onRegister(savedPlace)}
            accessibilityRole="button"
            accessibilityLabel={row.registerLabel}
            style={({ pressed }: PressableStateCallbackType) => [styles.body, pressed && styles.rowPressed]}
          >
            <Text style={styles.label}>{savedPlace.label}</Text>
            <Text style={styles.value} numberOfLines={1}>{row.valueText}</Text>
          </Pressable>
          {row.isRegistered ? (
            <Pressable
              onPress={() => void clearPlace(savedPlace)}
              accessibilityRole="button"
              accessibilityLabel={clearLabelOf(savedPlace.label)}
              style={({ pressed }: PressableStateCallbackType) => [styles.clearButton, pressed && styles.rowPressed]}
            >
              <Text style={styles.clearIcon}>{SavedPlaceLabel.CLEAR_ICON}</Text>
            </Pressable>
          ) : (
            <Text style={styles.chevron}>{SavedPlaceLabel.CHEVRON}</Text>
          )}
        </View>

        {row.isEditing && (
          <SavedPlaceForm
            form={form}
            onChangeIcon={changeFormIcon}
            onChangeLabel={changeFormLabel}
            onCancel={closeForm}
            onSubmit={submitForm}
            onRemove={() => void removeSavedPlaceById(savedPlace.id)}
          />
        )}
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

      {canAdd && (
        <Pressable
          onPress={openAddForm}
          accessibilityRole="button"
          accessibilityLabel={SavedPlaceLabel.ADD}
          style={({ pressed }: PressableStateCallbackType) => [styles.addButton, pressed && styles.rowPressed]}
        >
          <Text style={styles.addButtonText}>{SavedPlaceLabel.ADD_BUTTON}</Text>
        </Pressable>
      )}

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
