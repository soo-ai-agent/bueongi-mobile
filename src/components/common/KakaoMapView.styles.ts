import { StyleSheet } from "react-native";
import { colors } from "../../lib/common/theme";

export const styles = StyleSheet.create({
  container: { overflow: "hidden", backgroundColor: colors.bg },
  web: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.bg },
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.bgElevated,
    padding: 16,
  },
  fallbackText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  fallbackHint: { color: colors.textDim, fontSize: 12, textAlign: "center" },
  controls: {
    position: "absolute",
    right: 16,
    gap: 10,
  },
  controlsMiddle: {
    top: "38%",
  },
  controlButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(30,41,59,0.94)",
    borderWidth: 1,
    borderColor: colors.panelSoft,
    shadowColor: "#000000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  controlButtonActive: { borderColor: colors.primary },
  controlButtonPressed: { opacity: 0.8 },
  locationIcon: { color: colors.text, fontSize: 28, lineHeight: 30 },
  headingIcon: { color: colors.primary, fontSize: 22, lineHeight: 24 },
});
