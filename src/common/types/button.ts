import type { ButtonVariant } from "../enums/button";
import type { IconName } from "../enums/icon";

export interface ButtonLook {
  variant: ButtonVariant;
  icon: IconName;
  disabled: boolean;
}
