import type { ButtonKind } from "../enums/button";
import type { IconName } from "../enums/icon";

export interface ButtonLook {
  kind: ButtonKind;
  icon: IconName;
  disabled: boolean;
}
