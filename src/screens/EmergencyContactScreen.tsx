import { useEffect, useState } from "react";
import { colors } from "../theme";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./EmergencyContactScreen.styles";
import { SavedPlacesSection } from "../components/SavedPlacesSection";

import { validateContactInput } from "../contactValidation";
import {
  addContact,
  loadContacts,
  MAX_CONTACTS,
  removeContact,
  type EmergencyContact,
} from "../storage";
import type { RootStackParamList } from "../navigationTypes";
type Props = NativeStackScreenProps<RootStackParamList, "EmergencyContacts">;

export function EmergencyContactScreen({ navigation }: Props) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isAddFormOpen, setAddFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    let active: boolean = true;
    loadContacts().then((loaded) => {
      if (active) {
        setContacts(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setName("");
    setPhone("");
    setAddFormOpen(false);
  };

  const handleAdd = async () => {
    const valid = validateContactInput(name, phone);
    if (!valid.ok) {
      Alert.alert("알림", valid.error);
      return;
    }
    const result = await addContact(valid.name, valid.phone);
    if (!result.added) {
      Alert.alert(
        "알림",
        `긴급 연락처는 최대 ${MAX_CONTACTS}명까지 등록할 수 있어요.`,
      );
      return;
    }
    setContacts(result.contacts);
    if (!result.persisted) {
      Alert.alert(
        "알림",
        "저장 공간이 부족해 연락처를 저장하지 못했어요. 앱을 다시 켜면 사라질 수 있어요.",
      );
    }
    resetForm();
  };

  const handleRemove = async (contact: EmergencyContact) => {
    const result = await removeContact(contact.id);
    setContacts(result.contacts);
    if (!result.persisted) {
      Alert.alert(
        "알림",
        "저장 공간 문제로 삭제가 저장되지 않았어요. 앱을 다시 켜면 다시 보일 수 있어요.",
      );
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          style={styles.headerButton}
        >
          <Text style={styles.headerButtonText}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>내 정보</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>긴급 연락처</Text>
        <View style={styles.notice}>
          <Text style={styles.noticeIcon}>ⓘ</Text>
          <Text style={styles.noticeText}>
            위급 상황에서 길안내 화면의 '긴급 도움'을 누르면 112 전화,
            보호자에게 바로 전화, 위치 링크가 담긴 긴급 메시지 공유를 한 번에 할
            수 있어요. 여기에 보호자를 등록해 두세요. (최대 {MAX_CONTACTS}명)
          </Text>
        </View>

        {contacts.length === 0 && !isAddFormOpen && (
          <Text style={styles.emptyText}>등록된 긴급 연락처가 없어요.</Text>
        )}

        {contacts.map((contact) => (
          <View key={contact.id} style={styles.contactCard}>
            <View style={styles.contactAccent} />
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>👤</Text>
            </View>
            <View style={styles.contactBody}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactPhone}>☎ {contact.phone}</Text>
            </View>
            <Pressable
              onPress={() => handleRemove(contact)}
              accessibilityRole="button"
              accessibilityLabel={`${contact.name} 삭제`}
              style={styles.removeButton}
            >
              <Text style={styles.removeButtonText}>✕</Text>
            </Pressable>
          </View>
        ))}

        {isAddFormOpen ? (
          <View style={styles.addForm}>
            <TextInput
              autoFocus
              placeholder="이름 (예: 엄마)"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              maxLength={20}
              style={styles.input}
            />
            <TextInput
              placeholder="전화번호 (예: 010-1234-5678)"
              placeholderTextColor={colors.textMuted}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />
            <View style={styles.formActions}>
              <Pressable
                onPress={resetForm}
                accessibilityRole="button"
                style={[styles.formButton, styles.formButtonSecondary]}
              >
                <Text style={styles.formButtonSecondaryText}>취소</Text>
              </Pressable>
              <Pressable
                onPress={handleAdd}
                accessibilityRole="button"
                style={[styles.formButton, styles.formButtonPrimary]}
              >
                <Text style={styles.formButtonPrimaryText}>등록</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          contacts.length < MAX_CONTACTS && (
            <Pressable
              onPress={() => setAddFormOpen(true)}
              accessibilityRole="button"
              style={styles.addButton}
            >
              <View style={styles.addButtonIcon}>
                <Text style={styles.addButtonPlus}>＋</Text>
              </View>
              <Text style={styles.addButtonLabel}>새 연락처 추가</Text>
            </Pressable>
          )
        )}

        <View style={styles.sectionDivider} />
        <SavedPlacesSection
          onRegister={(key) =>
            navigation.navigate("PlaceSearch", { saveAs: key })
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
}
