import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  addContact,
  loadContacts,
  MAX_CONTACTS,
  removeContact,
  type EmergencyContact,
} from "../storage";
import { validateContactInput } from "../contactValidation";
import { colors, radius, spacing } from "../theme";

export function HomeContactPanel({ bottomInset }: { bottomInset: number }) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    let active = true;
    void loadContacts().then((loaded) => {
      if (active) {
        setContacts(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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
    setName("");
    setPhone("");
    if (!result.persisted) {
      Alert.alert("알림", "연락처를 저장하지 못했어요. 다시 시도해 주세요.");
    }
  };

  const handleRemove = async (contact: EmergencyContact) => {
    const result = await removeContact(contact.id);
    setContacts(result.contacts);
    if (!result.persisted) {
      Alert.alert(
        "알림",
        "연락처 삭제를 저장하지 못했어요. 다시 시도해 주세요.",
      );
    }
  };

  return (
    <View style={[styles.panel, { bottom: bottomInset + 76 }]}>
      <Text style={styles.title}>긴급 연락처 관리</Text>
      <Text style={styles.description}>
        위급할 때 바로 연락할 보호자를 등록하세요.
      </Text>
      <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
        {contacts.length === 0 && (
          <Text style={styles.empty}>등록된 연락처가 없어요.</Text>
        )}
        {contacts.map((contact) => (
          <View key={contact.id} style={styles.contact}>
            <View style={styles.contactBody}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactPhone}>{contact.phone}</Text>
            </View>
            <Pressable
              onPress={() => handleRemove(contact)}
              accessibilityRole="button"
              accessibilityLabel={`${contact.name} 삭제`}
              style={styles.removeButton}
            >
              <Text style={styles.removeText}>삭제</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
      {contacts.length < MAX_CONTACTS && (
        <View style={styles.form}>
          <TextInput
            placeholder="이름"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
          <TextInput
            placeholder="전화번호"
            placeholderTextColor={colors.textMuted}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={styles.input}
          />
          <Pressable
            onPress={handleAdd}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.addButtonText}>연락처 추가</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    right: spacing(4),
    left: spacing(4),
    maxHeight: "58%",
    padding: spacing(4),
    backgroundColor: "rgba(15,23,42,0.98)",
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: "800" },
  description: { marginTop: spacing(1), color: colors.textDim, fontSize: 13 },
  list: { marginTop: spacing(3) },
  empty: {
    paddingVertical: spacing(3),
    color: colors.textDim,
    textAlign: "center",
  },
  contact: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing(2),
    borderBottomWidth: 1,
    borderBottomColor: colors.panel,
  },
  contactBody: { flex: 1 },
  contactName: { color: colors.text, fontSize: 15, fontWeight: "700" },
  contactPhone: { marginTop: 2, color: colors.textDim, fontSize: 13 },
  removeButton: { padding: spacing(2) },
  removeText: { color: colors.rose, fontSize: 13, fontWeight: "700" },
  form: { gap: spacing(2), marginTop: spacing(3) },
  input: {
    height: 42,
    paddingHorizontal: spacing(3),
    color: colors.text,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.sm,
  },
  addButton: {
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
  },
  addButtonText: { color: colors.primaryInk, fontSize: 14, fontWeight: "800" },
  pressed: { opacity: 0.85 },
});
