import { Pressable, Text, View } from "react-native";
import { SAVED_PLACE_KEYS } from "../../common/lib/appData";
import { SAVED_PLACE_META } from "../../common/lib/savedPlaceMeta";
import { styles } from "./SavedPlacesSection.styles";
import { SavedPlaceKey } from "../../common/enums/place";
import { useSavedPlacesSection, type SavedPlacesSectionState } from "../hooks/useSavedPlacesSection";

/** 자주 가는 장소(집·학교·회사) — 등록/변경은 장소검색 saveAs 모드에 넘기고, 여기서는 표시·해제만 다룬다. */
export function SavedPlacesSection({
  onRegister,
}: {
  onRegister: (key: SavedPlaceKey) => void;
}) {
  const { savedPlaces, clearPlace }: SavedPlacesSectionState = useSavedPlacesSection();

  return (
    <View style={styles.section}>
      <View>
        <Text style={styles.title}>자주 가는 장소</Text>
        <Text style={styles.desc}>
          등록해 두면 목적지를 매번 검색하지 않아도 돼요.
        </Text>
      </View>

      <View style={styles.list}>
        {SAVED_PLACE_KEYS.map((key) => {
          const meta = SAVED_PLACE_META[key];
          const isSet: boolean = Boolean(savedPlaces[key].address);
          return (
            <View key={key} style={styles.row}>
              <Text style={styles.icon}>{meta.icon}</Text>
              <Pressable
                onPress={() => onRegister(key)}
                accessibilityRole="button"
                accessibilityLabel={
                  isSet ? `${meta.label} 변경` : `${meta.label} 등록하기`
                }
                style={({ pressed }) => [
                  styles.body,
                  pressed && styles.rowPressed,
                ]}
              >
                <Text style={styles.label}>{meta.label}</Text>
                <Text style={styles.value} numberOfLines={1}>
                  {isSet ? savedPlaces[key].address : "등록하려면 눌러 주세요"}
                </Text>
              </Pressable>
              {isSet ? (
                <Pressable
                  onPress={() => void clearPlace(key)}
                  accessibilityRole="button"
                  accessibilityLabel={`${meta.label} 등록 해제`}
                  style={({ pressed }) => [
                    styles.clearButton,
                    pressed && styles.rowPressed,
                  ]}
                >
                  <Text style={styles.clearIcon}>🗑</Text>
                </Pressable>
              ) : (
                <Text style={styles.chevron}>›</Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}
