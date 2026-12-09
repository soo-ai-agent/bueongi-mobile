import type { ReactElement } from "react";
import { Image, View, type StyleProp, type ViewStyle } from "react-native";
import { useFrameLoop } from "../hooks/useFrameLoop";
import { OWL_FLIGHT_IMAGE_DATA_URI } from "../lib/owlFlightImage";
import { FRAME_STYLES, OWL_FRAME_COUNT, getWindowStyle } from "./FlyingOwl.styles";

const OWL_IMAGE: { uri: string } = { uri: OWL_FLIGHT_IMAGE_DATA_URI };

interface Props {
  style: StyleProp<ViewStyle>;
  active: boolean;
}

export function FlyingOwl({ style, active }: Props): ReactElement {
  const frame: number = useFrameLoop(active, OWL_FRAME_COUNT);

  return (
    <View style={getWindowStyle(style)} pointerEvents="none">
      <Image source={OWL_IMAGE} resizeMode="stretch" accessible={false} style={FRAME_STYLES[frame]} />
    </View>
  );
}
