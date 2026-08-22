import { Pressable, Text, TextInput, View } from "react-native";
import { colors } from "../../common/lib/theme";
import type { SavedPlaceSlot } from "../../common/types/types";
import { styles } from "./SavedPlacesSection.styles";
import { SlotFormMode } from "../enums/savedPlaceForm";
import { useSavedPlacesSection, type SavedPlacesSectionState } from "../hooks/useSavedPlacesSection";
import { FormModal } from "../../common/components/modal/FormModal";

const ICON_PRESETS: readonly string[] = [
  "🏠", "🎓", "💼", "🏥", "🏋️", "☕", "🍚", "📚", "🏦", "🚇", "⛪", "📍"
];

/** 자주 가는 장소 — 슬롯은 사용자가 자유롭게 추가·삭제하고 이름·이모지를 바꾼다.
 * 장소 등록/변경은 장소검색 saveAs 모드에 넘기고, 여기서는 목록·메타 편집·해제만 다룬다. */
export function SavedPlacesSection({ onRegister }: { onRegister: (slot: SavedPlaceSlot) => void }) {
  const {
    slots, form, canAdd, openAddForm, openEditForm, cancelForm, changeFormIcon, changeFormLabel,
    submitForm, removeSlot, clearPlace
  }: SavedPlacesSectionState = useSavedPlacesSection();

  return (
    <View style={styles.section}>
      <View>
        <Text style={styles.title}>자주 가는 장소</Text>
        <Text style={styles.desc}>
          등록해 두면 목적지를 매번 검색하지 않아도 돼요. 이모지를 누르면 이름과 아이콘을 바꿀 수
          있어요.
        </Text>
      </View>

      <View style={styles.list}>
        {slots.map((slot) => {
          const isSet: boolean = slot.place.address !== "";
          const isEditing: boolean =
            form.mode === SlotFormMode.EDIT && form.slotId === slot.id;
          return (
            <View key={slot.id}>
              <View style={styles.row}>
                <Pressable
                  onPress={() => (isEditing ? cancelForm() : openEditForm(slot))}
                  accessibilityRole="button"
                  accessibilityLabel={`${slot.label} 이름·이모지 수정`}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.rowPressed]}
                >
                  <Text style={styles.icon}>{slot.icon}</Text>
                </Pressable>
                <Pressable
                  onPress={() => onRegister(slot)}
                  accessibilityRole="button"
                  accessibilityLabel={isSet ? `${slot.label} 변경` : `${slot.label} 등록하기`}
                  style={({ pressed }) => [styles.body, pressed && styles.rowPressed]}
                >
                  <Text style={styles.label}>{slot.label}</Text>
                  <Text style={styles.value} numberOfLines={1}>
                    {isSet ? slot.place.address : "등록하려면 눌러 주세요"}
                  </Text>
                </Pressable>
                {isSet ? (
                  <Pressable
                    onPress={() => void clearPlace(slot)}
                    accessibilityRole="button"
                    accessibilityLabel={`${slot.label} 등록 해제`}
                    style={({ pressed }) => [styles.clearButton, pressed && styles.rowPressed]}
                  >
                    <Text style={styles.clearIcon}>🗑</Text>
                  </Pressable>
                ) : (
                  <Text style={styles.chevron}>›</Text>
                )}
              </View>

              {isEditing && (
                <SlotForm
                  form={form}
                  changeFormIcon={changeFormIcon}
                  changeFormLabel={changeFormLabel}
                  cancelForm={cancelForm}
                  submitForm={submitForm}
                  onRemove={() => void removeSlot(slot)}
                />
              )}
            </View>
          );
        })}
      </View>

      {canAdd && (
        <Pressable
          onPress={openAddForm}
          accessibilityRole="button"
          accessibilityLabel="자주 가는 장소 추가"
          style={({ pressed }) => [styles.addButton, pressed && styles.rowPressed]}
        >
          <Text style={styles.addButtonText}>＋ 새 장소 추가</Text>
        </Pressable>
      )}

      <FormModal
        open={form.mode === SlotFormMode.ADD}
        title="새 장소 추가"
        submitText="추가"
        cancelText="취소"
        onCancel={cancelForm}
        onSubmit={submitForm}
      >
        <SlotFormFields
          form={form}
          changeFormIcon={changeFormIcon}
          changeFormLabel={changeFormLabel}
        />
      </FormModal>
    </View>
  );
}

function SlotFormFields({
  form,
  changeFormIcon,
  changeFormLabel,
}: {
  form: { icon: string; label: string };
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
}) {
  return (
    <>
      <View style={styles.iconPresets}>
        {ICON_PRESETS.map((preset) => (
          <Pressable
            key={preset}
            onPress={() => changeFormIcon(preset)}
            accessibilityRole="button"
            accessibilityLabel={`이모지 ${preset} 선택`}
            style={[styles.iconPreset, form.icon === preset && styles.iconPresetSelected]}
          >
            <Text style={styles.iconPresetText}>{preset}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.formInputs}>
        <TextInput
          value={form.icon}
          onChangeText={changeFormIcon}
          placeholder="이모지"
          placeholderTextColor={colors.textMuted}
          maxLength={8}
          style={[styles.input, styles.iconInput]}
        />
        <TextInput
          value={form.label}
          onChangeText={changeFormLabel}
          placeholder="이름 (예: 헬스장)"
          placeholderTextColor={colors.textMuted}
          maxLength={12}
          style={[styles.input, styles.labelInput]}
        />
      </View>
    </>
  );
}

function SlotForm({
  form,
  changeFormIcon,
  changeFormLabel,
  cancelForm,
  submitForm,
  onRemove,
}: {
  form: { icon: string; label: string };
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
  cancelForm: () => void;
  submitForm: () => Promise<void>;
  // 추가 모드에는 삭제할 슬롯이 없어 생략된다.
  onRemove?: () => void;
}) {
  return (
    <View style={styles.form}>
      <SlotFormFields
        form={form}
        changeFormIcon={changeFormIcon}
        changeFormLabel={changeFormLabel}
      />
      <View style={styles.formActions}>
        {onRemove && (
          <Pressable
            onPress={onRemove}
            accessibilityRole="button"
            style={[styles.formButton, styles.formButtonDanger]}
          >
            <Text style={styles.formButtonDangerText}>삭제</Text>
          </Pressable>
        )}
        <Pressable
          onPress={cancelForm}
          accessibilityRole="button"
          style={[styles.formButton, styles.formButtonSecondary]}
        >
          <Text style={styles.formButtonSecondaryText}>취소</Text>
        </Pressable>
        <Pressable
          onPress={() => void submitForm()}
          accessibilityRole="button"
          style={[styles.formButton, styles.formButtonPrimary]}
        >
          <Text style={styles.formButtonPrimaryText}>저장</Text>
        </Pressable>
      </View>
    </View>
  );
}
