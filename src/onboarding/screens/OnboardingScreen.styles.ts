import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

const HERO_HALO_SIZE: number = 240;
const HERO_CIRCLE_SIZE: number = 128;
const GUARDIAN_CIRCLE_SIZE: number = 64;
const DESCRIPTION_MIN_HEIGHT: number = 45;

export const HERO_ICON_SIZE: number = 60;
export const GUARDIAN_ICON_SIZE: number = 30;
export const BACK_ICON_SIZE: number = 24;

export const styles = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing(5), paddingTop: spacing(3),
    paddingBottom: spacing(6)
  },
  topBar: {
    height: TOUCH_TARGET, flexDirection: "row", alignItems: "center", justifyContent: "space-between"
  },
  backButton: {
    width: TOUCH_TARGET, height: TOUCH_TARGET, alignItems: "center", justifyContent: "center"
  },
  backSpacer: { width: TOUCH_TARGET },
  skipButton: { height: TOUCH_TARGET, paddingHorizontal: spacing(2), justifyContent: "center" },
  skipText: { color: colors.textDim, fontSize: fontSize.body, fontWeight: "600" },
  body: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  hero: {
    flex: 1, minHeight: HERO_HALO_SIZE, alignItems: "center", justifyContent: "center"
  },
  heroHalo: {
    width: HERO_HALO_SIZE, height: HERO_HALO_SIZE, borderRadius: radius.full, backgroundColor: colors.sheet,
    alignItems: "center", justifyContent: "center"
  },
  heroCircle: {
    width: HERO_CIRCLE_SIZE, height: HERO_CIRCLE_SIZE, borderRadius: radius.full, backgroundColor: colors.panel,
    alignItems: "center", justifyContent: "center"
  },
  guardianCircle: {
    width: GUARDIAN_CIRCLE_SIZE, height: GUARDIAN_CIRCLE_SIZE, borderRadius: radius.full,
    backgroundColor: colors.bgElevated, alignItems: "center", justifyContent: "center", marginTop: spacing(7)
  },
  textBlock: { gap: 10, paddingTop: spacing(5), paddingBottom: spacing(6) },
  title: {
    color: colors.text, fontSize: fontSize.display, lineHeight: 35, fontWeight: "700", letterSpacing: -0.5
  },
  description: {
    color: colors.textDim, fontSize: fontSize.body, lineHeight: 22, minHeight: DESCRIPTION_MIN_HEIGHT
  },
  footer: { gap: spacing(2) },
});
