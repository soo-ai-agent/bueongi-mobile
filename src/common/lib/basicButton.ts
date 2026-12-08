import { ButtonVariant } from "../enums/button";
import { IconName } from "../enums/icon";
import type { ButtonLook } from "../types/button";

export const BASIC_BUTTON: ButtonLook = {
  variant: ButtonVariant.ACCENT,
  icon: IconName.NONE,
  disabled: false,
};
