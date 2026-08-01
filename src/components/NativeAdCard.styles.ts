import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  card: { backgroundColor: '#334155', borderRadius: 24, borderWidth: 1, borderColor: '#475569', padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: {
    color: '#fcd34d',
    backgroundColor: 'rgba(245,158,11,0.15)',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  advertiser: { color: '#94a3b8', fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 12 },
  textCol: { flex: 1 },
  headline: { color: '#f1f5f9', fontSize: 14, fontWeight: '700' },
  body: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  media: { width: '100%', height: 140, borderRadius: 16 },
  cta: { backgroundColor: '#10b981', borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  ctaText: { color: '#052e2b', fontSize: 14, fontWeight: '800' },
});
