import { useCallback, useEffect, useRef, useState } from "react";
import {
  Linking,
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  type PanResponderInstance,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { loadContacts, type EmergencyContact } from "../storage";
import { styles } from "./HomeContactSheet.styles";

/** 접힘 높이(핸들+요약 행, 하단 인셋 제외) — 홈 지도 컨트롤이 이 위로 피해야 해서 공개한다. */
export const CONTACTS_SHEET_COLLAPSED_HEIGHT = 104;

/** 웹 useDraggableSheet 와 동일한 3단(최소·중간·최대) 방향 존중 스냅 규칙. */
export function snapSheetHeight(
  startH: number,
  current: number,
  min: number,
  max: number,
  deadzonePx: number = 24,
): number {
  const snaps: number[] = [min, (min + max) / 2, max];
  if (Math.abs(current - startH) < deadzonePx) {
    return snaps.reduce(
      (best, snap) =>
        Math.abs(snap - startH) < Math.abs(best - startH) ? snap : best,
      snaps[0],
    );
  }
  if (current < startH) {
    const below: number[] = snaps.filter((snap) => snap <= current);
    return below.length > 0 ? Math.max(...below) : min;
  }
  const above: number[] = snaps.filter((snap) => snap >= current);
  return above.length > 0 ? Math.min(...above) : max;
}

function sanitizePhone(phone: string): string {
  return phone.replace(/[^0-9+]/g, "");
}

function clampHeight(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function HomeContactSheet({
  bottomInset,
  onManage,
}: {
  bottomInset: number;
  onManage: () => void;
}) {
  const { height: windowHeight } = useWindowDimensions();
  const minHeight: number = CONTACTS_SHEET_COLLAPSED_HEIGHT + bottomInset;
  const maxHeight: number = Math.round(windowHeight * 0.58);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [sheetHeight, setSheetHeight] = useState<number>(minHeight);

  // PanResponder 는 1회 생성이라 최신 높이·경계는 ref 로 읽는다(제스처 중 재바인딩 방지).
  const latest = useRef({ height: minHeight, min: minHeight, max: maxHeight });
  useEffect(() => {
    latest.current = { height: sheetHeight, min: minHeight, max: maxHeight };
  });
  const gestureStartHeight = useRef(minHeight);
  const panResponder = useRef<PanResponderInstance | null>(null);
  if (panResponder.current == null) {
    panResponder.current = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        gestureStartHeight.current = latest.current.height;
      },
      onPanResponderMove: (_event, gesture) => {
        const { min, max } = latest.current;
        setSheetHeight(
          clampHeight(gestureStartHeight.current - gesture.dy, min, max),
        );
      },
      onPanResponderRelease: (_event, gesture) => {
        const { min, max } = latest.current;
        const released: number = clampHeight(
          gestureStartHeight.current - gesture.dy,
          min,
          max,
        );
        setSheetHeight(
          snapSheetHeight(gestureStartHeight.current, released, min, max),
        );
      },
    });
  }

  // 관리 화면에서 등록/삭제하고 돌아오면 즉시 반영되도록 포커스마다 재조회한다.
  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      void loadContacts().then((loaded) => {
        if (active) {
          setContacts(loaded);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const callContact = (contact: EmergencyContact): void => {
    void Linking.openURL(`tel:${sanitizePhone(contact.phone)}`);
  };

  return (
    <View
      style={[
        styles.sheet,
        { height: sheetHeight, paddingBottom: bottomInset },
      ]}
    >
      <View
        {...panResponder.current.panHandlers}
        accessibilityRole="adjustable"
        accessibilityLabel="긴급 연락처 시트 높이 조절"
        style={styles.handleArea}
      >
        <View style={styles.handle} />
      </View>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryIcon}>👥</Text>
        <Pressable
          onPress={onManage}
          accessibilityRole="button"
          accessibilityLabel="긴급 연락처 관리"
          style={({ pressed }) => [styles.summaryBody, pressed && styles.pressed]}
        >
          <Text style={styles.title}>긴급 연락처 관리</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {contacts.length > 0
              ? `보호자 ${contacts.length}명 등록됨 — 위로 끌어 확인`
              : "위급할 때 연락할 보호자를 등록해 두세요"}
          </Text>
        </Pressable>
        <Pressable
          onPress={onManage}
          accessibilityRole="button"
          accessibilityLabel="긴급 연락처 관리 화면 열기"
          style={({ pressed }) => [styles.manageButton, pressed && styles.pressed]}
        >
          <Text style={styles.manageText}>관리</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {contacts.length === 0 && (
          <Pressable
            onPress={onManage}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.registerButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.registerText}>보호자 등록하기</Text>
          </Pressable>
        )}
        {contacts.map((contact) => (
          <View key={contact.id} style={styles.contactRow}>
            <View style={styles.contactBody}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactPhone}>{contact.phone}</Text>
            </View>
            <Pressable
              onPress={() => callContact(contact)}
              accessibilityRole="button"
              accessibilityLabel={`${contact.name}에게 전화`}
              style={({ pressed }) => [
                styles.callButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.callIcon}>📞</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
