import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme';
import { validateContactInput } from '../contactValidation';
import { addContact, loadContacts, MAX_CONTACTS, removeContact, type EmergencyContact } from '../storage';
import type { RootStackParamList } from '../navigationTypes';

/**
 * 긴급 연락처 관리(네이티브) — 웹 `src/pages/EmergencyContact.tsx`의 RN 이식.
 * 보호자 목록 조회·추가·삭제. 저장 실패는 삼키지 않고 정직하게 안내한다(웹과 동일 계약).
 * 연락처는 async-storage에 보관한다(온보딩 등록분과 같은 저장소).
 */

type Props = NativeStackScreenProps<RootStackParamList, 'EmergencyContacts'>;

export function EmergencyContactScreen({ navigation }: Props) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isAddFormOpen, setAddFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    let active = true;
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
    setName('');
    setPhone('');
    setAddFormOpen(false);
  };

  const handleAdd = async () => {
    const valid = validateContactInput(name, phone);
    if (!valid.ok) {
      Alert.alert('알림', valid.error);
      return;
    }
    const result = await addContact(valid.name, valid.phone);
    if (!result.added) {
      Alert.alert('알림', `긴급 연락처는 최대 ${MAX_CONTACTS}명까지 등록할 수 있어요.`);
      return;
    }
    setContacts(result.contacts);
    if (!result.persisted) {
      Alert.alert('알림', '저장 공간이 부족해 연락처를 저장하지 못했어요. 앱을 다시 켜면 사라질 수 있어요.');
    }
    resetForm();
  };

  const handleRemove = async (contact: EmergencyContact) => {
    const result = await removeContact(contact.id);
    setContacts(result.contacts);
    if (!result.persisted) {
      Alert.alert('알림', '저장 공간 문제로 삭제가 저장되지 않았어요. 앱을 다시 켜면 다시 보일 수 있어요.');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="뒤로 가기" style={styles.headerButton}>
          <Text style={styles.headerButtonText}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>긴급 연락처 관리</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.notice}>
          <Text style={styles.noticeIcon}>ⓘ</Text>
          <Text style={styles.noticeText}>
            위급 상황에서 길안내 화면의 '긴급 도움'을 누르면 112 전화, 보호자에게 바로 전화, 위치 링크가 담긴 긴급
            메시지 공유를 한 번에 할 수 있어요. 여기에 보호자를 등록해 두세요. (최대 {MAX_CONTACTS}명)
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
            <Pressable onPress={() => handleRemove(contact)} accessibilityRole="button" accessibilityLabel={`${contact.name} 삭제`} style={styles.removeButton}>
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
              <Pressable onPress={resetForm} accessibilityRole="button" style={[styles.formButton, styles.formButtonSecondary]}>
                <Text style={styles.formButtonSecondaryText}>취소</Text>
              </Pressable>
              <Pressable onPress={handleAdd} accessibilityRole="button" style={[styles.formButton, styles.formButtonPrimary]}>
                <Text style={styles.formButtonPrimaryText}>등록</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          contacts.length < MAX_CONTACTS && (
            <Pressable onPress={() => setAddFormOpen(true)} accessibilityRole="button" style={styles.addButton}>
              <View style={styles.addButtonIcon}>
                <Text style={styles.addButtonPlus}>＋</Text>
              </View>
              <Text style={styles.addButtonLabel}>새 연락처 추가</Text>
            </Pressable>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  header: {
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(4),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerButtonText: { color: '#cbd5e1', fontSize: 32, lineHeight: 32, fontWeight: '600' },
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  scrollContent: { paddingHorizontal: spacing(6), paddingVertical: spacing(8), gap: spacing(4) },
  notice: {
    flexDirection: 'row',
    gap: spacing(3),
    backgroundColor: 'rgba(59,130,246,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.2)',
    padding: spacing(4),
    borderRadius: radius.md,
  },
  noticeIcon: { color: colors.blue, fontSize: 16, marginTop: 1 },
  noticeText: { flex: 1, color: '#cbd5e1', fontSize: 14, lineHeight: 21 },
  emptyText: { textAlign: 'center', color: colors.textDim, fontSize: 14, paddingVertical: spacing(6) },
  contactCard: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    padding: spacing(5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(4),
    overflow: 'hidden',
  },
  contactAccent: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 4, backgroundColor: colors.rose },
  avatar: {
    width: 48,
    height: 48,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 22 },
  contactBody: { flex: 1 },
  contactName: { color: colors.text, fontWeight: '700', fontSize: 18 },
  contactPhone: { color: colors.textDim, fontSize: 14, marginTop: 2, letterSpacing: 0.5 },
  removeButton: { padding: spacing(2) },
  removeButtonText: { color: colors.textDim, fontSize: 18 },
  addForm: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    padding: spacing(5),
    gap: spacing(3),
  },
  input: {
    width: '100%',
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    color: colors.text,
    fontSize: 16,
  },
  formActions: { flexDirection: 'row', gap: spacing(2), paddingTop: spacing(1) },
  formButton: { flex: 1, borderRadius: radius.md, paddingVertical: spacing(3), alignItems: 'center' },
  formButtonSecondary: { backgroundColor: colors.panelSoft },
  formButtonSecondaryText: { color: colors.text, fontWeight: '700', fontSize: 15 },
  formButtonPrimary: { backgroundColor: colors.primary },
  formButtonPrimaryText: { color: colors.primaryInk, fontWeight: '700', fontSize: 15 },
  addButton: {
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderStyle: 'dashed',
    borderRadius: radius.lg,
    padding: spacing(6),
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(3),
  },
  addButtonIcon: {
    width: 48,
    height: 48,
    backgroundColor: colors.bgElevated,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonPlus: { color: colors.blue, fontSize: 26, lineHeight: 28 },
  addButtonLabel: { color: '#cbd5e1', fontWeight: '700', fontSize: 15 },
});
