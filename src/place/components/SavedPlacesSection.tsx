import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { SavedPlace } from "../types/place";
import { SavedPlaceForm } from "./SavedPlaceForm";
import { SavedPlaceFormFields } from "./SavedPlaceFormFields";
import { createStyles } from "./SavedPlacesSection.styles";
import { useStyles } from "../../common/lib/theme";
import { SavedPlaceFormMode } from "../enums/savedPlaceForm";
import { useSavedPlacesSection, type SavedPlacesSectionState } from "../hooks/useSavedPlacesSection";
import { FormModal } from "../../common/components/modal/FormModal";

export function SavedPlacesSection({ onRegister }: { onRegister: (savedPlace: SavedPlace) => void }) {
  const styles = useStyles(createStyles);
  const {
    savedPlaces, form, canAdd, openAddForm, openEditForm, cancelForm, changeFormIcon, changeFormLabel,
    submitForm, removeSavedPlaceById, clearPlace
  }: SavedPlacesSectionState = useSavedPlacesSection();

  const rows: ReactElement[] = [];
  for (const savedPlace of savedPlaces) {
    const isSet: boolean = savedPlace.place.address !== "";
    const isEditing: boolean = form.mode === SavedPlaceFormMode.EDIT && form.savedPlaceId === savedPlace.id;
    rows.push(
      <View key={savedPlace.id}>
        <View style={styles.row}>
          <Pressable
            onPress={() => (isEditing ? cancelForm() : openEditForm(savedPlace))}
            accessibilityRole="button"
            accessibilityLabel={`${savedPlace.label} 이름·이모지 수정`}
            style={({ pressed }) => [styles.iconButton, pressed && styles.rowPressed]}
          >
            <Text style={styles.icon}>{savedPlace.icon}</Text>
          </Pressable>
          <Pressable
            onPress={() => onRegister(savedPlace)}
            accessibilityRole="button"
            accessibilityLabel={isSet ? `${savedPlace.label} 변경` : `${savedPlace.label} 등록하기`}
            style={({ pressed }) => [styles.body, pressed && styles.rowPressed]}
          >
            <Text style={styles.label}>{savedPlace.label}</Text>
            <Text style={styles.value} numberOfLines={1}>
              {isSet ? savedPlace.place.address : "등록하려면 눌러 주세요"}
            </Text>
          </Pressable>
          {isSet ? (
            <Pressable
              onPress={() => void clearPlace(savedPlace)}
              accessibilityRole="button"
              accessibilityLabel={`${savedPlace.label} 등록 해제`}
              style={({ pressed }) => [styles.clearButton, pressed && styles.rowPressed]}
            >
              <Text style={styles.clearIcon}>🗑</Text>
            </Pressable>
          ) : (
            <Text style={styles.chevron}>›</Text>
          )}
        </View>

        {isEditing && (
          <SavedPlaceForm
            form={form}
            changeFormIcon={changeFormIcon}
            changeFormLabel={changeFormLabel}
            cancelForm={cancelForm}
            submitForm={submitForm}
            onRemove={() => void removeSavedPlaceById(savedPlace)}
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <View>
        <Text style={styles.title}>저장한 장소</Text>
        <Text style={styles.description}>
          등록해 두면 목적지를 매번 검색하지 않아도 돼요. 이모지를 누르면 이름과 아이콘을 바꿀 수
          있어요.
        </Text>
      </View>

      <View style={styles.list}>
        {rows}
      </View>

      {canAdd && (
        <Pressable
          onPress={openAddForm}
          accessibilityRole="button"
          accessibilityLabel="저장한 장소 추가"
          style={({ pressed }) => [styles.addButton, pressed && styles.rowPressed]}
        >
          <Text style={styles.addButtonText}>＋ 새 장소 추가</Text>
        </Pressable>
      )}

      <FormModal
        visible={form.mode === SavedPlaceFormMode.ADD}
        title="새 장소 추가"
        submitText="추가"
        cancelText="취소"
        onCancel={cancelForm}
        onSubmit={submitForm}
      >
        <SavedPlaceFormFields
          form={form}
          changeFormIcon={changeFormIcon}
          changeFormLabel={changeFormLabel}
        />
      </FormModal>
    </View>
  );
}
