import type { ReactElement } from "react";
import { Image, View, type StyleProp, type ViewStyle } from "react-native";
import { useSpriteFrame } from "../hooks/useSpriteFrame";
import { OWL_FLIGHT_SPRITE_DATA_URI } from "../lib/owlFlightSprite";
import { FRAME_STYLES, OWL_FRAME_COUNT, styles } from "./OwlSprite.styles";

const SPRITE_SOURCE: { uri: string } = { uri: OWL_FLIGHT_SPRITE_DATA_URI };

interface Props {
  style: StyleProp<ViewStyle>;
  active: boolean;
}

export function OwlSprite({ style, active }: Props): ReactElement {
  const frame: number = useSpriteFrame(active, OWL_FRAME_COUNT);

  return (
    <View style={[styles.window, style]} pointerEvents="none">
      <Image source={SPRITE_SOURCE} resizeMode="stretch" accessible={false} style={FRAME_STYLES[frame]} />
    </View>
  );
}
