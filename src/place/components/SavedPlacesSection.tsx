import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { loadSavedPlaces, setSavedPlace, SAVED_PLACE_KEYS } from "../../common/lib/appData";
import type { SavedPlaces } from "../../common/lib/appData";
import { SAVED_PLACE_META } from "../../common/lib/savedPlaceMeta";
import { styles } from "./SavedPlacesSection.styles";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages } from "../../common/enums/messages";
import { SavedPlaceKey } from "../../common/enums/place";
import { SavePlaceResult } from "../../common/enums/store";

const EMPTY_SAVED_PLACES: SavedPlaces = {
  home: { name: "", address: "", lat: 0, lng: 0 },
  school: { name: "", address: "", lat: 0, lng: 0 },
  work: { name: "", address: "", lat: 0, lng: 0 },
};

/** 자주 가는 장소(집·학교·회사) — 등록/변경은 장소검색 saveAs 모드에 넘기고, 여기서는 표시·해제만 다룬다. */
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
    const { result, savedPlaces: next } = await setSavedPlace(key);
    setSavedPlaces(next);
    if (result === SavePlaceResult.SAVED_NOT_PERSISTED) {
      notify.info(PlaceResultMessages.CLEAR_NOT_PERSISTED);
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
