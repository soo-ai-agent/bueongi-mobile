import { useCallback, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { loadSavedPlaces, setSavedPlace, SAVED_PLACE_KEYS } from "../appData";
import type { SavedPlaces } from "../appData";
import { SavedPlaceKey } from "../types";
import { styles } from "./SavedPlacesSection.styles";

const PLACE_META: Record<SavedPlaceKey, { icon: string; label: string }> = {
  [SavedPlaceKey.HOME]: { icon: "🏠", label: "집" },
  [SavedPlaceKey.SCHOOL]: { icon: "🎓", label: "학교" },
  [SavedPlaceKey.WORK]: { icon: "💼", label: "회사" },
};

const EMPTY_SAVED_PLACES: SavedPlaces = {
  home: { name: "", address: "", lat: 0, lng: 0 },
  school: { name: "", address: "", lat: 0, lng: 0 },
  work: { name: "", address: "", lat: 0, lng: 0 },
};

/**
 * 자주 가는 장소(집·학교·회사) 관리 — 홈이 지도·검색 전용이 되면서 이 화면이 등록 진입점을 맡는다.
 * 등록/변경은 장소검색의 saveAs 모드로 넘기고, 여기서는 현재 값 표시와 해제만 다룬다.
 */
export function SavedPlacesSection({
  onRegister,
}: {
  onRegister: (key: SavedPlaceKey) => void;
}) {
  const [savedPlaces, setSavedPlaces] =
    useState<SavedPlaces>(EMPTY_SAVED_PLACES);

  // 장소검색에서 등록하고 돌아오면 즉시 반영되도록 포커스마다 재조회한다.
  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      void loadSavedPlaces().then((places) => {
        if (active) {
          setSavedPlaces(places);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  // 해제 — 저장 실패 시 거짓 "해제됨" 금지, 비영속 사실을 정직 고지.
  const clearPlace = async (key: SavedPlaceKey): Promise<void> => {
    const { persisted, savedPlaces: next } = await setSavedPlace(key);
    setSavedPlaces(next);
    if (!persisted) {
      Alert.alert(
        "알림",
        "해제했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 되돌아올 수 있어요.",
      );
    }
  };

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
          const meta = PLACE_META[key];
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
