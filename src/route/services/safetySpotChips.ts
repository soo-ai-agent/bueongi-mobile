import { MapMarkerType } from "../../common/enums/map";
import { SafetyItemName } from "../../common/enums/route";
import type { RouteMarker } from "../../common/types/types";
import { NavigationLabel, SafetyChipLabel, unknownSpotNoticeOf } from "../enums/navigation";
import type { SafetySpotChip, SafetySpotChips } from "../types/navigation";

interface ChipKind {
  type: MapMarkerType;
  label: string;
  scoredAs: SafetyItemName[];
}

const KINDS: ChipKind[] = [
  { type: MapMarkerType.CCTV, label: SafetyChipLabel.CCTV, scoredAs: [SafetyItemName.CCTV] },
  { type: MapMarkerType.BELL, label: SafetyChipLabel.BELL, scoredAs: [SafetyItemName.BELL] },
  { type: MapMarkerType.STORE, label: SafetyChipLabel.STORE, scoredAs: [] },
  { type: MapMarkerType.POLICE, label: SafetyChipLabel.POLICE, scoredAs: [SafetyItemName.POLICE] },
  { type: MapMarkerType.SAFEHOUSE, label: SafetyChipLabel.SAFEHOUSE, scoredAs: [SafetyItemName.SAFEHOUSE] },
  { type: MapMarkerType.LAMP, label: SafetyChipLabel.LAMP, scoredAs: [SafetyItemName.LAMP] },
  { type: MapMarkerType.SECURITY_LAMP, label: SafetyChipLabel.SECURITY_LAMP, scoredAs: [] },
];

const LABEL_SEPARATOR: string = "·";

export function safetySpotChipsOf(markers: RouteMarker[], unscoredItems: SafetyItemName[]): SafetySpotChips {
  const chips: SafetySpotChip[] = [];
  const unknownLabels: string[] = [];
  for (const kind of KINDS) {
    const count: number = markers.filter((marker: RouteMarker): boolean => marker.type === kind.type).length;
    const isUnscored: boolean = kind.scoredAs.some((item: SafetyItemName): boolean => unscoredItems.includes(item));
    const isUnknown: boolean = isUnscored && count === 0;
    if (isUnknown) {
      unknownLabels.push(kind.label);
    }
    chips.push({
      type: kind.type, label: kind.label, isUnknown,
      countText: isUnknown ? NavigationLabel.CHIP_UNKNOWN : String(count),
    });
  }
  const unknownText: string = unknownLabels.join(LABEL_SEPARATOR);
  return { chips, unknownNotice: unknownLabels.length > 0 ? unknownSpotNoticeOf(unknownText) : "" };
}
