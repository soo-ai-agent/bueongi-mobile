import { ButtonKind } from "../enums/button";
import { IconName } from "../enums/icon";
import type { ButtonLook } from "../types/button";

export const BASIC_BUTTON: ButtonLook = {
  kind: ButtonKind.ACCENT,
  icon: IconName.NONE,
  disabled: false,
};
