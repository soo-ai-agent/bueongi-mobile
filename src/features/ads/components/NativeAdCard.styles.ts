import { StyleSheet } from "react-native";
import { colors } from "../../../shared/lib/theme";

export const styles = StyleSheet.create({
  // 광고를 불러오는 동안 잡아 두는 빈 지면 — 도착 시 레이아웃이 밀리지 않게 한다.
  reserved: { minHeight: 300 },
  card: {
    backgroundColor: colors.panel,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    padding: 16,
    gap: 12,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: {
    color: "#fcd34d",
    backgroundColor: "rgba(245,158,11,0.15)",
    fontSize: 10,
    fontWeight: "800",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: "hidden",
  },
  advertiser: { color: colors.textDim, fontSize: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 12 },
  textCol: { flex: 1 },
  headline: { color: "#f1f5f9", fontSize: 14, fontWeight: "700" },
  body: { color: colors.textDim, fontSize: 12, marginTop: 2 },
  media: { width: "100%", height: 140, borderRadius: 16 },
  cta: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
  },
  ctaText: { color: colors.primaryInk, fontSize: 14, fontWeight: "800" },
});
