import { StyleSheet, type DimensionValue, type TextStyle } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const SEARCH_ICON_SIZE: number = 22;
export const HOME_SETUP_MAP_LEVEL: number = 2;

const MAP_AREA_HEIGHT: DimensionValue = "71%";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  mapArea: { position: "absolute", top: 0, left: 0, right: 0, height: MAP_AREA_HEIGHT },
  mapFill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  topOverlay: { position: "absolute", top: 0, left: 0, right: 0 },
  searchBar: {
    alignSelf: "stretch",
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(1),
    marginTop: getSpacing(4),
    marginHorizontal: getSpacing(4),
    paddingRight: getSpacing(3),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.medium,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  searchButton: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(2),
  },
  searchText: { flex: 1, minWidth: 0, color: colors.textDim, fontSize: fontSize.button, ...font.medium },
  searchTextFilled: { flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.button, ...font.medium },
  keyboardBox: { flex: 1, justifyContent: "flex-end" },
});

export function getSearchTextStyle(isPicked: boolean): TextStyle {
  if (isPicked) {
    return styles.searchTextFilled;
  }
  return styles.searchText;
}
