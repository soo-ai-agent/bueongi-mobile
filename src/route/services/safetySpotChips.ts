import { MapMarkerType } from "../../common/enums/map";
import { SafetyItemName } from "../../common/enums/route";
import type { RouteMarker } from "../../common/types/types";
import { NavigationLabel, SafetyChipLabel, getUnknownSpotNotice } from "../enums/navigation";
import type { SafetySpotChip, SafetySpotChips } from "../types/navigation";

interface ChipKind {
  type: MapMarkerType;
  label: string;
  scoredAs: SafetyItemName[];
}

const CHIP_KINDS: ChipKind[] = [
  { type: MapMarkerType.CCTV, label: SafetyChipLabel.CCTV, scoredAs: [SafetyItemName.CCTV] },
  { type: MapMarkerType.BELL, label: SafetyChipLabel.BELL, scoredAs: [SafetyItemName.BELL] },
  { type: MapMarkerType.STORE, label: SafetyChipLabel.STORE, scoredAs: [] },
  { type: MapMarkerType.POLICE, label: SafetyChipLabel.POLICE, scoredAs: [SafetyItemName.POLICE] },
  { type: MapMarkerType.SAFEHOUSE, label: SafetyChipLabel.SAFEHOUSE, scoredAs: [SafetyItemName.SAFEHOUSE] },
  { type: MapMarkerType.LAMP, label: SafetyChipLabel.LAMP, scoredAs: [SafetyItemName.LAMP] },
  { type: MapMarkerType.SECURITY_LAMP, label: SafetyChipLabel.SECURITY_LAMP, scoredAs: [] },
];

const LABEL_SEPARATOR: string = "·";

function getChip(kind: ChipKind, markers: RouteMarker[], unscoredItems: SafetyItemName[]): SafetySpotChip {
  const count: number = markers.filter((marker: RouteMarker): boolean => marker.type === kind.type).length;
  const isUnscored: boolean = kind.scoredAs.some((item: SafetyItemName): boolean => unscoredItems.includes(item));
  const isUnknown: boolean = isUnscored && count === 0;
  if (isUnknown) {
    return { type: kind.type, label: kind.label, isUnknown, countText: NavigationLabel.CHIP_UNKNOWN };
  }
  return { type: kind.type, label: kind.label, isUnknown, countText: String(count) };
}

function getUnknownNotice(unknownLabels: string[]): string {
  if (unknownLabels.length === 0) {
    return "";
  }
  const unknownText: string = unknownLabels.join(LABEL_SEPARATOR);
  return getUnknownSpotNotice(unknownText);
}

export function getSafetySpotChips(markers: RouteMarker[], unscoredItems: SafetyItemName[]): SafetySpotChips {
  const chips: SafetySpotChip[] = [];
  const unknownLabels: string[] = [];
  for (const kind of CHIP_KINDS) {
    const chip: SafetySpotChip = getChip(kind, markers, unscoredItems);
    chips.push(chip);
    if (chip.isUnknown) {
      unknownLabels.push(chip.label);
    }
  }
  const unknownNotice: string = getUnknownNotice(unknownLabels);
  return { chips, unknownNotice };
}
